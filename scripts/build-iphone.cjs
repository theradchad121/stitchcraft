'use strict';
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const root = path.resolve(__dirname, '..');
const source = path.join(root, 'dist', 'StitchCraft.html');
const iphone = path.join(root, 'src', 'iphone');
const outIndex = process.argv.indexOf('--out');
const inlineOut = process.argv.find(value => value.startsWith('--out='));
const out = path.resolve(root, inlineOut ? inlineOut.slice('--out='.length) : outIndex >= 0 ? process.argv[outIndex + 1] : process.env.STITCHCRAFT_IPHONE_OUT || path.join('dist', 'iphone'));
if (!fs.existsSync(source)) throw Error('dist/StitchCraft.html is missing. Run node scripts/build.cjs first.');
if (!out) throw Error('No output directory was provided.');
const read = file => fs.readFileSync(path.join(iphone, file));
const text = file => read(file).toString('utf8');

let html = fs.readFileSync(source, 'utf8');
const viewport = '<meta name="viewport" content="width=device-width,initial-scale=1">';
if (!html.includes(viewport)) throw Error('The desktop build no longer has the expected viewport meta tag.');
html = html.replace(viewport, '<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">');

const desktopDownload = '<a href="StitchCraft.html" download>Download offline app</a>';
const guideLink = '<a href="./setup.html">iPhone setup &amp; backup guide</a>';
if (html.split(desktopDownload).length !== 2) throw Error('The desktop build no longer has one expected footer download link.');
html = html.replace(desktopDownload, guideLink);

const headClose = html.indexOf('</head>');
if (headClose < 0) throw Error('The desktop build has no closing head tag.');
html = html.slice(0, headClose) + '\n' + text('head.html') + html.slice(headClose);

const headerClose = html.indexOf('</header>');
if (headerClose < 0) throw Error('The desktop build has no topbar header to anchor the install panel.');
html = html.slice(0, headerClose) + '</header>\n' + text('panel.html') + html.slice(headerClose + '</header>'.length);

const bodyClose = html.lastIndexOf('</body>');
if (bodyClose < 0) throw Error('The desktop build has no final body close.');
const shell = '\n<style id="iphone-shell">\n' + text('iphone.css').trimEnd() + '\n</style>\n<script src="./mobile.js" defer></script>';
html = html.slice(0, bodyClose) + shell + html.slice(bodyClose);

if ((html.match(/id="phone-install"/g) || []).length !== 1) throw Error('Expected exactly one iPhone install panel.');
if ((html.match(/<link rel="manifest"/g) || []).length !== 1) throw Error('Expected exactly one manifest link.');
if (!html.includes('<script src="./mobile.js" defer></script>')) throw Error('Mobile script injection failed.');
if (html.includes(desktopDownload)) throw Error('The iPhone build must not offer the desktop single-file download.');
if (!html.includes('footer')) throw Error('The iPhone build lost its footer.');
if (/@@STITCHCRAFT_/.test(html)) throw Error('Unresolved build marker in the iPhone index.');

const assets = [
  ['index.html', Buffer.from(html)],
  ['mobile.js', read('mobile.js')],
  ['manifest.webmanifest', read('manifest.webmanifest')],
  ['icon-180.png', read('icon-180.png')],
  ['icon-192.png', read('icon-192.png')],
  ['icon-512.png', read('icon-512.png')],
  ['setup.html', read('setup.html')],
  ['.nojekyll', Buffer.alloc(0)]
];
fs.mkdirSync(out, { recursive: true });
for (const [file, data] of assets) fs.writeFileSync(path.join(out, file), data);

const digest = crypto.createHash('sha256');
for (const [file] of assets) {
  digest.update(file);
  digest.update('\0');
  digest.update(fs.readFileSync(path.join(out, file)));
  digest.update('\0');
}
const build = digest.digest('hex').slice(0, 16);
const worker = text('sw.js')
  .replaceAll('@@STITCHCRAFT_IPHONE_BUILD@@', build)
  .replace('@@STITCHCRAFT_IPHONE_FILES@@', JSON.stringify(assets.map(([file]) => './' + file)));
if (/@@STITCHCRAFT_/.test(worker)) throw Error('Unresolved build marker in the iPhone worker.');
fs.writeFileSync(path.join(out, 'sw.js'), worker);

console.log(`Built GitHub Pages iPhone bundle (${(Buffer.byteLength(html) / 1048576).toFixed(1)} MB; ${assets.length} shell files; worker cache ${build}; ${path.relative(root, out) || '.'}).`);
