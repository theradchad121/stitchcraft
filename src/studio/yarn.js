/* Yarn inventory and shopping list. This is user-level data in the classic workspace. */
(() => {
  const S=StitchStudio;
  if(!S)return;
  const {$,esc,notify}=S;
  const YARN=globalThis.StitchCraftYarnData;
  if(!YARN)throw Error('Shared yarn data must load before yarn.js.');
  const WEIGHTS=YARN.weights,LABELS=YARN.labels;
  const clean=value=>String(value??'').toLowerCase().replace(/\b(yarn|colour|color|shade|brand)\b/g,' ').replace(/[^a-z0-9]+/g,' ').trim();
  const money=n=>Number.isInteger(Number(n))&&Number(n)>=0?Number(n):0;
  const meters=value=>{const found=[...String(value??'').matchAll(/(\d+(?:\.\d+)?)\s*(?:m|meters?|metres?)\b/gi)].map(match=>Number(match[1])).filter(Number.isFinite);return found.length?Math.max(...found):null;};
  const E=typeof StitchEngine!=='undefined'?StitchEngine:null;
  const stashCache=new Map();
  const baseName=key=>E?.MONSTERS?.[key]?.name||E?.EXPANDED_BASES?.[key]?.name||String(key||'').replace(/-/g,' ').replace(/\b\w/g,char=>char.toUpperCase());
  function ensure(){
    if(typeof workspace==='undefined')throw Error('The classic workspace is not ready yet.');
    workspace.yarnInventory||=[];
    workspace.yarnShopping||=[];
    return workspace;
  }
  function commit(){
    if(typeof readOnly!=='undefined'&&readOnly){notify('This tab is read-only.');return false;}
    workspace.changedAt=S.M.stamp();
    if(typeof saveStore==='function'&&!saveStore()){notify('Could not save the yarn list. Export a backup first.');return false;}
    return true;
  }
  function weightOf(project){
    const raw=String(project?.pattern?.options?.yarn||project?.snapshot?.materials||project?.materials||'').toLowerCase();
    return WEIGHTS.find(weight=>new RegExp('\\b'+weight+'\\b').test(raw))||'other';
  }
  function classicRecords(){
    if(typeof library==='undefined'||!Array.isArray(library))return [];
    return library.filter(record=>record&&!record.legacy&&!record.deletedAt&&!['finished','archived'].includes(record.projectStatus||'planned'));
  }
  function studioRecords(){
    try{return S.list('project').filter(record=>record&&!record.deletedAt&&!['finished','archived'].includes(record.status||'planned'));}catch{return [];}
  }
  function activeNeeds(){
    const needs=[];
    for(const record of classicRecords()){
      const pattern=record.pattern;if(!pattern?.pieces)continue;
      const project=record.name||pattern.title||'Generated project';
      const weight=weightOf(record);
      const colors=Array.isArray(pattern.yarnByColor)&&pattern.yarnByColor.length?pattern.yarnByColor:(pattern.palette||[]).map(color=>({color,estimate:pattern.yarnEstimate||''}));
      for(const item of colors){
        const color=String(item.color||'unspecified').trim();
        needs.push({color,weight,project,source:'Create',estimate:item.estimate||pattern.yarnEstimate||''});
      }
    }
    for(const record of studioRecords()){
      const sections=Array.isArray(record.sections)?record.sections:[];
      for(const section of sections){
        const color=String(section.color||section.materials||'unspecified').split(/[;·]/)[0].trim();
        const rawMaterials=String(section.materials||'');
        needs.push({color,weight:WEIGHTS.find(weight=>new RegExp('\\b'+weight+'\\b').test(rawMaterials.toLowerCase()))||'other',project:record.name||'Combined project',source:'Studio',estimate:rawMaterials});
      }
    }
    const grouped=new Map();
    for(const need of needs){
      const key=clean(need.color)+'|'+need.weight;
      const group=grouped.get(key)||{key,color:need.color,weight:need.weight,projects:new Set(),sources:new Set(),estimates:[],meters:null};
      group.projects.add(need.project);group.sources.add(need.source);
      if(need.estimate)group.estimates.push(need.estimate);
      const amount=meters(need.estimate);if(amount!=null)group.meters=(group.meters||0)+amount;
      grouped.set(key,group);
    }
    return [...grouped.values()].map(group=>({...group,projects:[...group.projects],sources:[...group.sources],estimates:[...new Set(group.estimates)]}));
  }
  function ownedFor(need){
    const entries=ensure().yarnInventory.filter(entry=>{
      const color=clean(entry.name);
      return color===clean(need.color)||color.includes(clean(need.color))||clean(need.color).includes(color);
    }).filter(entry=>!entry.weight||entry.weight==='other'||entry.weight===need.weight);
    const skeins=entries.reduce((sum,entry)=>sum+(Number(entry.skeins)||0),0);
    const available=entries.filter(entry=>Number(entry.skeinMeters)>0).reduce((sum,entry)=>sum+(Number(entry.skeins)||0)*Number(entry.skeinMeters),0);
    const measured=entries.filter(entry=>Number(entry.skeinMeters)>0);
    const measuredSkeins=measured.reduce((sum,entry)=>sum+(Number(entry.skeins)||0),0);
    const averageSkein=measured.length?(measuredSkeins?available/measuredSkeins:measured.reduce((sum,entry)=>sum+Number(entry.skeinMeters),0)/measured.length):null;
    return {entries,skeins,available,hasLength:available>0,averageSkein};
  }
  function shoppingRows(){
    return activeNeeds().map(need=>{
      const owned=ownedFor(need);
      const requiredSkeins=need.meters&&owned.averageSkein?Math.ceil(need.meters/owned.averageSkein):null;
      const buy=requiredSkeins!=null?Math.max(0,requiredSkeins-owned.skeins):null;
      const checked=Boolean(ensure().yarnShopping.find(item=>item.key===need.key)?.checked);
      return {...need,...owned,requiredSkeins,buy,checked};
    });
  }
  function stashMeta(key){
    if(stashCache.has(key))return stashCache.get(key);
    let pattern;
    try{pattern=E.generate(E.BASES[key][0]);}catch{stashCache.set(key,null);return null;}
    const meta={
      palette:[...new Set((pattern.palette||[]).map(color=>String(color).trim()).filter(Boolean))],
      weight:WEIGHTS.find(weight=>new RegExp('\\b'+weight+'\\b').test(String(pattern.options?.yarn||'').toLowerCase()))||'other',
      estimate:meters(pattern.yarnEstimate)
    };
    stashCache.set(key,meta);return meta;
  }
  function stashProjects(){
    if(!E?.BASES)return [];
    const inventory=ensure().yarnInventory.filter(entry=>Number(entry.skeins)>0);
    if(!inventory.length)return [];
    const ownedNames=new Map(inventory.map(entry=>[entry,clean(entry.name)])),matches=[];
    for(const key of (E.catalogBaseKeys?E.catalogBaseKeys():Object.keys(E.BASES))){
      const meta=stashMeta(key);if(!meta?.palette.length)continue;
      const {palette,weight,estimate}=meta;
      const colorMatches=palette.filter(color=>{const wanted=clean(color);return wanted&&inventory.some(entry=>{const owned=ownedNames.get(entry);return owned&&(owned===wanted||owned.includes(wanted)||wanted.includes(owned));});});
      if(!colorMatches.length)continue;
      const weightEntries=inventory.filter(entry=>!entry.weight||entry.weight==='other'||entry.weight===weight);
      const available=weightEntries.reduce((sum,entry)=>sum+(Number(entry.skeinMeters)>0?(Number(entry.skeins)||0)*Number(entry.skeinMeters):0),0);
      const enough=!!(estimate&&available>=estimate);
      const score=Math.round(colorMatches.length/Math.max(1,palette.length)*70+(weightEntries.length?15:0)+(enough?15:0));
      matches.push({key,name:baseName(key),palette,matches:colorMatches,estimate,available,enough,score,weight});
    }
    return matches.sort((a,b)=>b.score-a.score||b.matches.length-a.matches.length||String(a.name).localeCompare(String(b.name))).slice(0,5);
  }
  function stashFinder(){
    const matches=stashProjects();
    if(!matches.length)throw Error('Add at least one owned yarn color and weight to the inventory, then try again.');
    let dialog=document.getElementById('st-stash-finder');if(dialog)dialog.remove();
    dialog=document.createElement('dialog');dialog.id='st-stash-finder';dialog.className='st-dialog st-stash-finder';
    dialog.innerHTML=`<form method="dialog"><h2>Projects for your stash</h2><p class="hint">Catalog ideas ranked by colors you own, compatible yarn weight and recorded yardage. These are starting points; check gauge and dye lot before crocheting.</p><div class="st-stash-finder-list">${matches.map(match=>`<article class="st-stash-finder-row"><div><h3>${esc(match.name)}</h3><p>${match.matches.length} of ${match.palette.length} palette colors owned · ${esc(LABELS[match.weight]||match.weight)}${match.estimate?` · about ${match.estimate} m needed`:''}${match.available?` · ${Math.round(match.available)} m recorded`:''}</p><p class="st-muted">Owned matches: ${esc(match.matches.join(', '))}${match.enough?' · likely enough recorded yardage':' · check yardage before starting'}</p></div><button type="button" class="primary" data-stash-key="${esc(match.key)}">Start this pattern</button></article>`).join('')}</div><div class="st-actions"><button type="button" class="quiet" data-stash-close>Close</button></div></form>`;
    document.body.append(dialog);
    dialog.querySelector('[data-stash-close]').onclick=()=>{dialog.close();dialog.remove();};
    dialog.addEventListener('click',event=>{if(event.target===dialog){dialog.close();dialog.remove();}});
    dialog.querySelectorAll('[data-stash-key]').forEach(button=>button.onclick=()=>S.run(()=>openStashProject(button.dataset.stashKey)));
    dialog.showModal();
  }
  function openStashProject(key){
    const prompt=document.getElementById('prompt'),form=document.getElementById('generator');
    const finder=document.getElementById('st-stash-finder');if(finder){finder.close();finder.remove();}
    const dialog=document.getElementById('yarn-dialog');if(dialog?.open)dialog.close();
    S.switchView('create');
    if(typeof setDesignMode==='function')setDesignMode('prompt');
    if(prompt){prompt.value=E.BASES[key][0];prompt.dispatchEvent(new Event('input',{bubbles:true}));}
    if(typeof form?.requestSubmit==='function')form.requestSubmit();
    notify('Stash-based pattern selected in Create. Review the interpretation before making it.');
  }
  function inventoryRows(){
    ensure();
    if(!workspace.yarnInventory.length)return '<p class="yarn-empty">No yarn recorded yet. Add a color, weight and number of skeins to start the inventory.</p>';
    return `<div class="yarn-table-wrap"><table class="st-table yarn-table"><thead><tr><th>Color / name</th><th>Brand</th><th>Weight</th><th>Dye lot</th><th>Skeins</th><th>Meters / skein</th><th></th></tr></thead><tbody>${workspace.yarnInventory.map(entry=>`<tr><td>${entry.colorHex?`<span class="yarn-color-swatch" style="background:${esc(entry.colorHex)}" aria-label="Color swatch ${esc(entry.colorHex)}"></span>`:''}<strong>${esc(entry.name)}</strong>${entry.notes?`<br><span class="st-muted">${esc(entry.notes)}</span>`:''}</td><td>${esc(entry.brand||'—')}</td><td>${esc(LABELS[entry.weight]||entry.weight||'—')}</td><td>${esc(entry.dyeLot||'—')}</td><td>${money(entry.skeins)}</td><td>${entry.skeinMeters?esc(entry.skeinMeters):'—'}</td><td class="yarn-row-actions"><button type="button" class="quiet" data-yarn-edit="${esc(entry.id)}">Edit</button><button type="button" class="quiet" data-yarn-delete="${esc(entry.id)}">Delete</button></td></tr>`).join('')}</tbody></table></div>`;
  }
  function needsRows(rows){
    if(!rows.length)return '<p class="yarn-empty">No active generated or Studio projects need yarn right now. The inventory still works on its own.</p>';
    return `<div class="yarn-table-wrap"><table class="st-table yarn-table"><thead><tr><th>Color</th><th>Weight</th><th>Projects</th><th>Planning estimate</th><th>Owned</th></tr></thead><tbody>${rows.map(row=>`<tr><td><strong>${esc(row.color)}</strong></td><td>${esc(LABELS[row.weight]||row.weight)}</td><td>${esc(row.projects.join(', '))}</td><td>${esc(row.estimates.join(' · ')||'Check project materials')}</td><td>${row.skeins} skein${row.skeins===1?'':'s'}${row.available?` · ${Math.round(row.available)} m`:''}</td></tr>`).join('')}</tbody></table></div>`;
  }
  function shoppingList(rows){
    const shopping=rows.filter(row=>row.buy==null||row.buy>0);
    if(!shopping.length)return '<p class="yarn-empty">Everything needed by active projects is covered by your inventory. Add more yarn or start another project to create shopping items.</p>';
    return `<ul class="yarn-shop-list">${shopping.map(row=>`<li class="${row.checked?'yarn-bought':''}"><label class="inline-check"><input type="checkbox" data-yarn-buy="${esc(row.key)}" ${row.checked?'checked':''}> <span><strong>${esc(row.color)}</strong> · ${esc(LABELS[row.weight]||row.weight)}${row.buy!=null?` · buy <strong>${row.buy}</strong> skein${row.buy===1?'':'s'}`:''}${row.meters?` <span class="st-muted">(about ${row.meters} m required)</span>`:''}${row.skeins?` · have ${row.skeins}`:''}</span></label></li>`).join('')}</ul>`;
  }
  function render(){
    ensure();
    const dialog=document.getElementById('yarn-dialog');
    if(!dialog)return;
    const rows=shoppingRows();
    dialog.querySelector('#yarn-dialog-body').innerHTML=`<p class="hint">Inventory is saved with this browser's classic workspace and included in JSON backups. Project needs are estimates for active projects; check the yarn label and your swatch.</p>${workspace.yarnInventory.length?`<section id="stash-first"><div class="yarn-section-heading"><h2>Stash-first projects</h2><button type="button" class="quiet" id="stash-find">Find a project</button></div><p class="hint">Rank catalog projects by colors you already own, compatible yarn weight and recorded yardage.</p></section>`:''}<section><div class="yarn-section-heading"><h2>Active project needs</h2><button type="button" class="quiet" id="yarn-refresh">Refresh</button></div>${needsRows(rows)}</section><section><div class="yarn-section-heading"><h2>Shopping list</h2><button type="button" class="quiet" id="yarn-copy">Copy list</button></div>${shoppingList(rows)}</section><section><div class="yarn-section-heading"><h2>Yarn inventory</h2><span class="st-muted">${workspace.yarnInventory.length} / 200</span></div>${inventoryRows()}<form id="yarn-inventory-form" class="yarn-form"><input type="hidden" name="id"><label>Color / name<input name="name" maxlength="200" required placeholder="e.g. brown"></label><label>Brand<input name="brand" maxlength="200" placeholder="optional"></label><label>Weight<select name="weight">${WEIGHTS.map(weight=>`<option value="${weight}" ${weight==='worsted'?'selected':''}>${esc(LABELS[weight])}</option>`).join('')}</select></label><label>Dye lot<input name="dyeLot" maxlength="200" placeholder="optional"></label><label>Color swatch<input name="colorHex" type="color" value="#b58ad3"></label><label>Skeins<input name="skeins" type="number" min="0" max="999" step="1" value="1" required></label><label>Meters / skein<input name="skeinMeters" type="number" min="0" max="100000" step="1" placeholder="optional"></label><label class="yarn-notes">Notes<input name="notes" maxlength="1000" placeholder="optional"></label><div class="st-actions"><button type="submit" class="primary">Add yarn</button><button type="button" class="quiet" id="yarn-clear">Clear</button><button type="button" class="quiet" id="st-yarn-photo">Sample a yarn photo</button></div><p class="st-error st-warning" role="alert" hidden></p></form></section>`;
    wire();
  }
  function formEntry(form){
    const data=new FormData(form);
    const colorHex=String(data.get('colorHex')||'').trim().toLowerCase();
    const result={id:String(data.get('id')||''),name:String(data.get('name')||'').trim(),brand:String(data.get('brand')||'').trim(),weight:String(data.get('weight')||'other'),dyeLot:String(data.get('dyeLot')||'').trim(),colorHex:/^#[0-9a-f]{6}$/.test(colorHex)?colorHex:'',skeins:Number(data.get('skeins')),skeinMeters:data.get('skeinMeters')?Number(data.get('skeinMeters')):null,notes:String(data.get('notes')||'').trim()};
    if(!result.name)throw Error('Enter a yarn color or name.');
    if(!Number.isInteger(result.skeins)||result.skeins<0||result.skeins>999)throw Error('Skeins must be a whole number from 0 to 999.');
    if(result.skeinMeters!=null&&(!Number.isFinite(result.skeinMeters)||result.skeinMeters<0||result.skeinMeters>100000))throw Error('Meters per skein must be between 0 and 100000.');
    return result;
  }
  function saveEntry(event){
    event.preventDefault();
    event.stopPropagation();
    if(typeof readOnly!=='undefined'&&readOnly)return;
    const form=event.target,error=form.querySelector('.st-error');
    try{
      const entry=formEntry(form);
      ensure();
      if(entry.id){const old=workspace.yarnInventory.find(item=>item.id===entry.id);if(!old)throw Error('That yarn entry no longer exists.');Object.assign(old,entry);}
      else{if(workspace.yarnInventory.length>=200)throw Error('The inventory limit is 200 entries.');workspace.yarnInventory.push({...entry,id:S.M.id()});}
      if(!commit())throw Error('The browser could not save the yarn inventory.');
      render();notify('Yarn inventory saved.');
    }catch(e){error.hidden=false;error.textContent=e.message;form.querySelector('[name=name]')?.focus();}
  }
  function wire(){
    const body=document.getElementById('yarn-dialog-body');
    if(!body)return;
    body.querySelector('#yarn-inventory-form').onsubmit=saveEntry;
    body.querySelector('#yarn-clear').onclick=()=>{const form=body.querySelector('#yarn-inventory-form');form.reset();form.querySelector('[name=id]').value='';form.querySelector('[name=skeins]').value='1';};
    body.querySelector('#st-yarn-photo')?.addEventListener('click',()=>S.run(S.followups?.sampleYarnPhoto));
    body.querySelector('#yarn-refresh').onclick=()=>render();
    const stashFind=body.querySelector('#stash-find');if(stashFind)stashFind.onclick=()=>S.run(stashFinder);
    body.querySelector('#yarn-copy').onclick=async()=>{const lines=shoppingRows().filter(row=>row.buy==null||row.buy>0).map(row=>`${row.checked?'[x]':'[ ]'} ${row.color} · ${LABELS[row.weight]||row.weight}${row.buy!=null?' · buy '+row.buy+' skein'+(row.buy===1?'':'s'):''}`);if(!lines.length){notify('Nothing is on the shopping list.');return;}try{await navigator.clipboard.writeText(lines.join('\n'));notify('Shopping list copied.');}catch{notify('Clipboard access is unavailable.');}};
    for(const button of body.querySelectorAll('[data-yarn-edit]'))button.onclick=()=>{const entry=ensure().yarnInventory.find(item=>item.id===button.dataset.yarnEdit);if(!entry)return;const form=body.querySelector('#yarn-inventory-form');for(const name of ['name','brand','dyeLot','notes'])form.querySelector('[name='+name+']').value=entry[name]||'';form.querySelector('[name=id]').value=entry.id;form.querySelector('[name=weight]').value=entry.weight||'other';form.querySelector('[name=colorHex]').value=entry.colorHex||'#b58ad3';form.querySelector('[name=skeins]').value=entry.skeins;form.querySelector('[name=skeinMeters]').value=entry.skeinMeters||'';form.querySelector('[name=name]').focus();};
    for(const button of body.querySelectorAll('[data-yarn-delete]'))button.onclick=()=>{if(typeof readOnly!=='undefined'&&readOnly)return;const entry=ensure().yarnInventory.find(item=>item.id===button.dataset.yarnDelete);if(!entry||!confirm('Delete '+entry.name+' from the yarn inventory?'))return;workspace.yarnInventory=workspace.yarnInventory.filter(item=>item.id!==entry.id);if(commit())render();};
    for(const box of body.querySelectorAll('[data-yarn-buy]'))box.onchange=()=>{ensure();const existing=workspace.yarnShopping.find(item=>item.key===box.dataset.yarnBuy);if(existing)existing.checked=box.checked;else workspace.yarnShopping.push({key:box.dataset.yarnBuy,checked:box.checked});if(commit()){box.closest('li')?.classList.toggle('yarn-bought',box.checked);box.closest('li')?.querySelector('span')?.classList.toggle('yarn-bought-text',box.checked);}};
  }
  function open(){
    if(!document.getElementById('yarn-dialog')){
      const dialog=document.createElement('dialog');dialog.id='yarn-dialog';dialog.className='yarn-dialog';dialog.innerHTML='<div class="dialog-heading"><h2>Yarn inventory & shopping list</h2><button type="button" class="quiet" id="yarn-close">Close</button></div><div id="yarn-dialog-body"></div>';document.body.append(dialog);dialog.querySelector('#yarn-close').onclick=()=>dialog.close();dialog.addEventListener('click',event=>{if(event.target===dialog)dialog.close();});
    }
    render();const dialog=document.getElementById('yarn-dialog');if(!dialog.open)dialog.showModal();
  }
  function adjustSkeins(id,delta){
    ensure();const entry=workspace.yarnInventory.find(item=>item.id===id);if(!entry)throw Error('That yarn entry no longer exists.');
    const next=Math.max(0,(Number(entry.skeins)||0)+Number(delta));if(!Number.isInteger(next)||next>999)throw Error('Yarn skein count must stay between 0 and 999.');
    entry.skeins=next;if(!commit())throw Error('The browser could not save the yarn inventory.');render();return entry;
  }
  S.yarn={open,activeNeeds,shoppingRows,render,entries:()=>ensure().yarnInventory,adjustSkeins,stashProjects,stashFinder,openStashProject,parseMeters:meters};
})();
