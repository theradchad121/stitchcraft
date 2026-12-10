/* Offline shell for the served StitchCraft build. The single-file app does not
   depend on this cache; it only improves repeat visits when served over HTTP.
   The build id versions the cache and the index URL so a new build cannot be
   masked by the previous worker's cache. */
'use strict';
const BUILD='@@STITCHCRAFT_BUILD@@';
const scope=new URL(self.registration.scope);
const PREFIX='stitchcraft-studio:'+scope.href+':';
const LEGACY_CACHE='stitchcraft-studio-v1';
const CACHE=PREFIX+BUILD;
const versioned=path=>new URL(path,scope);
const INDEX=versioned('./StitchCraft.html?build='+encodeURIComponent(BUILD)).href;
const MANIFEST=versioned('./manifest.webmanifest?build='+encodeURIComponent(BUILD)).href;
const ICON=versioned('./icon.svg?build='+encodeURIComponent(BUILD)).href;
const ICON192=versioned('./icon-192.png?build='+encodeURIComponent(BUILD)).href;
const ICON512=versioned('./icon-512.png?build='+encodeURIComponent(BUILD)).href;
const SHELL=[INDEX,MANIFEST,ICON,ICON192,ICON512];
const ASSETS=new Map([
  [versioned('./StitchCraft.html').pathname,INDEX],
  [versioned('./manifest.webmanifest').pathname,MANIFEST],
  [versioned('./icon.svg').pathname,ICON],
  [versioned('./icon-192.png').pathname,ICON192],
  [versioned('./icon-512.png').pathname,ICON512]
]);
self.addEventListener('install',event=>{event.waitUntil((async()=>{const cache=await caches.open(CACHE);try{await cache.addAll(SHELL.map(url=>new Request(url,{cache:'reload'})));}catch(error){await caches.delete(CACHE);throw error;}await self.skipWaiting();})());});
self.addEventListener('activate',event=>{event.waitUntil((async()=>{const names=await caches.keys();await Promise.all(names.filter(name=>name!==CACHE&&(name.startsWith(PREFIX)||name===LEGACY_CACHE)).map(name=>caches.delete(name)));await self.clients.claim();})());});
self.addEventListener('fetch',event=>{
  if(event.request.method!=='GET')return;
  const url=new URL(event.request.url),path=url.pathname.replace(/\/+$/,'')||'/',root=scope.pathname.replace(/\/+$/,'')||'/';
  if(url.origin!==scope.origin||!path.startsWith(root||'/'))return;
  const target=event.request.mode==='navigate'&&(path===root||path===root+'/index.html')?INDEX:ASSETS.get(url.pathname);
  if(!target)return;
  event.respondWith((async()=>{
    const cache=await caches.open(CACHE);
    const saved=await cache.match(target);
    if(saved)return saved;
    try{
      const response=await fetch(new Request(target,{cache:'no-cache'}));
      if(response.ok)await cache.put(target,response.clone());
      return response;
    }catch(error){
      if(event.request.mode==='navigate'){const fallback=await cache.match(INDEX);if(fallback)return fallback;}
      throw error;
    }
  })());
});
