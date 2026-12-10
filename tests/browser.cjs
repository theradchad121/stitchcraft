/* Isolated browser profiles and synthetic fixtures only. Never reads a personal profile. */
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict'),crypto=require('node:crypto'),{pathToFileURL}=require('node:url');
const {chromium}=require(process.env.STITCHCRAFT_PLAYWRIGHT||'playwright');
const root=path.resolve(__dirname,'..'),art=path.join(root,'test-artifacts');fs.mkdirSync(art,{recursive:true});
const report={browser:'Chromium/Edge',scope:'Fresh isolated contexts; synthetic data only',runs:[]};
const server=http.createServer((req,res)=>{const file=req.url==='/legacy'?path.join(root,'legacy/StitchCraft.html'):req.url==='/app'?path.join(root,'dist/StitchCraft.html'):null;if(!file){res.writeHead(404);res.end();return;}res.setHeader('Content-Type','text/html; charset=utf-8');res.end(fs.readFileSync(file));});
let browser;
const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
async function loaded(page){await page.waitForFunction(()=>typeof ready!=='undefined'&&ready&&!!document.getElementById('comfort-dialog'));}
async function run(flavor,base){
 const context=await browser.newContext({viewport:{width:1440,height:1000},acceptDownloads:true});
 const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('dialog',d=>d.accept());
 const checks=[],ok=(name,condition)=>{assert.ok(condition,name);checks.push(name);};
 await page.goto(base+flavor);await loaded(page);
 ok('editable first tab',await page.evaluate(()=>!readOnly));
 ok('all catalogs present',await page.evaluate(()=>{const expected={bases:E.catalogBaseKeys?E.catalogBaseKeys().length:Object.keys(E.BASES).length,traits:E.FANTASIES.length,outfits:E.ROLES.length,accessories:E.ACCESSORIES.length},actual=contentCounts();return Object.keys(expected).every(key=>actual[key]===expected[key]);}));
 await page.waitForFunction(()=>!document.querySelector('#generator button[type=submit]').disabled);
 // Compare the preserved renderer at its original layout position; the new
 // workspace navigation is covered separately by Studio desktop/mobile QA.
 if(flavor==='app'){await page.waitForSelector('#st-header');await page.evaluate(()=>document.getElementById('st-header').style.display='none');}
 const preview=await page.locator('#character-visualizer').screenshot({animations:'disabled'});
 const previewEnhanced=flavor==='app'?await page.evaluate(()=>!!document.querySelector('#character-visualizer svg #rp-form')&&document.querySelectorAll('#character-visualizer [data-pattern-piece]').length>0):false;
 if(flavor==='app')await page.evaluate(()=>document.getElementById('st-header').style.display='');
 await page.locator('#generator button[type=submit]').click();
 await page.waitForFunction(()=>!!current?.pattern);
 ok('form generates and automatically saves',await page.evaluate(()=>library.length===1&&JSON.parse(localStorage.getItem(STORE)).library.length===1&&current.pattern.spec.type==='cat'));
 ok('pattern, diagrams and guided tools render',await page.evaluate(()=>document.querySelectorAll('#pattern .piece').length===current.pattern.pieces.length&&!!document.querySelector('#diagram-panel svg')&&!!document.getElementById('guide-resume')));
 if(flavor==='app'){
  const endsSaved=await page.evaluate(()=>{const piece=current.pattern.pieces[0].id;current.componentProgress={};renderComponents();const box=document.querySelector('[data-component="'+piece+'"][data-stage="endsSecured"]');if(!box)return false;box.checked=true;box.dispatchEvent(new Event('change',{bubbles:true}));return current.componentProgress?.[piece]?.endsSecured===true;});
  ok('component checklist saves available-ends state',endsSaved);
 }
 // Manual UI selection produces a separate project.
 await page.evaluate(()=>{$('base-builder').closest('details').open=true;});
 await page.selectOption('#base-builder','bear');await page.selectOption('#fantasy-builder','');await page.selectOption('#role-builder','');
 await page.waitForFunction(()=>!document.querySelector('#generator button[type=submit]').disabled);
 await page.locator('#generator button[type=submit]').click();
 ok('manual builder retains prior project',await page.evaluate(()=>designMode==='manual'&&library.length===2&&current.pattern.spec.type==='bear'));
 if(flavor==='app'){
  ok('combination controls render',await page.evaluate(()=>!!document.getElementById('combine-lab')));
  await page.evaluate(()=>{document.querySelector('.combine-options').open=true;});
  await page.selectOption('#combine-held','soft-wand');await page.selectOption('#combine-color-held','pink');await page.selectOption('#combine-hand','left');await page.selectOption('#combine-scale','large');
  await page.waitForFunction(()=>!!document.querySelector('.combine-preview'));ok('selected layer previews immediately',true);
  const remixKey=await page.evaluate(()=>{const key=current.pattern.pieces[0].id+':1';current.checked=[key];persist();return key;});
  await page.click('#combine-remix');await page.waitForFunction(()=>current.pattern.spec.extras?.held==='soft-wand').catch(async error=>{
    const state=await page.evaluate(()=>({extras:current?.pattern?.spec?.extras,read:StitchStudio.combineLab.readExtras(),disabled:document.getElementById('combine-remix')?.disabled,status:document.getElementById('combine-status')?.textContent,toast:document.getElementById('toast')?.textContent,error:document.getElementById('error')?.textContent}));
    throw new Error('remix did not apply: '+JSON.stringify(state)+' · '+error.message);
  });
  ok('remix keeps matching progress and selected layer',await page.evaluate(key=>current.pattern.spec.extras.held==='soft-wand'&&current.checked.includes(key)&&!!document.querySelector('.combination-manifest'),remixKey));
  await page.selectOption('#combine-finish','stars');await page.selectOption('#combine-finish-scope','accessories');await page.click('#combine-remix');await page.waitForFunction(()=>current.pattern.finishPlan?.key==='stars').catch(async error=>{
    const state=await page.evaluate(()=>({extras:StitchStudio.combineLab.readExtras(),plan:current?.pattern?.finishPlan,combo:current?.pattern?.combination?.finish,status:document.getElementById('combine-status')?.textContent,toast:document.getElementById('toast')?.textContent,error:document.getElementById('error')?.textContent,disabled:document.getElementById('combine-remix')?.disabled}));
    throw new Error('finish remix did not apply: '+JSON.stringify(state)+' · '+error.message);
  });
  ok('finish plan and manifest expose scope',await page.evaluate(()=>current.pattern.finishPlan.scope==='accessories'&&/Finish/.test(document.querySelector('.combination-manifest').textContent)));
  await page.check('input[name=construction][value=no-sew]');await page.click('#combine-remix');await page.waitForFunction(()=>current.pattern.construction?.mode==='no-sew');
  ok('extra layers survive no-sew remix without sewn joins',await page.evaluate(()=>current.pattern.spec.extras.held==='soft-wand'&&current.pattern.construction.sewnJoins===0));
  await page.evaluate(()=>{const base=$('base-builder');base.value='human';base.dispatchEvent(new Event('change',{bubbles:true}));for(const id of ['fantasy-builder','role-builder']){const field=$(id);field.value='';field.dispatchEvent(new Event('change',{bubbles:true}));}updateAccessoryState?.();});
  const previewStates=await page.evaluate(()=>{
    const cases=[];
    for(const slot of ['held','back','head','feature'])for(const item of StitchStudio.combineLab.items[slot])cases.push({name:slot+':'+item.key,extras:{[slot]:item.key,layerColors:{[slot]:'pink'}},color:'pink'});
    for(const finish of StitchStudio.combineLab.finishes.filter(entry=>entry.key!=='none'))cases.push({name:'finish:'+finish.key,extras:{finish:finish.key,layerColors:{finish:'pink'}},color:['sleepy','wink'].includes(finish.key)?null:'pink'});
    return cases.map(({name,extras,color})=>{
      StitchStudio.combineLab.setExtras(extras);
      const preview=document.querySelector('.combine-preview'),svg=preview?.querySelector('svg'),caption=document.querySelector('.combine-preview-caption');
      const paint=[...(svg?.querySelectorAll('[fill],[stroke]')||[])].flatMap(element=>[element.getAttribute('fill'),element.getAttribute('stroke')].filter(Boolean));
      return {name,art:!!svg&&svg.childElementCount>0,color:!color||paint.includes(colorHex(color)),captionOutside:!!caption&&!preview?.contains(caption),signature:svg?.innerHTML||'',paint,extras:StitchStudio.combineLab.readExtras()};
    });
  });
  const baselinePath=path.join(root,'tests/fixtures/combine-preview-baseline.json');
  let baseline=fs.existsSync(baselinePath)?JSON.parse(fs.readFileSync(baselinePath,'utf8')):{};
  if(process.env.STITCHCRAFT_UPDATE_PREVIEW_BASELINE==='1'){baseline=Object.fromEntries(previewStates.map(state=>[state.name,hash(state.signature)]));fs.mkdirSync(path.dirname(baselinePath),{recursive:true});fs.writeFileSync(baselinePath,JSON.stringify(baseline,null,2)+'\n');}
  const visual=previewStates.every(state=>state.art&&state.color&&state.captionOutside&&baseline[state.name]===hash(state.signature));
  if(!visual)console.error('Combine preview failures:',JSON.stringify(previewStates.filter(state=>!state.art||!state.color||!state.captionOutside||baseline[state.name]!==hash(state.signature)).map(state=>({name:state.name,art:state.art,color:state.color,captionOutside:state.captionOutside,baseline:!!baseline[state.name],hash:hash(state.signature),paint:state.paint,extras:state.extras})),null,2));
  ok('all layer sketches render with selected colours, separate captions and stable artwork',visual);
  await page.evaluate(()=>{const base=$('base-builder');base.value='bear';base.dispatchEvent(new Event('change',{bubbles:true}));StitchStudio.combineLab.setExtras({});});
 }
 // Exercise palette save using the real dialog and event handler.
 await page.evaluate(()=>{$('palette-save').click();});await page.fill('#palette-name','Synthetic lavender');await page.fill('#palette-brand','Fixture brand');await page.click('#palette-confirm');
 ok('named palette saves',await page.evaluate(()=>workspace.palettes.at(-1).name==='Synthetic lavender'));
 await page.evaluate(()=>{$('palette-apply').click();saveBuilder();});
 ok('palette applies to builder',await page.evaluate(()=>customColorParts.size>0));
 // Populate all important fields to detect loss during save/load and backup.
 const fixture=await page.evaluate(()=>{
  const key=current.pattern.pieces[0].id+':1',piece=current.pattern.pieces[0].id;
  current.name='Fixture bear';current.notes='Unicode yarn notes: café 🧶\nSecond line';current.projectStatus='in-progress';
  current.checked=[key];current.workStep=key;current.componentProgress={[piece]:{crocheted:true,stuffed:true,endsSecured:true}};
  current.stitchCounters={[key]:2};current.readiness={hook:true};current.finishingChecks={'assembly:0':true};
  current.piecePairs=[{id:'pair-fixture',a:'arm1',b:'arm2',notes:'Keep both even',applied:{arm1:true}}];
  current.roundNotes={[key]:'Stopped before stuffing'};current.guideChecks={'guide:final:body':true};current.sampleReview={status:'in progress',notes:'Check fit'};
  current.pairReviews={'arm1|arm2':{size:true,stuffing:false}};
  current.progressPhotos=[{id:'photo-fixture',target:'part:'+piece,caption:'Synthetic pixel',data:'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aY1kAAAAASUVORK5CYII='}];
  current.futureExtension={keep:['unknown',42]};checkpoint('Fixture snapshot',true);
  workspace.samples=[{id:'sample-fixture',name:'Measured sample',yarn:'worsted',hook:3.5,gauge:20,rowGauge:22,width:12,height:14,grams:24,meters:60,brand:'Fixture',shade:'Lilac',notes:'Synthetic sample'}];
  workspace.preferences={fontSize:30,hand:'left',largeTargets:true};persist();saveBuilder();return structuredClone(current);
 });
 fs.writeFileSync(path.join(art,flavor+'-project-fixture.json'),JSON.stringify(fixture,null,2));
 await page.reload();await loaded(page);
 const restored=await page.evaluate(()=>structuredClone(current));
 for(const field of ['notes','name','checked','workStep','componentProgress','stitchCounters','readiness','finishingChecks','piecePairs','roundNotes','guideChecks','sampleReview','pairReviews','progressPhotos','futureExtension','revisions'])assert.deepEqual(restored[field],fixture[field],field+' reload');
 checks.push('17 project fields survive save/reload, including photos, unknown data and revisions');
 ok('workspace notebook, palette and comfort survive reload',await page.evaluate(()=>workspace.samples[0].name==='Measured sample'&&workspace.preferences.hand==='left'&&workspace.preferences.largeTargets&&workspace.palettes.length===1));
 await page.evaluate(()=>{$('resume-project').click();});await page.click('#stitch-plus');
 ok('working counter increments',await page.evaluate(()=>current.stitchCounters[current.workStep]===3));
 await page.fill('#round-note','Updated stopping note');
 ok('round note saves',await page.evaluate(()=>current.roundNotes[current.workStep]==='Updated stopping note'));
 await page.click('#complete-next');
 ok('guided action advances',await page.evaluate(key=>current.workStep!==key,fixture.workStep));
 await page.evaluate(()=>undoDaily());
 ok('daily undo restores guided marker',await page.evaluate(key=>current.workStep===key,fixture.workStep));
 await page.evaluate(()=>{working=false;render();$('duplicate-project').click();});
 ok('duplicate resets progress and preserves original',await page.evaluate(id=>current.id!==id&&current.checked.length===0&&!current.progressPhotos&&library.find(r=>r.id===id).progressPhotos.length===1,fixture.id));
 await page.evaluate(()=>{$('edit-button').click();});await page.fill('#editor','Personal instructions — synthetic fixture');await page.click('#apply-edit');
 ok('personal edit disables working mode',await page.evaluate(()=>!!current.edited&&$('working-mode').disabled));
 await page.click('#restore-generated');
 ok('generated pattern can be restored',await page.evaluate(()=>current.edited===null&&!!document.querySelector('#pattern .piece')));
 await page.evaluate(()=>{checkpoint('Before test rename',true);current.name='Temporary name';persist();$('history-button').click();});
 await page.locator('[data-revision="0"]').click();
 ok('revision restores project name',await page.evaluate(()=>current.name==='Fixture bear (copy)'));
 await page.click('#library-button');await page.fill('#project-search','Fixture bear');
 ok('library search filters',await page.locator('#library-list [data-open]').count()===2);
 await page.selectOption('#library-filter','finished');ok('status filter works',await page.locator('#library-list [data-open]').count()===0);
 await page.selectOption('#library-filter','all');await page.fill('#project-search','');
 await page.evaluate(()=>{$('library-recovery').open=true;});
 const downloadEvent=page.waitForEvent('download');await page.click('#backup-export');const download=await downloadEvent;const backupPath=path.join(art,flavor+'-backup.json');await download.saveAs(backupPath);
 const backup=JSON.parse(fs.readFileSync(backupPath));ok('backup contains full workspace and original project photo',backup.format==='stitchcraft-backup'&&backup.workspace.samples.length===1&&backup.library.some(r=>r.progressPhotos?.length===1));
 await page.setInputFiles('#backup-file',{name:'fixture.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(backup))});
 ok('import preview does not mutate library',await page.evaluate(n=>library.length===n,backup.library.length));
 await page.click('#restore-cancel');ok('cancel keeps library',await page.evaluate(n=>library.length===n,backup.library.length));
 await page.setInputFiles('#backup-file',backupPath);await page.click('#restore-confirm');
 ok('duplicate-ID import merges copies without losing originals',await page.evaluate(n=>library.length===n*2&&new Set(library.map(r=>r.id)).size===n*2,backup.library.length));
 ok('notebook content deduplicates during merge',await page.evaluate(()=>workspace.samples.length===1));
 await page.setInputFiles('#backup-file',backupPath);
 await page.evaluate(()=>{window.testOriginalSetItem=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k==='stitchcraft.projects.v2')throw new DOMException('Synthetic quota failure','QuotaExceededError');return window.testOriginalSetItem.call(this,k,v);};});
 await page.click('#restore-confirm');
 ok('failed import rolls back library and reports failure',await page.evaluate(n=>library.length===n*2&&$('restore-error').textContent.includes('could not save'),backup.library.length));
 await page.evaluate(()=>{Storage.prototype.setItem=window.testOriginalSetItem;});await page.click('#restore-cancel');
 await page.locator('[data-delete]').first().click();ok('deletion goes to recovery',await page.evaluate(n=>library.length===n*2-1&&workspace.trash.length===1,backup.library.length));
 await page.click('#undo-delete');ok('deleted project restores',await page.evaluate(n=>library.length===n*2&&workspace.trash.length===0,backup.library.length));
 await page.locator('[data-open]').filter({hasText:'Open'}).first().click();
 await page.evaluate(()=>{window.print=()=>{window.testPrintRequested=true;};$('select-print').click();});
 await page.click('#print-selected');ok('selective print builds output',await page.evaluate(()=>window.testPrintRequested&&$('print-output').textContent.includes('Fixture bear')));
 await page.pdf({path:path.join(art,flavor+'-print.pdf'),format:'A4',printBackground:true});
 await page.evaluate(()=>window.dispatchEvent(new Event('afterprint')));
 const second=await context.newPage();await second.goto(base+flavor);await loaded(second);
 ok('second tab is read only',await second.evaluate(()=>readOnly&&document.getElementById('generator').inert));
 await second.close();
 ok('older guidance keeps previous instructions',await page.evaluate(()=>{const old=structuredClone(current);delete old.pattern.guidanceVersion;const n=normalizeRecord(old);return !n.legacy&&n.pattern.guidanceVersion===2&&!!n.previousInstructions?.pattern;}));
 ok('future-schema project remains recoverable',await page.evaluate(()=>{const n=normalizeRecord({schemaVersion:99,id:'future',unknown:{a:1}});return n.legacy&&n.unknown.a===1;}));
 ok('documented unknown workspace limitation reproduced',await page.evaluate(()=>normalizeWorkspace({futureField:'retain later'}).futureField===undefined));
 // Exercise local photo upload, preserving the caller's original image.
 await page.evaluate(()=>showPhotos());
 const imageData=await page.evaluate(()=>{const c=document.createElement('canvas');c.width=16;c.height=16;const x=c.getContext('2d');x.fillStyle='#a78bca';x.fillRect(0,0,16,16);return c.toDataURL('image/png');});
 const png=Buffer.from(imageData.split(',')[1],'base64');
 await page.setInputFiles('#photo-file',{name:'pixel.png',mimeType:'image/png',buffer:png});
 await page.waitForFunction(()=>document.getElementById('photo-status').textContent.length>0);
 ok('local photo upload resizes/encodes and saves',await page.evaluate(()=>current.progressPhotos?.some(x=>x.data.startsWith('data:image/jpeg'))));
 await page.evaluate(()=>$('comfort-dialog').close());
 await page.setViewportSize({width:390,height:844});await page.evaluate(()=>{working=false;render();window.scrollTo(0,0);});
 await page.screenshot({path:path.join(art,flavor+'-mobile.png'),animations:'disabled'});
 ok('mobile page has no horizontal overflow',await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1));
 ok('no uncaught browser errors',errors.length===0);
 await context.close();
 // Corrupt store recovery and v1 recovery in separate clean contexts.
 const recovery=await browser.newContext(),r=await recovery.newPage();await r.goto(base+flavor);await loaded(r);
 await r.evaluate(()=>{localStorage.clear();localStorage.setItem('stitchcraft.projects.v2','{broken fixture');});await r.reload();await loaded(r);
 ok('malformed store retained as recoverable raw record',await r.evaluate(()=>library[0].legacy&&library[0].raw==='{broken fixture'));
 await r.evaluate(record=>{localStorage.clear();localStorage.setItem('stitchcraft.library.v1',JSON.stringify([record]));localStorage.setItem('stitchcraft.current.v1',JSON.stringify(record));},fixture);await r.reload();await loaded(r);
 ok('v1 recovery deduplicates active ID and leaves old keys',await r.evaluate(()=>library.length===1&&!current.legacy&&!!localStorage.getItem('stitchcraft.library.v1')&&!!localStorage.getItem('stitchcraft.current.v1')));
 await recovery.close();
 // Check the actual double-click file launch path as well as HTTP.
 const local=await browser.newContext(),l=await local.newPage();await l.goto(pathToFileURL(path.join(root,flavor==='legacy'?'legacy':'dist','StitchCraft.html')).href);await loaded(l);
 ok('standalone file launch initializes editable',await l.evaluate(()=>!readOnly&&typeof E.generate==='function'));await local.close();
 report.runs.push({flavor,checks,previewSha256:hash(preview),previewEnhanced,uncaughtErrors:errors});console.log(flavor+': '+checks.length+' browser checks passed');
}
async function catalogRoundTrip(browser,base){
 const context=await browser.newContext({viewport:{width:1440,height:1000}}),page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
 const checks=[],ok=(name,condition)=>{assert.ok(condition,name);checks.push(name);};
 await page.goto(base+'app');await loaded(page);
 async function submitPrompt(prompt){
  await page.evaluate(()=>{if(designMode!=='prompt'){const select=document.getElementById('design-mode');select.value='prompt';select.dispatchEvent(new Event('change',{bubbles:true}));}});
  await page.fill('#prompt',prompt);
  await page.waitForFunction(()=>!document.querySelector('#generator button[type=submit]').disabled);
  await page.locator('#generator button[type=submit]').click();
  await page.waitForFunction(prompt=>current?.sourceInput===prompt&&!!current?.pattern,prompt);
 }
 async function roundTrip(prompt,label,expected){
  await submitPrompt(prompt);
  const before=await page.evaluate(()=>JSON.stringify(current.pattern));
  await page.reload();await loaded(page);
  const after=await page.evaluate(()=>{const base=document.getElementById('base-builder'),fantasy=document.getElementById('fantasy-builder');return {pattern:JSON.stringify(current.pattern),regenerated:(()=>{try{return JSON.stringify(E.generate(current.sourceInput,{...current.pattern.options}));}catch(error){return 'ERROR '+error.message;}})(),baseValue:base.value,baseText:base.selectedOptions[0]?.textContent,baseDisabled:base.selectedOptions[0]?.disabled,fantasyValue:fantasy.value,fantasyText:fantasy.selectedOptions[0]?.textContent,fantasyDisabled:fantasy.selectedOptions[0]?.disabled,status:document.getElementById('builder-status').textContent,libraryLength:library.length};});
  ok(label+' saved pattern survives reload',hash(before)===hash(after.pattern));
  ok(label+' regenerates an identical pattern',hash(before)===hash(after.regenerated));
  ok(label+' restores the saved base',after.baseValue===expected.baseValue&&after.baseText===expected.baseText&&after.baseDisabled===expected.baseDisabled);
  if(expected.fantasy)ok(label+' restores the hidden trait selected and disabled',after.fantasyValue===expected.fantasy&&after.fantasyText.includes('Pegasus')&&after.fantasyDisabled===true);
  ok(label+' shows the legacy explanation',expected.status.test(after.status));
  ok(label+' keeps the saved project active',after.libraryLength>=1);
 }
 await roundTrip('goliath','retired base',{baseValue:'goliath',baseText:'Goliath (retired)',baseDisabled:true,status:/retired/i});
 await page.selectOption('#base-builder','cat');
 const statusCleared=await page.evaluate(()=>!/retired/i.test(document.getElementById('builder-status').textContent));
 await page.evaluate(()=>saveBuilder());
 await page.reload();await loaded(page);
 ok('changed builder draft is not overwritten by a legacy project',statusCleared&&await page.evaluate(()=>{const base=document.getElementById('base-builder'),retired=[...base.options].find(option=>option.value==='goliath');return base.value==='cat'&&retired?.disabled===true;}));
 const retiredRejected=await page.evaluate(()=>{const option=[...document.querySelectorAll('#base-builder option')].find(option=>option.value==='goliath');return option?.disabled===true&&option?.dataset.legacy==='true';});
 ok('retired base is disabled in the manual selector',retiredRejected);
 const retiredGuard=await page.evaluate(()=>{const before={id:current?.id,count:library.length};try{createPattern('',{type:'goliath'},'');return {created:true,before,id:current?.id,count:library.length};}catch(error){return {created:false,error:error.message,before,id:current?.id,count:library.length};}});
 ok('forced retired manual creation is rejected',retiredGuard.created===false&&/retired for new manual/i.test(retiredGuard.error)&&retiredGuard.id===retiredGuard.before.id&&retiredGuard.count===retiredGuard.before.count);
 await page.selectOption('#base-builder','cat');
 await page.evaluate(()=>document.getElementById('use-combination').click());
 await page.waitForFunction(()=>!document.querySelector('#generator button[type=submit]').disabled);
 await page.locator('#generator button[type=submit]').click();
 await page.waitForFunction(()=>current?.pattern?.spec?.type==='cat');
 ok('manual creation after a legacy reload cannot use the retired base',await page.evaluate(()=>current.pattern.spec.type==='cat'));
 await roundTrip('owl pegasus','hidden trait',{baseValue:'owl',baseText:'Owl',baseDisabled:false,fantasy:'pegasus',status:/repeats/i});
 ok('round-trip browser has no uncaught errors',errors.length===0);
 await context.close();
 return {checks,errors};
}
(async()=>{await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));const base=`http://127.0.0.1:${server.address().port}/`;browser=await chromium.launch({headless:true,...(process.env.STITCHCRAFT_BROWSER?{executablePath:process.env.STITCHCRAFT_BROWSER}:{})});await run('legacy',base);await run('app',base);assert.ok(report.runs[0].previewSha256,'Legacy preview rendered');assert.ok(report.runs[1].previewEnhanced,'Studio preview realism layer active');const roundTrip=await catalogRoundTrip(browser,base);report.catalogRoundTrip=roundTrip;assert.equal(roundTrip.errors.length,0,'Catalog round trip must have no uncaught errors');report.visualizerScreenshotParity=false;report.previewEnhancement=true;report.status='passed';fs.writeFileSync(path.join(root,'docs/browser-test-results.json'),JSON.stringify(report,null,2)+'\n');console.log('PASS: both browser suites; Studio preview realism layer active; '+roundTrip.checks.length+' catalog round-trip checks');})().catch(e=>{console.error(e);process.exitCode=1;}).finally(async()=>{if(browser)await browser.close();server.close();});
