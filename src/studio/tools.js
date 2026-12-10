(() => {
  const S=StitchStudio,{M,D,$,esc,button,input,area,select,list,find,save,notify,dialog}=S;
  const errors=[];
  addEventListener('error',event=>{errors.push({at:M.stamp(),message:event.message,source:event.filename,line:event.lineno});if(errors.length>20)errors.shift();});
  addEventListener('unhandledrejection',event=>{errors.push({at:M.stamp(),message:String(event.reason?.message||event.reason)});if(errors.length>20)errors.shift();});

  async function versionHistory(id){
    const part=find(id);if(!part)throw Error('That part is no longer in the library.');
    const versions=part.versions||[];
    if(!versions.length){await dialog('Version history',`<p>No earlier versions yet. A version is kept each time you edit <strong>${esc(part.name)}</strong> after this update.</p>`,[['Close','cancel']]);return;}
    const choices=versions.map((v,i)=>[String(i),`v${v.version} · ${new Date(v.at).toLocaleString()}`]).reverse();
    const {answer,data}=await dialog('Part version history',`<p>Current version ${part.version||1}. Earlier versions keep their instructions, notes and materials.</p>${select('Version','version',choices,choices[0][0])}`,[['View changes','diff'],['Restore selected','restore'],['Cancel','cancel']]);
    if(answer==='cancel')return;
    const index=Number(data.get('version')),version=versions[index];
    if(!version)throw Error('That version is unavailable.');
    if(answer==='restore'){
      await save([M.restoreVersion(part,index)]);notify('Version restored. The version you replaced was kept.');S.render();return;
    }
    const diff=M.lineDiff(version.instructions,part.instructions);
    const body=`<p>Current instructions compared with v${version.version}. Removed lines are marked −, added lines +.</p><pre class="st-diff">${diff.map(row=>`<span class="st-diff-${row.type}">${esc((row.type==='remove'?'− ':row.type==='add'?'+ ':'  ')+row.text)}</span>`).join('\n')}</pre>`;
    const next=await dialog('Compare instructions',body,[['Restore this version','restore'],['Close','cancel']]);
    if(next.answer==='restore'){await save([M.restoreVersion(part,index)]);notify('Version restored. The version you replaced was kept.');S.render();}
  }

  async function gaugePlan(){
    const p=find(S.projectId);if(!p)throw Error('Open a project first.');
    const current=p.gaugePlan||{};
    const {answer,data}=await S.formDialog({title:'Gauge and size plan',body:`<p>Enter the gauge the pattern expects and the gauge you get. Add finished dimensions if you want a size target. Targets are a starting point, not rewritten instructions.</p>${select('Project size','projectSize',[['','Not set'],['small','Small'],['medium','Medium'],['large','Large']],p.size||'')}${input('Pattern stitches / 10 cm','patternGauge',current.patternGauge||20,'number')}${input('Pattern rows / 10 cm','patternRowGauge',current.patternRowGauge||22,'number')}${input('Your stitches / 10 cm','yourGauge',current.yourGauge||20,'number')}${input('Your rows / 10 cm','yourRowGauge',current.yourRowGauge||22,'number')}${input('Pattern finished width (cm, optional)','patternWidthCm',current.patternWidthCm||'','number')}${input('Pattern finished height (cm, optional)','patternHeightCm',current.patternHeightCm||'','number')}${input('Desired width (cm, optional)','desiredWidthCm',current.desiredWidthCm||'','number')}${input('Desired height (cm, optional)','desiredHeightCm',current.desiredHeightCm||'','number')}`,validate(data){for(const key of ['patternGauge','patternRowGauge','yourGauge','yourRowGauge'])if(!(Number(data.get(key))>0))return 'Gauges must be greater than zero.';for(const key of ['patternWidthCm','patternHeightCm','desiredWidthCm','desiredHeightCm'])if(data.get(key)&&!(Number(data.get(key))>0))return 'Dimensions must be empty or greater than zero.';for(const key of ['patternWidthCm','patternHeightCm']){const desired=key==='patternWidthCm'?'desiredWidthCm':'desiredHeightCm';if(data.get(desired)&&!data.get(key))return 'Enter the original pattern dimension before setting a desired size.';}return '';}});
    if(answer!=='save')return;
    const plan=M.scalePlan(data),size=['small','medium','large'].includes(data.get('projectSize'))?data.get('projectSize'):'';
    await save([{...p,gaugePlan:plan,size,updatedAt:M.stamp()}]);
    S.render();notify('Gauge plan saved with this project.');
    await dialog('Your gauge plan',`<p>Stitch factor ${plan.stitchFactor.toFixed(2)} · row factor ${plan.rowFactor.toFixed(2)}${plan.countFactor!==plan.stitchFactor?` · resize count factor ${plan.countFactor.toFixed(2)}`:''}</p><p>${plan.targetStitches?`Target about <strong>${plan.targetStitches} stitches</strong> across ${plan.desiredWidthCm} cm. `:''}${plan.targetRows?`Target about <strong>${plan.targetRows} rows</strong> over ${plan.desiredHeightCm} cm.`:'Add a width or height for stitch and row targets.'}</p><p>${esc(plan.notes.join(' '))}</p><p class="st-muted">Use <strong>Resize guide</strong> on the project to see a suggested total for every round with a written count.</p>`,[['Close','cancel']]);
  }

  async function resizeGuide(){
    const p=find(S.projectId);if(!p)throw Error('Open a project first.');
    if(!p.gaugePlan){notify('Save a gauge plan first; the resize guide uses its factors.');return gaugePlan();}
    const report=M.resizeReport(p.sections,p.gaugePlan);
    const factor=report.countFactor.toFixed(2);
    const rows=report.rows.slice(0,160);
    const body=`<p>At your gauge and desired size, written totals scale by <strong>${factor}×</strong>. These are planning targets, not edited instructions: move increases and decreases evenly and try the piece on as you work.</p>${rows.length?`<div class="st-table-wrap"><table class="st-table"><thead><tr><th>Part</th><th>Instruction</th><th>Written</th><th>Suggested</th></tr></thead><tbody>${rows.map(row=>`<tr><td>${esc(row.part)}</td><td>${esc(row.text)}</td><td>${row.original}</td><td><strong>${row.suggested}</strong></td></tr>`).join('')}</tbody></table></div>${report.rows.length>rows.length?`<p class="st-muted">Showing the first ${rows.length} of ${report.rows.length} counted rows.</p>`:''}`:'<p>No written stitch totals were found in this project. Add a total at the end of a round, such as <code>(18)</code>, to use the resize guide.</p>'}<p>About <strong>${report.originalRows}</strong> written steps become roughly <strong>${report.estimatedRows}</strong> steps at the row-gauge factor. ${esc(report.notes.join(' '))}</p>`;
    await dialog('Gauge-aware resize guide',body,[['Close','cancel']]);
  }

  async function materialsList(){
    const p=find(S.projectId);if(!p)throw Error('Open a project first.');
    const plan=M.materials(p.buildSnapshot,list('source'));
    const body=plan.items.length?`${plan.warnings.map(w=>`<p class="st-warning">${esc(w)}</p>`).join('')}<table class="st-table"><thead><tr><th>Yarn / material</th><th>Part quantity</th><th>Colors</th><th>Parts</th></tr></thead><tbody>${plan.items.map(item=>`<tr><td>${esc(item.name)}</td><td>${item.quantity}</td><td>${esc(item.colors.join(', ')||'—')}</td><td>${esc(item.parts.join(', ')||'—')}</td></tr>`).join('')}</tbody></table><p class="st-muted">Quantities count pattern parts, not skeins. Check yardage on the label.</p>`:'<p>No yarn information is saved on these parts. Add it while editing a part, or use the layer yarn notes in Mix & Build.</p>';
    await dialog('Materials for '+p.name,body,[['Close','cancel']]);
  }

  async function pdfProject(){
    const p=find(S.projectId);if(!p)throw Error('Open a project first.');
    const blob=StitchStudioPDF.pattern(p);
    S.download(blob,p.name.replace(/[^a-z0-9 _-]/gi,'')+'.pdf');
    notify('Direct PDF exported. It contains the combined pattern and review notice.');
  }

  async function sampleProject(){
    const source=M.record('source',{name:'StitchCraft sample · Pip the pocket pal',filename:'Built-in sample',sourceType:'generated',rawText:'',pages:[],importedAt:M.stamp(),reviewState:'sample'});
    const head=M.component({name:'Head',category:'Head',quantity:1,sourceId:source.id,sourceName:source.name,tags:['sample'],materials:'DK cream yarn; 3.5 mm hook',instructions:'Rnd 1: Start 6 sc in a magic loop (6)\nRnd 2: 6 inc (12)\nRnd 3: [1 sc, inc] x 6 (18)\nRnd 4: 18 sc (18)\nRnd 5: [1 sc, dec] x 6 (12)\nStuff lightly.\nFasten off, leaving a tail.',assembly:'Sew the head to the body after both are closed.'});
    const body=M.component({name:'Body',category:'Body',quantity:1,sourceId:source.id,sourceName:source.name,tags:['sample'],materials:'DK lilac yarn; 3.5 mm hook',instructions:'Rnd 1: Start 6 sc in a magic loop (6)\nRnd 2: 6 inc (12)\nRnd 3: [1 sc, inc] x 6 (18)\nRnd 4: 18 sc (18)\nRnd 5: 18 sc (18)\nRnd 6: [1 sc, dec] x 6 (12)\nStuff firmly.\nRnd 7: 6 dec (6)\nFasten off.',assembly:'Attach the head with the cast-on opening centered at the front.'});
    const h=M.layer(head,0),b=M.layer(body,1),build=M.record('build',{name:'Pip the pocket pal',layers:[h,b],instructionOrder:[h.id,b.id],assembly:'Make the body first. Position the head so the face sits above the body seam. Pin before sewing.'});
    const p=M.project(build,[source]);p.name='Pip the pocket pal (sample)';p.status='planned';
    await save([source,head,body,build,p]);S.projectId=p.id;S.switchView('projects');notify('Sample project loaded. It is a real editable project and does not change your library.');
  }

  let wakeLock=null;
  async function releaseWake(){try{await wakeLock?.release();}catch{}wakeLock=null;}
  async function workingMode(){
    const on=document.body.classList.toggle('st-working');
    if(!on){await releaseWake();notify('Working mode off.');return;}
    if('wakeLock' in navigator){try{wakeLock=await navigator.wakeLock.request('screen');wakeLock.addEventListener('release',()=>{wakeLock=null;});}catch(e){notify('Working mode is on. Screen wake lock was unavailable: '+e.message);return;}}
    else notify('Working mode is on. This browser has no screen wake lock; keep the screen awake yourself.');
    notify('Working mode on. N/P next or previous, C complete, G gauge, M materials, H help.');
  }
  async function techniqueHelp(){
    await dialog('Technique help',`<details open><summary>Magic ring</summary><p>Wrap the yarn twice, work the first round into the ring, then pull the tail to close. Keep the ring loose enough that the first round is not distorted.</p></details><details><summary>Invisible decrease</summary><p>Work two stitches together through their front loops. It is less visible than a standard decrease on the outside of amigurumi.</p></details><details><summary>Gauge</summary><p>Make a swatch in the stitch pattern, wash or steam it as the finished item will be treated, then measure the middle 10 cm. Change hook size and measure again rather than forcing the numbers.</p></details><details><summary>Assembly</summary><p>Pin parts first, check the silhouette from the front and side, then sew with a matching yarn. A visual collage does not prove that two parts have compatible stitch counts.</p></details><details><summary>Keyboard in Working mode</summary><p>N next · P previous · C complete · G gauge plan · M materials · H this help.</p></details>`,[['Close','cancel']]);
  }
  document.addEventListener('keydown',event=>{
    if(S.view!=='projects'||!S.projectId||document.querySelector('dialog[open]'))return;
    if(event.target.closest('input,textarea,select,[contenteditable]'))return;
    const action={n:'next-step',p:'previous-step',c:'complete-step',g:'gauge-plan',m:'materials-list',h:'technique-help',w:'working-mode'}[event.key.toLowerCase()];
    if(action){event.preventDefault();S.run(()=>S.actions[action]?.());}
  });
  function leaveWorking(){if(document.body.classList.contains('st-working')){document.body.classList.remove('st-working');releaseWake();notify('Working mode off.');}}
  const previousSwitch=S.switchView;S.switchView=function(view){if(view!=='projects')leaveWorking();return previousSwitch(view);};
  document.addEventListener('click',e=>{const nav=e.target.closest('#st-nav [data-view]');if(nav&&nav.dataset.view!=='projects')leaveWorking();});
  document.addEventListener('visibilitychange',async()=>{if(document.visibilityState==='visible'&&document.body.classList.contains('st-working')&&!wakeLock&&'wakeLock' in navigator){try{wakeLock=await navigator.wakeLock.request('screen');}catch{}}});

  const capabilities=()=>[
    ['IndexedDB',typeof indexedDB!=='undefined','Studio records and images'],
    ['Web Crypto',typeof globalThis.crypto?.subtle!=='undefined','Backup and file integrity checks'],
    ['File System Access','showDirectoryPicker' in globalThis,'Automatic folder backups'],
    ['Screen Wake Lock','wakeLock' in navigator,'Working mode can keep the screen awake'],
    ['Dialog element',typeof HTMLDialogElement!=='undefined','Studio dialogs'],
    ['Canvas image encoding',typeof HTMLCanvasElement!=='undefined'&&'toBlob' in HTMLCanvasElement.prototype,'Crops and photos'],
    ['createImageBitmap',typeof createImageBitmap==='function','Image import and previews'],
    ['structuredClone',typeof structuredClone==='function','Frozen part and project snapshots'],
    ['Local storage',typeof localStorage!=='undefined','Original guided-pattern data']
  ];
  function capabilityRows(){return `<ul class="st-capabilities">${capabilities().map(([name,ok,why])=>`<li class="${ok?'st-ok':'st-missing'}">${ok?'✓':'✕'} <strong>${esc(name)}</strong> · ${esc(why)}</li>`).join('')}</ul>`;}
  async function browserCheck(){
    await dialog('Browser capability check',`${capabilityRows()}<p class="st-warning">This checks features in this browser only. It is not certification: load the offline HTML in each browser you use and run a real import, export, backup and project before relying on it.</p><p class="st-muted">Local testing here: ${esc(navigator.userAgent)}</p>`,[['Close','cancel']]);
  }

  function assetReferences(records){
    const ids=new Set(),keys=new Set(['assetId','imageId','thumbnailId']);
    const walk=value=>{if(!value||typeof value!=='object')return;if(Array.isArray(value)){value.forEach(walk);return;}for(const [key,item] of Object.entries(value)){if(keys.has(key)&&typeof item==='string')ids.add(item);else if(item&&typeof item==='object')walk(item);}};
    records.forEach(walk);return ids;
  }
  async function healthReport(){
    const assets=new Set(await D.assetIds()),referenced=assetReferences(S.records),recordRefs=M.references(S.records);
    const missing=[...referenced].filter(id=>!assets.has(id)),orphans=[...assets].filter(id=>!referenced.has(id)),trash=S.records.filter(r=>r.deletedAt);
    let structural='OK';
    try{S.validateBackup(await D.backup());}catch(e){structural=e.message;}
    return {assets:assets.size,referenced:referenced.size,missing,orphans,trash:trash.length,structural,recordReferences:recordRefs.size};
  }
  async function healthCheck(){
    const report=await healthReport();
    await dialog('Library health',`<p>${report.structural==='OK'?'✓ Backup structure validates.':'✕ '+esc(report.structural)}</p><p>${report.assets} stored files · ${report.referenced} referenced · ${report.orphans.length} unreferenced · ${report.missing.length} missing.</p>${report.missing.length?`<p class="st-warning">Missing files: ${esc(report.missing.slice(0,12).join(', '))}${report.missing.length>12?'…':''}. Restore a complete backup if crops or sources are unavailable.</p>`:''}<p>${report.trash} deleted item${report.trash===1?'':'s'} in trash.</p><p class="st-muted">Unreferenced files can be left alone; they may belong to an older build snapshot and are only removed when you choose cleanup.</p>`,[['Close','cancel']]);
  }
  async function cleanup(){
    const report=await healthReport();
    if(!report.orphans.length){notify('No unreferenced image or source files to clean.');return;}
    const {answer}=await dialog('Remove unreferenced files?',`<p>Permanently remove ${report.orphans.length} stored file${report.orphans.length===1?'':'s'} that no current part, source, build or project references. Projects and parts are not changed. Export a full backup first if you may need these files.</p>`,[['Remove files','save'],['Cancel','cancel']]);
    if(answer!=='save')return;await D.removeAssets(report.orphans);notify('Removed '+report.orphans.length+' unreferenced file'+(report.orphans.length===1?'':'s')+'.');S.render();
  }
  async function purgeTrash(){
    const trash=S.records.filter(r=>r.deletedAt);
    if(!trash.length){notify('The trash is empty.');return;}
    const {answer}=await dialog('Permanently delete trash?',`<p>Permanently delete ${trash.length} item${trash.length===1?'':'s'}. This cannot be undone. Export a full backup first if you may want them later.</p>`,[['Delete permanently','save'],['Cancel','cancel']]);
    if(answer!=='save')return;await D.commit([],[],trash.map(r=>r.id));await S.refresh();notify('Trash emptied.');S.render();
  }

  async function diagnostics(){
    let storage=null;try{storage=await navigator.storage?.estimate?.();}catch{}
    const data={app:'StitchCraft Studio',build:globalThis.STITCHCRAFT_BUILD||{id:'dev'},at:M.stamp(),userAgent:navigator.userAgent,language:navigator.language,capabilities:Object.fromEntries(capabilities().map(([name,ok])=>[name,ok])),counts:{parts:list('component').length,sources:list('source').length,builds:list('build').length,projects:list('project').length},storage,health:await healthReport(),recentErrors:errors};
    S.download(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}),'StitchCraft-diagnostics-'+new Date().toISOString().slice(0,10)+'.json');notify('Diagnostics exported. Review before sharing; it contains no pattern text or original files.');
  }

  let autoTimer;
  async function autoConfig(){try{return await D.getMeta('auto-backup');}catch{return null;}}
  async function chooseAutoBackup(){
    if(!('showDirectoryPicker' in globalThis))throw Error('This browser cannot write to a folder automatically. Use Export full backup instead.');
    const handle=await showDirectoryPicker({id:'stitchcraft-backups',mode:'readwrite'});
    try{await D.setMeta({id:'auto-backup',handle,chosenAt:M.stamp(),lastAt:null,lastName:null});}catch(e){throw Error('This browser could not retain the folder permission: '+e.message);}
    notify('Automatic metadata backup folder selected. A snapshot is written after changes, when the browser permits it.');
    S.afterSettingsRender?.();
  }
  async function writeAuto(config){
    const handle=config?.handle;if(!handle)throw Error('Choose an automatic backup folder first.');
    let permission=await handle.queryPermission({mode:'readwrite'});
    if(permission!=='granted')permission=await handle.requestPermission({mode:'readwrite'});
    if(permission!=='granted')throw Error('Folder permission was not granted. Choose the folder again.');
    const data={format:'stitchcraft-studio-auto',schemaVersion:1,generatedAt:M.stamp(),note:'Metadata-only automatic snapshot. Use Export full backup for original files, images and complete recovery.',records:await D.all(),assetIds:await D.assetIds(),legacyRaw:D.legacyRaw()};
    const json=JSON.stringify(data,null,2),name='StitchCraft-auto-'+new Date().toISOString().replace(/[:.]/g,'-')+'.json';
    for(const [file,text] of [[name,json],['StitchCraft-auto-latest.json',json]]){const fh=await handle.getFileHandle(file,{create:true}),writable=await fh.createWritable();await writable.write(text);await writable.close();}
    await D.setMeta({...config,lastAt:M.stamp(),lastName:name});return name;
  }
  async function autoBackupNow(){
    const config=await autoConfig();if(!config?.handle)throw Error('Choose an automatic backup folder in Backups & recovery first.');
    const name=await writeAuto(config);notify('Automatic metadata backup written: '+name);S.afterSettingsRender?.();
  }
  function scheduleAuto(){
    if(!globalThis.StitchStudio?.afterSave)return;
    clearTimeout(autoTimer);autoTimer=setTimeout(async()=>{const config=await autoConfig();if(!config?.handle)return;try{await writeAuto(config);}catch(e){console.warn('StitchCraft automatic backup skipped:',e.message);}},12000);
  }
  S.afterSave=scheduleAuto;

  function renderToolsSettings(){
    const host=$('st-tools-settings');if(!host)return;
    host.innerHTML=`<section class="st-card st-tools"><h2>Working tools, health & automation</h2><div class="st-actions">${button('Browser check','browser-check')}${button('Library health','health-check')}${button('Remove unreferenced files','cleanup-orphans')}${button('Empty trash','purge-trash')}${button('Export diagnostics','diagnostics')}</div><h3>Automatic metadata backup</h3><p class="st-muted">Saves a JSON snapshot of parts, projects and asset IDs to a folder you choose. It does not include original PDFs or images; use Export full backup for a complete copy.</p><div class="st-actions">${button('Choose backup folder','choose-auto-backup')}${button('Back up now','auto-backup-now')}</div><p id="st-auto-status" role="status">Checking folder…</p></section>`;
    autoConfig().then(config=>{const status=$('st-auto-status');if(!status)return;status.textContent=config?.handle?`Folder connected${config.lastAt?' · last snapshot '+new Date(config.lastAt).toLocaleString():' · no snapshot yet'}.`:'No automatic backup folder chosen.';});
  }
  S.afterSettingsRender=renderToolsSettings;
  if($('st-tools-settings'))renderToolsSettings();

  Object.assign(S,{versionHistory,gaugePlan,resizeGuide,materialsList,pdfProject,sampleProject,workingMode,techniqueHelp,browserCheck,healthCheck,cleanup,purgeTrash,diagnostics,chooseAutoBackup,autoBackupNow,renderToolsSettings,capabilities});
  Object.assign(S.actions,{
    'version-history':el=>versionHistory(el.dataset.id),'gauge-plan':gaugePlan,'resize-guide':resizeGuide,'materials-list':materialsList,'pdf-project':pdfProject,'sample-project':sampleProject,
    'working-mode':workingMode,'technique-help':techniqueHelp,'browser-check':browserCheck,'health-check':healthCheck,'cleanup-orphans':cleanup,'purge-trash':purgeTrash,'diagnostics':diagnostics,
    'choose-auto-backup':chooseAutoBackup,'auto-backup-now':autoBackupNow
  });
})();
