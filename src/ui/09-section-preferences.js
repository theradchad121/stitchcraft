const UI_PREFERENCES_KEY='stitchcraft.ui.v1';
let uiPreferences={sections:{},anatomyView:'front'},sectionPreferenceTimer,printingSections=false;
try{const saved=JSON.parse(platform.storage.getItem(UI_PREFERENCES_KEY)||'null');if(saved?.sections&&typeof saved.sections==='object')uiPreferences.sections=Object.fromEntries(Object.entries(saved.sections).filter(([key,value])=>typeof value==='boolean').slice(-250));if(['front','side','back'].includes(saved?.anatomyView))uiPreferences.anatomyView=saved.anatomyView;}catch{}
anatomyView=uiPreferences.anatomyView;
function saveSectionPreferences(){clearTimeout(sectionPreferenceTimer);sectionPreferenceTimer=setTimeout(()=>{try{const keys=Object.keys(uiPreferences.sections);for(const key of keys.slice(0,Math.max(0,keys.length-250)))delete uiPreferences.sections[key];platform.storage.setItem(UI_PREFERENCES_KEY,JSON.stringify(uiPreferences));}catch{}},120);}
function sectionBox(key,label,open=false){const box=document.createElement('details');box.className='section-box';box.dataset.sectionKey=key;box.open=open;const heading=document.createElement('summary');heading.textContent=label;box.append(heading);return box;}
function identifySections(){
 document.querySelectorAll('#pattern details').forEach((details,index)=>{if(details.classList.contains('piece')){const piece=current?.pattern?.pieces?.[[...$('pattern').querySelectorAll('.piece')].indexOf(details)];details.dataset.sectionKey='project:'+(current?.id||'example')+':piece:'+(piece?.id||index);}else if(!details.dataset.sectionKey)details.dataset.sectionKey='pattern:'+(details.classList.contains('yarn-breakdown')?'yarn':'preparation');});
 const components=$('component-panel')?.querySelector('details');if(components)components.dataset.sectionKey='component-checklist';
}
function restoreSectionPreferences(){identifySections();document.querySelectorAll('details[data-section-key]').forEach(details=>{const key=details.dataset.sectionKey;if(Object.hasOwn(uiPreferences.sections,key)&&details.open!==uiPreferences.sections[key])details.open=uiPreferences.sections[key];});}
function setupGuidanceLayout(){
 const generator=$('generator'),example=generator.querySelector('.examples'),examples=sectionBox('examples','Example ideas');example.before(examples);examples.append(example);
 const builder=$('base-builder').closest('details');builder.dataset.sectionKey='builder';
 $('catalog-search').closest('details').dataset.sectionKey='catalog';
 const colors=$('part-color-controls').closest('details');colors.dataset.sectionKey='colors';colors.open=false;
 const prototypes=$('body-style').closest('details');prototypes.dataset.sectionKey='advanced-design';prototypes.querySelector('summary').textContent='Advanced design · prototypes & yarn palettes';prototypes.open=false;
 const gauge=$('gauge').closest('details');gauge.dataset.sectionKey='gauge';gauge.open=false;
 const compatibility=sectionBox('compatibility','Unavailable choices & reasons');compatibility.innerHTML+='<p id="compatibility-count" class="hint"></p><ul id="compatibility-list" class="compatibility-list"></ul>';builder.append(compatibility);
 generator.querySelector('button[type="submit"]').before($('design-preview'));$('design-preview').className='design-summary';$('design-preview').innerHTML='<h3>Before you create</h3><p class="hint">Preparing your design summary…</p>';
 const notes=$('project-notes').closest('details');notes.dataset.sectionKey='project-notes';
 const projectButtons=$('duplicate-project').parentElement,advanced=sectionBox('project-tools','More project tools');advanced.id='project-actions-panel';const workingButton=$('working-mode');projectButtons.before(workingButton);projectButtons.before(advanced);advanced.append(projectButtons);$('history-button').textContent='Restore a recent revision';
 const toolbar=$('edit-button').closest('.pattern-toolbar'),exports=sectionBox('export-edit','Export, print & edit');exports.className='';const exportButtons=document.createElement('div');exportButtons.className='export-buttons';for(const id of ['edit-button','download-button','print-button'])exportButtons.append($(id));exports.append(exportButtons);toolbar.append(exports);
 const recovery=sectionBox('library-recovery','Backups & recovery');recovery.id='library-recovery';const library=$('library-dialog');const backupControls=$('backup-export').parentElement;library.querySelector('#library-list').before(recovery);recovery.append(backupControls,$('backup-status'),$('undo-delete'),$('empty-trash'));$('undo-delete').textContent='Restore last deleted project';
 const reminder=document.createElement('p');reminder.className='hint';reminder.textContent='Projects save automatically in this browser. Expand Backups & recovery to export a portable copy or restore a deletion.';recovery.before(reminder);
 generator.addEventListener('change',event=>{manualSelectionChanged(event);refreshCompatibility();if(event.target.id!=='prompt')scheduleDesignSummary();});
 generator.addEventListener('input',event=>{if(!['catalog-search','palette-name','palette-brand'].includes(event.target.id))scheduleDesignSummary();});
 generator.addEventListener('click',event=>{const card=event.target.closest('[data-kind]');if(card&&card.getAttribute('aria-disabled')!=='true'){setDesignMode('manual');renderVisualizer();refreshCompatibility();scheduleDesignSummary();}else if(event.target.closest('#palette-apply,#reset-part-colors,[data-example],#use-combination'))scheduleDesignSummary();});
 document.addEventListener('toggle',event=>{const details=event.target;if(printingSections||details.tagName!=='DETAILS'||!details.dataset.sectionKey)return;const key=details.dataset.sectionKey;if(uiPreferences.sections[key]!==details.open){uiPreferences.sections[key]=details.open;saveSectionPreferences();}},true);
 window.addEventListener('pagehide',()=>{clearTimeout(sectionPreferenceTimer);try{platform.storage.setItem(UI_PREFERENCES_KEY,JSON.stringify(uiPreferences));}catch{}});
 window.addEventListener('beforeprint',()=>printingSections=true);window.addEventListener('afterprint',()=>setTimeout(()=>{printingSections=false;restoreSectionPreferences();},0));
 restoreSectionPreferences();
}
const guidanceRender=render;
render=function(){guidanceRender();restoreSectionPreferences();};
const guidanceLibraryRender=renderLibrary;
renderLibrary=function(){guidanceLibraryRender();restoreSectionPreferences();};

