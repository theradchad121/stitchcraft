const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'..'),original=fs.readFileSync(path.join(root,'legacy/StitchCraft.html')),built=fs.readFileSync(path.join(root,'dist/StitchCraft.html'));
assert.equal(crypto.createHash('sha256').update(original).digest('hex'),'4e608b32dc0a5047b7d4682bccb159127930d2dd6a79f80013332658361e0385','Reference must remain immutable');
// Only these reviewed dependency substitutions are allowed in this increment.
// Removing the new runtime modules and reversing the substitutions must recover
// every original byte, including markup, CSS, recipes and wrapper order.
let reverted=built.toString('utf8');
// Studio is additive: remove its explicitly delimited, separately tested blocks.
for(const group of ['PRE','POST']){
 const expression=new RegExp('<!-- STUDIO '+group+' START -->[\\s\\S]*?<!-- STUDIO '+group+' END -->','g');
 assert.equal([...reverted.matchAll(expression)].length,1,'Exactly one additive Studio '+group+' block');
 reverted=reverted.replace(expression,'');
}
// Reverse the reviewed 2.3 catalog additions first. The later Pig fixture is
// intentionally applied afterward, when the parser lists no longer contain the
// 2.3 names. Both fixtures contain exact audited snippets, not file-wide
// exemptions.
for(const operation of JSON.parse(fs.readFileSync(path.join(root,'tests/fixtures/catalog-gaps.json')))){
 assert.equal(reverted.split(operation.after).length,2,'Catalog gap addition must appear once: '+operation.file);
 reverted=reverted.replace(operation.after,()=>operation.before);
}
// The 2.2 Pig base is reversed after the 2.3 additions, when the parser lists
// no longer contain the 2.3 names. Both fixtures contain exact audited snippets,
// so the frozen reference still has to match byte-for-byte.
for(const operation of JSON.parse(fs.readFileSync(path.join(root,'tests/fixtures/pig-addition.json')))){
 assert.equal(reverted.split(operation.after).length,2,'Pig addition must appear once: '+operation.file);
 reverted=reverted.replace(operation.after,()=>operation.before);
}
// The reviewed combination fix restores the original parser condition for the
// frozen reference while keeping the corrected demon/demon-hunter handling.
for(const operation of JSON.parse(fs.readFileSync(path.join(root,'tests/fixtures/combination-gaps.json')))){
 assert.equal(reverted.split(operation.after).length,2,'Combination fix must appear once: '+operation.file);
 reverted=reverted.replace(operation.after,()=>operation.before);
}
// The guided added-part controls are a reviewed UI substitution. Reverse the exact
// before/after source so the frozen reference still recovers byte-for-byte.
for(const operation of JSON.parse(fs.readFileSync(path.join(root,'tests/fixtures/guided-added-parts.json')))){
 assert.equal(reverted.split(operation.after).length,2,'Guided added-part change must appear once: '+operation.file);
 reverted=reverted.replace(operation.after,()=>operation.before);
}
// The reviewed catalog cleanup hides stitch-identical bases and redundant traits
// in the user-facing catalog. Reverse those exact substitutions so the preserved
// reference still recovers byte-for-byte.
// The single-part catalog is an additive engine authority. Remove its module
// and reviewed API export before the catalog cleanup is reversed.
const singlePartCatalogSource=fs.readFileSync(path.join(root,'src/engine/03b-single-parts-catalog.js'),'utf8');
assert.equal(reverted.split(singlePartCatalogSource).length,2,'Single-part catalog module must appear once');
reverted=reverted.replace(singlePartCatalogSource,'');
for(const operation of JSON.parse(fs.readFileSync(path.join(root,'tests/fixtures/single-parts-engine.json')))){
 assert.equal(reverted.split(operation.after).length,2,'Single-part catalog API export must appear once: '+operation.file);
 reverted=reverted.replace(operation.after,()=>operation.before);
}
for(const operation of JSON.parse(fs.readFileSync(path.join(root,'tests/fixtures/catalog-cleanup.json')))){
 assert.equal(reverted.split(operation.after).length,2,'Catalog cleanup must appear once: '+operation.file);
 reverted=reverted.replace(operation.after,()=>operation.before);
}
const projectSource=fs.readFileSync(path.join(root,'src/domain/project-service.js'),'utf8');
assert.equal(reverted.split(projectSource).length,2,'Project service must appear once');
reverted=reverted.replace(projectSource,'');
for(const operation of JSON.parse(fs.readFileSync(path.join(root,'tests/fixtures/project-extraction.json'))).reverse()){
 assert.equal(reverted.split(operation.after).length,2,'Project delegation must appear once: '+operation.file);
 reverted=reverted.replace(operation.after,()=>operation.before);
}
const codecSource=fs.readFileSync(path.join(root,'src/domain/legacy-codec.js'),'utf8');
assert.equal(reverted.split(codecSource).length,2,'Codec module must appear once');
reverted=reverted.replace(codecSource,'').replace('\nconst legacyCodec=createLegacyCodec(E,platform);','');
for(const operation of JSON.parse(fs.readFileSync(path.join(root,'tests/fixtures/codec-extraction.json')))){
 assert.equal(reverted.split(operation.after).length,2,'Codec delegation must appear once: '+operation.file);
 reverted=reverted.replace(operation.after,()=>operation.before);
}
for(const operation of JSON.parse(fs.readFileSync(path.join(root,'tests/fixtures/output-format.json')))){
 assert.equal(reverted.split(operation.after).length,2,'Reviewed output formatting substitution must appear once');
 reverted=reverted.replace(operation.after,()=>operation.before);
}
for(const operation of JSON.parse(fs.readFileSync(path.join(root,'tests/fixtures/iphone-safe-area.json')))){
 assert.equal(reverted.split(operation.after).length,2,'Reviewed iPhone safe-area substitution must appear once');
 reverted=reverted.replace(operation.after,()=>operation.before);
}
for(const operation of JSON.parse(fs.readFileSync(path.join(root,'tests/fixtures/footer-link-guard.json')))){
 assert.equal(reverted.split(operation.after).length,2,'Reviewed footer link guard must appear once');
 reverted=reverted.replace(operation.after,()=>operation.before);
}
for(const operation of JSON.parse(fs.readFileSync(path.join(root,'tests/fixtures/studio-materials.json')))){
 assert.equal(reverted.split(operation.after).length,2,'Reviewed Studio material total must appear once');
 reverted=reverted.replace(operation.after,()=>operation.before);
}
for(const operation of JSON.parse(fs.readFileSync(path.join(root,'tests/fixtures/studio-quantity-progress.json')))){
 assert.equal(reverted.split(operation.after).length,2,'Reviewed Studio quantity progress must appear once');
 reverted=reverted.replace(operation.after,()=>operation.before);
}
for(const file of ['runtime.js','browser-runtime.js']){
 const source=fs.readFileSync(path.join(root,'src/platform',file),'utf8');
 assert.equal(reverted.split(source).length,2,'Runtime module must appear exactly once: '+file);
 reverted=reverted.replace(source,'');
}
reverted=reverted.replace('function uid(){return platform.ids.next();}',"function uid(){return globalThis.crypto?.randomUUID?.()||Date.now()+'-'+Math.random().toString(36).slice(2);}")
 .replaceAll('platform.storage.getItem(', 'localStorage.getItem(')
 .replaceAll('platform.storage.setItem(', 'localStorage.setItem(')
 .replaceAll('platform.clock.iso()', 'new Date().toISOString()')
 .replaceAll('platform.clock.now()', 'Date.now()');
assert.ok(original.equals(Buffer.from(reverted)),'Changes outside the reviewed runtime substitutions are not permitted');
console.log('PASS: immutable reference and exact preservation outside reviewed runtime substitutions and the reviewed catalog additions');
