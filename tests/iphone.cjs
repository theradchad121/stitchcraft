const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),read=file=>fs.readFileSync(path.join(root,file));
const json=file=>JSON.parse(read(file));
function pngSize(file){const data=read(file);assert.equal(data.readUInt32BE(0),0x89504e47,'PNG signature: '+file);return data.readUInt32BE(16)+'x'+data.readUInt32BE(20);}
function worker(file,scope){
 const listeners={};let cache=null;
 const context={self:{registration:{scope},addEventListener:(type,handler)=>listeners[type]=handler,clients:{claim:async()=>{}},skipWaiting:async()=>{}},caches:{open:async()=>cache},URL,Request,Response,console};
 vm.createContext(context);vm.runInContext(read(file).toString('utf8'),context);
 return {listeners,setCache:value=>{cache=value;}};
}
async function navigate(test,url){
 let responsePromise=null,seen=null;
 test.setCache({match:async key=>{seen=key;return 'cached';}});
 test.listeners.fetch({request:{method:'GET',mode:'navigate',url},respondWith:promise=>{responsePromise=promise;}});
 assert.ok(responsePromise,'Navigation must be handled: '+url);
 assert.equal(await responsePromise,'cached');
 return seen;
}
(async()=>{
 const pwa=json('dist/manifest.webmanifest'),iphone=json('dist/iphone/manifest.webmanifest');
 assert.ok(pwa.icons.some(icon=>icon.src==='icon-192.png'&&icon.sizes==='192x192'&&icon.type==='image/png'),'PWA must list a 192 PNG icon');
 assert.ok(pwa.icons.some(icon=>icon.src==='icon-512.png'&&icon.sizes==='512x512'&&icon.type==='image/png'),'PWA must list a 512 PNG icon');
 assert.ok(pwa.icons.some(icon=>icon.src==='icon-512.png'&&icon.purpose==='maskable'),'PWA must list a maskable icon');
 assert.ok(iphone.icons.some(icon=>icon.purpose==='maskable'),'iPhone manifest must list a maskable icon');
 assert.equal(pngSize('dist/icon-192.png'),'192x192');
 assert.equal(pngSize('dist/icon-512.png'),'512x512');
 assert.equal(pngSize('dist/iphone/icon-192.png'),'192x192');
 assert.equal(pngSize('dist/iphone/icon-512.png'),'512x512');
 for(const file of ['index.html','sw.js','manifest.webmanifest','setup.html','mobile.js','icon-192.png','icon-512.png','.nojekyll'])assert.ok(fs.existsSync(path.join(root,'dist/iphone',file)),'iPhone file missing: '+file);
 const setup=read('dist/iphone/setup.html').toString('utf8'),shell=read('dist/iphone/index.html').toString('utf8'),mobile=read('dist/iphone/mobile.js').toString('utf8'),panel=read('src/iphone/panel.html').toString('utf8');
 assert.match(setup,/viewport-fit=cover/);
 assert.ok(setup.includes('The app is already online'),'setup guide must say the app is live');
 assert.ok(!setup.includes('Create a new repository named'),'setup guide must not ask users to create a repository');
 assert.ok(!setup.includes('StitchCraft-iPhone.zip'),'setup guide must not ask for a ZIP file');
 assert.ok(!setup.includes('Publish the prepared files'),'setup guide must not open with a publish step');
 assert.ok(setup.includes('Apply downloaded update'),'setup guide must explain the in-app update button');
 assert.ok(setup.includes('Backups &amp; recovery'),'setup guide must explain the backup path');
 assert.ok(setup.includes('iOS 16.4'),'setup guide must state the PDF and OCR version');
 assert.ok(setup.includes('Create or open a project, check a round, and open a photo if you added one'),'setup offline test must work on a fresh install');
 assert.ok(setup.includes('checks for a new version when it opens online'),'setup guide must describe the update check accurately');
 for(const inset of ['safe-area-inset-top','safe-area-inset-right','safe-area-inset-bottom','safe-area-inset-left'])assert.ok(setup.includes(inset),'setup safe area missing: '+inset);
 assert.match(shell,/viewport-fit=cover/);
 assert.ok(shell.includes('safe-area-inset-top')&&shell.includes('safe-area-inset-bottom'),'classic shell must keep safe-area padding');
 const page=read('dist/iphone/index.html').toString('utf8');
 for(const id of ['st-pdf-code','st-ocr-code']){const match=new RegExp('id="'+id+'">([^<]+)<').exec(page);assert.ok(match,id+' payload missing');const payload=JSON.parse(match[1]);for(const [key,value] of Object.entries(payload).filter(([name])=>name!=='encoding'))assert.equal(Buffer.from(value,'base64')[9],3,id+' '+key+' must use a stable gzip OS byte');}
 assert.ok(shell.includes('<a href="./setup.html">iPhone setup &amp; backup guide</a>'),'iPhone footer must link to the setup guide');
 assert.ok(!shell.includes('<a href="StitchCraft.html" download>'),'iPhone footer must not offer the desktop single-file download');
 assert.doesNotMatch(mobile,/querySelector\('footer a\[download\]'\)/,'mobile.js must not strip the app footer link');
 assert.ok(shell.includes("if(offlineDownload)offlineDownload.href=location.href.split('#')[0]"),'footer download update must tolerate a missing link');
 assert.match(mobile,/details\.open=false/,'install panel must start collapsed');
 assert.ok(mobile.includes('Offline status & updates'),'installed panel summary must change');
 assert.ok(panel.includes('Install, update &amp; protect your projects'),'install panel summary must be discoverable');
 assert.ok(mobile.includes("confirm('Apply the downloaded update and reload now?"),'update must ask first');
 assert.match(mobile,/Could not check for updates[^]*await checkOffline\(\)/,'failed update check must refresh offline status');
 assert.doesNotMatch(panel,/<details[^>]*\bopen\b/,'panel must not force open in markup');
 const pwaWorker=worker('dist/sw.js','https://example.test/stitchcraft/');
 const pwaIndex=await navigate(pwaWorker,'https://example.test/stitchcraft');
 assert.match(pwaIndex,/\/stitchcraft\/StitchCraft\.html\?build=/,'bare PWA path must load the cached index');
 const phoneWorker=worker('dist/iphone/sw.js','https://example.test/stitchcraft/');
 const phoneIndex=await navigate(phoneWorker,'https://example.test/stitchcraft');
 assert.equal(phoneIndex,'https://example.test/stitchcraft/index.html');
 console.log('PASS: iPhone panel, PNG icons, safe areas and bare-URL offline navigation');
})().catch(error=>{console.error(error);process.exit(1);});
