/* Additive combination-layer coverage. No browser profile is read or written. */
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),html=fs.readFileSync(path.join(root,'dist/StitchCraft.html'),'utf8');
const context={structuredClone,console};
vm.createContext(context);
vm.runInContext([...html.matchAll(/<script>([\s\S]*?)<\/script>/g)][0][1],context);
const E=context.StitchEngine;
assert.ok(E&&typeof E.generate==='function','built engine must load');
const elements=new Map();
const documentStub={
  querySelector(){return null;},
  querySelectorAll(){return [];},
  createElement(){return {setAttribute(){},addEventListener(){},querySelector(){return null;},append(){}};},
  body:{append(){}}
};
const studioStub={
  $:id=>elements.get(id)||null,
  esc:value=>String(value),
  notify(){}
};
Object.assign(context,{StitchStudio:studioStub,StitchEngine:E,document:documentStub,readOnly:false,designMode:'manual',current:null,createPattern(){},options:()=>({}),builderSpec:()=>({type:'human',fantasy:null,role:null,accessories:[]}),constructionValue:()=> 'standard',syncBuilderFromSpec(){},persist(){},render(){}});
vm.runInContext(fs.readFileSync(path.join(root,'src/studio/combine-lab.js'),'utf8'),context);
const M=context.StitchStudio.combineLab;
assert.ok(M,'combine lab must expose its model for coverage');
const option=(value,textContent)=> ({value,textContent,title:'',disabled:false});
const select=(items=[])=> ({value:'',disabled:false,options:[option('','None'),...items.map(item=>option(item.key,item.name))]});
elements.set('combine-lab',{});
elements.set('combine-status',{textContent:''});
for(const slot of ['held','back','head','feature'])elements.set('combine-'+slot,select(M.items[slot]));
elements.set('combine-finish',select(M.finishes));
elements.set('combine-color-finish',select());
const checks=[];
let fixtureId=0;
function test(name,fn){fn();checks.push(name);}
function setContext(spec,mode='standard'){context.builderSpec=()=>structuredClone(spec);context.constructionValue=()=>mode;}
function spec(type='human',extra={}){return {type,fantasy:null,role:null,accessories:[],...extra};}
function status(slot,key,specValue,{pattern=null,mode='standard'}={}){
  const item=M.items[slot].find(entry=>entry.key===key);
  return M.statusFor(item,slot,{spec:specValue,pattern,ids:new Set((pattern?.pieces||[]).map(piece=>piece.id)),construction:mode});
}
function validate(pattern){assert.deepEqual(JSON.parse(JSON.stringify(E.validatePattern(pattern))),JSON.parse(JSON.stringify(pattern.checks)));}
const plain=x=>JSON.parse(JSON.stringify(x));

test('every extra layer builds a valid engine attachment graph',()=>{
  const human=spec();
  for(const mode of ['standard','limited-sew','no-sew']){
    for(const slot of ['held','back','head','feature']){
      for(const item of M.items[slot]){
        setContext(human,mode);
        const pattern=E.generate('human',{construction:mode});
        const before=pattern.pieces.length;
        M.augment(pattern,{[slot]:item.key,finish:'none'});
        assert.ok(pattern.pieces.length>before,`${mode}/${slot}/${item.key} must add a piece`);
        assert.deepEqual(plain(pattern.spec.extras),{[slot]:item.key,finish:'none'});
        validate(pattern);
        if(mode==='no-sew'){
          assert.equal(pattern.construction.sewnJoins,0,`${slot}/${item.key} must not add a sewn join`);
          assert.doesNotMatch(pattern.assembly.join(' '),/\bsew\b/i);
        }
      }
    }
  }
});

test('conflict options are actually disabled in the builder UI',()=>{
  setContext(spec('human',{role:'wizard'}));
  M.setExtras({});
  const held=elements.get('combine-held');
  assert.equal(held.options.find(entry=>entry.value==='soft-wand').disabled,true);
  assert.match(held.options.find(entry=>entry.value==='soft-wand').textContent,/Unavailable/);
  setContext(spec('human',{role:'knight'}));
  M.setExtras({});
  const head=elements.get('combine-head');
  assert.equal(head.options.find(entry=>entry.value==='star-pin').disabled,false);
  assert.match(head.options.find(entry=>entry.value==='star-pin').textContent,/Adjusted/);
  setContext(spec('cat'));
  M.setExtras({});
  assert.equal(elements.get('combine-feature').options.find(entry=>entry.value==='curled-tail').disabled,true);
  setContext(spec('human'),'no-sew');
  M.setExtras({});
  for(const slot of ['held','back','head','feature'])assert.ok(elements.get('combine-'+slot).options.some(entry=>entry.value&&!entry.disabled),slot+' extras must remain available for no-sew');
});

test('metadata compatibility blocks held, tail, wing and back conflicts',()=>{
  assert.equal(status('held','soft-wand',spec('human',{role:'wizard'})).status,'unavailable');
  assert.equal(status('held','soft-fan',spec('tengu')).status,'unavailable');
  assert.equal(status('feature','curled-tail',spec('cat')).status,'unavailable');
  assert.equal(status('back','accent-wings',spec('human',{fantasy:'fairy'})).status,'unavailable');
  assert.equal(status('back','accent-cape',spec('human',{role:'royal'})).status,'unavailable');
  assert.equal(status('held','soft-wand',spec('ball')).status,'unavailable');
  assert.equal(status('held','soft-wand',spec('human'),{mode:'no-sew'}).status,'fits');
  setContext(spec('human'));
  assert.equal(status('head','star-pin',spec('human',{role:'knight'})).status,'adjusted');
});

test('pattern-level conflicts are also blocked after a base has been generated',()=>{
  const human=E.generate('human');
  const wizard=E.generate('human wizard');
  assert.equal(status('held','soft-wand',spec('human'),{pattern:wizard}).status,'unavailable');
  const winged=structuredClone(human);winged.pieces.push({id:'wing1-1',name:'Fixture wing'});
  assert.equal(status('back','accent-cape',spec('human'),{pattern:winged}).status,'unavailable');
  const tailed=structuredClone(human);tailed.pieces.push({id:'animal-tail',name:'Fixture tail'});
  assert.equal(status('feature','curled-tail',spec('human'),{pattern:tailed}).status,'unavailable');
});

test('layer colour, hand and scale options reach the generated pieces',()=>{
  setContext(spec('human'));
  const pattern=E.generate('human');
  M.augment(pattern,{held:'soft-wand',layerColors:{held:'pink'},heldHand:'left',scale:'large'});
  const wand=pattern.pieces.find(piece=>piece.id==='lab-wand');
  assert.equal(wand.color,'pink');
  assert.equal(wand.attachment.host,'arm2');
  assert.equal(pattern.combination.heldHand,'left');
  assert.ok(pattern.combination.scale>1);
  assert.deepEqual(plain(pattern.spec.extras.layerColors),{held:'pink'});
  validate(pattern);
});

test('finish plans record their scope and target pieces',()=>{
  setContext(spec('human'));
  const pattern=E.generate('human');
  M.augment(pattern,{back:'accent-cape',finish:'stripes',finishScope:'accessories',layerColors:{finish:'pink'}});
  assert.equal(pattern.finishPlan.scope,'accessories');
  assert.ok(pattern.finishPlan.targets.includes('lab-cape'));
  assert.ok(!pattern.finishPlan.targets.includes('body'));
  assert.equal(pattern.finishPlan.color,'pink');
  assert.equal(pattern.combination.finish.scope,'accessories');
  assert.equal(pattern.combination.finish.color,'pink');
  assert.deepEqual(plain(pattern.combination.finish.targets),plain(pattern.finishPlan.targets));
  validate(pattern);
});

test('every curated preset generates a valid combination',()=>{
  assert.ok(M.presets.length>=20,'curated preset gallery must keep growing');
  assert.equal(new Set(M.presets.map(preset=>preset.name)).size,M.presets.length,'preset names must be unique');
  assert.equal(M.presetLabel(M.presets.find(preset=>preset.name==='Tidecaller')),'Otter · Aquatic · Druid');
  for(const preset of M.presets){
    const prompt=[preset.base,preset.fantasy,preset.role,...Object.values(preset.accessories||{})].filter(Boolean).join(' ');
    const pattern=E.generate(prompt);
    setContext(pattern.spec);
    M.augment(pattern,preset.extras||{});
    validate(pattern);
    assert.ok(pattern.combination.layers.length||pattern.combination.finish,preset.name+' must add a layer or finish');
  }
});

test('a preset named for a prop selects and generates that prop',()=>{
  const propPresets=M.presets.filter(preset=>preset.prop);
  assert.ok(propPresets.length>=7,'expected prop-named presets');
  for(const preset of propPresets){
    const {slot,key,label}=preset.prop,word=label.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
    assert.ok(['held','back'].includes(slot),preset.name+' prop must use a held or back layer');
    assert.match(preset.name,new RegExp('\\b'+word+'\\b','i'),preset.name+' must name its '+label);
    assert.equal(preset.extras?.[slot],key,preset.name+' must select '+key);
    const prompt=[preset.base,preset.fantasy,preset.role,...Object.values(preset.accessories||{})].filter(Boolean).join(' ');
    const pattern=E.generate(prompt);setContext(pattern.spec);M.augment(pattern,preset.extras||{});
    assert.ok(pattern.combination.layers.some(layer=>layer.slot===slot&&layer.key===key),preset.name+' must generate the '+key+' layer');
  }
});

test('user combination presets export, validate and merge without overwriting',()=>{
  const storage=new Map();
  context.localStorage={getItem:key=>storage.get(key)??null,setItem:(key,value)=>storage.set(key,String(value))};
  const preset={name:'Fixture preset',base:'human',fantasy:null,role:null,accessories:{},extras:{held:'soft-wand'}};
  assert.equal(M.importUserPresets([preset]),1);
  assert.equal(M.exportUserPresets().length,1);
  assert.equal(M.importUserPresets([preset]),0);
  assert.equal(M.validateUserPresets([{...preset,name:'Imported preset'}]).length,1);
  assert.throws(()=>M.validateUserPresets([{name:'',base:'human'}]),/valid name/);
  assert.throws(()=>M.validateUserPresets([{name:'Missing base'}]),/no base/);
});

test('saved presets rename, duplicate, update in place and copy as text',()=>{
  const storage=new Map();
  context.localStorage={getItem:key=>storage.get(key)??null,setItem:(key,value)=>storage.set(key,String(value))};
  const seed={id:'user-seed',name:'Seed preset',base:'human',fantasy:null,role:null,accessories:{face:null,head:null,neck:null},extras:{held:'soft-wand'}};
  assert.equal(M.importUserPresets([seed]),1);
  const [saved]=M.exportUserPresets();
  assert.equal(saved.name,'Seed preset');
  assert.equal(M.renameUserPreset(saved.id,'Renamed preset'),'Renamed preset');
  assert.equal(M.exportUserPresets()[0].name,'Renamed preset');
  assert.throws(()=>M.renameUserPreset(saved.id,'Lantern keeper'),/already exists/i);
  const copy=M.duplicateUserPreset(saved.id);
  assert.notEqual(copy.id,saved.id);
  assert.equal(copy.name,'Renamed preset copy');
  assert.equal(M.exportUserPresets().length,2);
  assert.equal(M.validateUserPresets(M.exportUserPresets()).length,2);
  setContext(spec('fox',{fantasy:'fairy',role:'monk'}));
  M.setExtras({held:'soft-fan',head:'flower-pin',finish:'ombre'});
  const updated=M.updateUserPreset(copy.id);
  assert.equal(updated.id,copy.id);
  assert.equal(updated.name,'Renamed preset copy');
  assert.equal(updated.base,'fox');
  assert.equal(updated.fantasy,'fairy');
  assert.equal(updated.role,'monk');
  assert.equal(updated.extras.held,'soft-fan');
  assert.equal(M.exportUserPresets().find(preset=>preset.id===copy.id).base,'fox');
  context.designMode='prompt';
  assert.throws(()=>M.updateUserPreset(copy.id),/manual controls/i);
  context.designMode='manual';
  const text=M.presetText(updated);
  assert.match(text,/Renamed preset copy/);
  assert.match(text,/Fox · Fairy · Monk/);
  assert.match(text,/Held prop: Soft fan/);
  assert.match(text,/Head accent: Flower pin/);
  assert.match(text,/Finish: Ombré wash/);
  const full=Array.from({length:20},(_,index)=>({id:'full-'+index,name:'Full '+index,base:'human',fantasy:null,role:null,accessories:{},extras:{held:'soft-wand'}}));
  storage.set('stitchcraft.combine-presets.v1',JSON.stringify(full));
  assert.throws(()=>M.duplicateUserPreset('full-0'),/full/i);
  assert.equal(M.exportUserPresets().length,20);
});

test('every finish works in standard and no-sew construction',()=>{
  for(const mode of ['standard','no-sew']){
    const base=E.generate('human',{construction:mode});
    for(const finish of M.finishes.filter(entry=>entry.key!=='none')){
      setContext(spec('human'),mode);
      const pattern=structuredClone(base);
      M.augment(pattern,{finish:finish.key});
      assert.equal(pattern.spec.extras.finish,finish.key);
      assert.match(pattern.assembly.join(' '),new RegExp(finish.name.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')));
      validate(pattern);
      if(mode==='no-sew')assert.equal(pattern.construction.sewnJoins,0);
    }
  }
});

test('combined extras and finish validate and survive JSON save/reopen',()=>{
  const extras={held:'soft-wand',back:'accent-wings',head:'flower-pin',feature:'small-horns',finish:'two-tone',layerColors:{finish:'pink'}};
  setContext(spec('human'));
  const pattern=E.generate('human');
  M.augment(pattern,extras);
  validate(pattern);
  assert.equal(pattern.combination.layers.length,4);
  assert.equal(pattern.combination.layers.find(layer=>layer.slot==='held').pieceIds[0],'lab-wand');
  assert.ok(pattern.combination.layers.every(layer=>layer.attachments.length===layer.pieceIds.length));
  assert.equal(pattern.combination.finish.key,'two-tone');
  assert.equal(pattern.finishPlan.color,'pink');
  assert.match(pattern.combination.summary,/Soft wand/);
  assert.ok(pattern.combination.fitChecks.length>=4);
  assert.match(pattern.notes.join(' '),/PROTOTYPE FIT CHECKS/);
  context.syncBuilderFromSpec(pattern.spec);
  assert.equal(elements.get('combine-held').value,'soft-wand');
  assert.equal(elements.get('combine-back').value,'accent-wings');
  assert.equal(elements.get('combine-head').value,'flower-pin');
  assert.equal(elements.get('combine-feature').value,'small-horns');
  assert.equal(elements.get('combine-finish').value,'two-tone');
  const record={schemaVersion:2,id:'combine-fixture',pattern:JSON.parse(JSON.stringify(pattern)),checked:[],notes:'Synthetic combination'};
  const codecContext={structuredClone};vm.createContext(codecContext);
  vm.runInContext([...html.matchAll(/<script>([\s\S]*?)<\/script>/g)][0][1],codecContext);
  vm.runInContext(fs.readFileSync(path.join(root,'src/domain/legacy-codec.js'),'utf8'),codecContext);
  const codec=codecContext.createLegacyCodec(codecContext.StitchEngine,{ids:{next:()=>`fixture-${++fixtureId}`},clock:{iso:()=> '2026-11-14T12:00:00.000Z'}});
  const reopened=codec.normalizeRecord(record);
  assert.equal(reopened.legacy,false);
  assert.deepEqual(reopened.pattern.spec.extras,extras);
  assert.deepEqual(reopened.pattern.options.extras,extras);
  assert.equal(reopened.pattern.pieces.filter(piece=>piece.id.startsWith('lab-')).length,6);
  assert.deepEqual(plain(reopened.pattern.checks),plain(pattern.checks));
  assert.equal(reopened.pattern.combination.layers.length,4);
  assert.equal(reopened.pattern.combination.finish.key,'two-tone');
  assert.equal(reopened.pattern.finishPlan.color,'pink');
  assert.match(reopened.pattern.assembly.join(' '),/FINISH · Two-tone details/);
  assert.ok(reopened.pattern.attachments.some(attachment=>attachment.part==='lab-wand'));
});

test('remixing a project keeps matching progress and drops removed-layer rows',()=>{
  setContext(spec('human'));
  const oldPattern=E.generate('human');
  M.augment(oldPattern,{back:'accent-wings',finish:'stars'});
  const baseKey=oldPattern.pieces[0].id+':'+oldPattern.pieces[0].rows[0].number;
  const extraPiece=oldPattern.pieces.find(piece=>piece.id.startsWith('lab-')),extraKey=extraPiece.id+':'+extraPiece.rows[0].number;
  context.current={schemaVersion:2,id:'remix-fixture',pattern:oldPattern,checked:[baseKey,extraKey],checkedAt:{[baseKey]:'2026-11-14T12:00:00.000Z'},roundNotes:{[baseKey]:'keep this note'},revisions:[],edited:null,sourceInput:'human'};
  context.options=()=>({construction:'standard'});context.builderPrompt=()=> 'human';context.renderVisualizer=()=>{};
  M.setExtras({});
  const next=M.remixCurrent();
  assert.equal(next.id,'remix-fixture');
  assert.deepEqual(plain(next.checked),[baseKey]);
  assert.equal(next.roundNotes[baseKey],'keep this note');
  assert.equal(next.pattern.pieces.some(piece=>piece.id.startsWith('lab-')),false);
  assert.match(next.revisions.at(-1).label,/combination remix/i);
  context.current=null;
});

test('remixing resets progress for a piece whose instructions changed',()=>{
  setContext(spec('human'));
  const oldPattern=E.generate('human'),key=oldPattern.pieces[0].id+':'+oldPattern.pieces[0].rows[0].number;
  oldPattern.pieces[0].rows[0].text='Changed fixture instruction';
  context.current={schemaVersion:2,id:'changed-remix',pattern:oldPattern,checked:[key],roundNotes:{[key]:'stale note'},componentProgress:{[oldPattern.pieces[0].id]:{crocheted:true}},revisions:[],edited:null,sourceInput:'human'};
  context.options=()=>({construction:'standard'});context.builderPrompt=()=> 'human';context.renderVisualizer=()=>{};
  M.setExtras({});
  const next=M.remixCurrent();
  assert.equal(next.checked.includes(key),false);
  assert.equal(next.roundNotes?.[key],undefined);
  assert.equal(next.componentProgress?.[oldPattern.pieces[0].id],undefined);
  context.current=null;
});

test('neck and head accessories block or adjust extra layers',()=>{
  assert.equal(status('feature','neck-ruff',spec('human',{accessories:['scarf']})).status,'unavailable');
  assert.match(status('feature','neck-ruff',spec('human',{accessories:['scarf']})).reason,/Plain scarf/);
  assert.equal(status('head','star-pin',spec('human',{accessories:['feather-clip']})).status,'adjusted');
  assert.equal(status('head','feather-pin',spec('human',{accessories:['feather-clip']})).status,'adjusted');
  assert.equal(status('feature','small-horns',spec('human',{accessories:['beanie']})).status,'adjusted');
  assert.match(status('feature','forehead-gem',spec('human',{accessories:['beanie']})).reason,/center brow/);
  const scarf=E.generate('human',{accessories:['scarf']});
  assert.equal(status('feature','neck-ruff',spec('human'),{pattern:scarf}).status,'unavailable');
});

test('copy-all selects only the extra combination pieces',()=>{
  setContext(spec('human'));
  const pattern=E.generate('human');
  M.augment(pattern,{held:'soft-wand',back:'accent-wings',finish:'stars'});
  assert.deepEqual(plain(M.combinationPieces(pattern).map(piece=>piece.id)),['lab-wand','lab-wing0','lab-wing1']);
  assert.ok(M.combinationPieces(pattern).every(piece=>piece.id.startsWith('lab-')));
});

test('finish-only plans use finish-specific targets and fit guidance',()=>{
  setContext(spec('owl'));
  const pattern=E.generate('owl');
  M.augment(pattern,{finish:'sleepy'});
  assert.deepEqual(plain(pattern.finishPlan.targets),['owl-eye1','owl-eye2']);
  assert.ok(pattern.combination.fitChecks.some(check=>/swatch/i.test(check)));
  assert.ok(!pattern.combination.fitChecks.some(check=>/Lay every extra piece/i.test(check)));
  const twoTone=E.generate('cat');
  M.augment(twoTone,{finish:'two-tone'});
  assert.deepEqual(plain(twoTone.finishPlan.targets),['ear1','ear2']);
  validate(twoTone);
});

test('a no-sew finish save/reopen keeps its construction mode',()=>{
  setContext(spec('human'),'no-sew');
  const pattern=E.generate('human',{construction:'no-sew'});
  M.augment(pattern,{finish:'stars'});
  validate(pattern);
  const codecContext={structuredClone};vm.createContext(codecContext);
  vm.runInContext([...html.matchAll(/<script>([\s\S]*?)<\/script>/g)][0][1],codecContext);
  vm.runInContext(fs.readFileSync(path.join(root,'src/domain/legacy-codec.js'),'utf8'),codecContext);
  const codec=codecContext.createLegacyCodec(codecContext.StitchEngine,{ids:{next:()=>`fixture-${++fixtureId}`},clock:{iso:()=> '2026-11-14T12:00:00.000Z'}});
  const reopened=codec.normalizeRecord({schemaVersion:2,id:'no-sew-finish',pattern:JSON.parse(JSON.stringify(pattern)),checked:[],notes:''});
  assert.equal(reopened.legacy,false);
  assert.equal(reopened.pattern.construction.mode,'no-sew');
  assert.equal(reopened.pattern.construction.sewnJoins,0);
  assert.equal(reopened.pattern.spec.extras.finish,'stars');
});

fs.writeFileSync(path.join(root,'docs/combine-test-results.json'),JSON.stringify({status:'passed',checks},null,2)+'\n');
console.log(`PASS: ${checks.length} Studio combination layer, finish and reopen checks`);
