(function () {
  const root = document.getElementById("guppy-chat-root");
  if (!root) return;

  const scriptURL = new URL(document.currentScript.src);
  const workerURL = new URL("guppy-worker.js" + scriptURL.search, scriptURL);
  const toggle = document.getElementById("guppy-chat-toggle");
  const panel = document.getElementById("guppy-chat-panel");
  const closeBtn = document.getElementById("guppy-chat-close");
  const samplesEl = document.getElementById("guppy-chat-samples");
  const logEl = document.getElementById("guppy-chat-log");
  const statusEl = document.getElementById("guppy-chat-status");
  const readyText = statusEl.textContent.trim();
  const formEl = document.getElementById("guppy-chat-form");
  const inputEl = document.getElementById("guppy-chat-input");
  const sendBtn = document.getElementById("guppy-chat-send");

  let worker;
  let idleTimer;
  let isGenerating = false;

  toggle.addEventListener("click", openPanel);
  closeBtn.addEventListener("click", closePanel);
  formEl.addEventListener("submit", onSubmit);
  root.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !panel.hidden) closePanel();
  });

  root.querySelectorAll(".guppy-chat__pill").forEach((pill) => {
    pill.addEventListener("click", function () {
      inputEl.value = pill.dataset.msg || "";
      inputEl.focus();
    });
  });

  function openPanel() {
    panel.hidden = false;
    toggle.hidden = true;
    toggle.setAttribute("aria-expanded", "true");
    if (isGenerating) closeBtn.focus();
    else inputEl.focus();
    clearTimeout(idleTimer);
  }

  function closePanel() {
    panel.hidden = true;
    toggle.hidden = false;
    toggle.setAttribute("aria-expanded", "false");
    toggle.focus();
    scheduleRelease();
  }

  function releaseWorker() {
    worker?.terminate();
    worker = null;
  }

  function scheduleRelease() {
    clearTimeout(idleTimer);
    if (worker && !isGenerating && panel.hidden) {
      idleTimer = setTimeout(releaseWorker, 120000);
    }
  }

  function ask(text) {
    let timeout;
    return new Promise((resolve, reject) => {
      timeout = setTimeout(() => reject(new Error("Chat request timed out")), 120000);
      if (!worker) {
        statusEl.textContent = "Loading the chat model in your browser…";
        worker = new Worker(workerURL, { type: "module" });
      }
      worker.onmessage = ({ data }) => {
        if (data.ready) statusEl.textContent = readyText;
        else if (data.error) reject(new Error(data.error));
        else resolve(data.reply);
      };
      worker.onerror = reject;
      worker.onmessageerror = reject;
      worker.postMessage(text);
    }).finally(() => clearTimeout(timeout));
  }

  async function onSubmit(event) {
    event.preventDefault();
    const text = inputEl.value.trim();
    if (isGenerating || !text) return;

    isGenerating = true;
    inputEl.disabled = sendBtn.disabled = true;
    samplesEl.hidden = true;
    inputEl.value = "";
    const message = addMessage("user", text);
    const typing = addTyping();
    try {
      const reply = await ask(text);
      typing.remove();
      addMessage("octopus", reply);
    } catch (error) {
      console.error(error);
      releaseWorker();
      typing.remove();
      message.remove();
      inputEl.value = text;
      samplesEl.hidden = Boolean(logEl.childElementCount);
      statusEl.textContent = "The octopus couldn’t reply. Send your message again to retry.";
    } finally {
      isGenerating = false;
      inputEl.disabled = sendBtn.disabled = false;
      if (!panel.hidden) inputEl.focus();
      scheduleRelease();
    }
  }

  function addMessage(role, text) {
    const bubble = document.createElement("div");
    bubble.className = "guppy-chat__msg guppy-chat__msg--" + role;

    const body = document.createElement("div");
    body.className = "guppy-chat__msg-body";
    body.textContent = text;

    bubble.appendChild(body);
    logEl.appendChild(bubble);
    logEl.scrollTop = logEl.scrollHeight;
    return bubble;
  }

  function addTyping() {
    const typing = document.createElement("div");
    typing.className = "guppy-chat__typing";
    typing.textContent = "making bubbles...";
    logEl.appendChild(typing);
    logEl.scrollTop = logEl.scrollHeight;
    return typing;
  }
})();
