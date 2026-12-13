// Run model loading, tokenization and inference outside the page's event loop.
const modelBase = new URL('../guppy', self.location.href).href;
const runtimeBase = modelBase + "/ort-1.21.0";
const CONFIG = {
  vocab_size: 4096,
  max_seq_len: 128,
  eos_id: 2,
};
const GEN = { temperature: 0.7, top_k: 50, max_tokens: 32 };

let ortModule = null;
let session = null;
let tokenizer = null;

self.onmessage = async ({ data: text }) => {
  try {
    if (!session) await loadModel();
    self.postMessage({ ready: true });
    const prompt = "<|im_start|>user\n" + text + "<|im_end|>\n<|im_start|>assistant\n";
    const inputIds = tokenizer.encode(prompt);
    const outputIds = await generate(inputIds);

    let reply = tokenizer.decode(outputIds).trim();
    if (reply.includes("<|im_end|>")) reply = reply.split("<|im_end|>")[0];
    if (reply.includes("<|im_start|>")) reply = reply.split("<|im_start|>")[0];
    reply = reply.trim() || "blub.";

    self.postMessage({ reply });
  } catch (error) {
    self.postMessage({ error: String(error) });
  }
};

async function fetchAsset(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error("Could not load " + url + " (" + response.status + ")");
  return response;
}

async function loadModel() {
  // Jekyll 3 may serve .wasm with a generic MIME type. Pass the bytes directly.
  const [runtime, wasm, vocabulary, model] = await Promise.all([
    import(runtimeBase + "/ort.wasm.min.mjs"),
    fetchAsset(runtimeBase + "/ort-wasm-simd-threaded.wasm").then((r) => r.arrayBuffer()),
    fetchAsset(modelBase + "/tokenizer.json").then((r) => r.json()),
    fetchAsset(modelBase + "/model.onnx").then((r) => r.arrayBuffer()),
  ]);
  runtime.env.wasm.numThreads = 1;
  runtime.env.wasm.wasmBinary = wasm;
  tokenizer = buildTokenizer(vocabulary);
  ortModule = runtime;
  session = await runtime.InferenceSession.create(model, { executionProviders: ["wasm"] });
}

async function generate(inputIds) {
  const ids = inputIds.slice();

  for (let i = 0; i < GEN.max_tokens; i++) {
    const seq = ids.slice(-CONFIG.max_seq_len);
    const tensor = new ortModule.Tensor(
      "int64",
      BigInt64Array.from(seq.map(BigInt)),
      [1, seq.length]
    );
    const out = await session.run({ input_ids: tensor });
    const logits = out.logits.data;

    const offset = (seq.length - 1) * CONFIG.vocab_size;
    const lastLogits = logits.slice(offset, offset + CONFIG.vocab_size);
    tensor.dispose();
    out.logits.dispose();

    if (GEN.temperature !== 1.0) {
      for (let v = 0; v < CONFIG.vocab_size; v++) {
        lastLogits[v] /= GEN.temperature;
      }
    }

    if (GEN.top_k > 0) {
      const sorted = lastLogits.slice().sort();
      const cutoff = sorted[Math.max(0, sorted.length - GEN.top_k)];
      for (let v = 0; v < CONFIG.vocab_size; v++) {
        if (lastLogits[v] < cutoff) lastLogits[v] = -Infinity;
      }
    }

    let maxVal = -Infinity;
    for (let v = 0; v < CONFIG.vocab_size; v++) {
      if (lastLogits[v] > maxVal) maxVal = lastLogits[v];
    }

    let sumExp = 0;
    const probs = new Float32Array(CONFIG.vocab_size);
    for (let v = 0; v < CONFIG.vocab_size; v++) {
      probs[v] = Math.exp(lastLogits[v] - maxVal);
      sumExp += probs[v];
    }
    for (let v = 0; v < CONFIG.vocab_size; v++) probs[v] /= sumExp;

    let random = Math.random();
    let acc = 0;
    let nextId = 0;
    for (let v = 0; v < CONFIG.vocab_size; v++) {
      acc += probs[v];
      if (acc >= random) {
        nextId = v;
        break;
      }
    }

    ids.push(nextId);
    if (nextId === CONFIG.eos_id) break;
  }

  return ids.slice(inputIds.length);
}

function buildTokenizer(json) {
  const vocab = json.model.vocab;
  const merges = json.model.merges;
  const added = {};

  json.added_tokens.forEach(function (token) {
    added[token.content] = token.id;
  });

  const id2token = {};
  Object.keys(vocab).forEach(function (token) {
    id2token[vocab[token]] = token;
  });
  Object.keys(added).forEach(function (token) {
    id2token[added[token]] = token;
  });

  const byte2char = {};
  const char2byte = {};
  const ranges = [
    [33, 126],
    [161, 172],
    [174, 255],
  ];
  const direct = new Set();

  ranges.forEach(function (range) {
    for (let b = range[0]; b <= range[1]; b++) direct.add(b);
  });

  let n = 0;
  for (let b = 0; b < 256; b++) {
    if (direct.has(b)) {
      byte2char[b] = String.fromCharCode(b);
    } else {
      byte2char[b] = String.fromCharCode(256 + n);
      n += 1;
    }
  }

  Object.keys(byte2char).forEach(function (key) {
    char2byte[byte2char[key]] = parseInt(key, 10);
  });

  const mergeRank = {};
  merges.forEach(function (merge, index) {
    const key = Array.isArray(merge) ? merge.join(" ") : merge;
    mergeRank[key] = index;
  });

  function bytesToTokenString(bytes) {
    return Array.from(bytes).map(function (b) {
      return byte2char[b];
    }).join("");
  }

  function tokenStringToBytes(text) {
    return Uint8Array.from(Array.from(text).map(function (char) {
      return char2byte[char] !== undefined ? char2byte[char] : char.charCodeAt(0);
    }));
  }

  function bpe(word) {
    if (word.length <= 1) return word;

    let pieces = word.slice();
    while (pieces.length > 1) {
      let bestRank = Infinity;
      let bestIndex = -1;

      for (let i = 0; i < pieces.length - 1; i++) {
        const pair = pieces[i] + " " + pieces[i + 1];
        const rank = mergeRank[pair];
        if (rank !== undefined && rank < bestRank) {
          bestRank = rank;
          bestIndex = i;
        }
      }

      if (bestIndex === -1) break;

      const merged = pieces[bestIndex] + pieces[bestIndex + 1];
      pieces = pieces.slice(0, bestIndex).concat([merged], pieces.slice(bestIndex + 2));
    }

    return pieces;
  }

  const pattern = /'(?:[sdmt]|ll|ve|re)| ?\p{L}+| ?\p{N}+| ?[^\s\p{L}\p{N}]+|\s+(?!\S)|\s+/gu;

  function encode(text) {
    const specialPattern = Object.keys(added)
      .map(function (item) {
        return item.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      })
      .join("|");
    const specialRegex = new RegExp("(" + specialPattern + ")");
    const segments = text.split(specialRegex);
    const ids = [];

    segments.forEach(function (segment) {
      if (!segment) return;
      if (added[segment] !== undefined) {
        ids.push(added[segment]);
        return;
      }

      const words = segment.match(pattern) || [segment];
      words.forEach(function (word) {
        const bytes = new TextEncoder().encode(word);
        const byteChars = Array.from(bytesToTokenString(bytes));
        const tokens = bpe(byteChars);
        tokens.forEach(function (token) {
          const id = vocab[token];
          if (id !== undefined) ids.push(id);
        });
      });
    });

    return ids;
  }

  function decode(ids) {
    const parts = [];
    ids.forEach(function (id) {
      const token = id2token[id];
      if (!token || added[token] !== undefined) return;
      parts.push(token);
    });
    const allBytes = tokenStringToBytes(parts.join(""));
    return new TextDecoder("utf-8", { fatal: false }).decode(allBytes);
  }

  return { encode: encode, decode: decode };
}
