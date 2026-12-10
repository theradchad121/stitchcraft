// Persistence schema 2 keeps the library and active ID in one atomic storage write.
const STORE='stitchcraft.projects.v2', BUILDER='stitchcraft.builderDraft';
let workspace={palettes:[],trash:[],preferences:{fontSize:26},changedAt:null,lastBackupAt:null},lastBuilderBackup='';
const emptyPattern=$('pattern').innerHTML;
let storageHealthy=true,builderTimer,ready=false,readOnly=true,working=false;
const originalRender=renderGenerated,originalRestore=restoreGeneratedInputs;
function uid(){return platform.ids.next();}
function setDesignMode(mode){designMode=mode==='manual'?'manual':'prompt';$('design-mode').value=designMode;}
function errorHelp(error){const message=String(error.message||error);return /gauge|hook size/i.test(message)?'Gauge/settings: '+message+' Check the gauge and hook fields.':/not supported|not generated|choose|prompt|one .* at a time|dimensions/i.test(message)?'Design request: '+message+' Edit the prompt or select Use manual combination.':/compatib|unavailable|construction|join/i.test(message)?'Combination: '+message+' Review the selected trait, outfit, accessories, and construction.':'Generation could not finish: '+message;}
function validateRecordSchema(p){return legacyCodec.validateRecordSchema(p);}
function normalizeRecord(raw){return legacyCodec.normalizeRecord(raw);}
function titleOf(r){return projectService.title(r);}
function saveStore(next=library,active=current){
 if(readOnly)return false;
 try{projectService.writeStore(STORE,next,active,workspace);storageHealthy=true;$('storage-status').textContent='Projects save automatically in this browser. Export backups regularly.';return true;}
 catch{storageHealthy=false;$('storage-status').textContent='Storage unavailable or full. Changes are only in memory. Export backup before closing this page.';notify('Could not save to browser storage. Export backup from My patterns before closing.');return false;}
}
function persist(){if(readOnly||!current||current.legacy)return;current.updatedAt=platform.clock.iso();workspace.changedAt=current.updatedAt;library=projectService.upsert(library,current);saveStore();$('saved-count').textContent=library.length;$('save-button').textContent=storageHealthy?'Saved':'Retry save';refreshBackupStatus();};
function createPattern(prompt,opts=options(),sourceInput=prompt){
 if(readOnly)throw Error('This tab is read-only. Close the other StitchCraft tab, then reload to edit.');
 if(!sourceInput&&E.RETIRED_BASES?.[opts.type])throw Error('That base is retired for new manual designs. Choose an available base or load the saved project.');
 const p=E.generate(prompt,opts);
 current={schemaVersion:2,id:uid(),pattern:p,checked:[],edited:null,sourceInput,designMode,updatedAt:platform.clock.iso()};
 syncBuilderFromSpec(p.spec);$('prompt').value=sourceInput;$('error').hidden=true;persist();render();updateDesignPreview();saveBuilder();return p;
};
function restoreInputs(p,sourceInput=p.prompt){originalRestore(p,sourceInput);setDesignMode(current?.designMode||(sourceInput?'prompt':'manual'));};
function render(){
 renderProjectTools();renderStudio();
 for(const id of ['save-button','edit-button','download-button','print-button'])$(id).disabled=!current||((current.legacy||readOnly)&&['save-button','edit-button'].includes(id));
 if(!current){$('pattern').innerHTML=emptyPattern;return;}
 if(current.legacy){$('pattern').innerHTML='<div class="pattern-body"><h2>'+esc(titleOf(current))+'</h2><p class="warning">Legacy pattern — read/export only. '+esc(current.legacyReason)+'. Original data is retained in JSON backups.</p><pre class="edited-text">'+esc(patternText())+'</pre></div>';return;}
 const active=document.activeElement,focusId=active?.id,round=active?.dataset?.round,scrollY=window.scrollY;
 const details=[...$('pattern').querySelectorAll('details')].map(d=>d.open);
 originalRender();renderYarnReference();
 if(readOnly)$('pattern').querySelectorAll('input, #restore-generated').forEach(el=>el.disabled=true);
 renderWork();
 [...$('pattern').querySelectorAll('details')].forEach((d,i)=>{if(details[i]!==undefined)d.open=details[i];});
 const target=round?[...$('pattern').querySelectorAll('[data-round]')].find(el=>el.dataset.round===round):focusId?$(focusId):null;
 if(target)target.focus({preventScroll:true});window.scrollTo(0,scrollY);
 $('save-button').textContent=storageHealthy?'Saved':'Retry save';
};
function patternText(includeNotes=true){let text;if(current.edited)text='PERSONAL EDIT — NOT AUTOMATICALLY CHECKED; NOT CROCHET-TESTED\n\n'+String(current.edited);else{try{text=E.toText(current.pattern);}catch{text=JSON.stringify(current.pattern??current,null,2);}}if(current.legacy)text='LEGACY PATTERN — VALIDATION FAILED / UNCHECKED\n'+current.legacyReason+'\n\n'+text.replaceAll('Generated stitch arithmetic checked.','Current validation has not passed.');return (current.name?'PROJECT: '+titleOf(current)+'\n\n':'')+text+(current.pattern?.options?.yarnPalette?'\n\nYARN PALETTE\n'+yarnReference(current.pattern.options.yarnPalette):'')+(includeNotes&&current.notes?'\n\nPROJECT NOTES\n'+current.notes:'');};
function renderLibrary(){
 $('saved-count').textContent=library.length;refreshBackupStatus();$('undo-delete').hidden=!workspace.trash.length||readOnly;$('empty-trash').hidden=!workspace.trash.length||readOnly;
 const query=$('project-search').value.trim().toLowerCase(),matches=library.filter(r=>[titleOf(r),r.pattern?.title,r.notes].join(' ').toLowerCase().includes(query)&&($('library-filter').value==='all'||(r.projectStatus||'planned')===$('library-filter').value));$('library-results').textContent=matches.length+' of '+library.length+' projects';
 $('library-list').innerHTML=matches.length?matches.map(r=>'<div class="saved-item"><div><h3>'+esc(titleOf(r))+'</h3><p>'+ (r.legacy?'Legacy pattern — read/export only':r.checked.length+' steps completed')+'</p></div><div><button class="quiet" data-open="'+esc(r.id)+'">Open</button><button class="quiet" '+(readOnly?'disabled ':'')+'data-delete="'+esc(r.id)+'">Delete</button></div></div>').join(''):'<p>'+(library.length?'No matching projects.':'No projects yet. Create a pattern to begin.')+'</p>';
};
// Replace the original listener so deleting the active record cannot resurrect it.
const libraryList=$('library-list').cloneNode(false);$('library-list').replaceWith(libraryList);
libraryList.addEventListener('click',event=>{
 const button=event.target.closest('button');if(!button)return;
 const open=button.dataset.open,remove=button.dataset.delete;
 if(open){current=structuredClone(library.find(r=>r.id===open));if(!current.legacy){restoreInputs(current.pattern,current.sourceInput??current.pattern.prompt);saveBuilder();}render();saveStore();$('library-dialog').close();}
 if(!readOnly&&remove&&confirm('Delete this project? Export a JSON backup first if you want to keep it.')){const next=library.filter(r=>r.id!==remove),active=current?.id===remove?null:current,previousTrash=workspace.trash;workspace.trash=[{record:structuredClone(library.find(r=>r.id===remove)),deletedAt:platform.clock.iso()},...workspace.trash].slice(0,5);workspace.changedAt=platform.clock.iso();if(saveStore(next,active)){library=next;current=active;renderLibrary();render();}else workspace.trash=previousTrash;}
});
$('save-button').onclick=()=>{persist();render();};
$('print-button').onclick=()=>{if(current)window.print();};
function download(data,name,type){const url=URL.createObjectURL(new Blob([data],{type})),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
$('download-button').onclick=()=>{if(current)download(patternText(),titleOf(current).replace(/[^a-z0-9]+/gi,'-')+'.txt','text/plain;charset=utf-8');};
function snapshotBuilder(){const values={};document.querySelectorAll('#generator input[id]:not([type="file"]),#generator select[id],#prompt').forEach(el=>{if(el.id!=='catalog-search')values[el.id]=el.value;});return {schemaVersion:1,designMode,values,fleeceTexture:$('fleece-texture').checked,construction:constructionValue(),designColors:{...designColors},customColorParts:[...customColorParts]};}
function saveBuilder(){if(!ready||readOnly)return;clearTimeout(builderTimer);try{platform.storage.setItem(BUILDER,JSON.stringify(snapshotBuilder()));}catch{storageHealthy=false;$('storage-status').textContent='Builder settings could not be saved. Export backup before closing.';}}
function restoreBuilder(d){if(!d||d.schemaVersion!==1||!d.values||typeof d.values!=='object')return;setDesignMode(d.designMode);for(const [id,value]of Object.entries(d.values)){const el=$(id);if(el&&el.closest('#generator')&&typeof value==='string'&&['INPUT','SELECT','TEXTAREA'].includes(el.tagName)&&el.type!=='file'){if(el.tagName!=='SELECT'||[...el.options].some(o=>o.value===value))el.value=value;}}setDesignMode(d.designMode);$('fleece-texture').checked=Boolean(d.fleeceTexture);designColors=Object.fromEntries(Object.entries(d.designColors||{}).filter(([key,value])=>(E.PART_COLOR_KEYS||[]).includes(key)&&/^#[0-9a-f]{6}$/i.test(value)));customColorParts.clear();for(const key of Array.isArray(d.customColorParts)?d.customColorParts:[])if(designColors[key])customColorParts.add(key);const construction=['standard','limited-sew','no-sew'].includes(d.construction)?d.construction:'standard';for(const radio of document.querySelectorAll('[name="construction"]'))radio.checked=radio.value===construction;const legacySpec={type:$('base-builder').value,fantasy:$('fantasy-builder').value||null};syncLegacyControls(legacySpec);constrainBuilder();syncLegacyControls(legacySpec);updateConstructionStatus();updateDesignPreview();renderVisualizer();}
function scheduleBuilder(){clearTimeout(builderTimer);builderTimer=setTimeout(()=>{saveBuilder();$('preview-status').textContent=(designMode==='manual'?'Manual design':'Prompt design')+' preview updated.';},450);}
$('backup-export').onclick=()=>{workspace.lastBackupAt=platform.clock.iso();lastBuilderBackup=JSON.stringify(snapshotBuilder());workspace.lastBuilderBackup=lastBuilderBackup;const originalStorage={};for(const key of ['stitchcraft.library.v1','stitchcraft.current.v1']){try{originalStorage[key]=platform.storage.getItem(key);}catch{}}download(JSON.stringify({format:'stitchcraft-backup',schemaVersion:2,exportedAt:platform.clock.iso(),library,currentId:current?.id||null,builder:snapshotBuilder(),originalStorage,workspace},null,2),'StitchCraft-'+platform.clock.iso().slice(0,10)+'.stitchcraft.json','application/json');if(!readOnly)saveStore();refreshBackupStatus();};
$('backup-import').onclick=()=>$('backup-file').click();
const status=document.createElement('p');status.id='storage-status';status.className='hint';status.setAttribute('role','status');status.textContent='Projects save automatically in this browser. Export backups regularly.';document.querySelector('.workspace').before(status);
async function initializeApp(){
 setupGuidanceLayout();
 await acquireEditorLock();
 populateBuilder();populateCatalog();
try{
 const raw=platform.storage.getItem(STORE);
 if(raw){const state=JSON.parse(raw);if(state.schemaVersion!==2||!Array.isArray(state.library))throw Error('Unsupported project store.');workspace=normalizeWorkspace(state.workspace);lastBuilderBackup=workspace.lastBuilderBackup||'';library=state.library.map(normalizeRecord);current=library.find(r=>r.id===state.currentId)||null;}
 else{const old=platform.storage.getItem('stitchcraft.library.v1');if(old){try{const parsed=JSON.parse(old);library=(Array.isArray(parsed)?parsed:[{raw:parsed}]).map(normalizeRecord);}catch{library=[normalizeRecord({raw:old})];}}const oldCurrent=platform.storage.getItem('stitchcraft.current.v1');if(oldCurrent){try{current=normalizeRecord(JSON.parse(oldCurrent));}catch{current=normalizeRecord({raw:oldCurrent});}const i=library.findIndex(r=>r.id===current.id);if(i>=0)library[i]=current;else library.unshift(current);}}
}catch(error){library=[normalizeRecord({raw:(()=>{try{return platform.storage.getItem(STORE);}catch{return null;}})(),legacyReason:error.message})];status.textContent='Stored data needs recovery. Export a backup before making changes.';}
renderPalettes();if(current&&!current.legacy)restoreInputs(current.pattern,current.sourceInput??current.pattern.prompt);else syncBuilderFromPrompt();
restoreBuilder(load(BUILDER,null));updateConstructionStatus();updateDesignPreview();renderVisualizer();render();$('saved-count').textContent=library.length;ready=true;
$('design-mode').onchange=()=>switchDesignMode($('design-mode').value);
for(const event of ['input','change','click'])$('generator').addEventListener(event,scheduleBuilder);
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')saveBuilder();});window.addEventListener('pagehide',saveBuilder);
window.addEventListener('beforeunload',event=>{if(!storageHealthy){event.preventDefault();event.returnValue='';}});
$('offline-status').textContent='Self-contained offline HTML · No account required';
const offlineDownload=document.querySelector('footer a[download]');if(offlineDownload)offlineDownload.href=location.href.split('#')[0];const brand=document.querySelector('.brand');if(brand)brand.href='#';
 renderPalettes();renderStudio();refreshBackupStatus();applyReadOnly();restoreSectionPreferences();refreshCompatibility();scheduleDesignSummary();
}
// A single writer protects the whole local store, including builder drafts.
// Web Locks are browser-managed and released automatically when a tab closes.
async function acquireEditorLock(){
 if(!navigator.locks){readOnly=true;return;}
 await new Promise(resolve=>{navigator.locks.request('stitchcraft.projects.v2:editor',{ifAvailable:true},lock=>{readOnly=!lock;resolve();if(lock)return new Promise(release=>window.addEventListener('pagehide',release,{once:true}));}).catch(()=>{readOnly=true;resolve();});});
}
function applyReadOnly(){
 document.body.classList.toggle('read-only',readOnly);$('generator').inert=readOnly;$('backup-import').disabled=readOnly;$('undo-delete').disabled=readOnly;
 if(readOnly){status.textContent=navigator.locks?'Read-only tab. Another tab is editing this app. Close that tab, then reload here to edit.':'Read-only: this browser cannot coordinate safe local saves. Open this file in a current Edge, Chrome, or Firefox browser.';const reload=document.createElement('button');reload.className='quiet';reload.textContent='Reload to edit';reload.onclick=()=>location.reload();status.append(reload);}
}
window.addEventListener('pageshow',event=>{if(event.persisted)location.reload();});
function switchDesignMode(mode){setDesignMode(mode);if(designMode==='prompt')syncBuilderFromPrompt();updateDesignPreview();renderVisualizer();scheduleBuilder();}
