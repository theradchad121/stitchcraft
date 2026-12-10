/* Additive custom-row designer. It creates ordinary Studio parts and projects;
   the generated engine and preserved classic workspace are not modified. */
(() => {
  const S=StitchStudio;
  if(!S)return;
  const {M,$,esc,notify}=S;
  const readOnlyNow=()=>typeof readOnly!=='undefined'&&readOnly;
  const splitRows=text=>String(text||'').replace(/\r/g,'').split('\n').map(line=>line.trim()).filter(Boolean);
  function summary(value){
    const rows=splitRows(value),warnings=M.check(value),totals=rows.map(row=>M.countAtEnd(row)).filter(number=>number!=null),written=totals.reduce((sum,number)=>sum+number,0);
    return {rows:rows.length,warnings,totals:totals.length,written};
  }
  function liveHtml(value){
    const data=summary(value);
    return `<p class="st-live-count"><strong>${data.rows} row${data.rows===1?'':'s'}</strong> · ${data.totals} written total${data.totals===1?'':'s'}${data.totals?` · ${data.written} stitches across those totals`:''}${data.warnings.length?` · <span class="st-health-error">${data.warnings.length} count warning${data.warnings.length===1?'':'s'}</span>`:' · no count mismatch found'}</p>${data.warnings.length?`<div class="st-live-warnings">${data.warnings.slice(0,6).map(warning=>`<div class="st-health-warning">${esc(warning)}</div>`).join('')}${data.warnings.length>6?`<p class="st-muted">…and ${data.warnings.length-6} more.</p>`:''}</div>`:'<p class="hint">Add a total such as <code>(18)</code> at the end of a row to check the arithmetic.</p>'}`;
  }
  function openEditor(){
    if(readOnlyNow()){notify('This tab is read-only.');return;}
    let dialog=document.getElementById('st-custom-pattern-dialog');if(dialog)dialog.remove();
    dialog=document.createElement('dialog');dialog.id='st-custom-pattern-dialog';dialog.className='st-dialog st-custom-dialog';dialog.setAttribute('aria-labelledby','st-custom-title');
    dialog.innerHTML=`<form id="st-custom-form"><h2 id="st-custom-title">Draft custom pattern rows</h2><p>Write one part with ordinary row or round text. The live checker reads written totals; it cannot invent missing shapes or fit.</p><div class="st-custom-grid">${S.input('Pattern name','name','My custom piece')}${S.input('Part name','partName','Custom piece')}${S.select('Category','category',M.categories,'Other')}${S.input('Yarn / materials','materials','')}</div>${S.area('Rows / rounds','rows','Rnd 1: 6 sc in MR (6)\nRnd 2: inc x6 (12)')}<div id="st-custom-preview" class="st-custom-preview" aria-live="polite"></div>${S.area('Assembly notes (optional)','assembly','')}<p id="st-custom-error" class="st-error st-warning" role="alert" hidden></p><div class="st-actions"><button type="submit" class="primary" id="st-custom-save">Create and open project</button><button type="button" class="quiet" data-custom-close>Cancel</button></div><p class="hint">A custom part is saved with the project snapshot. Use the Parts library to add more parts or change the directions later. This is not a physically crochet-tested pattern.</p></form>`;
    document.body.append(dialog);
    const form=dialog.querySelector('#st-custom-form'),rows=dialog.querySelector('[name=rows]'),preview=dialog.querySelector('#st-custom-preview');
    const update=()=>{preview.innerHTML=liveHtml(rows.value);};rows.addEventListener('input',update);update();
    const close=()=>{dialog.close();dialog.remove();};
    dialog.querySelector('[data-custom-close]').onclick=close;
    dialog.addEventListener('click',event=>{if(event.target===dialog)close();});
    const error=dialog.querySelector('#st-custom-error');
    form.onsubmit=async event=>{
      event.preventDefault();error.hidden=true;
      if(readOnlyNow()){notify('This tab is read-only.');return;}
      try{
        const data=new FormData(form),name=String(data.get('name')||'').trim(),partName=String(data.get('partName')||'').trim(),instructions=String(data.get('rows')||'').trim();
        if(!name)throw Error('Give the pattern a name.');
        if(!partName)throw Error('Give the part a name.');
        if(!splitRows(instructions).length)throw Error('Add at least one row or round.');
        const source=M.record('source',{name:name+' · custom rows',filename:'Custom row designer',sourceType:'manual',rawText:instructions,pages:[],importedAt:M.stamp(),reviewState:'user-entered'});
        const part=M.component({name:partName,category:String(data.get('category')||'Other'),quantity:1,sourceId:source.id,sourceName:source.name,instructions,originalInstructions:instructions,materials:String(data.get('materials')||''),assembly:String(data.get('assembly')||''),tags:['custom','designer'],notes:'Drafted in the custom row editor.'});
        const layer=M.layer(part,0),build=M.record('build',{name,layers:[layer],instructionOrder:[layer.id],notes:'',assembly:String(data.get('assembly')||'')});
        const project=M.project(build,[source]);project.name=name;project.status='planned';
        await S.save([source,part,build,project]);S.projectId=project.id;close();S.switchView('projects');notify('Custom pattern created. Review each round and check the written totals before crocheting.');
      }catch(failure){error.hidden=false;error.textContent=failure.message||String(failure);}
    };
    dialog.showModal();setTimeout(()=>dialog.querySelector('[name=name]')?.focus(),0);
  }
  function addLiveCount(){
    const editor=$('editor'),apply=$('apply-edit');
    if(!editor||!apply||$('st-live-count'))return;
    const summaryBox=document.createElement('div');summaryBox.id='st-live-count';summaryBox.className='st-live-count';apply.before(summaryBox);
    const update=()=>{summaryBox.innerHTML=liveHtml(editor.value);};editor.addEventListener('input',update);update();
  }
  if(S.editComponent){
    const base=S.editComponent;S.editComponent=async function(...args){const result=await base(...args);setTimeout(addLiveCount,0);return result;};
  }
  function addButton(){
    if($('st-custom-pattern'))return;
    const top=$('st-create-top');if(!top)return;
    const button=document.createElement('button');button.type='button';button.id='st-custom-pattern';button.className='quiet';button.textContent='Custom rows';button.title='Draft a pattern from your own row text';button.onclick=()=>S.run(openEditor);top.after(button);
  }
  setTimeout(addButton,0);
})();
