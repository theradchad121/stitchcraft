function renderProjectTools(){
 $('project-tools').hidden=!current;
 if(!current){working=false;document.body.classList.remove('working');$('work-panel').hidden=true;return;}
 $('project-name').value=titleOf(current);$('project-notes').value=typeof current.notes==='string'?current.notes:'';
 for(const id of ['project-name','project-notes','duplicate-project'])$(id).disabled=readOnly||current.legacy;
 $('working-mode').disabled=current.legacy||Boolean(current.edited);
 if(current.legacy||current.edited)working=false;
 document.body.classList.toggle('working',working);$('work-panel').hidden=!working;
 $('working-mode').textContent=working?'Exit crochet mode':'Start crochet mode';$('working-mode').setAttribute('aria-pressed',String(working));
}
function workSteps(){return current.pattern.pieces.flatMap(piece=>{const copies=Math.max(1,Number(piece.addedPart?.quantity)||1);return Array.from({length:copies},(_,copy)=>piece.rows.map(row=>({piece,row,key:piece.id+(copies>1?':piece'+(copy+1):'')+':'+row.number,copy:copies>1?copy+1:0,copies})));}).flat();}
function renderWork(){
 if(!working||!current||current.legacy||current.edited)return;
 const steps=workSteps();let index=steps.findIndex(s=>s.key===current.workStep);if(index<0){index=steps.findIndex(s=>!current.checked.includes(s.key));if(index<0)index=steps.length-1;}
 const {key}=steps[index],piece=yarnDisplayPattern(current.pattern).pieces.find(p=>p.id===steps[index].piece.id),row=piece.rows.find(r=>r.number===steps[index].row.number),copy=steps[index].copy,copies=steps[index].copies;current.workStep=key;
 $('work-panel').innerHTML='<p class="eyebrow">'+esc(titleOf(current))+' · '+(index+1)+' / '+steps.length+' steps</p><h2>'+esc(piece.name)+' · '+(copy?'Piece '+copy+' of '+copies+' · ':'')+(piece.mode==='row'?'Row ':'Round ')+row.number+'</h2><p>'+esc(row.yarnDisplayColor||piece.color)+' yarn · '+esc(steps[index].piece.note)+'</p>'+(row.before?'<p class="warning">'+esc(row.before)+'</p>':'')+'<div class="work-instruction" role="status">'+esc(StitchCraftStyle.formatRow(row.text,row.count))+'</div>'+(row.number===piece.rows.length?'<p class="warning">Finish this component: '+esc(piece.finish)+'</p>':'')+'<label class="work-complete"><input id="work-check" type="checkbox" '+(current.checked.includes(key)?'checked ':'')+(readOnly?'disabled ':'')+'>Mark this step complete</label><div class="work-navigation"><button id="work-prev" class="quiet" '+(index===0?'disabled':'')+'>Previous</button><button id="work-next" class="primary" '+(index===steps.length-1?'disabled':'')+'>Next</button><button id="work-assembly" class="quiet">View full pattern & assembly</button></div><p class="hint">'+current.checked.length+' of '+steps.length+' steps complete. Review materials and preparation in the full pattern before starting. Next moves your marker; it does not mark a step complete.</p>';
 $('work-check').onchange=event=>{const done=new Set(current.checked);event.target.checked?done.add(key):done.delete(key);current.checked=[...done];persist();renderWork();$('work-check').focus();};
 const move=delta=>{current.workStep=steps[index+delta].key;if(!readOnly)persist();renderWork();$(delta<0?'work-prev':'work-next').focus();};
 $('work-prev').onclick=()=>move(-1);$('work-next').onclick=()=>move(1);$('work-assembly').onclick=()=>{working=false;render();$('pattern').scrollIntoView({block:'start'});};
 enhanceWork();
}
$('working-mode').onclick=()=>{working=!working;render();};
$('project-name').addEventListener('input',()=>{if(!current||readOnly)return;checkpoint('Before name or notes change');current.name=$('project-name').value;persist();});
$('project-notes').addEventListener('input',()=>{if(!current||readOnly)return;checkpoint('Before name or notes change');current.notes=$('project-notes').value;persist();});
$('project-search').addEventListener('input',renderLibrary);
$('duplicate-project').onclick=()=>{
 if(!current||current.legacy||readOnly)return;
 const copy=projectService.duplicate(current);current=copy;persist();render();notify('Project duplicated with fresh progress. The original is unchanged. Use the builder and Create for a different generated design.');
};

function normalizeWorkspace(value){return legacyCodec.normalizeWorkspace(value);}
function mergeWorkspace(old,incoming){return legacyCodec.mergeWorkspace(old,incoming);}
function refreshBackupStatus(){if(!$('backup-status'))return;const changed=!workspace.lastBackupAt||(workspace.changedAt||'')>workspace.lastBackupAt||(lastBuilderBackup&&lastBuilderBackup!==JSON.stringify(snapshotBuilder()));$('backup-status').textContent=(workspace.lastBackupAt?'Last backup export: '+new Date(workspace.lastBackupAt).toLocaleString()+'. ':'No backup exported yet. ')+(changed?'Changes need a new JSON backup.':'No project changes since that export.');}
function updateTemplateControls(){if(!$('body-style'))return;const type=$('base-builder').value,prototype=Boolean(E.PROTOTYPES[type]);$('body-style').disabled=!prototype;for(const o of $('body-style').options)o.disabled=!prototype&&o.value!=='default'||o.value==='upright'&&!['red-panda','sheep','duck'].includes(type);if($('body-style').selectedOptions[0]?.disabled)$('body-style').value='default';$('fleece-texture').disabled=type!=='sheep';$('template-hint').textContent=prototype?'Prototype: alternate styles change real stitch geometry. Traits, outfits, and accessories are unavailable for these new bases until fitted variants are validated.':'Use Default for established bases. Alternate templates are available for red panda, sheep, duck, seal, mushroom creature, and spider.';}
$('body-style').addEventListener('change',()=>{updateDesignPreview();renderVisualizer();});
function revisionSnapshot(){return projectService.snapshot(current);}
function checkpoint(label,force=false){if(!current||current.legacy||readOnly)return;current.revisions=projectService.revisions(current,label,force);}
function renderStudio(){
 $('resume-panel').hidden=!current||current.legacy||Boolean(current.edited)||working;
 if(current){$('resume-caption').textContent=titleOf(current)+' · '+current.checked.length+' steps completed';$('project-status').value=['planned','in-progress','finished','archived'].includes(current.projectStatus)?current.projectStatus:'planned';}
 for(const id of ['project-status','history-button'])$(id).disabled=!current||current.legacy||readOnly;
 $('select-print').disabled=!current;
 $('component-panel').hidden=!current||current.legacy||Boolean(current.edited);
 $('diagram-panel').hidden=!current||current.legacy||Boolean(current.edited);
 if(current&&!current.legacy&&!current.edited){renderComponents();renderDiagram();}
}
$('resume-project').onclick=()=>{working=true;render();$('work-panel').scrollIntoView({block:'start'});};
$('project-status').onchange=()=>{if(!current||readOnly)return;checkpoint('Before status change',true);current.projectStatus=$('project-status').value;persist();};
$('library-filter').onchange=renderLibrary;
$('empty-trash').onclick=()=>{if(readOnly||!workspace.trash.length||!confirm('Permanently clear the deleted-project recovery list? Export a backup first if you need these projects.'))return;const old=workspace.trash;workspace.trash=[];workspace.changedAt=platform.clock.iso();if(saveStore()){renderLibrary();notify('Deleted-project recovery list cleared.');}else workspace.trash=old;};
$('undo-delete').onclick=()=>{if(readOnly||!workspace.trash.length)return;const removed=workspace.trash[0],r=normalizeRecord(removed.record);if(library.some(p=>p.id===r.id))r.id=uid();const old=workspace.trash;workspace.trash=old.slice(1);workspace.changedAt=platform.clock.iso();const next=[r,...library];if(saveStore(next,current)){library=next;renderLibrary();notify('Deleted project restored to My patterns.');}else workspace.trash=old;};
$('history-button').onclick=()=>{const revisions=Array.isArray(current?.revisions)?current.revisions:[];$('history-list').innerHTML=revisions.length?revisions.map((r,i)=>'<div class="saved-item"><div><b>'+esc(r.label)+'</b><p>'+esc(new Date(r.at).toLocaleString())+'</p><p>'+esc(r.state?.name||titleOf(current))+'</p></div><button class="quiet" data-revision="'+i+'">Restore</button></div>').join(''):'<p>No revisions yet. Snapshots begin when you change project details or personal text.</p>';$('history-dialog').showModal();};
$('history-list').onclick=e=>{const b=e.target.closest('[data-revision]');if(!b||readOnly)return;const state=current.revisions?.[Number(b.dataset.revision)]?.state;if(!state||typeof state!=='object')return;if(!confirm('Restore these project details and progress? Your current state will be saved as a revision.'))return;if(typeof addedPartPieces==='function'&&addedPartPieces().length)addedPartCheckpoint('Before revision restore');else checkpoint('Before revision restore',true);for(const key of ['name','notes','edited','projectStatus'])if(typeof state[key]==='string'||state[key]===null)current[key]=state[key];if(state.pattern&&typeof state.pattern==='object'){try{legacyCodec.validateRecordSchema(state.pattern);current.pattern=structuredClone(state.pattern);}catch{}}for(const key of ['guideChecks','finishingChecks','roundNotes','stitchCounters','checkedAt','countChecks','piecePairs'])if(state[key]!==undefined)current[key]=structuredClone(state[key]);const valid=new Set(workSteps().map(s=>s.key));current.checked=Array.isArray(state.checked)?state.checked.filter(k=>valid.has(k)):[];current.componentProgress=state.componentProgress&&typeof state.componentProgress==='object'?structuredClone(state.componentProgress):{};current.workStep=valid.has(state.workStep)?state.workStep:null;persist();render();$('history-dialog').close();notify('Revision restored.');};
function renderComponents(){const progress=current.componentProgress||{};$('component-panel').innerHTML='<details><summary>Component checklist</summary><p class="hint">Crocheted, stuffed, and attached are separate assembly milestones. Round checkmarks are tracked separately. The body itself has no parent attachment.</p>'+current.pattern.pieces.map(p=>'<div class="component-row"><b>'+esc(p.name)+'</b><div class="component-checks">'+['crocheted',...(p.stuffing==='none'?[]:['stuffed']),...(current.pattern.attachments.some(a=>a.part===p.id)?['attached']:[]),'endsSecured'].map(stage=>'<label class="inline-check"><input type="checkbox" data-component="'+esc(p.id)+'" data-stage="'+stage+'" '+(progress[p.id]?.[stage]?'checked ':'')+(readOnly?'disabled ':'')+'>'+(stage==='endsSecured'?'available ends secured':stage)+'</label>').join('')+'</div></div>').join('')+'</details>';}
$('component-panel').onchange=e=>{const id=e.target.dataset.component,stage=e.target.dataset.stage;if(!id||readOnly||!['crocheted','stuffed','attached'].includes(stage))return;current.componentProgress||={};current.componentProgress[id]||={};current.componentProgress[id][stage]=e.target.checked;persist();};
