// Refresh all eight audit documents from the current built engine and checked
// narrative. The two catalog-bearing documents receive generated sections; the
// other six are preserved verbatim, and the catalog count/policy claims are
// validated before either kind is written.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..'),docs=path.join(root,'docs'),builtFile=path.join(root,'dist/StitchCraft.html');
const inventory=JSON.parse(fs.readFileSync(path.join(docs,'reference-inventory.json'),'utf8')),frozenAliases=Object.keys(inventory.catalog.BASES).length;
function walk(dir,out=[]){for(const entry of fs.readdirSync(dir,{withFileTypes:true})){const file=path.join(dir,entry.name);if(entry.isDirectory())walk(file,out);else out.push(file);}return out;}
function assertFreshBuild(){
 if(!fs.existsSync(builtFile))throw Error('Build dist/StitchCraft.html before refreshing audit documents.');
 const built=fs.statSync(builtFile).mtimeMs;
 for(const file of [...walk(path.join(root,'src')),path.join(root,'scripts/build.cjs')]){
  if(fs.statSync(file).mtimeMs>built)throw Error('The built app is older than '+path.relative(root,file)+'. Run the build before refreshing audit documents.');
 }
}
function currentCatalog(){
 const html=fs.readFileSync(builtFile,'utf8'),scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
 if(!scripts.length)throw Error('The built app has no engine script.');
 const context={structuredClone};vm.createContext(context);vm.runInContext(scripts[0][1],context);
 const E=context.StitchEngine,retired=Object.keys(E.RETIRED_BASES||{});
 return {
  selectable:E.catalogBaseKeys().length,
  retired,
  hiddenTraits:Object.values(E.REDUNDANT_TRAITS||{}).reduce((total,list)=>total+(Array.isArray(list)?list.length:0),0),
  hiddenNames:[...new Set(Object.values(E.REDUNDANT_TRAITS||{}).flat())],
  traits:E.FANTASIES.length,
  outfits:E.ROLES.length,
  accessories:E.ACCESSORIES.length
 };
}
assertFreshBuild();
const current=currentCatalog(),retired=current.retired.join(', ');
const catalogRow=`| Catalog browsing | Grouped and alphabetized cards, search, tabs, disabled reasons | ${current.selectable} selectable bases (${retired} retired but still accepted for saved projects); ${current.traits} traits; ${current.outfits} outfits; ${current.accessories} accessories; ${current.hiddenTraits} redundant trait choices hidden from new manual designs | Built-in code; active UI state | PRESERVE | Inventory fingerprint; keyboard/tab UI smoke |`;
const limitation=`- The selectable catalog exposes ${current.selectable} bases after ${retired} were retired as stitch-identical duplicates. Their engine aliases remain for old prompts and saved projects; catalog controls exclude them and label a restored choice as retired. ${current.hiddenTraits} redundant trait choices are hidden from new manual designs but remain accepted for saved prompts and are shown selected and disabled when restored. The static introductory copy is synchronized to the same count; populateBuilder() continues to replace it from the catalog policy.`;
function read(name){const file=path.join(docs,name);if(!fs.existsSync(file))throw Error('Missing '+name+'. Restore the audit document before refreshing it.');return fs.readFileSync(file,'utf8');}
function readRoot(name){return fs.readFileSync(path.join(root,name),'utf8');}
function write(name,text){fs.writeFileSync(path.join(docs,name),text.trim()+'\n');}
function replaceOnce(text,pattern,replacement,name){
 if(!pattern.test(text))throw Error('Could not find the catalog status section in '+name+'.');
 return text.replace(pattern,replacement);
}
function assertClaims(documents){
 for(const [name,text] of Object.entries(documents)){
  for(const match of text.matchAll(/\b(\d[\d,]*)\s+(?:selectable\s+)?bases\b|\b(\d[\d,]*)\s+selectable\s+base\s+recipes\b/gi)){
   const count=(match[1]||match[2]).replaceAll(',','');
   if(count!==String(current.selectable))throw Error(name+' contains a stale selectable-base count: '+match[0]+' (expected '+current.selectable+')');
  }
  for(const match of text.matchAll(/\b(\d[\d,]*)\s+(?:base\s+)?aliases?\b/gi)){
   if(match[1].replaceAll(',','')!==String(frozenAliases))throw Error(name+' contains a stale alias count: '+match[0]+' (expected frozen '+frozenAliases+')');
  }
  for(const [kind,expected,pattern] of [
   ['trait',current.traits,/\b(\d[\d,]*)\s+(?:mythical\s+)?traits?\b/gi],
   ['outfit',current.outfits,/\b(\d[\d,]*)\s+outfits?\b/gi],
   ['accessory',current.accessories,/\b(\d[\d,]*)\s+accessor(?:y|ies)\b/gi]
  ])for(const match of text.matchAll(pattern))if(match[1].replaceAll(',','')!==String(expected))throw Error(name+' contains a stale '+kind+' count: '+match[0]);
 }
}
function assertCountSurfaces(documents){
 for(const [name,text,pattern] of [
  ['CURRENT_STITCHCRAFT_AUDIT.md',documents['CURRENT_STITCHCRAFT_AUDIT.md'],new RegExp(`${current.selectable} selectable bases`)],
  ['LEGACY_CATALOG_INVENTORY.md',documents['LEGACY_CATALOG_INVENTORY.md'],new RegExp(`exposes ${current.selectable} bases`)],
  ['CATALOG.md',documents['CATALOG.md'],new RegExp(`contains ${current.selectable} bases`)],
  ['CATALOG.md',documents['CATALOG.md'],new RegExp(`all ${current.selectable} selectable base recipes`)],
  ['CHANGELOG.md',documents['CHANGELOG.md'],new RegExp(`catalog is now ${current.selectable} bases`)],
  ['CHANGELOG.md',documents['CHANGELOG.md'],new RegExp(`${current.selectable} selectable base recipes`)],
  ['USER_SPECIFICATION.md',documents['USER_SPECIFICATION.md'],new RegExp(`${current.selectable} selectable base characters`)]
 ])if(!pattern.test(text))throw Error(name+' does not carry the current selectable count.');
 for(const name of [catalogName,legacyName,'CATALOG.md','CHANGELOG.md'])if(!documents[name].includes(`${current.hiddenTraits} redundant trait choices`))throw Error(name+' does not carry the current hidden-trait policy.');
   const shell=fs.readFileSync(path.join(root,'src/shell.html'),'utf8'),built=fs.readFileSync(builtFile,'utf8');
 const shellPhrases=[`Choose from ${current.selectable} bases, ${current.traits} mythical traits, ${current.outfits} outfits, and ${current.accessories} accessories.`,`The catalog includes ${current.selectable} bases, ${current.traits} mythical traits, ${current.outfits} outfits, and ${current.accessories} accessories.`];
 for(const phrase of shellPhrases){
  if(!shell.includes(phrase))throw Error('src/shell.html is out of sync with the current catalog summary.');
  if(!built.includes(phrase))throw Error('The built app is out of sync with the current catalog summary.');
 }
   const iphone=path.join(root,'dist/iphone/index.html');
 if(!fs.existsSync(iphone))throw Error('The iPhone bundle is missing. Run npm run build before refreshing audit documents.');
 const iphoneText=fs.readFileSync(iphone,'utf8');for(const phrase of shellPhrases)if(!iphoneText.includes(phrase))throw Error('The iPhone bundle is out of sync with the current catalog summary.');
 const catalogText=documents['CATALOG.md'],userSpec=documents['USER_SPECIFICATION.md'];
 if(!catalogText.includes(`The catalog has ${current.traits} traits, ${current.outfits} outfits and ${current.accessories} accessories.`))throw Error('CATALOG.md does not carry the current trait/outfit/accessory summary.');
 for(const phrase of [`- ${current.traits} mythical traits`,`- ${current.outfits} outfits/classes`,`- ${current.accessories} accessories`])if(!userSpec.includes(phrase))throw Error('USER_SPECIFICATION.md does not carry the current catalog summary.');
 const cleanup=JSON.parse(fs.readFileSync(path.join(root,'tests/fixtures/catalog-cleanup.json'),'utf8')),reference=fs.readFileSync(path.join(root,'legacy/StitchCraft.html'),'utf8');
 for(const entry of cleanup.filter(entry=>entry.file==='src/shell.html')){
  if(!shellPhrases.some(phrase=>entry.after.includes(phrase)))throw Error('The catalog-cleanup fixture has a stale current catalog count.');
  if(!reference.includes(entry.before))throw Error('The catalog-cleanup fixture does not preserve the frozen reference copy.');
 }
 const browser=readRoot('tests/browser.cjs');
 if(!browser.includes('actual=contentCounts()'))throw Error('The browser catalog assertion must derive its count from the engine.');
 if(!browser.includes("baseText:'Goliath (retired)'")||!browser.includes("fantasy:'pegasus'"))throw Error('The browser round-trip expectations do not match the reviewed retired base and hidden trait.');
 if(!current.retired.includes('goliath')||!current.hiddenNames.includes('pegasus'))throw Error('The browser round-trip expectations no longer match the built catalog policy.');
 for(const [name,text] of [['CATALOG.md',catalogText],['TESTING.md',documents['TESTING.md']]]){
  if(!text.includes(`${current.retired.length} retired`))throw Error(name+' does not carry the current retired-alias count.');
  for(const key of current.retired)if(!text.toLowerCase().includes(key))throw Error(name+' does not name the current retired aliases.');
 }
 for(const key of current.retired)if(!documents['CHANGELOG.md'].toLowerCase().includes(key))throw Error('CHANGELOG.md does not name the current retired aliases.');
 const hiddenExample=current.hiddenNames.includes('pegasus')?'pegasus':current.hiddenNames[0];
 for(const name of ['TEST_REPORT.md','TESTING.md'])if(!documents[name].toLowerCase().includes(hiddenExample))throw Error(name+' does not name a current hidden-trait example.');
 if(!current.retired.some(name=>documents['TEST_REPORT.md'].toLowerCase().includes(name)))throw Error('TEST_REPORT.md does not name a current retired alias.');
}
const catalogName='CURRENT_STITCHCRAFT_AUDIT.md';
let catalog=replaceOnce(read(catalogName),/^\| Catalog browsing \|.*$/m,catalogRow,catalogName);
catalog=replaceOnce(catalog,/^- The selectable catalog exposes .*$/m,limitation,catalogName);
const legacyName='LEGACY_CATALOG_INVENTORY.md';
const legacyPolicy=`This file records the frozen reference's ${frozenAliases} base aliases. The current selectable catalog exposes ${current.selectable} bases; ${retired} are retired compatibility aliases for old prompts and saved projects, and ${current.hiddenTraits} redundant trait choices are hidden from new manual designs.`;
const legacySource=read(legacyName).replace(/^This file records the frozen reference's [^\n]*\n?/m,'').replace(/\n{3,}/g,'\n\n');
const legacy=legacySource.replace(/^(# Legacy catalog inventory\n\n)/,`$1${legacyPolicy}\n\n`);
if(legacy===legacySource)throw Error('Could not find the legacy catalog introduction.');
const auditNames=[catalogName,legacyName,'FEATURE_PARITY_MATRIX.md','LEGACY_STORAGE_SCHEMA.md','MIGRATION_PLAN.md','ARCHITECTURE_PLAN.md','DATA_MODEL.md','IMPLEMENTATION_ROADMAP.md'];
const documents={
 [catalogName]:catalog,
 [legacyName]:legacy,
 'FEATURE_PARITY_MATRIX.md':read('FEATURE_PARITY_MATRIX.md'),
 'LEGACY_STORAGE_SCHEMA.md':read('LEGACY_STORAGE_SCHEMA.md'),
 'MIGRATION_PLAN.md':read('MIGRATION_PLAN.md'),
 'ARCHITECTURE_PLAN.md':read('ARCHITECTURE_PLAN.md'),
 'DATA_MODEL.md':read('DATA_MODEL.md'),
 'IMPLEMENTATION_ROADMAP.md':read('IMPLEMENTATION_ROADMAP.md'),
 'CATALOG.md':read('CATALOG.md'),
 'CHANGELOG.md':read('CHANGELOG.md'),
 'USER_SPECIFICATION.md':read('USER_SPECIFICATION.md'),
 'TESTING.md':read('TESTING.md'),
 'TEST_REPORT.md':read('TEST_REPORT.md'),
 'README.md':readRoot('README.md'),
 'tests/browser.cjs':readRoot('tests/browser.cjs'),
 'tests/engine.cjs':readRoot('tests/engine.cjs')
};
for(const name of fs.readdirSync(docs).filter(name=>name.endsWith('.md')))if(!documents[name])documents[name]=read(name);
assertClaims(documents);
assertCountSurfaces(documents);
for(const name of auditNames)write(name,documents[name]);
console.log(`Refreshed ${auditNames.length} audit documents: ${current.selectable} selectable bases, ${current.retired.length} retired, ${current.hiddenTraits} hidden trait choices.`);
