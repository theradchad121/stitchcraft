/* IndexedDB commits metadata and assets atomically; no removal of legacy storage. */
globalThis.StitchStudioStore = (() => {
  const NAME='stitchcraft.studio.v1', VERSION=2;
  let database;
  const request = r => new Promise((resolve,reject)=>{r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);});
  function ensureSchema(d) {
    if(!d.objectStoreNames.contains('records')){
      const records=d.createObjectStore('records',{keyPath:'id'});
      if(!records.indexNames.contains('kind'))records.createIndex('kind','kind');
    }else{
      const records=d.transaction('records').objectStore('records');
      if(!records.indexNames.contains('kind'))records.createIndex('kind','kind');
    }
    if(!d.objectStoreNames.contains('assets'))d.createObjectStore('assets',{keyPath:'id'});
    if(!d.objectStoreNames.contains('meta'))d.createObjectStore('meta',{keyPath:'id'});
  }
  async function open() {
    if(database)return database;
    database=await new Promise((resolve,reject)=>{
      const r=indexedDB.open(NAME,VERSION);
      r.onupgradeneeded=()=>{ensureSchema(r.result);};
      r.onsuccess=()=>{r.result.onversionchange=()=>r.result.close();resolve(r.result);};
      r.onerror=()=>reject(r.error);
      r.onblocked=()=>reject(Error('Close other StitchCraft tabs to upgrade storage.'));
    });return database;
  }
  async function all(kind) {const d=await open(),s=d.transaction('records').objectStore('records');return request(kind?s.index('kind').getAll(kind):s.getAll());}
  async function get(id,store='records'){const d=await open();return request(d.transaction(store).objectStore(store).get(id));}
  async function assetIds(){const d=await open();return request(d.transaction('assets').objectStore('assets').getAllKeys());}
  async function getMeta(id){return get(id,'meta');}
  async function writeMeta(mutate){
    const d=await open();
    return new Promise((resolve,reject)=>{
      const tx=d.transaction('meta','readwrite');
      tx.oncomplete=()=>resolve();tx.onerror=()=>reject(tx.error||Error('Metadata save failed.'));tx.onabort=()=>reject(tx.error||Error('Metadata save cancelled.'));
      try{mutate(tx.objectStore('meta'));}catch(e){tx.abort();reject(e);}
    });
  }
  async function setMeta(value){return writeMeta(store=>store.put(value));}
  async function removeMeta(id){return writeMeta(store=>store.delete(id));}
  async function commit(records=[],assets=[],deletes=[]) {
    const d=await open();
    return new Promise((resolve,reject)=>{
      const tx=d.transaction(['records','assets'],'readwrite');
      tx.oncomplete=()=>resolve();tx.onerror=()=>reject(tx.error||Error('Save failed.'));tx.onabort=()=>reject(tx.error||Error('Save cancelled.'));
      try{for(const r of records)tx.objectStore('records').put(r);for(const a of assets)tx.objectStore('assets').put(a);for(const id of deletes)tx.objectStore('records').delete(id);}catch(e){tx.abort();reject(e);}
    });
  }
  async function removeAssets(ids=[]) {
    if(!ids.length)return;
    const d=await open();
    return new Promise((resolve,reject)=>{
      const tx=d.transaction('assets','readwrite');
      tx.oncomplete=()=>resolve();tx.onerror=()=>reject(tx.error||Error('Cleanup failed.'));tx.onabort=()=>reject(tx.error||Error('Cleanup cancelled.'));
      try{for(const id of ids)tx.objectStore('assets').delete(id);}catch(e){tx.abort();reject(e);}
    });
  }
  async function hash(bytes){return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))).map(n=>n.toString(16).padStart(2,'0')).join('');}
  function legacyRaw(){const raw={};for(let i=0;i<localStorage.length;i++){const key=localStorage.key(i);if(key.startsWith('stitchcraft.'))raw[key]=localStorage.getItem(key);}return raw;}
  // Captured before classic initialization has an opportunity to normalize anything.
  let startupRaw, startupError;
  try{startupRaw=legacyRaw();}catch(e){startupError=e.message;startupRaw={};}
  async function archive(raw=startupRaw) {
    if(startupError)throw Error('Could not read legacy data: '+startupError);
    if(!Object.keys(raw).length)return null;
    const fingerprint=await hash(new TextEncoder().encode(JSON.stringify(raw))),id='legacy-'+fingerprint;
    const existing=await get(id);if(existing)return existing;
    const review=[],converted=[];let projects=0,palettes=0,progress=0,revisions=0;
    for(const [key,value] of Object.entries(raw)){
      try{const data=JSON.parse(value);converted.push({key,data});if(Array.isArray(data?.library)){projects+=data.library.length;progress+=data.library.reduce((n,p)=>n+(p.checked?.length||0),0);revisions+=data.library.reduce((n,p)=>n+(p.revisions?.length||0),0);palettes+=data.workspace?.palettes?.length||0;}}catch{review.push(key);}
    }
    const entry={id,kind:'migration',version:1,createdAt:new Date().toISOString(),raw,converted,report:{projects,palettes,progress,revisions,needsReview:review},fingerprint};
    await commit([entry]);const saved=await get(id);if(JSON.stringify(saved.raw)!==JSON.stringify(raw))throw Error('Legacy archive verification failed. Original storage is unchanged.');return saved;
  }
  async function backup(){const d=await open();const tx=d.transaction(['records','assets']);const [records,assets]=await Promise.all([request(tx.objectStore('records').getAll()),request(tx.objectStore('assets').getAll())]);return {format:'stitchcraft-studio',schemaVersion:1,exportedAt:new Date().toISOString(),records,assets,legacyRaw:legacyRaw()};}
  return {format:'stitchcraft-studio',version:VERSION,ensureSchema,open,all,get,assetIds,getMeta,setMeta,removeMeta,commit,removeAssets,hash,archive,backup,legacyRaw};
})();
