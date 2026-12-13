// Run after Jekyll builds the site. Accept a separate production output directory.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const sharp = require('sharp');
const manifest = require('../../_data/responsive_images.json');
const output = process.argv[2] || path.resolve(__dirname, '../../_site');
const html = fs.readFileSync(path.join(output, 'index.html'), 'utf8');
const imagePath = file => path.join(output, 'assets/images', file);
const bytes = file => fs.statSync(imagePath(file)).size;

async function check() {
  for (const name of ['zoo', 'README.md', 'README.html']) {
    assert(!fs.existsSync(path.join(output, name)), name + ' should stay out of the site build');
  }
  for (const [, file] of html.matchAll(/href="(\/assets\/[^"?]+\.css)(?:\?[^"]*)?"/g)) {
    const stylesheet = path.join(output, file);
    const css = fs.readFileSync(stylesheet, 'utf8');
    for (const [, url] of css.matchAll(/url\(\s*["']?([^"'\s)]+)["']?\s*\)/g)) {
      if (/^(?:[a-z]+:|\/\/|#)/i.test(url)) continue;
      const base = url.startsWith('/') ? output : path.dirname(stylesheet);
      assert(fs.existsSync(path.join(base, url.split(/[?#]/)[0])), file + ' references ' + url);
    }
  }
  for (const [source, meta] of Object.entries(manifest)) {
    const original = await sharp(imagePath(source)).metadata();
    assert(Math.abs(original.width / original.height - meta.width / meta.height) < 0.02, source);
    for (const variant of meta.variants) {
      const file = 'web/' + variant.file;
      const img = await sharp(imagePath(file)).metadata();
      assert.equal(img.format, 'webp', file);
      assert.equal(img.width, variant.width, file);
      assert(Math.abs(img.height - img.width * meta.height / meta.width) <= 1, file);
      assert(bytes(file) < bytes(source), file + ' is larger than its original');
    }
  }
  for (const match of html.matchAll(/(?:src|href|data-screen|data-ocean)="(\/assets\/[^"?]+)[^"]*"/g)) {
    assert(fs.existsSync(path.join(output, match[1])), match[1]);
  }
  for (const file of ['js/guppy-worker.js', 'guppy/model.onnx', 'guppy/tokenizer.json']) {
    assert(fs.existsSync(path.join(output, 'assets', file)), file);
    assert(!html.includes(file), file + ' should load only on first message');
  }
  const posters = [...html.matchAll(/data-screen="([^"]+)"/g)];
  assert(posters.length > 0, 'Missing poster previews');
  const pictures = [...html.matchAll(/<picture\b[^>]*>([\s\S]*?)<\/picture>/g)];
  assert(pictures.length > 0, 'Missing responsive images');
  for (const [, picture] of pictures) {
    const source = picture.match(/<img src="[^"]*\/([^"/]+)"/)[1];
    for (const variant of manifest[source]?.variants || []) {
      assert(picture.includes(variant.file + ' ' + variant.width + 'w'), variant.file);
    }
  }
  const names = ['avatar.jpg', 'signature.png', 'GaitSnippet.png', 'GaT.png', 'DPGait.png'];
  const original = names.reduce((n, name) => n + bytes(name), 0);
  for (const scale of [1, 2, 3]) {
    const size = names.reduce((n, name) => {
      const variants = manifest[name].variants;
      const variant = variants[Math.min(scale, variants.length) - 1];
      return n + bytes('web/' + variant.file);
    }, 0);
    console.log(scale + 'x image set', size, 'bytes vs', original, '(' + (100 - 100 * size / original).toFixed(1) + '% smaller)');
  }
  console.log('Validated', pictures.length, 'pictures and', posters.length, 'poster previews.');
}
check().catch(error => { console.error(error); process.exitCode = 1; });
