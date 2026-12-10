/* Compact pattern card for classic generated projects and Studio projects. */
(() => {
  const S=StitchStudio;
  if(!S)return;
  const {$,esc,notify}=S;
  function classicData(){
    if(typeof current==='undefined'||!current||current.legacy||current.edited)throw Error('Open a generated pattern to make a compact card.');
    const p=yarnDisplayPattern(current.pattern),step=typeof resumableStep==='function'?resumableStep():null;
    return {title:titleOf(current),kind:'Generated pattern',meta:[p.options.yarn+' yarn',p.options.hook+' mm hook',p.options.gauge+' sts / '+p.options.rowGauge+' rows per 10 cm',p.options.terms+' terms'],pieces:p.pieces.map(piece=>({name:piece.name,meta:piece.color,rows:piece.rows.map(row=>({label:(piece.mode==='row'?'Row ':'Round ')+row.number,text:StitchCraftStyle.formatRow(row.text,row.count),before:row.before||''})),finish:piece.finish})),current:step?step.piece.name+' · '+(step.piece.mode==='row'?'Row ':'Round ')+step.row.number:'',stopped:step&&current.roundNotes?.[step.key]||'',notes:current.notes||'',assembly:''};
  }
  function studioData(){
    const p=S.list('project').find(project=>project.id===S.projectId);
    if(!p)throw Error('Open a Studio project to make a compact card.');
    const steps=S.projectSteps(p),row=steps[p.step||0],plan=p.gaugePlan;
    const meta=[plan?`Gauge plan · stitch factor ${Number(plan.stitchFactor).toFixed(2)} · row factor ${Number(plan.rowFactor).toFixed(2)}`:'',p.sections.map(section=>section.materials).filter(Boolean).join(' · ')].filter(Boolean);
    return {title:p.name,kind:'Combined Studio project',meta,pieces:p.sections.map(section=>({name:section.name+(section.quantity>1?' × '+section.quantity:''),meta:[section.color,section.materials].filter(Boolean).join(' · '),rows:section.instructions.map(item=>({label:'',text:item.text,before:''})),finish:''})),current:row?'Step '+((p.step||0)+1)+' / '+steps.length+' · '+row.part:'',stopped:row?p.roundNotes?.[row.key]||'':'',notes:p.notes||'',assembly:p.assembly||''};
  }
  function cardHtml(data,large){
    const pieces=data.pieces.map(piece=>`<section class="compact-card-piece"><h2>${esc(piece.name)}</h2>${piece.meta?`<p class="compact-piece-meta">${esc(piece.meta)}</p>`:''}${piece.rows.map(row=>`<p class="compact-row">${row.before?`<strong>${esc(row.before)}</strong> `:''}${row.label?`<span class="compact-row-label">${esc(row.label)}:</span> `:''}${esc(row.text)}</p>`).join('')}${piece.finish?`<p class="compact-piece-finish">${esc(piece.finish)}</p>`:''}</section>`).join('');
    return `<article class="compact-card ${large?'compact-large':''}"><header class="compact-card-head"><p class="compact-kicker">STITCHCRAFT · ${esc(data.kind)}</p><h1>${esc(data.title)}</h1>${data.meta.length?`<p class="compact-meta">${data.meta.map(esc).join(' · ')}</p>`:''}</header>${data.current?`<p class="compact-marker"><strong>Current marker:</strong> ${esc(data.current)}${data.stopped?' · '+esc(data.stopped):''}</p>`:''}<div class="compact-card-body">${pieces||'<p>No instruction lines saved.</p>'}</div>${data.assembly?`<section class="compact-assembly"><h2>Assembly</h2><p>${esc(data.assembly)}</p></section>`:''}${data.notes?`<section class="compact-notes"><h2>Project notes</h2><p>${esc(data.notes)}</p></section>`:''}<footer class="compact-foot">Compact reference card. The full pattern remains the source of truth. Generated patterns are not physically crochet-tested.</footer></article>`;
  }
  function show(){
    let data;
    try{data=S.view==='projects'&&S.projectId?studioData():classicData();}catch(e){notify(e.message);return;}
    let large=false;
    const dialog=document.createElement('dialog');
    dialog.className='compact-card-dialog';
    dialog.setAttribute('aria-label','Compact pattern card');
    dialog.innerHTML=`<div class="compact-card-tools"><label class="inline-check"><input id="compact-large" type="checkbox"> Large print</label><button type="button" class="primary" id="compact-print">Print / save PDF</button><button type="button" class="quiet" id="compact-close">Close</button></div><div id="compact-content">${cardHtml(data,large)}</div>`;
    document.body.append(dialog);
    const content=dialog.querySelector('#compact-content');
    const update=()=>{large=dialog.querySelector('#compact-large').checked;content.innerHTML=cardHtml(data,large);};
    dialog.querySelector('#compact-large').onchange=update;
    dialog.querySelector('#compact-close').onclick=()=>dialog.close();
    dialog.onclose=()=>dialog.remove();
    dialog.querySelector('#compact-print').onclick=()=>{
      $('print-output').innerHTML=content.innerHTML;
      $('print-output').hidden=false;
      document.body.classList.add('selective-print');
      dialog.close();
      window.print();
    };
    dialog.showModal();
  }
  function addClassicButton(){
    if($('compact-card-button'))return false;
    const anchor=$('project-card-button');
    if(!anchor)return false;
    const button=document.createElement('button');
    button.type='button';button.id='compact-card-button';button.className='quiet';button.textContent='Compact card';
    button.onclick=show;
    anchor.after(button);
    return true;
  }
  if(!addClassicButton())setTimeout(addClassicButton,0);
  Object.assign(S.actions,{'compact-card':show});
})();
