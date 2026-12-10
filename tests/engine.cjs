const fs=require('node:fs'), path=require('node:path'), vm=require('node:vm'), assert=require('node:assert/strict'), crypto=require('node:crypto');
const root=path.resolve(__dirname,'..');
const hash=x=>crypto.createHash('sha256').update(x).digest('hex');
function engine(file){const html=fs.readFileSync(file,'utf8'), source=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)][0][1],c={structuredClone};vm.createContext(c);vm.runInContext(source,c);return c.StitchEngine;}
function cases(E){const out=[];const add=(prompt,options={},label=prompt)=>out.push({prompt,options,label});
 for(const [base,aliases] of Object.entries(E.BASES)){
  const name=aliases[0];
  for(const size of ['small','medium','large'])for(const construction of ['standard','limited-sew','no-sew'])for(const terms of ['US','UK'])add(name,{size,construction,terms},`${base}/${size}/${construction}/${terms}`);
  for(const f of E.allowedFantasies(base))add(`${name} ${f}`,{},`${base}/trait/${f}`);
  for(const r of E.allowedRoles(base))add(`${name} ${r}`,{},`${base}/outfit/${r}`);
  for(const a of E.allowedAccessories({type:base,fantasy:null,role:null,accessories:[]}))add(name,{accessories:[a]},`${base}/accessory/${a}`);
 }
 for(const type of Object.keys(E.PROTOTYPES))for(const style of ['default','round','long',...(['red-panda','sheep','duck'].includes(type)?['upright']:[])])add(E.BASES[type][0],{bodyStyle:style,fleeceTexture:type==='sheep'},`${type}/body/${style}`);
 for(const prompt of ['a small lavender cat mermaid with a teal tail','raccoon pirate','kitsune witch','mothman astronaut','emu explorer','kappa shrine guardian','shadow fiend spirit swordsman'])add(prompt);
 return out;
}
function outcomes(E,caseList=cases(E)){return caseList.map(c=>{try{const p=E.generate(c.prompt,c.options);assert.ok(p.pieces.length);assert.deepEqual(JSON.parse(JSON.stringify(E.validatePattern(p))),JSON.parse(JSON.stringify(p.checks)));if(c.options.construction==='no-sew')assert.equal(p.construction.sewnJoins,0);if(c.options.construction==='limited-sew')assert.ok(p.construction.sewnJoins<=1);return {label:c.label,sha256:hash(JSON.stringify(p)+'\n'+E.toText(p))};}catch(e){return {label:c.label,error:e.message};}});}
const reference=engine(path.join(root,'legacy/StitchCraft.html'));
const referenceCases=cases(reference),actual=outcomes(reference,referenceCases),fixture=path.join(__dirname,'fixtures/engine-golden.json');
let pigChecks=0,gapChecks=0;
if(process.argv.includes('--record')){assert.ok(!fs.existsSync(fixture),'Golden already exists: review changes instead of overwriting');fs.writeFileSync(fixture,JSON.stringify(actual,null,2)+'\n');}
else {
 const expected=JSON.parse(fs.readFileSync(fixture));assert.deepEqual(actual,expected,'Frozen reference no longer matches its golden');const built=engine(path.join(root,'dist/StitchCraft.html'));assert.deepEqual(outcomes(built,referenceCases),expected,'Built app differs from the frozen reference for preserved cases');
 const catalogKeys=built.catalogBaseKeys(),retiredKeys=Object.keys(built.RETIRED_BASES||{});
 assert.equal(Object.keys(built.BASES).length,catalogKeys.length+retiredKeys.length,'Built catalog must retain only the reviewed retired compatibility aliases beyond the selectable catalog');
 for(const key of retiredKeys)assert.ok(built.BASES[key],key+' retired alias must remain in the engine');
 assert.equal(new Set(catalogKeys).size,catalogKeys.length,'Selectable catalog keys must be unique');
 const baseSignatures=built.catalogBaseKeys().map(key=>JSON.stringify(built.generate(built.BASES[key][0]).pieces.map(piece=>[piece.id,piece.mode,piece.rows.map(row=>[row.count,row.text])])));
 assert.equal(new Set(baseSignatures).size,baseSignatures.length,'Selectable base patterns must be distinct');
 for(const [retired,kept] of Object.entries(built.RETIRED_BASES)){assert.ok(!built.catalogBaseKeys().includes(retired),retired+' must be retired from the catalog');assert.ok(built.BASES[kept],retired+' must keep its ' + kept + ' replacement');assert.equal(built.generate(retired).spec.type,retired,retired+' must remain available to saved prompts');}
 for(const [base,traits] of Object.entries(built.REDUNDANT_TRAITS))for(const trait of traits){assert.ok(built.allowedFantasies(base).includes(trait),base+' '+trait+' must remain engine-compatible');assert.ok(!built.catalogFantasies(base).includes(trait),base+' '+trait+' must be hidden from catalog choices');}
 assert.equal(built.FANTASIES.length,reference.FANTASIES.length);assert.equal(built.ROLES.length,reference.ROLES.length);assert.equal(built.ACCESSORIES.length,reference.ACCESSORIES.length);
 const requirePig=(p,ids,label)=>{assert.equal(p.spec.type,'pig',label);assert.deepEqual(JSON.parse(JSON.stringify(built.validatePattern(p))),JSON.parse(JSON.stringify(p.checks)),label);for(const id of ids)assert.ok(p.pieces.some(piece=>piece.id===id),label+' is missing '+id);pigChecks++;};
 const pig=built.generate('pig');requirePig(pig,['ear1','ear2','muzzle','pig-hoof1','pig-hoof2','animal-tail'],'pig base');assert.match(pig.title,/Pig/);assert.match(built.toText(pig),/Pig base/);
 const noSew=built.generate('pig',{construction:'no-sew'});requirePig(noSew,['ear1','ear2','muzzle','pig-hoof1','pig-hoof2','animal-tail'],'pig no-sew');assert.equal(noSew.construction.sewnJoins,0);
 const limited=built.generate('pig',{construction:'limited-sew'});requirePig(limited,['ear1','ear2','muzzle','pig-hoof1','pig-hoof2','animal-tail'],'pig limited-sew');assert.ok(limited.construction.sewnJoins<=1);
 const mermaid=built.generate('pig mermaid');requirePig(mermaid,['ear1','ear2','muzzle'],'pig mermaid');assert.ok(!mermaid.pieces.some(piece=>/^(leg|pig-hoof|animal-tail)/.test(piece.id)),'mermaid pig must not contain legs, hooves, or a second tail');
 const ninja=built.generate('pig ninja');requirePig(ninja,['ear1','ear2','animal-tail'],'pig ninja');assert.ok(!ninja.pieces.some(piece=>piece.id==='muzzle'),'ninja pig must leave the lower face clear for the mask');
 const dragon=built.generate('pig dragon');requirePig(dragon,['ear1','ear2','muzzle','animal-tail','wing1-1'],'pig dragon');assert.equal(dragon.pieces.filter(piece=>piece.id==='animal-tail').length,1,'pig dragon must not duplicate its tail');
 const pigPhoenix=built.generate('pig phoenix');assert.ok(pigPhoenix.pieces.some(piece=>piece.id==='beak'),'pig phoenix must include its beak');assert.ok(!pigPhoenix.pieces.some(piece=>piece.id==='muzzle'),'pig phoenix must omit the snout beside the beak');assert.doesNotMatch(pigPhoenix.assembly.join(' '),/\bsnout\b/i,'pig phoenix instructions must not describe a replaced snout');
 const pigGriffin=built.generate('pig griffin');assert.ok(pigGriffin.pieces.some(piece=>piece.id==='beak'),'pig griffin must include its beak');assert.ok(!pigGriffin.pieces.some(piece=>piece.id==='muzzle'||piece.id==='animal-tail'),'pig griffin must omit the snout and animal tail');assert.doesNotMatch(pigGriffin.assembly.join(' '),/\b(?:supplies the tail|sew the base of the curly tail)\b/i,'pig griffin must not promise a missing tail');
 const ranger=built.generate('pig ranger');requirePig(ranger,['ear1','ear2','muzzle','ranger-hood','animal-tail'],'pig ranger');
 const glasses=built.generate('pig with round glasses');requirePig(glasses,['ear1','ear2','muzzle','round-glasses'],'pig glasses');
 const uk=built.generate('pig',{terms:'UK'});requirePig(uk,['ear1','ear2','muzzle','pig-hoof1','pig-hoof2','animal-tail'],'pig UK');assert.match(built.toText(uk),/UK terms/);
 for(const fantasy of built.allowedFantasies('pig'))requirePig(built.generate('pig '+fantasy),['ear1','ear2'],'pig trait '+fantasy);
 for(const role of built.allowedRoles('pig'))requirePig(built.generate('pig '+role),['ear1','ear2','animal-tail'],'pig outfit '+role);
 for(const accessory of built.allowedAccessories({type:'pig',fantasy:null,role:null,accessories:[]}))requirePig(built.generate('pig',{accessories:[accessory]}),['ear1','ear2','muzzle',accessory],'pig accessory '+accessory);
 const requireGap=(p,ids,label)=>{assert.deepEqual(JSON.parse(JSON.stringify(built.validatePattern(p))),JSON.parse(JSON.stringify(p.checks)),label);for(const id of ids)assert.ok(p.pieces.some(piece=>piece.id===id),label+' is missing '+id);gapChecks++;};
 const gapNormal={horse:['ear1','ear2','muzzle','hoof1','hoof2','animal-tail'],monkey:['ear1','ear2','muzzle','monkey-face','animal-tail'],koala:['ear1','ear2','nose'],sloth:['ear1','ear2','eye-patch1','eye-patch2','nose'],llama:['ear1','ear2','muzzle','llama-neck','hoof1','hoof2','animal-tail']};
 const gapStandalone={shark:['shark-fin1','shark-fin2','shark-dorsal','shark-tail1','shark-tail2'],ladybug:['wing1-1','wing1-2','antenna1','antenna2'],butterfly:['wing1-1','wing1-2','wing2-1','wing2-2','antenna1','antenna2'],pumpkin:['pumpkin-stem','pumpkin-leaf'],strawberry:['strawberry-leaves','strawberry-stem'],snowman:['head','carrot-nose','snowman-arm1','snowman-arm2','snowman-scarf'],avocado:['avocado-pit','avocado-leaf']};
 for(const [base,required] of Object.entries(gapNormal)){
  requireGap(built.generate(base),required,base+' base');
  const noSew=built.generate(base,{construction:'no-sew'});requireGap(noSew,required,base+' no-sew');assert.equal(noSew.construction.sewnJoins,0);
  const limited=built.generate(base,{construction:'limited-sew'});requireGap(limited,required,base+' limited-sew');assert.ok(limited.construction.sewnJoins<=1);
  requireGap(built.generate(base,{terms:'UK'}),required,base+' UK');
  requireGap(built.generate(base,{size:'small'}),required,base+' small');requireGap(built.generate(base,{size:'large'}),required,base+' large');
  for(const fantasy of built.allowedFantasies(base))requireGap(built.generate(base+' '+fantasy),['ear1','ear2'],base+' trait '+fantasy);
  for(const role of built.allowedRoles(base))requireGap(built.generate(base+' '+role),['ear1','ear2'],base+' outfit '+role);
  for(const accessory of built.allowedAccessories({type:base,fantasy:null,role:null,accessories:[]}))requireGap(built.generate(base,{accessories:[accessory]}),['ear1','ear2',accessory],base+' accessory '+accessory);
 }
 for(const [base,required] of Object.entries(gapStandalone)){
  assert.equal(built.allowedFantasies(base).length,0,base+' must remain standalone');assert.equal(built.allowedRoles(base).length,0,base+' must remain standalone');
  for(const size of ['small','medium','large'])for(const construction of ['standard','limited-sew','no-sew'])for(const terms of ['US','UK'])requireGap(built.generate(base,{size,construction,terms}),required,base+'/'+size+'/'+construction+'/'+terms);
 }
 const beakBases=['horse','monkey','llama','koala','sloth'];
 for(const base of beakBases)for(const fantasy of ['phoenix','griffin']){
  const p=built.generate(base+' '+fantasy),text=p.assembly.join(' ');
  assert.ok(p.pieces.some(piece=>piece.id==='beak'),base+' '+fantasy+' must include its beak');
  assert.ok(!p.pieces.some(piece=>piece.id==='muzzle'||piece.id==='nose'),base+' '+fantasy+' must not add a second muzzle or nose beside the beak');
  assert.doesNotMatch(text,/\b(?:muzzle|nose)\b/i,base+' '+fantasy+' instructions still describe a replaced face part');
 }
 for(const base of ['horse','llama','monkey'])for(const fantasy of ['dragon','demon']){
  const p=built.generate(base+' '+fantasy);
  assert.equal(p.pieces.filter(piece=>piece.id==='animal-tail').length,1,base+' '+fantasy+' must have exactly one tail');
  assert.doesNotMatch(p.assembly.join(' '),/\b(?:sew the long tail|add the short tail)\b/i,base+' '+fantasy+' must not attach a second tail');
 }
 for(const base of ['horse','llama','monkey'])for(const fantasy of ['griffin']){
  const p=built.generate(base+' '+fantasy);
  assert.ok(!p.pieces.some(piece=>piece.id==='animal-tail'),base+' griffin must not have an animal tail');
  assert.doesNotMatch(p.assembly.join(' '),/\b(?:sew the long tail|add the short tail|the chosen mythical trait supplies the tail)\b/i,base+' griffin must not promise a missing tail');
 }
 for(const prompt of ['koala dragon','koala demon','koala phoenix']){const p=built.generate(prompt);assert.ok(!/no separate tail/i.test(p.assembly.join(' ')),prompt+' must acknowledge its trait tail');}
 const koalaMermaid=built.generate('koala mermaid');assert.match(koalaMermaid.assembly.join(' '),/mermaid tail replaces/i,'koala mermaid must explain its integrated tail');
}
// Independent invariants, beyond equivalence to legacy behavior.
assert.equal(Object.keys(reference.BASES).length,89);assert.equal(reference.FANTASIES.length,11);assert.equal(reference.ROLES.length,26);assert.equal(reference.ACCESSORIES.length,18);
const row=reference.roundLine(2,1,0,6,18);assert.equal(row.count,24);assert.equal(row.consume,18);
assert.throws(()=>reference.roundLine(2,1,0,6,17),/mismatch/);
for(const prompt of ['cat dog','cat wizard ninja','cat fairy mermaid','cat with 3 heads','sitting cat','cat with square glasses and round glasses'])assert.throws(()=>reference.generate(prompt),undefined,prompt);
assert.throws(()=>reference.generate('cat',{gauge:0}),/gauge/);
assert.throws(()=>reference.generate('cat',{partColors:{body:'<script>'}}),/colors/);
const p=reference.generate('bear'),damaged=structuredClone(p);damaged.pieces[0].rows[1].count++;assert.throws(()=>reference.validatePattern(damaged),/arithmetic/);
const uk=reference.generate('bear',{terms:'UK'});assert.equal(uk.checks.totalStitches,p.checks.totalStitches);assert.match(reference.toText(uk),/UK terms/);
const parserBuild=engine(path.join(root,'dist/StitchCraft.html'));
const demonHunterRole=parserBuild.generate('demon hunter');assert.equal(demonHunterRole.spec.fantasy,null,'demon hunter alone must remain an outfit');assert.equal(demonHunterRole.spec.role,'demon-hunter');
const demonHunterTrait=parserBuild.generate('bunny demon demon-hunter');assert.equal(demonHunterTrait.spec.fantasy,'demon','repeated demon must keep the mythical trait');assert.equal(demonHunterTrait.spec.role,'demon-hunter','repeated demon must keep the demon-hunter outfit');assert.equal(demonHunterTrait.spec.type,'bunny');assert.ok(demonHunterTrait.pieces.some(piece=>/horn|wing|animal-tail/.test(piece.id)),'demon hunter with the demon trait must include its trait pieces');
const errors=actual.filter(x=>x.error);fs.writeFileSync(path.join(root,'docs/engine-test-results.json'),JSON.stringify({cases:actual.length,generated:actual.length-errors.length,legacyRejections:errors,equivalence:!process.argv.includes('--record'),independentAssertions:'passed',pigChecks,gapChecks},null,2)+'\n');
console.log(JSON.stringify({cases:actual.length,generated:actual.length-errors.length,legacyRejections:errors.length,pigChecks,gapChecks,mode:process.argv.includes('--record')?'baseline recorded':'reference and build parity passed'}));
module.exports={engine,cases};
