const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),zlib=require('node:zlib'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'..'),src=path.join(root,'src'),manifest=JSON.parse(fs.readFileSync(path.join(src,'manifest.json')));
function read(file){const resolved=path.resolve(src,file);if(!resolved.startsWith(src+path.sep))throw Error('Source path leaves src');return fs.readFileSync(resolved,'utf8');}
let html=read('shell.html');
const studioPre=['studio/model.js','studio/format.js','studio/store.js','studio/payload.js','studio/pdf.js'].map(read).join('\n');
const studioPost=['studio/ui.js','studio/import.js','studio/ocr.js','studio/builder.js','studio/projects.js','studio/dashboard.js','studio/backup.js','studio/tools.js','studio/yarn-data.js','studio/yarn.js','studio/count-check.js','studio/pattern-card.js','studio/project-pace.js','studio/combine-lab.js','studio/single-parts.js','studio/preview-realism.js','studio/combine-preview.js','studio/create-guidance.js','studio/improvements.js','studio/followups.js','studio/beginner-coach.js','studio/project-extras.js','studio/custom-pattern.js','studio/bootstrap.js'].map(read).join('\n');
new vm.Script(studioPre);new vm.Script(studioPost);
const packed=file=>{const gzip=zlib.gzipSync(fs.readFileSync(file),{level:9});gzip[9]=3;return gzip.toString('base64');};
const pdf={encoding:'gzip',main:packed(path.join(root,'vendor/pdfjs/pdf.min.mjs')),worker:packed(path.join(root,'vendor/pdfjs/pdf.worker.min.mjs'))};
const before=`<!-- STUDIO PRE START --><script id="st-studio-data">${studioPre}</script><!-- STUDIO PRE END -->`;
const ocr={encoding:'gzip',...Object.fromEntries([['main','tesseract.min.js'],['worker','worker.min.js'],['core','core.wasm.js'],['english','eng.traineddata']].map(([key,file])=>[key,packed(path.join(root,'vendor/ocr',file))]))};
const packageJson=JSON.parse(fs.readFileSync(path.join(root,'package.json'),'utf8'));
const digest=crypto.createHash('sha256');
for(const part of [fs.readFileSync(__filename),fs.readFileSync(path.join(root,'package.json')),read('shell.html'),studioPre,studioPost,read('studio/studio.css'),...manifest.styles.map(read),...manifest.engine.map(read),...manifest.ui.map(read),fs.readFileSync(path.join(src,'pwa/sw.js')),fs.readFileSync(path.join(src,'pwa/manifest.webmanifest')),fs.readFileSync(path.join(src,'pwa/icon.svg')),fs.readFileSync(path.join(src,'pwa/icon-192.png')),fs.readFileSync(path.join(src,'pwa/icon-512.png')),JSON.stringify(pdf),JSON.stringify(ocr)]){digest.update(part);digest.update('\0');}
const buildInfo={id:digest.digest('hex').slice(0,16),version:packageJson.version};
const after=`<!-- STUDIO POST START --><script>globalThis.STITCHCRAFT_BUILD=${JSON.stringify(buildInfo)}</script><style>${read('studio/studio.css')}</style><script type="application/json" id="st-pdf-code">${JSON.stringify(pdf)}</script><script type="application/json" id="st-ocr-code">${JSON.stringify(ocr)}</script><script id="st-studio-app">${studioPost}</script><!-- STUDIO POST END -->`;
html=html.replace('<script>@@STITCHCRAFT_UI@@',()=>before+'<script>@@STITCHCRAFT_UI@@').replace('</body>',()=>after+'</body>');
for(const group of ['engine','ui']){const code=manifest[group].map(read).join('');new vm.Script(code,{filename:group+'.js'});html=html.replace(`@@STITCHCRAFT_${group.toUpperCase()}@@`,()=>code);}
manifest.styles.forEach((file,i)=>{html=html.replace(`@@STITCHCRAFT_STYLE_${i+1}@@`,()=>read(file));});
if(/@@STITCHCRAFT_/.test(html))throw Error('Unresolved build marker');
fs.mkdirSync(path.join(root,'dist'),{recursive:true});fs.writeFileSync(path.join(root,'dist/StitchCraft.html'),html);
for(const file of ['manifest.webmanifest','icon.svg','icon-192.png','icon-512.png'])fs.copyFileSync(path.join(src,'pwa',file),path.join(root,'dist',file));
const worker=fs.readFileSync(path.join(src,'pwa/sw.js'),'utf8').replaceAll('@@STITCHCRAFT_BUILD@@',buildInfo.id);
if(/@@STITCHCRAFT_/.test(worker))throw Error('Unresolved service worker marker');
fs.writeFileSync(path.join(root,'dist/sw.js'),worker);
console.log(`Built dist/StitchCraft.html (${(Buffer.byteLength(html)/1048576).toFixed(1)} MB; offline, self-contained; PWA files copied).`);
