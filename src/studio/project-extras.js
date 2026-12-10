/* Additive finishing tools for generated patterns and Studio projects. */
(() => {
  const S=StitchStudio;
  if(!S)return;
  const {M,$,esc,notify}=S;
  const readOnlyNow=()=>typeof readOnly!=='undefined'&&readOnly;
  const text=value=>String(value??'').trim();
  const splitAssembly=value=>String(value||'').replace(/\r/g,'').split(/\n+/).flatMap(line=>line.split(/(?<=[.!?])\s+(?=[A-Z0-9])/)).map(line=>line.trim()).filter(Boolean);
  const escapeRe=value=>String(value).replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
  const hasName=(haystack,name)=>new RegExp('\\b'+escapeRe(name)+'\\b','i').test(String(haystack||''));
  const leftHanded=()=>S.leftHanded?.on?.()===true;

  function classicTarget(){
    if(S.view!=='create'||typeof current==='undefined'||!current?.pattern||current.legacy||current.edited)return null;
    return {kind:'classic',record:current,pattern:current.pattern,name:current.name||current.pattern.title||'Guided pattern'};
  }
  function studioTarget(){
    if(S.view!=='projects'||!S.projectId)return null;
    const project=S.find(S.projectId);
    if(!project||project.deletedAt)return null;
    return {kind:'studio',record:project,name:project.name||'Studio project'};
  }
  function activeTarget(){return studioTarget()||classicTarget();}
  async function saveField(target,key,value){
    if(target.kind==='classic'){
      target.record[key]=value;
      if(typeof persist==='function')persist();
      return value;
    }
    const next={...target.record,[key]:value,updatedAt:M.stamp()};
    await S.save([next]);target.record=next;return value;
  }

  function printHtml(html){
    const output=$('print-output');if(!output)throw Error('Printing is not available in this browser view.');
    output.innerHTML=html;output.hidden=false;document.body.classList.add('selective-print');window.print();
  }

  function classicAssemblySteps(target){
    const pattern=target.pattern,record=target.record,pieces=new Map((pattern.pieces||[]).map(piece=>[piece.id,piece])),attachments=pattern.attachments||[];
    if(!attachments.length){
      return (pattern.assembly||[]).map((line,index)=>({key:'assembly:'+index,title:'Assembly step '+(index+1),text:line,details:[],done:record.finishingChecks?.['assembly:'+index]===true,kind:'finish'}));
    }
    const steps=attachments.map((attachment,index)=>{
      const part=pieces.get(attachment.part),host=pieces.get(attachment.host);
      if(!part||!host)return null;
      const pair=(record.piecePairs||[]).find(item=>item.a===attachment.part||item.b===attachment.part),pairPart=pair?pieces.get(pair.a===attachment.part?pair.b:pair.a):null;
      const reference=(pattern.assembly||[]).find(line=>hasName(line,part.name)||hasName(line,host.name))||'';
      const details=[];
      if(attachment.placement)details.push(attachment.placement);
      if(attachment.span)details.push(attachment.span+' attachment positions');
      if(attachment.hostRound)details.push('Host round '+attachment.hostRound+' · positions '+(attachment.hostOffset||0)+'–'+((attachment.hostOffset||0)+(attachment.span||1)-1));
      if(attachment.joinTiming)details.push(attachment.joinTiming.replaceAll('-',' '));
      if(pairPart)details.push('Compare with '+pairPart.name+(pair?.notes?' · '+pair.notes:''));
      return {
        key:'part:'+part.id,partId:part.id,kind:'attachment',title:part.name+' → '+host.name,
        text:'Attach '+part.name+' to '+host.name+'. '+(attachment.placement||''),
        method:attachment.method==='sew'?'Sew with matching yarn':attachment.method==='crochet-join'?'Crochet join':'Surface crochet',
        details,reference,done:record.componentProgress?.[part.id]?.attached===true
      };
    }).filter(Boolean);
    const last=(pattern.assembly||[]).length-1;
    if(last>=0){
      const key='assembly:'+last;
      if(!steps.some(step=>step.key===key))steps.push({key,kind:'finish',title:'Final check and finishing',text:pattern.assembly[last],details:[],done:record.finishingChecks?.[key]===true});
    }
    return steps;
  }

  function studioAssemblySteps(target){
    const project=target.record,items=[];
    for(const section of project.sections||[])for(const line of splitAssembly(section.assembly))items.push({text:line,source:section.name});
    for(const line of splitAssembly(project.assembly))items.push({text:line,source:'Project assembly'});
    const seen=new Set(),unique=[];
    for(const item of items){const key=item.text.toLowerCase().replace(/\s+/g,' ');if(seen.has(key))continue;seen.add(key);unique.push(item);}
    return unique.map((item,index)=>({key:'studio-assembly:'+index,kind:'studio',title:'Assembly '+(index+1),text:item.text,details:[item.source],done:project.assemblyChecks?.['studio-assembly:'+index]===true}));
  }

  function assemblySteps(target){return target.kind==='classic'?classicAssemblySteps(target):studioAssemblySteps(target);}

  async function markAssemblyStep(target,step,checked){
    if(readOnlyNow())throw Error('This tab is read-only.');
    if(target.kind==='classic'){
      if(step.kind==='attachment'){
        current.componentProgress||={};current.componentProgress[step.partId]||={};current.componentProgress[step.partId].attached=checked;
        if(typeof persist==='function')persist();
        if(typeof renderComponents==='function')renderComponents();
        if(typeof renderFinishing==='function')renderFinishing();
      }else{
        current.finishingChecks||={};current.finishingChecks[step.key]=checked;
        if(typeof persist==='function')persist();
        if(typeof renderFinishing==='function')renderFinishing();
      }
      return;
    }
    await saveField(target,'assemblyChecks',{...(target.record.assemblyChecks||{}),[step.key]:checked});
  }

  async function assemblyWalkthrough(){
    const target=activeTarget();if(!target)throw Error('Open a generated or Studio project first.');
    const steps=assemblySteps(target);if(!steps.length)throw Error('This project has no attachment or assembly steps. Add assembly notes to the project first.');
    let index=Math.max(0,steps.findIndex(step=>!step.done));if(index<0)index=0;
    const dialog=document.createElement('dialog');dialog.id='st-assembly-dialog';dialog.className='st-dialog st-assembly-dialog';dialog.setAttribute('aria-labelledby','st-assembly-title');document.body.append(dialog);
    const paint=()=>{
      const step=steps[index],done=steps.filter(item=>item.done).length;
      dialog.innerHTML=`<div class="st-assembly-head"><p class="st-eyebrow">GUIDED ASSEMBLY</p><h2 id="st-assembly-title">${esc(target.name)}</h2><p class="st-assembly-progress" aria-live="polite">Step ${index+1} of ${steps.length} · ${done} secured</p><progress class="st-progress" max="${steps.length}" value="${done}"></progress></div><section class="st-assembly-card"><h3>${esc(step.title)}</h3><p class="st-assembly-instruction">${esc(step.text)}</p>${step.method?`<p class="st-assembly-method"><strong>${esc(step.method)}</strong></p>`:''}${step.details.length?`<dl class="st-assembly-details">${step.details.map(detail=>`<dd>${esc(detail)}</dd>`).join('')}</dl>`:''}${step.reference?`<p class="st-assembly-reference"><strong>From the pattern:</strong> ${esc(step.reference)}</p>`:''}<p class="st-assembly-guidance">Pin first, check the front and side silhouette, then secure evenly around the edge. Keep stuffing clear of the seam.</p>${leftHanded()?'<p class="st-warning">Left-handed: mirror the placement and compare the opposite side. Written rounds and stitch order stay the same.</p>':''}<label class="inline-check"><input type="checkbox" id="st-assembly-done" ${step.done?'checked':''}> Mark this join secured</label><div class="st-actions"><button type="button" class="quiet" id="st-assembly-prev" ${index===0?'disabled':''}>Previous</button><button type="button" class="quiet" id="st-assembly-next" ${index===steps.length-1?'disabled':''}>Next</button><button type="button" class="quiet" id="st-assembly-print">Print checklist</button><button type="button" class="quiet" id="st-assembly-close">Close</button></div></section>`;
      dialog.querySelector('#st-assembly-done').onchange=async event=>{
        const checked=event.target.checked;
        try{await markAssemblyStep(target,step,checked);step.done=checked;dialog.querySelector('.st-assembly-progress').textContent='Step '+(index+1)+' of '+steps.length+' · '+steps.filter(item=>item.done).length+' secured';dialog.querySelector('progress').value=steps.filter(item=>item.done).length;}
        catch(error){event.target.checked=!checked;notify(error.message);}
      };
      dialog.querySelector('#st-assembly-prev').onclick=()=>{index=Math.max(0,index-1);paint();};
      dialog.querySelector('#st-assembly-next').onclick=()=>{index=Math.min(steps.length-1,index+1);paint();};
      dialog.querySelector('#st-assembly-close').onclick=()=>{dialog.close();dialog.remove();};
      dialog.querySelector('#st-assembly-print').onclick=()=>{
        const title=target.name;
        printHtml(`<h1>${esc(title)} · pinning checklist</h1><p>Pin and check every join before securing it. This is a schematic checklist, not a physically tested 1:1 placement template.</p><ol>${steps.map((item,i)=>`<li class="print-row"><label><input type="checkbox" ${item.done?'checked':''}> <strong>${i+1}. ${esc(item.title)}</strong> — ${esc(item.text)}</label>${item.details.length?'<br><small>'+item.details.map(esc).join(' · ')+'</small>':''}</li>`).join('')}</ol>${leftHanded()?'<p>Left-handed mode: mirror left and right in these placement notes.</p>':''}`);
      };
    };
    paint();dialog.showModal();
  }

  function careLabelHtml(target,care){
    return `<article class="st-care-label"><p class="st-care-kicker">STITCHCRAFT · CARE & SAFETY</p><h2>${esc(target.name)}</h2><dl><dt>Fibre / yarn</dt><dd>${esc(care.fibre||'See yarn label')}</dd><dt>Wash</dt><dd>${esc(care.wash||'Hand wash, cool')}</dd><dt>Dry</dt><dd>${esc(care.dry||'Air dry flat')}</dd><dt>Stuffing</dt><dd>${esc(care.stuffing||'See materials')}</dd><dt>Maker</dt><dd>${esc(care.maker||'Not recorded')}</dd><dt>Date</dt><dd>${esc(String(care.updatedAt||M.stamp()).slice(0,10))}</dd></dl><p class="st-care-safety">${esc(care.safety||'Decorative item. Not a toy for children under 3 unless the materials and construction have been safety-tested. Small parts and fibrefill can be a choking hazard.')}</p><p class="st-care-note">This is a maker’s record, not a toy-safety certification. Check the yarn label, stuffing and local safety guidance.</p></article>`;
  }

  async function careLabel(){
    const target=activeTarget();if(!target)throw Error('Open a project first.');
    const existing=target.record.careLabel||{};
    const defaultFibre=(target.kind==='classic'?[target.pattern.options?.yarn,(target.pattern.palette||[]).join(', ')]:(target.record.sections||[]).map(section=>section.materials)).filter(Boolean).join(' · ').slice(0,200);
    const {answer,data}=await S.formDialog({
      title:'Care & safety label',
      body:'<p>Make a small label for a gift or your own records. The safety text is a prompt, not a certification.</p>'+S.input('Fibre / yarn','fibre',existing.fibre||defaultFibre||'See yarn label')+S.select('Wash','wash',[['Hand wash, cool','Hand wash, cool'],['Machine wash, gentle cool','Machine wash, gentle cool'],['Spot clean only','Spot clean only'],['Do not wash','Do not wash']],existing.wash||'Hand wash, cool')+S.select('Dry','dry',[['Air dry flat','Air dry flat'],['Dry flat away from heat','Dry flat away from heat'],['Do not tumble dry','Do not tumble dry']],existing.dry||'Air dry flat')+S.select('Stuffing','stuffing',[['Polyester fibre','Polyester fibre'],['Cotton','Cotton'],['Not stuffed','Not stuffed'],['See materials','See materials']],existing.stuffing||'Polyester fibre')+S.input('Maker','maker',existing.maker||'')+S.area('Safety note','safety',existing.safety||'Decorative item. Not a toy for children under 3 unless the materials and construction have been safety-tested. Small parts and fibrefill can be a choking hazard.'),
      validate(values){if(text(values.get('fibre')).length>200)return 'Keep the fibre note under 200 characters.';if(text(values.get('safety')).length>2000)return 'Keep the safety note under 2,000 characters.';return '';}
    });
    if(answer!=='save')return;
    const care={fibre:text(data.get('fibre')),wash:text(data.get('wash')),dry:text(data.get('dry')),stuffing:text(data.get('stuffing')),maker:text(data.get('maker')),safety:text(data.get('safety')),updatedAt:M.stamp()};
    await saveField(target,'careLabel',care);
    const html=careLabelHtml(target,care);
    const result=await S.dialog('Care & safety label',`<div class="st-care-preview">${html}</div><p class="st-muted">Print on plain paper or card, trim, and attach securely. Do not put small loose labels on items for young children.</p>`,[['Print label','print'],['Close','cancel']]);
    if(result.answer==='print')printHtml(html);
  }

  function projectStats(target){
    const rows=[],stitches=[];
    if(target.kind==='classic'){
      for(const piece of target.pattern.pieces||[])for(const row of piece.rows||[]){rows.push(row);const count=M.countAtEnd(row.text);if(count!=null)stitches.push(count);}
      return {rows:rows.length,stitches:Number(target.pattern.checks?.totalStitches)||stitches.reduce((sum,n)=>sum+n,0),joins:(target.pattern.attachments||[]).length,assumed:false};
    }
    for(const section of target.record.sections||[])for(const row of section.instructions||[]){rows.push(row);const count=M.countAtEnd(row.text);if(count!=null)stitches.push(count);}
    const joins=(target.record.buildSnapshot?.layers||[]).reduce((sum,layer)=>sum+(layer.attachments?.length||0),0);
    const counted=stitches.reduce((sum,n)=>sum+n,0);
    return {rows:rows.length,stitches:counted||rows.length*20,joins,assumed:!counted};
  }
  function timeEstimate(stats={},config={}){
    const pace=Number(config.stitchesPerMinute)||6,minutesPerJoin=Number(config.minutesPerJoin)||10,finishing=Number(config.finishingMinutes)||0;
    const stitches=Number(stats.stitches)||0,joins=Number(stats.joins)||0;
    const total=stitches/pace+joins*minutesPerJoin+finishing;
    return {stitches,rows:Number(stats.rows)||0,assumed:!!stats.assumed,minutes:Math.round(total),low:Math.max(5,Math.round(total*.8)),high:Math.max(10,Math.round(total*1.25)),cost:(Number(config.yarnCost)||0)+(Number(config.suppliesCost)||0),pace,minutesPerJoin,finishing};
  }
  const duration=minutes=>minutes>=60?(Math.round(minutes/6)/10)+' h':Math.max(1,Math.round(minutes))+' min';
  async function timeCost(){
    const target=activeTarget();if(!target)throw Error('Open a project first.');
    const existing=target.record.timeCost||{},stats=projectStats(target);
    const {answer,data}=await S.formDialog({title:'Time & cost estimate',body:`<p>This project has <strong>${stats.rows}</strong> instruction rows and <strong>${stats.stitches}</strong> ${stats.assumed?'assumed stitches (20 per uncounted row)':'written stitches across counted rows'}, with <strong>${stats.joins}</strong> recorded join${stats.joins===1?'':'s'}.</p><p class="hint">Use your own comfortable pace. The range is deliberately wide and excludes breaks, frogging and learning time.</p>`+S.input('Stitches per minute','stitchesPerMinute',existing.stitchesPerMinute||6,'number')+S.input('Minutes per join','minutesPerJoin',existing.minutesPerJoin||10,'number')+S.input('Other finishing minutes','finishingMinutes',existing.finishingMinutes??20,'number')+S.input('Yarn cost (your currency)','yarnCost',existing.yarnCost??'','number')+S.input('Other supplies cost','suppliesCost',existing.suppliesCost??'','number'),validate(values){for(const key of ['stitchesPerMinute','minutesPerJoin'])if(!(Number(values.get(key))>0))return 'Pace and join time must be greater than zero.';for(const key of ['finishingMinutes','yarnCost','suppliesCost'])if(values.get(key)&&Number(values.get(key))<0)return 'Minutes and costs cannot be negative.';return '';}});
    if(answer!=='save')return;
    const config={stitchesPerMinute:Number(data.get('stitchesPerMinute')),minutesPerJoin:Number(data.get('minutesPerJoin')),finishingMinutes:Number(data.get('finishingMinutes')||0),yarnCost:Number(data.get('yarnCost')||0),suppliesCost:Number(data.get('suppliesCost')||0),updatedAt:M.stamp()};
    await saveField(target,'timeCost',config);
    const estimate=timeEstimate(stats,config);
    const cost=estimate.cost?`${estimate.cost.toFixed(2)} in the currency you entered`:'not recorded';
    await S.dialog('Time & cost estimate',`<p><strong>${duration(estimate.low)}–${duration(estimate.high)}</strong> of making time at ${estimate.pace} stitches per minute, including ${estimate.joins} join${estimate.joins===1?'':'s'} and ${estimate.finishingMinutes} minutes of finishing.</p><p>Yarn and supplies: <strong>${esc(cost)}</strong>.</p>${stats.assumed?'<p class="st-warning">Some rows have no written stitch total, so this uses a rough 20 stitches per uncounted row. Add totals for a better estimate.</p>':'<p class="hint">Based on the written totals and your own pace, not a promise of completion time.</p>'}`,[['Close','cancel']]);
  }

  const parseMeters=value=>S.yarn?.parseMeters?.(value)??null;
  function yarnVerdict(check){
    const full=Number(check.fullSkeinMeters)||0,fullGrams=Number(check.fullSkeinGrams)||0,remaining=Number(check.remainingGrams)||0,estimate=Number(check.estimatedMeters)||0,buffer=Number(check.buffer)||0;
    const remainingMeters=fullGrams>0?full*remaining/fullGrams:0,usable=remainingMeters*(1-buffer/100),ratio=estimate>0?usable/estimate:0;
    const status=ratio>=1.15?'likely enough':ratio>=1?'tight but covered':'short';
    const extra=Math.max(0,estimate-usable),extraSkeins=full>0?Math.ceil(extra/(full*(1-buffer/100))):null;
    return {remainingMeters,usable,ratio,status,extra,extraSkeins};
  }
  async function yarnCheck(){
    const target=activeTarget();if(!target)throw Error('Open a project first.');
    const existing=target.record.yarnMeasure||{},defaultEstimate=target.kind==='classic'?parseMeters(target.pattern.yarnEstimate):existing.estimatedMeters||'';
    const {answer,data}=await S.formDialog({title:'Measured yarn check',body:'<p>Weigh the yarn you have set aside and compare it with the project estimate. A kitchen scale is enough. Keep a 10–20% buffer for gauge differences and weaving in ends.</p>'+S.input('Label','label',existing.label||'Main colour')+S.input('Estimated project need (m)','estimatedMeters',existing.estimatedMeters||defaultEstimate||'','number')+S.input('Full skein length (m)','fullSkeinMeters',existing.fullSkeinMeters||'','number')+S.input('Full skein weight (g)','fullSkeinGrams',existing.fullSkeinGrams||'','number')+S.input('Remaining yarn weight (g)','remainingGrams',existing.remainingGrams||'','number')+S.input('Safety buffer (%)','buffer',existing.buffer??15,'number'),validate(values){if(!(Number(values.get('estimatedMeters'))>0))return 'Enter the estimated project need in metres.';for(const key of ['fullSkeinMeters','fullSkeinGrams','remainingGrams'])if(!(Number(values.get(key))>0))return 'Skein length, skein weight and remaining weight must be greater than zero.';const buffer=Number(values.get('buffer'));if(!Number.isFinite(buffer)||buffer<0||buffer>50)return 'Buffer must be between 0 and 50 percent.';return '';}});
    if(answer!=='save')return;
    const check={label:text(data.get('label'))||'Main colour',estimatedMeters:Number(data.get('estimatedMeters')),fullSkeinMeters:Number(data.get('fullSkeinMeters')),fullSkeinGrams:Number(data.get('fullSkeinGrams')),remainingGrams:Number(data.get('remainingGrams')),buffer:Number(data.get('buffer')),updatedAt:M.stamp()};
    await saveField(target,'yarnMeasure',check);
    const verdict=yarnVerdict(check),level=verdict.status==='short'?'error':verdict.status==='tight but covered'?'warning':'ok';
    await S.dialog('Measured yarn result',`<p><strong>${esc(check.label)}</strong>: about <strong>${Math.round(verdict.usable)} m</strong> usable after a ${check.buffer}% buffer, against an estimated <strong>${check.estimatedMeters} m</strong>.</p><p class="st-health-${level}">${verdict.status==='likely enough'?'Likely enough yarn for this project.':verdict.status==='tight but covered'?'Enough on paper, but tight. Keep the unused yarn separate and check again before the final pieces.':'Short by about '+Math.round(verdict.extra)+' m'+(verdict.extraSkeins?' · buy at least '+verdict.extraSkeins+' more skein'+(verdict.extraSkeins===1?'':'s'):'')+'.'}</p><p class="st-muted">Measured from ${check.remainingGrams} g remaining of a ${check.fullSkeinGrams} g, ${check.fullSkeinMeters} m skein. Dye lot, gauge and how tightly you work can still change the result.</p>`,[['Close','cancel']]);
  }

  function semanticIssues(target){
    const issues=[],add=(level,message)=>issues.push({level,message});
    if(target.kind==='classic'){
      const pattern=target.pattern,pieces=new Map((pattern.pieces||[]).map(piece=>[piece.id,piece])),attachments=pattern.attachments||[],assembly=(pattern.assembly||[]).join(' ');
      if(!pattern.pieces?.length)add('error','The pattern has no pieces.');
      if(pattern.construction?.mode==='no-sew'&&/\b(sew|sewn|sewing|whipstitch|needle|tack)\b/i.test(assembly))add('error','The pattern is marked no-sew but the assembly text names a needle-sewn step.');
      if(!assembly.trim())add('warning','The assembly section is empty.');
      const seen=new Set();
      for(const attachment of attachments){
        const part=pieces.get(attachment.part),host=pieces.get(attachment.host);
        if(!part||!host)add('error','An attachment refers to a part that is not in the pattern.');
        if(attachment.part===attachment.host)add('error','A part is attached to itself.');
        if(seen.has(attachment.part))add('error','A part appears in more than one attachment slot.');
        seen.add(attachment.part);
        if(part&&host&&!hasName(assembly,part.name)&&!hasName(assembly,host.name))add('info','Assembly text does not name '+part.name+' or '+host.name+'; confirm the join order in the written notes.');
      }
      const palette=new Set(pattern.palette||[]);
      for(const piece of pattern.pieces||[])if(piece.color&&!palette.has(piece.color))add('info',piece.name+' uses '+piece.color+', which is not in the saved palette.');
    }else{
      const project=target.record,sections=project.sections||[],names=new Set(),assembly=text(project.assembly);
      if(!sections.length)add('error','This project has no instruction sections.');
      if(sections.length>1&&!assembly)add('warning','This project has multiple parts but no project assembly notes.');
      for(const section of sections){
        if(names.has(section.name))add('warning','More than one section is named '+section.name+'.');
        names.add(section.name);
        if(!(section.instructions||[]).length)add('warning',section.name+' has no instruction rows.');
      }
      for(const layer of project.buildSnapshot?.layers||[]){
        const ids=new Set(layer.pieceIds||[]);
        for(const attachment of layer.attachments||[]){
          if(!ids.has(attachment.part)||!ids.has(attachment.host))add('warning','A saved join in '+layer.name+' refers to a piece outside that layer.');
          if(attachment.part===attachment.host)add('error','A saved join attaches '+layer.name+' to itself.');
        }
      }
    }
    if(!issues.length)add('ok','No broken assembly references or contradictory construction notes were found.');
    return {issues,ok:!issues.some(issue=>issue.level==='error'),errors:issues.filter(issue=>issue.level==='error').length,warnings:issues.filter(issue=>issue.level==='warning').length,label:target.name};
  }
  function semanticAudit(target=activeTarget()){
    if(!target)throw Error('Open a project first.');
    return semanticIssues(target);
  }
  async function semanticAuditDialog(){
    const target=activeTarget();if(!target)throw Error('Open a project first.');
    const report=semanticAudit(target);
    const body=`<p><strong>${esc(report.label)}</strong> · ${report.errors} error${report.errors===1?'':'s'} · ${report.warnings} warning${report.warnings===1?'':'s'}.</p><div class="st-health-list">${report.issues.map(issue=>`<div class="st-health-${issue.level}">${esc(issue.message)}</div>`).join('')}</div><p class="st-muted">This reads the saved references and assembly prose. It does not prove physical fit or rewrite directions.</p>`;
    await S.dialog('Semantic pattern audit',body,[['Close','cancel']]);
  }

  async function finishMenu(){
    const target=activeTarget();if(!target)throw Error('Open a generated or Studio project first.');
    const actions=[['Assembly walkthrough','assembly'],['Care & safety label','care'],['Time & cost estimate','time'],['Measured yarn check','yarn'],['Semantic audit','audit']];
    const body=`<p>Finish the project with one focused tool at a time.</p><ul class="st-finish-list"><li><b>Assembly walkthrough</b> · pin, check and mark each join.</li><li><b>Care & safety label</b> · printable gift label with a maker record.</li><li><b>Time & cost estimate</b> · a wide, editable range.</li><li><b>Measured yarn check</b> · scale-based sufficiency, with a buffer.</li><li><b>Semantic audit</b> · broken references and contradictory assembly prose.</li></ul>`;
    const {answer}=await S.dialog('Finish & check · '+target.name,body,actions);
    if(answer==='assembly')await assemblyWalkthrough();
    else if(answer==='care')await careLabel();
    else if(answer==='time')await timeCost();
    else if(answer==='yarn')await yarnCheck();
    else if(answer==='audit')await semanticAuditDialog();
  }

  function addStudioButton(){
    if(S.view!=='projects'||!S.projectId)return;
    const host=document.querySelector('#st-content .st-heading .st-actions');
    if(!host||host.querySelector('#st-finish-check'))return;
    const button=document.createElement('button');button.type='button';button.id='st-finish-check';button.className='quiet';button.textContent='Finish & check';button.title='Assembly, care label, time, yarn and semantic checks';button.onclick=()=>S.run(finishMenu);host.append(button);
  }
  function addClassicButton(){
    if($('st-finish-check-classic'))return;
    const anchor=$('project-card-button')||$('select-print');
    if(!anchor)return;
    const button=document.createElement('button');button.type='button';button.id='st-finish-check-classic';button.className='quiet';button.textContent='Finish & check';button.title='Assembly, care label, time, yarn and semantic checks';button.onclick=()=>S.run(finishMenu);anchor.after(button);
  }
  const baseRender=S.render;
  S.render=function(){const result=baseRender();addStudioButton();return result;};
  setTimeout(addClassicButton,0);

  Object.assign(S.actions,{'finish-check':finishMenu});
})();
