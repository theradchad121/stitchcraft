/* Studio 2.8 follow-up tools. This file is additive; the frozen legacy source
   remains untouched. It adds calibration feedback, pattern health, instruction
   search, stitch charts, yarn reservations, share-pack round trips, install and
   storage checks, an accessibility/portability report and photo color sampling. */
(() => {
  const S=StitchStudio;
  if(!S)return;
  const {M,D,$,esc,button,input,area,select,list,find,save,notify,dialog}=S;
  const project=()=>S.projectId?find(S.projectId):null;
  const positive=value=>{const n=Number(value);return Number.isFinite(n)&&n>0?n:null;};
  const textValue=value=>String(value??'').trim();
  const byteSize=bytes=>bytes==null?'—':bytes>=1048576?(bytes/1048576).toFixed(1)+' MB':Math.max(1,Math.round(bytes/1024))+' KB';

  // 1. Fit test and a closed calibration loop.
  function calibrationAnalysis(p=project()){
    if(!p)return {available:false,status:'Open a project to review calibration.',recommendations:[]};
    const plan=p.gaugePlan||{},fit=p.fitTest||{},cal=p.calibration||{};
    const actualGauge=positive(cal.gauge)||positive(fit.swatchGauge);
    const actualRowGauge=positive(cal.rowGauge)||positive(fit.swatchRowGauge);
    const plannedGauge=positive(plan.yourGauge)||positive(plan.patternGauge);
    const plannedRowGauge=positive(plan.yourRowGauge)||positive(plan.patternRowGauge);
    const actualWidth=positive(cal.width)||positive(fit.actualWidth);
    const actualHeight=positive(cal.height)||positive(fit.actualHeight);
    const desiredWidth=positive(plan.desiredWidthCm)||positive(plan.patternWidthCm);
    const desiredHeight=positive(plan.desiredHeightCm)||positive(plan.patternHeightCm);
    const gaugeDrift=actualGauge&&plannedGauge?actualGauge/plannedGauge:null;
    const rowDrift=actualRowGauge&&plannedRowGauge?actualRowGauge/plannedRowGauge:null;
    const widthDelta=actualWidth&&desiredWidth?actualWidth-desiredWidth:null;
    const heightDelta=actualHeight&&desiredHeight?actualHeight-desiredHeight:null;
    const yarnGrams=positive(cal.grams)||positive(fit.yarnGrams);
    const recommendations=[];
    if(!actualGauge&&!actualWidth)recommendations.push('Crochet a swatch and record its gauge, then add a finished-object calibration after the first sample.');
    if(gaugeDrift!=null&&Math.abs(gaugeDrift-1)>=.08)recommendations.push('Your gauge is '+(gaugeDrift>1?'tighter':'looser')+' than planned by '+Math.round(Math.abs(gaugeDrift-1)*100)+'%. Adjust hook size or use the new gauge in the planning guide.');
    if(widthDelta!=null&&Math.abs(widthDelta)>=.5)recommendations.push('The finished width is '+Math.round(Math.abs(widthDelta)*10)/10+' cm '+(widthDelta>0?'larger':'smaller')+' than the target. Check stuffing and whether the last rounds were stretched.');
    if(heightDelta!=null&&Math.abs(heightDelta)>=.5)recommendations.push('The finished height differs by '+Math.round(Math.abs(heightDelta)*10)/10+' cm; compare row gauge before changing the stitch count.');
    if(yarnGrams)recommendations.push('Record '+yarnGrams+' g against the yarn reservation so the next project starts from actual usage.');
    if(!recommendations.length)recommendations.push('The recorded fit is close to the plan. Keep this calibration with the project and use it as a baseline for the next sample.');
    const available=!!(actualGauge||actualWidth||actualHeight||yarnGrams);
    return {available,status:available?'Calibration recorded · review the drift before the next size change.':'No finished measurements yet.',actualGauge,actualRowGauge,plannedGauge,plannedRowGauge,actualWidth,actualHeight,desiredWidth,desiredHeight,gaugeDrift,rowDrift,widthDelta,heightDelta,yarnGrams,recommendations};
  }
  async function saveFitTest(projectId,fields={}){
    const p=find(projectId);if(!p)throw Error('Open a Studio project first.');
    const fitTest={swatchGauge:positive(fields.swatchGauge),swatchRowGauge:positive(fields.swatchRowGauge),sampleWidth:positive(fields.sampleWidth),sampleHeight:positive(fields.sampleHeight),actualWidth:positive(fields.actualWidth),actualHeight:positive(fields.actualHeight),yarnGrams:positive(fields.yarnGrams),notes:textValue(fields.notes),at:M.stamp()};
    await save([{...p,fitTest,updatedAt:M.stamp()}]);return fitTest;
  }
  async function fitTest(){
    const p=project();if(!p)throw Error('Open a Studio project first.');
    const fit=p.fitTest||{},cal=p.calibration||{};
    const {answer,data}=await S.formDialog({title:'Guided fit test',body:'<p>Record one small sample before committing to a full make. These numbers stay with the project and feed the calibration review.</p>'+input('Swatch stitches / 10 cm','swatchGauge',fit.swatchGauge??cal.gauge??'','number')+input('Swatch rows / 10 cm','swatchRowGauge',fit.swatchRowGauge??cal.rowGauge??'','number')+input('Sample width (cm)','sampleWidth',fit.sampleWidth??'','number')+input('Sample height (cm)','sampleHeight',fit.sampleHeight??'','number')+input('Finished width (cm)','actualWidth',fit.actualWidth??cal.width??'','number')+input('Finished height (cm)','actualHeight',fit.actualHeight??cal.height??'','number')+input('Yarn used (g)','yarnGrams',fit.yarnGrams??cal.grams??'','number')+area('What fit or construction issue did you find?','notes',fit.notes||cal.notes||''),validate(data){for(const key of ['swatchGauge','swatchRowGauge','sampleWidth','sampleHeight','actualWidth','actualHeight','yarnGrams'])if(data.get(key)&&!(Number(data.get(key))>0))return 'Measurements must be empty or greater than zero.';return '';}});
    if(answer!=='save')return;
    await saveFitTest(p.id,{swatchGauge:data.get('swatchGauge'),swatchRowGauge:data.get('swatchRowGauge'),sampleWidth:data.get('sampleWidth'),sampleHeight:data.get('sampleHeight'),actualWidth:data.get('actualWidth'),actualHeight:data.get('actualHeight'),yarnGrams:data.get('yarnGrams'),notes:data.get('notes')});notify('Fit test saved. Open Calibration review to compare it with the plan.');S.render();
  }
  async function applyCalibration(){
    const p=project();if(!p)throw Error('Open a Studio project first.');
    const analysis=calibrationAnalysis(p);if(!analysis.available)throw Error('Record a fit test or calibration first.');
    const plan=p.gaugePlan||{},next=M.scalePlan({...plan,yourGauge:analysis.actualGauge||plan.yourGauge,yourRowGauge:analysis.actualRowGauge||plan.yourRowGauge});
    await save([{...p,gaugePlan:{...next,calibrationAppliedAt:M.stamp()},updatedAt:M.stamp()}]);
    notify('Planning gauge updated from the actual fit. Review the new targets before crocheting.');S.render();
  }
  async function calibrationLoop(){
    const p=project();if(!p)throw Error('Open a Studio project first.');
    const a=calibrationAnalysis(p);
    const rows=[['Gauge / 10 cm',a.actualGauge??'—',a.plannedGauge??'—'],['Rows / 10 cm',a.actualRowGauge??'—',a.plannedRowGauge??'—'],['Width',a.actualWidth??'—',a.desiredWidth??'—'],['Height',a.actualHeight??'—',a.desiredHeight??'—'],['Yarn used',a.yarnGrams?a.yarnGrams+' g':'—','—']];
    const body='<p>'+esc(a.status)+'</p><div class="st-table-wrap"><table class="st-table"><thead><tr><th>Measure</th><th>Actual</th><th>Planned / target</th></tr></thead><tbody>'+rows.map(row=>`<tr><td>${esc(row[0])}</td><td>${esc(row[1])}</td><td>${esc(row[2])}</td></tr>`).join('')+'</tbody></table></div><h3>What to do next</h3><ul>'+a.recommendations.map(item=>`<li>${esc(item)}</li>`).join('')+'</ul><p class="st-muted">These are observations, not a guarantee of physical fit. Measure again after washing or blocking if that is how the finished item will be used.</p>';
    const {answer}=await dialog('Calibration review · '+p.name,body,[...(a.available?[['Update planning gauge','apply']]:[]),['Close','cancel']]);
    if(answer==='apply')await applyCalibration();
  }
  async function fitStatus(){const p=project();if(!p)return;const status=$('st-followup-status');if(status)status.textContent=calibrationAnalysis(p).status+' '+(p.yarnReservations||[]).filter(x=>x.status==='reserved').length+' yarn reservation(s).';}

  // 2. Advisory pattern health and safe normalization.
  function normalizePattern(text){
    return M.ocrClean(String(text||''))
      .replace(/[×*]/g,'x')
      .replace(/\bRnd[.,:]?\s*/gi,'Rnd ')
      .replace(/\b(?:sc|hdc|dc)\s*2\s*tog\b/gi,match=>match.toLowerCase().replace(/\s+/g,''))
      .replace(/[ \t]+/g,' ')
      .replace(/\s*\n\s*/g,'\n').trim();
  }
  function analyzePattern(raw){
    const text=String(raw||''),lines=text.split(/\r?\n/),issues=[],seen=new Map();let last=null;
    for(let index=0;index<lines.length;index++){
      const line=lines[index],marker=line.match(/^\s*(?:rnd|round|row|r)\s*(\d+)\s*[:.\-–—]?/i),stated=M.countAtEnd(line);
      if(marker){
        const number=Number(marker[1]);
        if(seen.has(number))issues.push({level:'warning',line:index+1,message:'Row or round '+number+' is repeated.',suggestion:'Renumber the repeated section before saving.',text:line});
        if(last!=null&&number!==last+1&&number!==last)issues.push({level:'info',line:index+1,message:'Row numbering jumps from '+last+' to '+number+'.',suggestion:'Check that no section was skipped.',text:line});
        seen.set(number,index);last=number;
      }
      const body=line.replace(/^\s*(?:rnd|round|row|r)\s*\d+\s*[:.\-–—]?\s*/i,'').replace(/\s*(?:\([^)]*\)|\[[^\]]*\]|=\s*\d+)\s*$/,'').trim();
      const computed=body?M.parseCounts(body):null;
      if(stated!=null&&computed!=null&&computed!==stated)issues.push({level:'error',line:index+1,message:'Written total '+stated+' does not match the parsed count '+computed+'.',suggestion:'Use '+computed+' or recount the round after checking the repeats.',text:line});
      if(stated==null&&marker&&/\b(?:sc|hdc|dc|inc|dec|2tog|tog)\b/i.test(body))issues.push({level:'info',line:index+1,message:'This round has stitches but no written end-of-round total.',suggestion:'Add a total such as ('+(computed??'?')+') so the count can be checked.',text:line});
    }
    if(!issues.length)issues.push({level:'ok',line:0,message:'No obvious count, numbering or missing-total issues were found.',suggestion:'Arithmetic is advisory; still check the written pattern against the actual crochet.',text:''});
    const normalized=normalizePattern(text);
    return {issues,normalized,changed:normalized!==text.trim(),lines:lines.length};
  }
  async function patternHealth(el){
    const id=el?.dataset?.id;let target=id?find(id):null,isSource=target?.kind==='source',editable=target?.kind==='component',text=isSource?target.rawText:target?.instructions;
    if(!target){const p=project(),section=p?.sections?.[0];if(section){target={name:p.name,kind:'project'};editable=false;text=(section.instructions||[]).map(row=>row.text).join('\n');}}
    if(!text)throw Error('Choose a part or source with instructions first.');
    const report=analyzePattern(text),errors=report.issues.filter(x=>x.level==='error').length,warnings=report.issues.filter(x=>x.level==='warning').length;
    const body='<p><strong>'+esc(target.name||'Pattern')+'</strong> · '+report.lines+' lines · '+errors+' count mismatch'+(errors===1?'':'es')+' · '+warnings+' numbering warning'+(warnings===1?'':'s')+'.</p><div class="st-health-list">'+report.issues.map(issue=>`<div class="st-health-${esc(issue.level)}"><b>${issue.line?'Line '+issue.line:'Review'}</b> ${esc(issue.message)}<br><span>${esc(issue.suggestion)}</span></div>`).join('')+'</div><details><summary>Safe normalization preview</summary><pre class="st-source-excerpt">'+esc(report.normalized)+'</pre></details><p class="st-muted">Pattern health is advisory. It does not rewrite increases, decreases or total counts automatically.</p>';
    const {answer}=await dialog('Pattern health · '+(target.name||'pattern'),body,editable?[['Use normalized text','apply'],['Close','cancel']]:[['Close','cancel']]);
    if(answer==='apply'&&editable){await save([{...target,instructions:report.normalized,updatedAt:M.stamp()}]);notify('Safe normalization applied. Review the edited instructions before use.');S.render();}
  }

  // 3. Instruction search across Studio and preserved projects.
  function searchInstructions(query){
    const q=textValue(query).toLowerCase();if(q.length<2)return [];
    const out=[],add=(item)=>{if(out.length<120)out.push(item);};
    for(const p of list('project')){
      const rows=typeof S.projectSteps==='function'?S.projectSteps(p):[];
      rows.forEach((row,index)=>{const text=String(row.text||'');if((text+' '+row.part+' '+p.name).toLowerCase().includes(q))add({kind:'project',id:p.id,index,key:row.key,title:p.name||'Untitled project',part:row.part||'Project',text});});
      if(String(p.notes||'').toLowerCase().includes(q))add({kind:'project',id:p.id,index:Math.max(0,(p.step||0)),title:p.name||'Untitled project',part:'Project notes',text:p.notes});
      if(String(p.assembly||'').toLowerCase().includes(q))add({kind:'project',id:p.id,index:Math.max(0,(p.step||0)),title:p.name||'Untitled project',part:'Assembly',text:p.assembly});
    }
    for(const part of list('component')){
      String(part.instructions||'').split(/\r?\n/).forEach((text,index)=>{if((text+' '+part.name+' '+part.notes+' '+part.materials).toLowerCase().includes(q))add({kind:'component',id:part.id,index,title:part.name||'Untitled part',part:part.category||'Part',text});});
    }
    for(const source of list('source')){
      const lines=String(source.rawText||'').split(/\r?\n/);
      for(let index=0;index<lines.length&&out.length<120;index++){const text=lines[index];if(text.toLowerCase().includes(q))add({kind:'source',id:source.id,index,title:source.name||source.filename||'Source',part:'Imported source',text});}
    }
    if(typeof library!=='undefined'&&Array.isArray(library))for(const item of library){
      if(item?.legacy)continue;
      for(const piece of item?.pattern?.pieces||[])for(const [index,row] of (piece.rows||[]).entries()){const text=row.text||row.before||'';if((text+' '+piece.name+' '+item.name).toLowerCase().includes(q))add({kind:'classic',id:item.id,index,title:item.name||item.pattern?.title||'Guided pattern',part:piece.name||'Pattern',text});}
    }
    return out;
  }
  async function openInstructionResult(result){
    if(result.kind==='project'){
      const p=find(result.id);if(!p)throw Error('That project is no longer available.');
      p.step=Math.max(0,Math.min(result.index||0,Math.max(0,(S.projectSteps?.(p)||[]).length-1)));
      await save([{...p,step:p.step,updatedAt:M.stamp()}]);S.projectId=p.id;S.switchView('projects');S.render();
    }else if(result.kind==='component'){
      S.switchView('library');S.query=result.title;S.category='';S.source='';S.favorites=false;S.page=0;S.render();notify('Opened the part library filtered to '+result.title+'.');
    }else if(result.kind==='classic'){
      const item=library?.find(x=>x.id===result.id);if(!item)throw Error('That guided pattern is no longer available.');current=item;S.switchView('create');if(!item.legacy&&typeof restoreInputs==='function')restoreInputs(item.pattern,item.sourceInput);if(typeof render==='function')render();notify('Opened the guided pattern. Use the browser find feature to locate the step.');
    }else{
      S.sourceSearch=result.title;S.switchView('import');notify('Opened the source list filtered to '+result.title+'.');
    }
  }
  async function instructionSearch(){
    let d=document.getElementById('st-instruction-search-dialog');
    if(d)d.remove();
    d=document.createElement('dialog');d.id='st-instruction-search-dialog';d.className='st-command-dialog';d.setAttribute('aria-label','Search instruction steps');
    d.innerHTML='<form method="dialog"><label>Search inside instructions, notes and materials<input id="st-instruction-query" type="search" autocomplete="off" placeholder="e.g. decrease, attach head, lavender…"></label><div id="st-instruction-results" role="listbox" aria-label="Instruction results"></div><div class="st-actions"><button type="button" class="quiet" data-close>Close</button></div></form>';
    document.body.append(d);
    const field=d.querySelector('#st-instruction-query'),results=d.querySelector('#st-instruction-results');let matches=[];
    const paint=()=>{matches=searchInstructions(field.value);results.innerHTML=matches.length?matches.map((item,i)=>`<button type="button" role="option" data-instruction="${i}"><b>${esc(item.title)} · ${esc(item.part)}</b><span>${esc(item.text.slice(0,180))}</span></button>`).join(''):'<p class="hint">Type at least two characters to search every saved instruction.</p>';results.onclick=e=>{const b=e.target.closest('[data-instruction]');if(!b)return;const item=matches[Number(b.dataset.instruction)];d.close();d.remove();S.run(()=>openInstructionResult(item));};};
    field.oninput=paint;paint();d.querySelector('[data-close]').onclick=()=>{d.close();d.remove();};d.addEventListener('click',e=>{if(e.target===d){d.close();d.remove();}});d.showModal();setTimeout(()=>field.focus(),0);
  }

  // 4. A visual row chart for reviewing shaping.
  async function stitchMap(){
    const p=project();if(!p)throw Error('Open a Studio project first.');
    const rows=typeof S.projectSteps==='function'?S.projectSteps(p):[],counts=rows.map(row=>M.countAtEnd(row.text)).filter(n=>n!=null),max=Math.max(1,...counts);
    const body='<p>Bar length shows the written end-of-round count. Badges flag increases and decreases. This is a review chart, not a stitch-by-stitch diagram.</p>'+(rows.length?'<ol class="st-stitch-map">'+rows.slice(0,240).map((row,i)=>{const count=M.countAtEnd(row.text),badges=[/\binc\b/i.test(row.text)?'inc':null,/\bdec\b|2tog/i.test(row.text)?'dec':null].filter(Boolean);return `<li><span class="st-map-no">${i+1}</span><div><b>${esc(row.part)}</b> ${esc(row.text.slice(0,220))} ${badges.map(b=>`<em class="st-map-${b}">${b}</em>`).join(' ')}${count!=null?`<span class="st-map-bar-wrap"><span class="st-map-bar" style="width:${Math.max(2,Math.round(count/max*100))}%"></span><span class="st-map-count">${count}</span></span>`:''}</div></li>`;}).join('')+'</ol>'+(rows.length>240?'<p class="st-muted">Showing the first 240 steps.</p>':'')+'<p class="st-muted">Use this chart to compare shaping at a glance, then return to Working mode for the instructions.</p>':'<p>No instruction rows are saved for this project.</p>');
    await dialog('Stitch map · '+p.name,body,[['Close','cancel']]);
  }

  // 5. Project yarn reservations and depletion.
  function reservationRows(p=project()){
    return (p?.yarnReservations||[]).filter(item=>item.status!=='used');
  }
  function needsFor(p){
    const items=M.materials(p.buildSnapshot||{layers:[]},list('source')).items;
    if(items.length)return items.map(item=>item.name);
    return [...new Set((p.sections||[]).map(section=>section.color||section.materials||'Unspecified yarn'))];
  }
  async function reserveYarn(){
    const p=project();if(!p)throw Error('Open a Studio project first.');
    const entries=S.yarn?.entries?.()||[];if(!entries.length)throw Error('Add yarn to the inventory first, then reserve it for this project.');
    const needs=needsFor(p),options=entries.map(entry=>[entry.id,entry.name+' · '+(entry.skeins||0)+' skein'+(entry.skeins===1?'':'s')]);
    const {answer,data}=await S.formDialog({title:'Reserve yarn for '+p.name,body:'<p>Reserving records which stash entry is intended for this project. It does not remove yarn until you mark it used.</p>'+select('Project yarn / color','need',needs,needs[0])+select('Inventory entry','entry',options,options[0][0])+input('Skeins to reserve','skeins','1','number'),validate(data){const n=Number(data.get('skeins'));return Number.isInteger(n)&&n>0&&n<=999?'':'Reserve a whole number of skeins from 1 to 999.';}});
    if(answer!=='save')return;
    const entry=entries.find(item=>item.id===data.get('entry'));if(!entry)throw Error('That inventory entry no longer exists.');
    await reserveYarnFor(p.id,entry,data.get('need'),Number(data.get('skeins')));
    notify('Yarn reserved for '+p.name+'. Mark it used when the project is underway.');
  }
  async function reserveYarnFor(projectId,entry,need,skeins){
    const p=find(projectId);if(!p)throw Error('Open a Studio project first.');
    const reservation={id:M.id(),entryId:entry.id,entryName:entry.name,need:textValue(need)||entry.name,skeins:Number(skeins)||1,status:'reserved',at:M.stamp()};
    await save([{...p,yarnReservations:[...(p.yarnReservations||[]),reservation],updatedAt:M.stamp()}]);
    S.render();return reservation;
  }
  async function useYarnReservation(){
    const p=project();if(!p)throw Error('Open a Studio project first.');
    const active=reservationRows(p);if(!active.length)throw Error('This project has no active yarn reservations.');
    const {answer,data}=await dialog('Mark reserved yarn used',select('Reservation','reservation',active.map(item=>[item.id,item.entryName+' · '+item.skeins+' skein'+(item.skeins===1?'':'s')+' · '+item.need]),active[0].id)+'<p>Marking a reservation used subtracts those skeins from the inventory. You can correct the inventory later.</p>',[['Mark used','save'],['Cancel','cancel']]);
    if(answer!=='save')return;
    const reservation=active.find(item=>item.id===data.get('reservation'));if(!reservation)throw Error('That reservation no longer exists.');
    await useReservedYarn(p.id,reservation);
  }
  async function useReservedYarn(projectId,reservation){
    const p=find(projectId);if(!p)throw Error('Open a Studio project first.');
    S.yarn?.adjustSkeins?.(reservation.entryId,-reservation.skeins);
    await save([{...p,yarnReservations:(p.yarnReservations||[]).map(item=>item.id===reservation.id?{...item,status:'used',usedAt:M.stamp()}:item),updatedAt:M.stamp()}]);
    notify('Reservation marked used and inventory reduced. '+(S.yarn?.entries?.().find(x=>x.id===reservation.entryId)?.skeins??0)+' skein(s) remain.');S.render();
  }

  // 6. Re-importable, human-readable share packs.
  async function packProject(projectId){
    const p=find(projectId);if(!p)throw Error('Open a Studio project first.');
    const backup=await D.backup(),byId=new Map(backup.records.map(record=>[record.id,record])),selected=new Set([p.id]);if(p.buildId)selected.add(p.buildId);
    let changed=true;
    while(changed){changed=false;for(const id of [...selected]){const record=byId.get(id);if(!record)continue;for(const ref of M.references([record]))if(byId.has(ref)&&!selected.has(ref)){selected.add(ref);changed=true;}}}
    const records=backup.records.filter(record=>selected.has(record.id)),refs=M.references(records),assets=backup.assets.filter(asset=>refs.has(asset.id));
    return S.serializeBackup({format:'stitchcraft-studio',schemaVersion:1,exportedAt:M.stamp(),records,assets,legacyRaw:{},packageType:'share'});
  }
  function shareDataFromHTML(text){
    const match=String(text||'').match(/<script[^>]+id=["']stitchcraft-share-data["'][^>]*>([\s\S]*?)<\/script>/i);if(!match)throw Error('This HTML file does not contain a StitchCraft share pack.');
    try{return JSON.parse(match[1]);}catch{throw Error('The share pack data is not valid JSON.');}
  }
  async function importSharePack(){
    const files=await S.chooseFiles('.html,.htm,.json');if(!files.length)return;const file=files[0];if(file.size>20*1024*1024)throw Error('Share packs must be smaller than 20 MB.');
    const text=await file.text(),data=/\.json$/i.test(file.name)?JSON.parse(text):shareDataFromHTML(text);
    if(data.packageType!=='share')throw Error('This file is not a re-importable StitchCraft share pack. Use Import backup / pack for a full backup.');
    S.validateBackup(data);const assets=await S.decodeBackup(data),mapped=M.remap(data.records,assets),projectCount=mapped.records.filter(record=>record.kind==='project').length;
    const {answer}=await dialog('Import shared project?',`<p>${esc(file.name)}</p><p>${projectCount} project${projectCount===1?'':'s'} and ${mapped.records.length} related records will be imported as new copies. Existing work stays untouched.</p>`,[['Import shared copies','save'],['Cancel','cancel']]);
    if(answer!=='save')return;await save(mapped.records,mapped.assets);const imported=mapped.records.find(record=>record.kind==='project');if(imported){S.projectId=imported.id;S.switchView('projects');}notify('Shared project imported as a new copy.');
  }

  // 7. Installability and storage health.
  let installPrompt=null;
  addEventListener('beforeinstallprompt',event=>{event.preventDefault();installPrompt=event;});
  function installManifest(){
    const viewport=document.querySelector('meta[name=viewport]');
    if(viewport&&!viewport.content.includes('viewport-fit=cover'))viewport.content+=(viewport.content?',':'')+'viewport-fit=cover';
    if(!location.protocol.startsWith('http')||document.querySelector('link[data-st-manifest]'))return;
    const link=document.createElement('link');link.rel='manifest';link.href='manifest.webmanifest';link.dataset.stManifest='1';document.head.append(link);
  }
  installManifest();
  if(location.protocol.startsWith('http')&&navigator.serviceWorker)navigator.serviceWorker.register('sw.js').catch(error=>console.warn('StitchCraft offline worker:',error.message));
  async function installApp(){
    if(installPrompt){const event=installPrompt;installPrompt=null;await event.prompt();const choice=await event.userChoice;notify(choice?.outcome==='accepted'?'StitchCraft install requested.':'Install was dismissed.');return;}
    if(location.protocol.startsWith('http')&&navigator.serviceWorker){try{await navigator.serviceWorker.register('sw.js');notify('Offline service worker registered. Use your browser menu to install this page.');return;}catch(e){throw Error('The browser could not register the offline service worker: '+e.message);}}
    throw Error('Install is available when this file is served from an HTTP(S) origin. Open the local development server or host the dist folder, then use your browser menu.');
  }
  async function storageHealth(){
    let estimate=null,persisted=null;try{estimate=await navigator.storage?.estimate?.();persisted=await navigator.storage?.persisted?.();}catch{}
    const sw=location.protocol.startsWith('http')?('serviceWorker' in navigator?'available':'not supported'):'requires HTTP(S)';
    const body=`<p>Browser storage is the only copy unless you export a backup. Keep the HTML, manifest, icon and service worker together when serving the app.</p><ul class="st-capabilities"><li class="st-ok">✓ <strong>Used</strong> · ${byteSize(estimate?.usage)}</li><li class="st-ok">✓ <strong>Available</strong> · ${byteSize(estimate?.quota)}</li><li class="${persisted?'st-ok':'st-missing'}">${persisted?'✓':'⚠'} <strong>Persistent storage</strong> · ${persisted===null?'unknown':persisted?'granted':'not granted'}</li><li class="${sw==='available'?'st-ok':'st-missing'}">${sw==='available'?'✓':'⚠'} <strong>Offline service worker</strong> · ${esc(sw)}</li></ul><p class="st-muted">Installability depends on the browser and the origin. The standalone HTML opened from a file remains fully usable offline but cannot install as a PWA.</p>`;
    const actions=installPrompt?[['Install app','save'],['Close','cancel']]:[['Close','cancel']];const {answer}=await dialog('Storage & install health',body,actions);if(answer==='save')await installApp();
  }

  // 8. Accessibility and cross-browser checks available in this browser.
  function accessibilityReport(){
    const controls=[...document.querySelectorAll('#st-content input:not([type=hidden]),#st-content select,#st-content textarea')].filter(el=>!el.closest('[hidden]'));
    const unlabeled=controls.filter(el=>!el.labels?.length&&!el.getAttribute('aria-label')&&!el.getAttribute('aria-labelledby')&&!el.title).length;
    const unnamedButtons=[...document.querySelectorAll('button')].filter(el=>!el.textContent.trim()&&!el.getAttribute('aria-label')&&!el.getAttribute('title')).length;
    const styleText=[...document.querySelectorAll('style')].map(style=>style.textContent||'').join('\n');
    const checks=[['Skip link',!!$('st-skip')],['Labelled form controls',unlabeled===0?true:unlabeled+' unlabelled'],['Named buttons',unnamedButtons===0?true:unnamedButtons+' unnamed'],['Dialogs use native modal',typeof HTMLDialogElement!=='undefined'],['Reduced-motion styles',/prefers-reduced-motion/.test(styleText)],['High-contrast styles',/prefers-contrast/.test(styleText)]];
    return {checks,unlabeled,unnamedButtons,ok:checks.every(([,value])=>value===true),userAgent:navigator.userAgent};
  }
  async function validationMatrix(){
    const report=accessibilityReport();
    const body=`<p>Automated checks run in this browser only. A green row means the feature is present; it is not a screen-reader or cross-browser certification.</p><ul class="st-capabilities">${report.checks.map(([name,value])=>`<li class="${value===true?'st-ok':'st-missing'}">${value===true?'✓':'⚠'} <strong>${esc(name)}</strong> · ${esc(value===true?'present':String(value))}</li>`).join('')}</ul><h3>Browser</h3><p class="st-muted">${esc(report.userAgent)}</p><p class="st-warning">Before relying on this build, try one real import, backup, project and print/PDF workflow in each browser and on each device you use.</p>`;
    await dialog('Accessibility & compatibility',body,[['Close','cancel']]);
  }

  // 9. Portability report. Unknown fields are deliberately retained by JSON backups.
  function portabilityReport(){
    const common=['id','kind','version','createdAt','updatedAt','deletedAt'];
    const known={component:['name','category','quantity','instructions','originalInstructions','tags','notes','materials','assembly','favorite','sourceId','sourceName','pages','crop','imageId','thumbnailId','versions','generatedPiece','generatedPatternId','originalColor','singlePartSignature','warnings'],project:['name','buildId','buildSnapshot','sections','assembly','status','size','checked','checkedAt','countChecks','notes','roundNotes','counters','readiness','finishing','pairs','photos','revisions','step','calibration','fitTest','gaugePlan','yarnReservations','careLabel','timeCost','yarnMeasure','assemblyChecks'],source:['name','filename','sourceType','hash','assetId','pages','rawText','importedAt','versionOf','extractionMethod','reviewState','pageCount','textStats','extractionError','bookmarked','manualText','ocrPasses','originalPattern','legacyProjectId'],build:['name','layers','instructionOrder','notes','assembly'],preferences:['font','hand','large']};
    const unknown=[],records=S.records;for(const record of records){const allowed=new Set([...common,...(known[record.kind]||[])]);for(const key of Object.keys(record))if(!allowed.has(key))unknown.push({kind:record.kind,id:record.id,field:key});}
    return {schemaVersion:1,records:records.length,unknownFields:unknown,excluded:['Browser permissions and automatic backup folder handles','Transient object URLs','Service-worker caches'],note:unknown.length?'Unknown fields are kept in JSON exports but are not interpreted by this version.':'No unknown record fields were found. Future fields are still retained on export.'};
  }
  async function portabilityCheck(){
    const report=portabilityReport();
    const body=`<p>${esc(report.note)}</p><ul><li>${report.records} records inspected.</li><li>${report.unknownFields.length} unknown field${report.unknownFields.length===1?'':'s'} found.</li></ul>${report.unknownFields.length?`<div class="st-table-wrap"><table class="st-table"><thead><tr><th>Record</th><th>Field</th></tr></thead><tbody>${report.unknownFields.slice(0,60).map(item=>`<tr><td>${esc(item.kind)} · ${esc(item.id)}</td><td><code>${esc(item.field)}</code></td></tr>`).join('')}</tbody></table></div>`:''}<p>Full backups include every stored record and asset. The following are intentionally excluded from portable reports: ${esc(report.excluded.join('; '))}.</p><p class="st-muted">Export a full backup before changing browsers or moving the HTML.</p>`;
    await dialog('Backup portability report',body,[['Close','cancel']]);
  }

  // 10. Photo color sampling for stash matching.
  function hexToRgb(hex){const match=String(hex||'').match(/^#?([0-9a-f]{6})$/i);if(!match)return null;const value=parseInt(match[1],16);return {r:value>>16&255,g:value>>8&255,b:value&255};}
  const namedColors=[[/lavender|lilac|purple|violet/i,{r:181,g:138,b:211}],[/brown|tan|beige|chocolate/i,{r:139,g:99,b:70}],[/cream|white|ivory/i,{r:250,g:245,b:225}],[/black|charcoal/i,{r:45,g:45,b:45}],[/grey|gray|silver/i,{r:150,g:150,b:150}],[/pink|rose|blush/i,{r:230,g:160,b:180}],[/red|scarlet/i,{r:200,g:60,b:60}],[/orange|peach/i,{r:235,g:150,b:70}],[/yellow|gold/i,{r:235,g:210,b:100}],[/green|sage|mint/i,{r:100,g:160,b:110}],[/blue|teal|navy/i,{r:80,g:130,b:180}]];
  function colorDistance(a,b){return Math.sqrt((a.r-b.r)**2+(a.g-b.g)**2+(a.b-b.b)**2);}
  function nearestYarn(rgb,entries=[]){
    if(!rgb)return [];
    return entries.map(entry=>{const color=hexToRgb(entry.colorHex)||namedColors.find(([pattern])=>pattern.test(entry.name||''))?.[1]||null;return {...entry,distance:color?Math.round(colorDistance(rgb,color)):null};}).filter(entry=>entry.distance!=null).sort((a,b)=>a.distance-b.distance).slice(0,5);
  }
  async function sampleYarnPhoto(){
    const files=await S.chooseFiles('image/png,image/jpeg,image/webp');if(!files.length)return;const file=files[0];if(file.size>15*1024*1024)throw Error('Choose a photo smaller than 15 MB.');
    const bitmap=await createImageBitmap(file),canvas=document.createElement('canvas');canvas.width=48;canvas.height=48;canvas.getContext('2d').drawImage(bitmap,0,0,48,48);bitmap.close();
    const pixels=canvas.getContext('2d').getImageData(0,0,48,48).data;let r=0,g=0,b=0,count=0;
    for(let y=10;y<38;y++)for(let x=10;x<38;x++){const i=(y*48+x)*4;if(pixels[i+3]<128)continue;const max=Math.max(pixels[i],pixels[i+1],pixels[i+2]),min=Math.min(pixels[i],pixels[i+1],pixels[i+2]);if(max>245&&min>235)continue;r+=pixels[i];g+=pixels[i+1];b+=pixels[i+2];count++;}
    if(!count)throw Error('The center of this photo is too transparent or too white to sample. Try a closer photo of the yarn.');
    const rgb={r:Math.round(r/count),g:Math.round(g/count),b:Math.round(b/count)},hex='#'+[rgb.r,rgb.g,rgb.b].map(value=>value.toString(16).padStart(2,'0')).join('');
    const matches=nearestYarn(rgb,S.yarn?.entries?.()||[]);
    const body=`<p><span class="yarn-color-swatch" style="background:${hex}"></span> Sampled average color <strong>${hex}</strong>. Lighting and camera color balance can shift the result.</p>${matches.length?`<div class="st-table-wrap"><table class="st-table"><thead><tr><th>Stash entry</th><th>Skeins</th><th>Approx. distance</th></tr></thead><tbody>${matches.map(entry=>`<tr><td>${entry.colorHex?`<span class="yarn-color-swatch" style="background:${esc(entry.colorHex)}"></span>`:''}${esc(entry.name)}</td><td>${esc(entry.skeins??'—')}</td><td>${entry.distance}</td></tr>`).join('')}</tbody></table></div>`:'<p class="hint">No inventory entries have a swatch or recognizable color name yet. Add a color swatch in the Yarn dialog to improve matching.</p>'}<p class="st-muted">This is a visual suggestion only; compare the yarn in person before starting.</p>`;
    await dialog('Photo color match',body,[['Close','cancel']]);
  }

  // Project and settings integration.
  function addProjectTools(){
    if(S.view!=='projects'||!S.projectId)return;
    const host=$('st-content'),details=host?.querySelector('.st-project-more');if(!host||!details||details.dataset.stFollowupTools)return;
    const group=name=>host.querySelector(`.st-project-tool-group[data-project-group="${name}"] .st-actions`),plan=group('plan');
    if(!plan)return;
    plan.insertAdjacentHTML('beforeend',`${button('Fit test','fit-test')}${button('Calibration review','calibration-loop')}${button('Stitch map','stitch-map')}${button('Pattern health','pattern-health')}`);
    group('yarn')?.insertAdjacentHTML('beforeend',`${button('Reserve yarn','reserve-yarn')}${button('Yarn used','yarn-used')}`);
    group('share')?.insertAdjacentHTML('beforeend',button('Import share pack','import-share-pack'));
    group('help')?.insertAdjacentHTML('beforeend',button('Search steps','instruction-search'));
    details.dataset.stFollowupTools='1';fitStatus();
  }
  function addSettings(){
    const host=$('st-tools-settings')||$('st-content');if(!host||host.querySelector('#st-followup-settings'))return;
    const section=document.createElement('section');section.id='st-followup-settings';section.className='st-card';
    section.innerHTML=`<h2>Search, sharing & portability</h2><p class="st-muted">Search inside instructions, import a shared project, check installability and inspect backup portability. Fit and yarn reservation tools appear when a Studio project is open.</p><div class="st-actions">${button('Search steps','instruction-search')}${button('Import share pack','import-share-pack')}${button('Sample stash photo','sample-yarn-photo')}${button('Storage & install','storage-health')}${button('Accessibility & browser','validation-matrix')}${button('Portability report','portability-check')}</div>`;
    host.append(section);
  }
  const previousRender=S.render;
  S.render=function(){const result=previousRender();setTimeout(addProjectTools,0);return result;};
  const previousSwitch=S.switchView;
  S.switchView=function(view){const result=previousSwitch(view);setTimeout(addProjectTools,0);return result;};
  const previousSettings=S.afterSettingsRender;
  S.afterSettingsRender=function(){previousSettings?.();addSettings();};
  const previousEdit=S.editComponent;
  S.editComponent=async function(...args){const result=previousEdit(...args);setTimeout(addEditHealth,0);return result;};
  function addEditHealth(){
    const check=$('st-check-edit'),editor=$('editor');if(!check||!editor||$('st-health-edit'))return;
    const health=document.createElement('button');health.type='button';health.id='st-health-edit';health.className='quiet';health.textContent='Pattern health';check.after(health);
    health.onclick=()=>S.run(async()=>{
      const report=analyzePattern(editor.value),body='<ul>'+report.issues.map(issue=>`<li><b>${issue.line?'Line '+issue.line:'Review'}</b> ${esc(issue.message)}<br><span class="st-muted">${esc(issue.suggestion)}</span></li>`).join('')+'</ul><p class="st-muted">Use normalized text only if you have reviewed the preview; it preserves the wording but cleans common OCR punctuation and symbols.</p>';
      const {answer}=await dialog('Pattern health',body,[['Use normalized text','apply'],['Close','cancel']]);if(answer==='apply'){editor.value=report.normalized;notify('Safe normalization applied in the editor. Review before saving.');}
    });
  }
  function decorateSources(){
    if(S.view!=='import')return;
    for(const card of document.querySelectorAll('#st-content .st-card')){const review=card.querySelector('[data-st=source-review]');if(!review||card.querySelector('[data-st=pattern-health]'))continue;const healthy=document.createElement('button');healthy.type='button';healthy.className='quiet';healthy.dataset.st='pattern-health';healthy.dataset.id=review.dataset.id;healthy.textContent='Pattern health';review.after(healthy);}
  }
  const previousSources=S.renderSources;
  S.renderSources=function(){const result=previousSources();setTimeout(decorateSources,0);return result;};
  document.addEventListener('keydown',event=>{if(event.key.toLowerCase()==='f'&&event.ctrlKey&&event.shiftKey){event.preventDefault();S.run(instructionSearch);}});
  setTimeout(addSettings,0);

  // Make the existing share action emit a re-importable payload.
  async function sharePayload(projectId){return packProject(projectId);}

  Object.assign(S,{followups:{calibrationAnalysis,saveFitTest,fitTest,applyCalibration,calibrationLoop,analyzePattern,normalizePattern,patternHealth,searchInstructions,openInstructionResult,instructionSearch,stitchMap,reserveYarn,reserveYarnFor,useYarnReservation,useReservedYarn,packProject,shareDataFromHTML,importSharePack,accessibilityReport,validationMatrix,portabilityReport,portabilityCheck,sampleYarnPhoto,nearestYarn,installApp,storageHealth,sharePayload}});
  Object.assign(S.actions,{'fit-test':fitTest,'calibration-loop':calibrationLoop,'apply-calibration':applyCalibration,'pattern-health':patternHealth,'instruction-search':instructionSearch,'stitch-map':stitchMap,'reserve-yarn':reserveYarn,'yarn-used':useYarnReservation,'import-share-pack':importSharePack,'sample-yarn-photo':sampleYarnPhoto,'storage-health':storageHealth,'install-app':installApp,'validation-matrix':validationMatrix,'portability-check':portabilityCheck});
})();
