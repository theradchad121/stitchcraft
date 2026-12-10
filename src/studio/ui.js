globalThis.StitchStudio = (() => {
  const M=StitchStudioModel,D=StitchStudioStore;
  const S={M,D,records:[],view:'create',build:null,selected:null,undo:[],redo:[],dirty:false,page:0,query:'',category:'',source:'',favorites:false,sort:'newest',urls:new Map()};
  const $=id=>document.getElementById(id);
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const button=(text,action,extra='')=>`<button type="button" data-st="${action}" ${extra}>${esc(text)}</button>`;
  const input=(label,name,value='',type='text')=>`<label>${esc(label)}<input name="${name}" type="${type}" value="${esc(value)}"></label>`;
  const area=(label,name,value='')=>`<label>${esc(label)}<textarea name="${name}" rows="5">${esc(value)}</textarea></label>`;
  const select=(label,name,values,value)=>`<label>${esc(label)}<select name="${name}">${values.map(v=>{const [id,text]=Array.isArray(v)?v:[v,v];return `<option value="${esc(id)}" ${id===value?'selected':''}>${esc(text)}</option>`;}).join('')}</select></label>`;
  const list=kind=>S.records.filter(r=>r.kind===kind&&!r.deletedAt);
  const find=id=>S.records.find(r=>r.id===id);
  function writable(){if(typeof readOnly==='undefined'||readOnly)throw Error('This tab is read-only. Close the other StitchCraft tab and reload before editing.');}
  async function refresh(){S.records=await D.all();}
  async function save(records,assets=[],deletes=[]){writable();await D.commit(records,assets,deletes);const cache=new Map(S.records.map(r=>[r.id,r]));for(const r of records)cache.set(r.id,r);for(const id of deletes)cache.delete(id);S.records=[...cache.values()];await S.afterSave?.(records,assets,deletes);}
  function notify(text){$('st-status').textContent=text;}
  async function run(fn){try{await fn();}catch(e){notify(e.message||String(e));const d=[...document.querySelectorAll('dialog[open]')].at(-1);if(d){let error=d.querySelector('.st-error');if(!error){error=document.createElement('p');error.className='st-error st-warning';error.setAttribute('role','alert');d.prepend(error);}error.textContent=e.message||String(e);}console.error('StitchCraft studio:',e);}}
  function download(blob,name){const a=document.createElement('a'),url=URL.createObjectURL(blob);a.href=url;a.download=name.replace(/[<>:"/\\|?*]/g,'-');a.click();setTimeout(()=>URL.revokeObjectURL(url),60000);}
  function dialog(title,body,actions=[['Save','save'],['Cancel','cancel']]){
    return new Promise(resolve=>{
      const d=document.createElement('dialog');d.className='st-dialog';d.innerHTML=`<form><h2>${esc(title)}</h2>${body}<div class="st-actions">${actions.map(([text,value])=>`<button type="${value==='save'?'submit':'button'}" data-answer="${value}">${esc(text)}</button>`).join('')}</div></form>`;
      document.body.append(d);const done=answer=>{const data=new FormData(d.querySelector('form'));d.close();d.remove();resolve({answer,data});};
      d.addEventListener('click',e=>{const b=e.target.closest('[data-answer]');if(b&&b.type!=='submit')done(b.dataset.answer);});
      d.querySelector('form').onsubmit=e=>{e.preventDefault();done('save');};d.oncancel=e=>{e.preventDefault();done('cancel');};d.showModal();
    });
  }
  function formDialog({title,body,actions=[['Save','save'],['Cancel','cancel']],validate}){
    return new Promise(resolve=>{
      const d=document.createElement('dialog');d.className='st-dialog';d.innerHTML=`<form novalidate><h2>${esc(title)}</h2>${body}<p class="st-error st-warning" role="alert" hidden></p><div class="st-actions">${actions.map(([text,value])=>`<button type="${value==='save'?'submit':'button'}" data-answer="${value}">${esc(text)}</button>`).join('')}</div></form>`;
      document.body.append(d);const form=d.querySelector('form'),error=d.querySelector('.st-error');
      const done=answer=>{const data=new FormData(form);d.close();d.remove();resolve({answer,data});};
      d.addEventListener('click',e=>{const b=e.target.closest('[data-answer]');if(b&&b.type!=='submit')done(b.dataset.answer);});
      form.onsubmit=e=>{e.preventDefault();const data=new FormData(form);let message='';try{message=validate?.(data)||'';}catch(err){message=err.message||String(err);}if(message){error.hidden=false;error.textContent=message;form.querySelector('[name]')?.focus();return;}done('save');};
      d.oncancel=e=>{e.preventDefault();done('cancel');};d.showModal();
    });
  }
  async function url(assetId){if(!assetId)return '';if(!S.urls.has(assetId)){const a=await D.get(assetId,'assets');if(a?.blob)S.urls.set(assetId,URL.createObjectURL(a.blob));}return S.urls.get(assetId)||'';}
  async function thumbnails(){for(const el of $('st-content').querySelectorAll('[data-asset]')){const u=await url(el.dataset.asset);if(el.isConnected&&u)el.src=u;}}
  function switchView(view){S.view=view;const classic=view==='create';$('st-content').hidden=classic;for(const el of S.classic)el.hidden=classic?S.hidden.get(el):true;document.body.classList.toggle('st-open',!classic);for(const b of $('st-nav').querySelectorAll('[data-view]'))b.setAttribute('aria-current',b.dataset.view===view?'page':'false');render();}
  function render(){if(S.view==='create')return;const handlers={single:()=>S.renderSingleParts?.(),library:renderLibrary,import:S.renderSources,build:S.renderBuilder,projects:S.renderProjects,settings:S.renderSettings};handlers[S.view]?.();thumbnails();}
  async function editComponent(id,initial={}){
    const existing=find(id),part=existing||M.component(initial),sourceChoices=[['','User-created'],...list('source').map(s=>[s.id,s.name])];
    const {answer,data}=await formDialog({title:existing?'Edit part':'Create a part',body:input('Part name','name',part.name)+select('Category','category',[...new Set([...M.categories,part.category])],part.category)+input('Custom category (optional)','customCategory')+input('Quantity','quantity',part.quantity,'number')+select('Source','sourceId',sourceChoices,part.sourceId||'')+input('Source pages (comma separated)','pages',(part.pages||[]).join(', '))+area('Instructions / rounds / stitch counts','instructions',part.instructions)+area('Materials, yarn brand, weight and original colors','materials',part.materials)+area('Assembly directions','assembly',part.assembly)+input('Tags (comma separated)','tags',(part.tags||[]).join(', '))+area('Notes','notes',part.notes)+`<details><summary>Original instructions (kept for recovery)</summary><pre>${esc(part.originalInstructions)}</pre></details>`,actions:[['Save','save'],...(existing?[['Restore original instructions','original'],['View version history','history']]:[]),['Cancel','cancel']],validate(data){if(!data.get('name').trim())return 'Enter a part name.';const quantity=Number(data.get('quantity'));if(!Number.isInteger(quantity)||quantity<1||quantity>999)return 'Quantity must be a whole number from 1 to 999.';return '';}});
    if(answer==='cancel')return;
    if(answer==='history'){await S.versionHistory?.(id);return;}
    if(answer==='original'){await save([M.revise(part,{instructions:part.originalInstructions})]);render();return;}
    if(!data.get('name').trim())throw Error('Enter a part name.');
    const quantity=Number(data.get('quantity'));if(!Number.isInteger(quantity)||quantity<1||quantity>999)throw Error('Quantity must be a whole number from 1 to 999.');
    const source=find(data.get('sourceId')),changes={name:data.get('name').trim(),category:data.get('customCategory').trim()||data.get('category'),quantity,sourceId:data.get('sourceId')||null,sourceName:source?.name||part.sourceName,pages:data.get('pages').split(',').map(Number).filter(n=>Number.isInteger(n)&&n>0),instructions:data.get('instructions'),materials:data.get('materials'),assembly:data.get('assembly'),tags:data.get('tags').split(',').map(s=>s.trim()).filter(Boolean),notes:data.get('notes')};
    const next=existing?M.revise(part,changes):{...part,...changes,version:1,updatedAt:M.stamp()};
    if(!existing)next.originalInstructions=next.instructions;
    await save([next]);notify('Part saved. Existing builds keep their saved version until you replace it.');render();
  }
  function renderLibrary(){
    const catalogBases=E.catalogBaseKeys?E.catalogBaseKeys():Object.keys(E.BASES);
    let parts=list('component').filter(p=>(!S.category||p.category===S.category)&&(!S.source||p.sourceId===S.source)&&(!S.favorites||p.favorite)&&[p.name,p.category,p.sourceName,find(p.sourceId)?.name,...p.tags,p.instructions,p.notes].join(' ').toLowerCase().includes(S.query.toLowerCase()));
    parts.sort((a,b)=>S.sort==='name'?a.name.localeCompare(b.name):b.updatedAt.localeCompare(a.updatedAt));
    const count=parts.length,totalParts=list('component').length;S.page=Math.min(S.page,Math.max(0,Math.ceil(count/24)-1));parts=parts.slice(S.page*24,S.page*24+24);
    $('st-content').innerHTML=`<div class="st-heading"><div><p class="st-eyebrow">YOUR REUSABLE PATTERN PARTS</p><h1>Component library</h1><p>Keep directions and their source together. Add any number of parts to a build.</p></div>${button('Create a part','new-part')}</div><div class="st-filters">${input('Search parts, instructions and notes','search',S.query)}${select('Category','filterCategory',[['','All categories'],...[...new Set([...M.categories,...list('component').map(p=>p.category)])]],S.category)}${select('Source','filterSource',[['','All sources'],...list('source').map(s=>[s.id,s.name])],S.source)}${select('Sort','sort',[['newest','Newest first'],['name','Name']],S.sort)}<label class="st-check"><input type="checkbox" name="favorites" ${S.favorites?'checked':''}>Favorites only</label></div><p>${count} saved parts · page ${S.page+1}</p><div class="st-grid">${parts.map(p=>`<article class="st-card"><div class="st-thumb">${p.thumbnailId?`<img data-asset="${esc(p.thumbnailId)}" alt="${esc(p.name)} crop">`:`<span aria-hidden="true">🧶</span>`}</div><h2>${esc(p.name)} <small>× ${p.quantity}</small></h2><p>${esc(p.category)} · ${esc(find(p.sourceId)?.name||p.sourceName||'User-created')}</p><p class="st-muted">${esc(p.tags.join(' · '))}</p><div class="st-actions">${button('Add to build','add-part',`data-id="${p.id}"`)}${button('History','version-history',`data-id="${p.id}"`)}${button('Edit','edit-part',`data-id="${p.id}"`)}${button(p.favorite?'★ Favorite':'☆ Favorite','favorite',`data-id="${p.id}" aria-pressed="${!!p.favorite}"`)}${button('Crop image','crop-part',`data-id="${p.id}"`)}${button('Delete','delete-part',`data-id="${p.id}"`)}</div></article>`).join('')||`<div class="st-empty"><h2>${totalParts?'No matching parts':'No parts yet'}</h2><p>${totalParts?'Try a different search or clear the filters.':'Create a part from your own directions, or import a PDF and review it into reusable parts.'}</p><div class="st-actions">${totalParts?button('Clear filters','clear-part-filters'):''}${button('Create a part','new-part')}${button('Import patterns','go-import')}${button('Browse built-in catalog','browse-catalog')}</div></div>`}</div><div class="st-actions">${button('Previous page','parts-prev',S.page===0?'disabled':'')}${button('Next page','parts-next',(S.page+1)*24>=count?'disabled':'')}${button('Export component pack','pack')}</div><details class="st-catalog"><summary>Built-in catalog · ${catalogBases.length} characters + guided combinations</summary><p>Generate reusable parts from the existing checked recipes. For outfits, traits and accessories, use Create and then “Use current pattern’s parts.”</p><div class="st-filters">${select('Character','catalogBase',catalogBases.map(k=>[k,pretty(k)]),catalogBases[0])}${button('Add recipe parts to library','catalog')}${button('Use current pattern’s parts','current-parts')}</div></details>`;
  }
  async function capturePattern(pattern,name,projectId){
    const source=M.record('source',{name,filename:'StitchCraft generated pattern',sourceType:'generated',originalPattern:structuredClone(pattern),legacyProjectId:projectId||null,rawText:E.toText(pattern),pages:[],importedAt:M.stamp()});
    const parts=pattern.pieces.map(p=>M.component({name:p.name,category:M.category(p.name),sourceId:source.id,sourceName:name,instructions:[p.note,...p.rows.flatMap(r=>[r.before||'',(p.mode==='row'?'Row ':'Round ')+r.number+': '+StitchCraftStyle.formatRow(r.text,r.count)]),p.finish].filter(Boolean).join('\n'),materials:`${p.color} ${pattern.options.yarn} yarn; ${pattern.options.hook} mm hook. ${pattern.yarnEstimate||''}`,originalColor:p.color,assembly:pattern.assembly.join('\n'),generatedPiece:structuredClone(p),generatedPatternId:source.id,tags:['generated',pattern.spec.type]}));
    await save([source,...parts]);notify(`Saved ${parts.length} parts from ${name}. Generated fit checks apply to the original pattern; mixed combinations require review.`);switchView('library');return parts;
  }
  async function removePart(id){const p=find(id);const {answer}=await dialog('Move part to trash?',`<p>${esc(p.name)} will leave the library. Saved builds retain their own copy. You can restore it in Backups & recovery.</p>`,[['Move to trash','save'],['Cancel','cancel']]);if(answer==='save'){await save([{...p,deletedAt:M.stamp()}]);render();}}
  async function action(action,el){
    const id=el.dataset.id;
    const handlers={
      'new-part':()=>editComponent(), 'edit-part':()=>editComponent(id),'favorite':async()=>{const p=find(id);await save([{...p,favorite:!p.favorite,updatedAt:M.stamp()}]);render();},'delete-part':()=>removePart(id),
      'parts-prev':()=>{S.page--;render();},'parts-next':()=>{S.page++;render();},'catalog':()=>{const key=$('st-content').querySelector('[name=catalogBase]').value;const p=E.generate(E.BASES[key][0]);return capturePattern(p,p.title);},
      'current-parts':()=>{if(!current?.pattern||current.legacy)throw Error('Generate or open a pattern in Create first.');return capturePattern(current.pattern,current.name||current.pattern.title,current.id);},
      'add-part':()=>{S.addPart(find(id));switchView('build');},'crop-part':()=>S.cropPart(id),'pack':()=>S.exportPack(),
    };
    if(handlers[action])await handlers[action]();else await S.actions?.[action]?.(el);
  }
  async function init(){
    S.classic=[...document.body.children].filter(e=>!['SCRIPT','STYLE','DIALOG'].includes(e.tagName)&&!['toast','phone-install'].includes(e.id));S.hidden=new Map(S.classic.map(e=>[e,e.hidden]));
    const header=document.createElement('div');header.id='st-header';header.innerHTML=`<nav id="st-nav" aria-label="StitchCraft workspaces"><strong>StitchCraft <small>STUDIO</small></strong>${[['create','Create','Start a new pattern from an idea or manual controls'],['single','Single parts','Make one generic part for any project'],['import','Import','Import PDFs, images and source patterns'],['build','Combine','Combine reusable parts into a project'],['library','Part library','Find saved parts and built-in recipes'],['projects','Projects','Continue a saved project'],['settings','Backups & recovery','Settings, backups and recovery']].map(([id,label,title])=>`<button type="button" data-view="${id}" title="${title}" aria-current="${id==='create'?'page':'false'}">${label}</button>`).join('')}</nav><p id="st-status" role="status" aria-live="polite">Preparing your local library…</p>`;document.body.prepend(header);const main=document.createElement('main');main.id='st-content';main.hidden=true;header.after(main);const phoneInstall=document.getElementById('phone-install');if(phoneInstall)header.after(phoneInstall);
    header.onclick=e=>{const b=e.target.closest('[data-view]');if(b)switchView(b.dataset.view);};main.onclick=e=>{const b=e.target.closest('[data-st]');if(b)run(()=>action(b.dataset.st,b));};
    main.addEventListener('change',e=>run(async()=>{const n=e.target.name;if(['filterCategory','filterSource','sort','favorites'].includes(n)){S[{filterCategory:'category',filterSource:'source',sort:'sort',favorites:'favorites'}[n]]=n==='favorites'?e.target.checked:e.target.value;S.page=0;render();}else if(n==='search'){S.query=e.target.value;S.page=0;render();}else if(n==='sourceSearch'){S.sourceSearch=e.target.value;render();}else await S.change?.(e);}));
    let searchTimer;
    main.addEventListener('input',e=>{
      const name=e.target.name;if(!['search','projectSearch','sourceSearch'].includes(name))return;
      const value=e.target.value;
      if(name==='search'){S.query=value;S.page=0;}else S[name]=value;
      clearTimeout(searchTimer);
      searchTimer=setTimeout(()=>{
        render();
        requestAnimationFrame(()=>{const next=$('st-content').querySelector(`[name="${name}"]`);if(!next)return;next.focus();if(typeof next.setSelectionRange==='function')next.setSelectionRange(value.length,value.length);});
      },140);
    });
    window.addEventListener('beforeunload',e=>{if(S.dirty){e.preventDefault();e.returnValue='';}});
    try{await D.open();const report=await D.archive();await refresh();notify(report?`Original data archived safely: ${report.report.projects} projects, ${report.report.progress} checked rounds. Your original projects remain in Create.`:'Ready. Your work stays on this device. Export a backup before moving the app.');}catch(e){notify('Studio storage is unavailable: '+e.message+' Create remains available.');}
  }
  Object.assign(S,{$,esc,button,input,area,select,list,find,writable,refresh,save,notify,run,download,dialog,formDialog,url,render,switchView,editComponent,capturePattern,init,actions:{}});
  Object.assign(S.actions,{'go-create':()=>switchView('create'),'go-import':()=>switchView('import'),'go-library':()=>switchView('library'),'browse-catalog':()=>{switchView('library');const details=$('st-content').querySelector('details.st-catalog');if(!details)return;details.open=true;details.scrollIntoView({block:'center'});details.querySelector('select')?.focus();},'clear-part-filters':()=>{S.query='';S.category='';S.source='';S.favorites=false;S.page=0;render();},'clear-source-search':()=>{S.sourceSearch='';render();}});
  return S;
})();
