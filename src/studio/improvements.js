/* Additive follow-up tools. Everything here is layered over the preserved app:
   first-project guidance, recovery snapshots, hands-free reading, safer edits,
   stash suggestions, calibration logs, catalog comparison, prompt review,
   command search, accessible navigation and shareable project packs. */
(() => {
  const S=StitchStudio,E=StitchEngine;
  if(!S||!E)return;
  const {M,D,$,esc,notify,find,list}=S;
  const btn=S.button,input=S.input,area=S.area,select=S.select;
  const safe=value=>String(value??'').replace(/[<>:"/\\|?*]/g,'-');
  const baseName=key=>E.MONSTERS[key]?.name||E.EXPANDED_BASES[key]?.name||String(key||'').replace(/-/g,' ').replace(/\b\w/g,c=>c.toUpperCase());
  const traitName=key=>E.FANTASY_META?.[key]?.name||baseName(key);
  const roleName=key=>E.ROLE_META?.[key]?.name||baseName(key);
  const accessoryName=key=>E.ACCESSORY_META?.[key]?.name||baseName(key);
  const SEARCH_ALIASES={
    'care tag':'care label','care label':'care label','laundry':'care label','washing':'care label','wash care':'care label',
    'read out loud':'read aloud','read out':'read aloud','read':'read aloud',
    'row chart':'stitch map','stitch chart':'stitch map','chart':'stitch map',
    'yardage':'materials yarn','yarn amount':'materials yarn',
    'shopping':'yarn inventory','stash':'yarn inventory','inventory':'yarn inventory','skein':'yarn inventory','skeins':'yarn inventory',
    'wip':'projects progress','works in progress':'projects progress',
    'size':'gauge plan resize guide','resize':'resize guide','resizing':'resize guide',
    'print':'print pdf','download':'export','save':'backup export',
    'finish':'finish check','finishing':'finish check',
    'fit':'fit test calibration','measurement':'fit test calibration','measurements':'fit test calibration',
    'color':'colour','colour':'color'
  };
  const RECENT_SEARCH_KEY='stitchcraft.studio.search-recent.v1';
  const searchNorm=value=>String(value??'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
  const searchAlias=value=>{const key=searchNorm(value);return SEARCH_ALIASES[key]||key;};
  const searchNear=(a,b)=>{
    if(a===b)return true;
    if(a.length<4||b.length<4)return false;
    if(Math.abs(a.length-b.length)>1)return false;
    if(a.length===b.length){
      const differences=[];for(let i=0;i<a.length;i++)if(a[i]!==b[i])differences.push(i);
      return differences.length===1||(differences.length===2&&differences[1]===differences[0]+1&&a[differences[0]]===b[differences[1]]&&a[differences[1]]===b[differences[0]]);
    }
    const longer=a.length>b.length?a:b,shorter=a.length>b.length?b:a;let i=0,j=0,skipped=false;
    while(i<longer.length&&j<shorter.length){
      if(longer[i]===shorter[j]){i++;j++;}
      else if(skipped)return false;
      else{skipped=true;i++;}
    }
    return true;
  };
  const recentSearches=()=>{
    try{const value=JSON.parse(localStorage.getItem(RECENT_SEARCH_KEY)||'[]');return Array.isArray(value)?value.filter(item=>typeof item==='string'&&item.trim()).slice(0,6):[];}catch{return[];}
  };
  const rememberSearch=value=>{
    const query=String(value||'').trim();if(query.length<2)return;
    const recent=[query,...recentSearches().filter(item=>item.toLowerCase()!==query.toLowerCase())].slice(0,6);
    try{localStorage.setItem(RECENT_SEARCH_KEY,JSON.stringify(recent));}catch{}
  };
  const clearRecentSearches=()=>{try{localStorage.removeItem(RECENT_SEARCH_KEY);}catch{}};

  // 1. A guided first project, shown only when this browser has no saved patterns.
  function addStarterGuide(){
    if(document.getElementById('st-starter-guide'))return;
    if(typeof library!=='undefined'&&library.length)return;
    let dismissed=false;
    try{dismissed=localStorage.getItem('stitchcraft.studio.starter.v1')==='dismissed';}catch{}
    if(dismissed)return;
    const workspace=document.querySelector('.workspace');
    if(!workspace)return;
    const panel=document.createElement('section');
    panel.id='st-starter-guide';
    panel.className='st-starter-guide';
    panel.setAttribute('aria-labelledby','st-starter-title');
    panel.innerHTML=`<div><p class="st-eyebrow">NEW HERE?</p><h2 id="st-starter-title">Make one tiny friend first</h2><p>Start with a simple bear, then follow one round at a time. You can change every choice later.</p></div><ol><li>Use the starter idea.</li><li>Create the pattern.</li><li>Open Working mode and complete one round.</li></ol><div class="st-starter-actions"><button type="button" class="primary" id="st-starter-start">Create the starter bear</button><button type="button" class="quiet" id="st-starter-working">Open Working mode</button><button type="button" class="text-button" id="st-starter-dismiss">Hide this guide</button></div><p id="st-starter-status" class="hint" role="status"></p>`;
    workspace.before(panel);
    const start=panel.querySelector('#st-starter-start'),workingButton=panel.querySelector('#st-starter-working'),status=panel.querySelector('#st-starter-status');
    workingButton.hidden=true;
    const setStep=(message,showWorking=false)=>{status.textContent=message;workingButton.hidden=!showWorking;};
    start.onclick=()=>{
      const prompt=$('prompt');if(prompt)prompt.value='A small lavender bear';
      if(typeof setDesignMode==='function')setDesignMode('prompt');
      if($('size'))$('size').value='auto';
      if(typeof syncBuilderFromPrompt==='function')syncBuilderFromPrompt();
      if(typeof updateDesignPreview==='function')updateDesignPreview();
      const top=$('st-create-top');
      if(top)top.click();else $('generator')?.requestSubmit();
      setTimeout(()=>{
        if(typeof current!=='undefined'&&current?.pattern)setStep('Pattern ready. The example is generated; open Working mode when you are ready.',true);
        else setStep('Review the example and use Create my pattern when ready.');
      },350);
    };
    workingButton.onclick=()=>{
      const button=$('working-mode');
      if(button&&!button.disabled){button.click();panel.hidden=true;}
      else setStep('Generate the starter pattern first, then open Working mode.');
    };
    panel.querySelector('#st-starter-dismiss').onclick=()=>{
      panel.hidden=true;
      try{localStorage.setItem('stitchcraft.studio.starter.v1','dismissed');}catch{}
    };
  }

  // 2. One automatic, downloadable recovery snapshot. It is intentionally separate
  //    from the full backup/folder backup, and never replaces it.
  let recoveryTimer;
  async function createRecoverySnapshot(manual=false){
    if(typeof D?.setMeta!=='function'||typeof S.serializeBackup!=='function')throw Error('Recovery snapshots are not available yet.');
    const data={...await D.backup(),combinePresets:S.combineLab?.exportUserPresets?.()||[]};
    const serialized=await S.serializeBackup(data);
    const entry={id:'recovery-latest',at:M.stamp(),records:serialized.records.length,assets:serialized.assets.length,data:serialized};
    await D.setMeta(entry);
    if(manual)notify('Recovery snapshot updated on this device. Download it for an off-device copy.');
    return entry;
  }
  function scheduleRecovery(){
    clearTimeout(recoveryTimer);
    recoveryTimer=setTimeout(()=>createRecoverySnapshot().catch(error=>console.warn('Recovery snapshot skipped:',error.message)),12000);
  }
  const previousAfterSave=S.afterSave;
  S.afterSave=async function(...args){await previousAfterSave?.(...args);scheduleRecovery();};
  function renderRecoveryCard(){
    const host=$('st-tools-settings')||$('st-content');
    if(!host||host.querySelector('#st-recovery-card'))return;
    const card=document.createElement('section');card.id='st-recovery-card';card.className='st-card';
    card.innerHTML='<h2>Recovery snapshot</h2><p class="st-muted">A local snapshot is taken after changes. Download it to keep a second copy; the full backup includes the same complete data.</p><p id="st-recovery-status">Checking…</p><div class="st-actions">'+btn('Create snapshot now','recovery-now')+btn('Download snapshot','recovery-download')+'</div>';
    host.append(card);
    D.getMeta('recovery-latest').then(entry=>{const status=card.querySelector('#st-recovery-status');if(!status)return;status.textContent=entry?.at?'Last snapshot '+new Date(entry.at).toLocaleString()+' · '+entry.records+' records · '+entry.assets+' files.':'No recovery snapshot yet.';}).catch(()=>{const status=card.querySelector('#st-recovery-status');if(status)status.textContent='Recovery snapshot storage is unavailable.';});
  }
  const previousSettings=S.afterSettingsRender;
  S.afterSettingsRender=function(){previousSettings?.();renderRecoveryCard();};
  S.actions=Object.assign(S.actions||{},{
    'recovery-now':async()=>{await createRecoverySnapshot(true);if(S.view==='settings')S.render();},
    'recovery-download':async()=>{const entry=await D.getMeta('recovery-latest');if(!entry?.data)throw Error('Create a recovery snapshot first.');S.download(new Blob([JSON.stringify(entry.data)],{type:'application/json'}),'StitchCraft-recovery-'+entry.at.slice(0,10)+'.json');notify('Recovery snapshot downloaded. Use Import backup / pack to restore it.');}
  });

  // 3. Hands-free read-aloud and larger current-step controls.
  function projectInstruction(){const round=document.querySelector('#st-content .st-round');return round?.querySelector('p:nth-of-type(2)')?.textContent?.trim()||'';}
  function readAloud(){
    const panel=$('work-panel'),instruction=panel?.querySelector('.work-instruction')?.textContent?.trim();
    let text=instruction||projectInstruction();
    if(!text&&typeof current!=='undefined'&&current?.pattern){const row=$('pattern')?.querySelector('.round .instruction')?.textContent;text=row||'';}
    if(!text)throw Error('Open an instruction or Working mode first.');
    if(!('speechSynthesis'in window)||typeof SpeechSynthesisUtterance!=='function')throw Error('Read-aloud is not supported in this browser.');
    window.speechSynthesis.cancel();
    const utterance=new SpeechSynthesisUtterance(text);utterance.rate=.92;utterance.pitch=1;
    window.speechSynthesis.speak(utterance);notify('Reading the current step aloud.');
  }
  function stopReading(){if('speechSynthesis'in window)window.speechSynthesis.cancel();notify('Read-aloud stopped.');}
  function readingRow(){
    const row=document.createElement('div');row.className='st-read-actions';
    row.innerHTML='<button type="button" class="quiet" id="st-read-step">Read this step aloud</button><button type="button" class="quiet" id="st-read-stop">Stop reading</button>';
    row.querySelector('#st-read-step').onclick=()=>S.run(readAloud);
    row.querySelector('#st-read-stop').onclick=stopReading;
    return row;
  }
  function addReadingControls(){
    const panel=$('work-panel');if(!panel||panel.querySelector('#st-read-step'))return;
    const instruction=panel.querySelector('.work-instruction');if(!instruction)return;
    instruction.after(readingRow());
  }
  function addProjectReadingControls(){
    if(S.view!=='projects'||!document.body.classList.contains('st-working'))return;
    const round=document.querySelector('#st-content .st-round');if(!round||round.querySelector('#st-read-step'))return;
    const instruction=round.querySelector('p:nth-of-type(2)');if(instruction)instruction.after(readingRow());
  }
  if(typeof renderWork==='function'){
    const previousWork=renderWork;
    renderWork=function(){previousWork();addReadingControls();addProjectReadingControls();};
  }
  document.addEventListener('click',event=>{if(event.target.closest('[data-st=working-mode]'))setTimeout(addProjectReadingControls,0);});
  const projectObserver=new MutationObserver(()=>addProjectReadingControls());
  const watchProject=()=>{const content=$('st-content');if(content)projectObserver.observe(content,{childList:true,subtree:true});else setTimeout(watchProject,100);};setTimeout(watchProject,100);
  window.addEventListener('pagehide',()=>{if('speechSynthesis'in window)window.speechSynthesis.cancel();});

  // 4. Advisory arithmetic check in the existing personal-edit dialog.
  function addEditCheck(){
    const apply=$('apply-edit');if(!apply||$('st-check-edit'))return;
    const check=document.createElement('button');check.type='button';check.id='st-check-edit';check.className='quiet';check.textContent='Check stitch arithmetic';
    const result=document.createElement('p');result.id='st-edit-check';result.className='st-edit-check';result.hidden=true;result.setAttribute('role','status');
    apply.before(check,result);
    check.onclick=()=>{
      const warnings=M.check($('editor').value);
      result.hidden=false;
      result.innerHTML=warnings.length?`<strong>${warnings.length} possible count mismatch${warnings.length===1?'':'es'}.</strong><br>${warnings.slice(0,12).map(w=>esc(w)).join('<br>')}${warnings.length>12?'<br>…and '+(warnings.length-12)+' more.':''}<br><span class="st-muted">This is advisory. Applying a personal edit still pauses automatic round tracking.</span>`:'No stitch-count mismatch was found in written totals. This is advisory; applying the edit still pauses automatic round tracking.';
    };
  }
  addEditCheck();

  // 5. Stash suggestions inside the existing Yarn dialog.
  function enhanceYarn(){
    const body=$('yarn-dialog-body');if(!body||body.querySelector('#st-stash-suggestions'))return;
    const rows=S.yarn?.shoppingRows?.()||[],inventory=typeof workspace!=='undefined'?(workspace.yarnInventory||[]):[];
    if(!rows.length)return;
    const card=document.createElement('section');card.id='st-stash-suggestions';card.className='st-stash-card';
    card.innerHTML='<h2>Stash alternatives</h2><p class="hint">Use these same-weight colors when you do not have the exact color. This is a suggestion; check dye lot and gauge before starting.</p>'+rows.map(row=>{
      const exact=row.entries?.map(entry=>entry.name).filter(Boolean)||[];
      const alternatives=inventory.filter(entry=>!exact.includes(entry.name)&&(entry.weight===row.weight||entry.weight==='other'||row.weight==='other')).slice(0,4);
      return `<div class="st-stash-row"><b>${esc(row.color)}</b> · ${esc(row.weight)}${row.buy!=null?' · buy '+row.buy+' skein'+(row.buy===1?'':'s'):''}<br><span class="st-muted">Owned: ${esc(exact.join(', ')||'none recorded')}. ${alternatives.length?'Try: '+alternatives.map(entry=>esc(entry.name+' ('+entry.weight+')')).join(', ')+'.':'Add a matching weight to your inventory for a stash option.'}</span></div>`;
    }).join('');
    body.prepend(card);
  }
  const yarnDialogObserver=new MutationObserver(()=>enhanceYarn());
  const watchYarn=()=>{const body=$('yarn-dialog-body');if(body)yarnDialogObserver.observe(body,{childList:true});else setTimeout(watchYarn,100);};
  setTimeout(watchYarn,100);

  // 6. A finished-object calibration log on Studio projects.
  async function calibrationLog(){
    const p=find(S.projectId);if(!p)throw Error('Open a Studio project first.');
    const c=p.calibration||{};
    const {answer,data}=await S.formDialog({title:'Finished-object calibration',body:'<p>Record what actually happened after crocheting. These measurements stay with this project and can guide future size and yarn estimates.</p>'+input('Finished width (cm)','width',c.width??'','number')+input('Finished height (cm)','height',c.height??'','number')+input('Yarn used (grams)','grams',c.grams??'','number')+input('Yarn used (meters)','meters',c.meters??'','number')+input('Actual stitches / 10 cm','gauge',c.gauge??'','number')+input('Actual rounds / 10 cm','rowGauge',c.rowGauge??'','number')+area('Fit, stuffing and construction notes','notes',c.notes||''),validate(data){for(const key of ['width','height','grams','meters','gauge','rowGauge'])if(data.get(key)&&!(Number(data.get(key))>0))return 'Measurements must be empty or greater than zero.';return '';}});
    if(answer!=='save')return;
    const calibration={width:data.get('width')?Number(data.get('width')):null,height:data.get('height')?Number(data.get('height')):null,grams:data.get('grams')?Number(data.get('grams')):null,meters:data.get('meters')?Number(data.get('meters')):null,gauge:data.get('gauge')?Number(data.get('gauge')):null,rowGauge:data.get('rowGauge')?Number(data.get('rowGauge')):null,notes:data.get('notes'),at:M.stamp()};
    await S.save([{...p,calibration,updatedAt:M.stamp()}]);notify('Calibration saved with this project.');S.render();
  }
  S.actions=Object.assign(S.actions,{'calibration-log':calibrationLog,'read-aloud':()=>S.run(readAloud),'stop-reading':stopReading});

  // 7. Compare two catalog bases without trying to infer physical fit.
  const baseKeys=()=>(E.catalogBaseKeys?E.catalogBaseKeys():Object.keys(E.BASES||{})).sort();
  function compareCatalog(){
    const options=baseKeys().map(key=>[key,baseName(key)]);
    const d=document.createElement('dialog');d.className='st-dialog';d.id='st-compare-dialog';d.setAttribute('aria-labelledby','st-compare-title');
    d.innerHTML=`<form><h2 id="st-compare-title">Compare character bases</h2><p class="hint">Compare catalog compatibility, not finished size. A visual comparison does not establish stitch fit.</p><div class="st-compare-grid">${select('First base','first',options,'bear')}${select('Second base','second',options,'cat')}</div><div id="st-compare-body"></div><div class="st-actions"><button type="button" class="quiet" data-close>Close</button></div></form>`;
    document.body.append(d);
    const body=d.querySelector('#st-compare-body'),first=d.querySelector('[name=first]'),second=d.querySelector('[name=second]');
    const paint=()=>{
      const rows=[first.value,second.value].map(key=>({key,name:baseName(key),standalone:E.STANDALONE?.includes(key),traits:(E.catalogFantasies?.(key)||E.allowedFantasies?.(key))||[],roles:E.allowedRoles?.(key)||[],accessories:E.ACCESSORIES?.length||0}));
      body.innerHTML=`<table class="st-table"><thead><tr><th>Property</th>${rows.map(r=>`<th>${esc(r.name)}</th>`).join('')}</tr></thead><tbody><tr><td>Construction</td>${rows.map(r=>`<td>${r.standalone?'Standalone silhouette':'Combinable base'}</td>`).join('')}</tr><tr><td>Traits</td>${rows.map(r=>`<td>${r.traits.length} compatible</td>`).join('')}</tr><tr><td>Outfits</td>${rows.map(r=>`<td>${r.roles.length} compatible</td>`).join('')}</tr><tr><td>Accessory catalog</td>${rows.map(r=>`<td>${r.accessories} possible entries</td>`).join('')}</tr></tbody></table><p class="st-muted">Shared traits: ${esc(rows[0].traits.filter(x=>rows[1].traits.includes(x)).map(traitName).join(', ')||'none')}.</p>`;
    };
    first.onchange=second.onchange=paint;paint();d.querySelector('[data-close]').onclick=()=>{d.close();d.remove();};d.addEventListener('click',e=>{if(e.target===d){d.close();d.remove();}});d.showModal();
  }

  // 8. Review and refine the prompt interpretation in the manual controls.
  async function reviewPrompt(){
    const prompt=$('prompt')?.value?.trim();if(!prompt)throw Error('Type a prompt first.');
    let spec;try{spec=E.parsePrompt(prompt);}catch(e){await S.dialog('Prompt needs a choice',`<p>${esc(e.message)}</p><p>Edit the prompt, or switch to manual controls and choose the design yourself.</p>`,[['Close','cancel']]);return;}
    const body=`<p><strong>${esc(E.recipe?.(spec).join(' · ')||'Parsed design')}</strong></p><dl class="st-interpretation"><dt>Base</dt><dd>${esc(baseName(spec.type))}</dd><dt>Trait</dt><dd>${esc(spec.fantasy?traitName(spec.fantasy):'None')}</dd><dt>Outfit / role</dt><dd>${esc(spec.role?roleName(spec.role):'None')}</dd><dt>Accessories</dt><dd>${esc((spec.accessories||[]).map(accessoryName).join(', ')||'None')}</dd><dt>Colors</dt><dd>${esc([spec.main,spec.accent].filter(Boolean).join(' / ')||'Default builder colors')}</dd></dl><p class="hint">If this is not what you meant, switch to manual controls and adjust the parsed choices before creating.</p>`;
    const {answer}=await S.dialog('Review prompt interpretation',body,[['Use manual controls','manual'],['Close','cancel']]);
    if(answer==='manual'){if(typeof setDesignMode==='function')setDesignMode('manual');if(typeof syncBuilderFromSpec==='function')syncBuilderFromSpec(spec);if(typeof renderVisualizer==='function')renderVisualizer();if(typeof updateDesignPreview==='function')updateDesignPreview();notify('Prompt choices copied into manual controls. Adjust anything before creating.');}
  }

  const designPreview=$('design-preview');
  if(designPreview&&!$('st-review-prompt')){
    const review=document.createElement('button');review.type='button';review.id='st-review-prompt';review.className='text-button st-review-prompt';review.textContent='Review interpretation';review.onclick=()=>S.run(reviewPrompt);const promptHeading=document.querySelector('.st-prompt-heading')||$('st-clear-prompt')?.parentElement;if(promptHeading)promptHeading.append(review);else if($('prompt'))$('prompt').after(review);else designPreview.after(review);
    const sync=()=>{const has=!!$('prompt')?.value.trim();review.disabled=!has;review.title=has?'Review the parsed prompt before creating':'Type a prompt first';};$('prompt')?.addEventListener('input',sync);$('prompt')?.addEventListener('change',sync);sync();
  }
  const catalogSearch=$('catalog-search');
  if(catalogSearch&&!$('st-compare-catalog')){
    const compare=document.createElement('button');compare.type='button';compare.id='st-compare-catalog';compare.className='quiet st-compare-catalog';compare.textContent='Compare bases';compare.onclick=compareCatalog;catalogSearch.closest('label')?.after(compare);
  }

  // 9. A lightweight global command palette for patterns, parts, projects and bases.
  function installCommandPalette(){
    const nav=$('st-nav');if(!nav||$('st-command'))return;
    if(!$('st-yarn')){
      const yarn=document.createElement('button');yarn.type='button';yarn.id='st-yarn';yarn.className='quiet';yarn.textContent='Yarn';yarn.setAttribute('aria-label','Open yarn inventory and stash alternatives');yarn.onclick=()=>{try{S.yarn?.open();setTimeout(enhanceYarn,0);}catch(error){notify(error.message);}};nav.append(yarn);
    }
    const trigger=document.createElement('button');trigger.type='button';trigger.id='st-command';trigger.className='quiet st-search-trigger';trigger.innerHTML='Search <kbd aria-hidden="true">/</kbd>';trigger.title='Search or jump to a project, part, instruction or tool (Ctrl/Cmd+K or /)';trigger.setAttribute('aria-label','Search projects, parts, instructions, tools and bases');trigger.setAttribute('aria-keyshortcuts','Control+K Meta+K');trigger.setAttribute('aria-haspopup','dialog');nav.append(trigger);
    trigger.onclick=openCommand;
    document.addEventListener('keydown',event=>{
      if(event.key.toLowerCase()==='k'&&(event.ctrlKey||event.metaKey)){event.preventDefault();openCommand();return;}
      if(event.key==='/'&&!event.target.closest('input,textarea,select,[contenteditable]')&&!document.querySelector('dialog[open]')){event.preventDefault();openCommand();}
    });
    function tool(label,action,keywords='',meta='Tool'){
      return {label,action,group:'Tools',meta,keywords,run:()=>S.run(()=>{const run=S.actions?.[action];if(typeof run!=='function')throw Error(label+' is not available yet.');return run();})};
    }
    function items(){
      const out=[];
      if(typeof S.records!=='undefined')for(const r of S.records.filter(r=>!r.deletedAt)){
        if(r.kind==='project')out.push({label:r.name||'Untitled project',group:'Projects',meta:'Studio project · '+(r.status||'planned'),run:()=>{S.projectId=r.id;S.switchView('projects');}});
        if(r.kind==='component')out.push({label:r.name||'Untitled part',group:'Parts',meta:'Part · '+(r.category||'Uncategorized'),run:()=>S.switchView('library')});
        if(r.kind==='source')out.push({label:r.name||r.filename||'Source',group:'Sources',meta:'Imported source',run:()=>S.switchView('import')});
      }
      if(typeof library!=='undefined')for(const r of library.filter(r=>!r.deletedAt))out.push({label:r.name||r.pattern?.title||'Guided pattern',group:'Projects',meta:'Guided pattern',run:()=>{current=r;S.switchView('create');if(!r.legacy&&typeof restoreInputs==='function')restoreInputs(r.pattern,r.sourceInput);render();}});
      for(const key of baseKeys())out.push({label:baseName(key),group:'Create a base',meta:'Catalog character base',keywords:'new pattern manual',run:()=>{S.switchView('create');if(typeof setDesignMode==='function')setDesignMode('manual');const field=$('base-builder');if(field){field.value=key;field.dispatchEvent(new Event('change',{bubbles:true}));}notify('Base selected in manual controls: '+baseName(key));}});
      out.push({label:'Create a pattern',group:'Workspaces',meta:'Start from an idea or manual controls',keywords:'new design generator home',run:()=>S.switchView('create')},{label:'Import patterns',group:'Workspaces',meta:'PDFs, images and original sources',keywords:'pdf ocr upload',run:()=>S.switchView('import')},{label:'Combine parts',group:'Workspaces',meta:'Mix and position reusable parts',keywords:'mix build collage layers',run:()=>S.switchView('build')},{label:'Part library',group:'Workspaces',meta:'Find reusable parts and recipes',keywords:'parts components catalog',run:()=>S.switchView('library')},{label:'Projects',group:'Workspaces',meta:'Continue a saved project',keywords:'progress crochet wip',run:()=>S.switchView('projects')},{label:'Settings, backups and recovery',group:'Workspaces',meta:'Export, restore and adjust comfort',keywords:'backup restore trash preferences',run:()=>S.switchView('settings')});
      out.push({label:'Yarn inventory',group:'Tools',meta:'Stash, shopping list and photo colour match',keywords:'stash yarn shopping inventory skein',run:()=>S.run(()=>S.yarn?.open())});
      out.push({label:'Create a new part',group:'Tools',meta:'Add reusable crochet directions',keywords:'component part manual new',run:()=>S.run(()=>S.editComponent())});
      out.push({label:'Prompt and design help',group:'Tools',meta:'What the generator supports',keywords:'help guide prompt catalog manual',run:()=>$('help-button')?.click()});
      out.push({label:'Compare character bases',group:'Tools',meta:'Traits, outfits and accessories side by side',keywords:'catalog compare base',run:()=>S.run(()=>S.improvements?.compareCatalog?.())});
      out.push({label:'Review prompt interpretation',group:'Tools',meta:'Check what the generator understood',keywords:'prompt parse design review',run:()=>S.run(()=>S.improvements?.reviewPrompt?.())});
      out.push(tool('Load sample project','sample-project','example starter sample','Project tool'));
      out.push(tool('Import backup or share pack','import-backup','restore json backup share','Backup tool'));
      out.push(tool('Export full backup','full-backup','save json backup export','Backup tool'));
      if(S.view==='projects'&&S.projectId&&find(S.projectId)){
        for(const [label,action,keywords] of [
          ['Finish & check','finish-check','assembly care label time cost yarn audit finish'],
          ['Working mode','working-mode','crochet focus step by step wake lock'],
          ['Technique help','technique-help','magic ring decrease increase seam help'],
          ['Gauge plan','gauge-plan','gauge size target swatch'],
          ['Resize guide','resize-guide','resize scale counts rows'],
          ['Materials','materials-list','yarn materials supplies'],
          ['Stitch map','stitch-map','chart counts shaping increases decreases'],
          ['Fit test','fit-test','swatch sample measurements calibration'],
          ['Calibration review','calibration-loop','finished measurements gauge drift'],
          ['Calibration log','calibration-log','finished width height yarn used'],
          ['Reserve yarn','reserve-yarn','stash reservation skeins'],
          ['Yarn used','yarn-used','deplete inventory reservation mark used'],
          ['Pattern health','pattern-health','counts mismatches normalize'],
          ['Read aloud','read-aloud','speech hands free read this step'],
          ['Share pack','share-project','share html export project'],
          ['Direct PDF','pdf-project','export pdf download'],
          ['Compact card','compact-card','print card condensed'],
          ['Search steps','instruction-search','search find instructions notes materials'],
          ['Print / PDF','print-st-project','print save pdf'],
          ['Export text','text-st-project','download text'],
          ['Portable project','portable-project','backup project json export'],
          ['All projects','all-projects','back project list']
        ])out.push(tool(label,action,keywords,'Project tool'));
        for(const button of document.querySelectorAll('#st-content .st-project-more [data-st], #st-content .st-heading [data-st]')){
          const action=button.dataset.st,label=button.textContent.trim();
          if(!action||!label||out.some(item=>item.action===action))continue;
          out.push(tool(label,action,label,'Project tool'));
        }
      }
      return out;
    }
    function openCommand(){
      let d=document.getElementById('st-command-dialog');
      if(d){d.remove();}
      d=document.createElement('dialog');d.id='st-command-dialog';d.className='st-command-dialog';d.setAttribute('aria-label','Search StitchCraft');
      d.innerHTML='<form method="dialog"><label>Search everything<input id="st-command-search" type="search" autocomplete="off" placeholder="Project, part, instruction or tool…"></label><p class="st-command-help">Type a name, a phrase from the directions, or a tool such as “care label”. Use <kbd>↑</kbd> <kbd>↓</kbd> and <kbd>Enter</kbd> to open a result.</p><div id="st-command-recent"></div><div id="st-command-results" role="listbox" aria-label="Search results"></div><div class="st-actions"><button type="button" class="quiet" data-close>Close</button></div></form>';
      document.body.append(d);
      const input=d.querySelector('#st-command-search'),results=d.querySelector('#st-command-results'),recentBox=d.querySelector('#st-command-recent'),all=items();
      let matches=[],active=0;
      const buttons=()=>[...results.querySelectorAll('[data-command]')];
      const setActive=index=>{const list=buttons();if(!list.length)return;active=Math.max(0,Math.min(index,list.length-1));list.forEach((button,index)=>button.classList.toggle('is-active',index===active));list[active]?.scrollIntoView({block:'nearest'});};
      const paintRecent=()=>{
        const recent=recentSearches();
        recentBox.innerHTML=recent.length?`<p class="st-command-group">Recent searches</p><div class="st-command-recents">${recent.map(term=>`<button type="button" data-recent="${esc(term)}">${esc(term)}</button>`).join('')}<button type="button" class="quiet" data-recent-clear>Clear</button></div>`:'';
      };
      recentBox.onclick=event=>{
        const recent=event.target.closest('[data-recent]');
        if(recent){input.value=recent.dataset.recent;input.dispatchEvent(new Event('input',{bubbles:true}));input.focus();return;}
        if(event.target.closest('[data-recent-clear]')){clearRecentSearches();paintRecent();}
      };
      const run=index=>{const item=matches[index];if(!item)return;rememberSearch(input.value);d.close();d.remove();item.run();};
      const paint=()=>{
        const raw=input.value.trim(),q=searchNorm(raw),expanded=searchAlias(raw),terms=expanded.split(' ').filter(term=>term.length>1);
        let staticMatches;
        if(!q){
          paintRecent();
          staticMatches=[...all.filter(item=>item.group==='Projects').slice(0,5),...all.filter(item=>item.group==='Workspaces'||item.group==='Tools')].slice(0,18);
        }else{
          recentBox.innerHTML='';
          const textFor=item=>searchNorm([item.label,item.meta,item.keywords].join(' '));
          const matchesQuery=item=>{const text=textFor(item),words=text.split(' ');return terms.length>0&&terms.every(term=>text.includes(term)||words.some(word=>searchNear(term,word)));};
          const rank=item=>{
            const label=searchNorm(item.label),text=textFor(item),words=label.split(' ');
            if(label===q||label===expanded)return 0;
            if(label.startsWith(q)||label.startsWith(expanded))return 1;
            if(words.some(word=>word.startsWith(q)||word.startsWith(expanded)))return 2;
            if(text.includes(q)||text.includes(expanded))return 3;
            return 6;
          };
          staticMatches=all.filter(matchesQuery).map(item=>({item,score:rank(item)})).sort((a,b)=>a.score-b.score).slice(0,24).map(entry=>entry.item);
        }
        let instructions=[];
        if(q.length>=2){try{instructions=(S.followups?.searchInstructions?.(raw)||[]).slice(0,8).map(item=>({label:item.title+' · '+item.part,group:'Instructions',meta:item.kind==='project'?'Project step':item.kind==='component'?'Part directions':item.kind==='classic'?'Guided pattern':'Source text',detail:String(item.text||'').slice(0,180),run:()=>S.run(()=>S.followups?.openInstructionResult?.(item))}));}catch(error){console.warn('Instruction search failed:',error.message);}}
        matches=[...staticMatches,...instructions];
        if(!matches.length){results.innerHTML='<p class="hint">No matches. Try a project name, a phrase from the directions, or a tool such as “care label”.</p>';results.dataset.matches='[]';return;}
        const grouped=new Map();matches.forEach((item,index)=>{const group=item.group||'Results';if(!grouped.has(group))grouped.set(group,[]);grouped.get(group).push({item,index});});
        results.innerHTML=[...grouped].map(([group,items])=>`<p class="st-command-group">${esc(group)}</p>${items.map(({item,index})=>`<button type="button" role="option" data-command="${index}"><span><b>${esc(item.label)}</b>${item.detail?`<small>${esc(item.detail)}</small>`:''}</span><span>${esc(item.meta)}</span></button>`).join('')}`).join('');
        results.dataset.matches=JSON.stringify(matches.map(item=>item.label));active=0;setActive(0);
        results.onclick=e=>{const button=e.target.closest('[data-command]');if(button)run(Number(button.dataset.command));};
      };
      input.oninput=paint;paint();d.querySelector('[data-close]').onclick=()=>{d.close();d.remove();};d.addEventListener('click',e=>{if(e.target===d){d.close();d.remove();}});
      d.onkeydown=e=>{
        if(e.key==='Escape'){d.close();d.remove();return;}
        if(e.key==='ArrowDown'){e.preventDefault();setActive(active+1);}
        else if(e.key==='ArrowUp'){e.preventDefault();setActive(active-1);}
        else if(e.key==='Enter'&&e.target===input){e.preventDefault();run(active);}
      };
      d.showModal();setTimeout(()=>input.focus(),0);
    }
  }
  const waitForHeader=()=>{if($('st-nav'))installCommandPalette();else setTimeout(waitForHeader,50);};setTimeout(waitForHeader,50);

  // 10. Make import review show the exact source text behind each draft.
  //      The existing import module owns the dialog; this helper is exposed for it.
  function sourceExcerpt(source,pages,limit=5000){
    if(!source?.pages?.length&&!source?.rawText)return '';
    const selected=pages?.length?pages.map(n=>source.pages?.[n-1]||'').filter(Boolean).join('\n\n'):'';
    return String(selected||source.rawText||'').slice(0,limit);
  }

  // 11. Accessible skip link, reduced-motion styles and dialog focus polish.
  function addAccessibility(){
    if($('st-skip'))return;
    const skip=document.createElement('a');skip.id='st-skip';skip.className='st-skip';skip.href='#generator';skip.textContent='Skip to the pattern builder';document.body.prepend(skip);
    document.documentElement.classList.add('st-a11y');
    document.addEventListener('keydown',event=>{if(event.key==='Escape'&&document.querySelector('dialog[open]')){const d=document.querySelector('dialog[open]');if(d.id==='st-command-dialog'){d.close();d.remove();}}});
  }
  addAccessibility();

  // The preserved component checklist lists "available ends secured" but its
  // original change listener only accepts the first three stages. Repair that
  // in the additive Studio layer without changing the frozen legacy source.
  function installComponentEndsFix(){
    const panel=$('component-panel');if(!panel||panel.dataset.stEndsFix)return;
    panel.dataset.stEndsFix='1';
    panel.addEventListener('change',event=>{
      const box=event.target.closest('[data-component]');if(!box||box.dataset.stage!=='endsSecured')return;
      if(typeof readOnly!=='undefined'&&readOnly)return;
      const id=box.dataset.component;if(!id)return;
      current.componentProgress||={};current.componentProgress[id]||={};current.componentProgress[id].endsSecured=box.checked;
      persist();if(typeof renderFinishing==='function')renderFinishing();
    });
  }
  installComponentEndsFix();

  // 12. A self-contained, human-readable share pack for a Studio project.
  async function shareProject(){
    const p=find(S.projectId);if(!p)throw Error('Open a Studio project first.');
    const cal=p.calibration?`\n\nCALIBRATION\nFinished: ${p.calibration.width||'—'} × ${p.calibration.height||'—'} cm\nYarn used: ${p.calibration.grams||'—'} g / ${p.calibration.meters||'—'} m\nActual gauge: ${p.calibration.gauge||'—'} sts / ${p.calibration.rowGauge||'—'} rows per 10 cm\n${p.calibration.notes||''}`:'';
    const text=M.projectText(p)+cal;
    const title=safe(p.name||'StitchCraft project');
    let pack=null;try{pack=S.followups?.packProject?await S.followups.packProject(p.id):null;}catch(error){console.warn('Share payload skipped:',error.message);}
    const payload=pack?`<script type="application/json" id="stitchcraft-share-data">${JSON.stringify(pack).replace(/</g,'\\u003c')}<\/script>`:'';
    const html=`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)} · StitchCraft share pack</title><style>body{max-width:820px;margin:40px auto;padding:0 20px;font:16px/1.6 Georgia,serif;color:#332c37;background:#fffdfa}h1{font-size:2rem}pre{white-space:pre-wrap;font:14px/1.7 ui-monospace,monospace;background:#f6f3ed;padding:18px;border-radius:12px}small{color:#706776}</style></head><body><h1>${esc(p.name)}</h1><p>StitchCraft share pack · generated ${new Date().toLocaleDateString()} · review gauge, materials and assembly before crocheting.</p><pre>${esc(text)}</pre><small>Made with StitchCraft Studio. This pack is a reference, not a physical fit test. Import the file through Backups & recovery to open a copy of the project.</small>${payload}</body></html>`;
    S.download(new Blob([html],{type:'text/html'}),title+'-share.html');
    notify('Share pack downloaded as a standalone HTML file. It can also be imported as a project copy.');
  }
  S.actions=Object.assign(S.actions,{'share-project':shareProject});

  // Expose small helpers for tests and for the import module.
  Object.assign(S,{improvements:{createRecoverySnapshot,compareCatalog,reviewPrompt,sourceExcerpt}});
  const waitForReady=()=>{if(typeof ready==='undefined'||!ready){setTimeout(waitForReady,50);return;}addStarterGuide();};setTimeout(waitForReady,0);
})();
