// One-off build tool. Commit the generated files so GitHub Pages only needs Jekyll.
const fs = require('node:fs/promises');
const path = require('node:path');
const sharp = require('sharp');
const root = path.resolve(__dirname, '../..');
const images = path.join(root, 'assets/images');
const out = path.join(images, 'web');
const recipes = [
  ['avatar.jpg', [160, 360, 540], 90],
  ['signature.png', [300], 95],
  ...['GaitSnippet', 'GaT', 'DPGait'].map(name => [name + '.png', [400, 800, 1200], 89]),
  ...['bnu', 'cugb', 'zju', 'fdu', 'uq'].map(name => [name + '.svg', [150], 94]),
  ...['GaitSnippet', 'GaT'].map(name => [name + '_poster.jpg', [2400], 90])
];

async function build() {
  await fs.mkdir(out, { recursive: true });
  const manifest = {};
  for (const [source, widths, quality] of recipes) {
    const input = path.join(images, source);
    const options = source.endsWith('.svg') ? { density: 180 } : {};
    const { width, height } = await sharp(input, options).metadata();
    const variants = [];
    for (const size of widths) {
      const file = path.parse(source).name + '-' + size + '.webp';
      const info = await sharp(input, options).resize({ width: size, withoutEnlargement: true })
        .webp({ quality, smartSubsample: true }).toFile(path.join(out, file));
      variants.push({ file, width: info.width });
      console.log(file, info.width, info.height, info.size);
    }
    manifest[source] = { width, height, variants };
  }
  await fs.writeFile(path.join(root, '_data/responsive_images.json'), JSON.stringify(manifest, null, 2) + '\n');
}
build().catch(error => { console.error(error); process.exitCode = 1; });
