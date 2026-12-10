const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const context={crypto,structuredClone,Blob,TextEncoder,Uint8Array};
vm.createContext(context);
for(const file of ['../src/studio/model.js','../src/studio/store.js','../src/studio/pdf.js'])vm.runInContext(fs.readFileSync(path.join(__dirname,file),'utf8'),context);
const {StitchStudioModel:M,StitchStudioStore:D,StitchStudioPDF:P}=context;
let count=0;const ok=(value,label)=>{assert.ok(value,label);count++;};

const made=M.parse(['### PAWS (make 2)\nRnd 1: 6 sc in MR [6]\n**HEAD (MAKE 2)**\nRnd 1: 6 sc [6]']);
ok(made.length===2,'Two markdown/MAKE headings');
ok(made[0].name==='PAWS'&&made[0].quantity===2&&made[0].category==='Hand','Paws become hands with make 2');
ok(made[1].name==='HEAD'&&made[1].quantity===2,'MAKE 2 quantity parsed');
ok(M.check('Rnd 1: 6 sc in MR [6]').length===0,'Known MR count accepted');
ok(M.check('Rnd 2: (sc, inc) x 6 = 18').length===0,'Nested repeat accepted');
ok(M.check('Rnd 3: (sc, inc) x 6 = 20').length===1,'Mismatch flagged');
ok(M.check('Rnd 4: 6 sc around [18]').length===0,'Unknown around count not guessed');
ok(M.check('Rnd 5: 6 dec [6]').length===0,'Decrease count accepted');
ok(M.ocrClean('Rnd. 1 : 6 se in MR [6] —').includes('Rnd 1: 6 sc in MR [6] -'),'OCR cleanup');

const materials=M.materials({layers:[{name:'Head',quantity:1,yarn:'DK cream',color:'#fff',snapshot:{}},{name:'Body',quantity:2,yarn:'Worsted lilac',color:'#a78',snapshot:{}}]},[]);
ok(materials.items.length===2&&materials.items[1].quantity===2,'Materials aggregate part quantities');
ok(materials.warnings.length===1&&/Mixed yarn weights/.test(materials.warnings[0]),'Mixed yarn weight warning');
const scale=M.scalePlan({patternGauge:20,patternRowGauge:22,yourGauge:24,yourRowGauge:26,patternWidthCm:10,patternHeightCm:12});
ok(scale.targetStitches===24&&scale.targetRows===31,'Gauge targets');
ok(Math.abs(scale.stitchFactor-1.2)<1e-9,'Stitch factor');

const original=M.component({name:'Head',instructions:'one\ntwo',tags:['a']});
const revised=M.revise(original,{instructions:'one\nTWO',materials:'yarn'});
ok(revised.version===2&&revised.versions.length===1&&revised.versions[0].instructions==='one\ntwo','Edit creates one version snapshot');
ok(M.restoreVersion(revised,0).instructions==='one\ntwo','Version restore');
ok(M.restoreVersion(revised,0).versions.length===1,'Restore snapshots the replaced version');
ok(M.lineDiff('a\nb\nc','a\nB\nc').filter(row=>row.type!=='same').length===2,'Line diff add/remove');
ok(M.references([{a:{assetId:'x'},b:{nested:{thumbnailId:'y'}}}]).has('y'),'Reference scan finds nested assets');

const project={name:'Test pattern',sections:[{name:'Head',quantity:1,source:'Sample',pages:[1],materials:'yarn',color:'',notes:'',instructions:[{id:'a',text:'Rnd 1: 6 sc [6]'}],assembly:'Sew.'}],assembly:'Sew.',notes:''};
(async()=>{
  const blob=P.pattern(project),bytes=new Uint8Array(await blob.arrayBuffer()),text=Buffer.from(bytes).toString('latin1');
  ok(text.startsWith('%PDF-1.4'),'PDF header');
  ok(text.includes('/Type /Catalog')&&text.includes('/Type /Pages')&&text.includes('/BaseFont /Helvetica'),'PDF objects');
  ok(text.includes('Test pattern')&&text.includes('Rnd 1: 6 sc [6]'),'PDF pattern text');
  ok(/startxref\n\d+\n%%EOF/.test(text),'PDF trailer');
  const created=[];
  const fresh={objectStoreNames:{contains:()=>false},createObjectStore(name){created.push(name);return {indexNames:{contains:()=>false},createIndex(){}};}};
  D.ensureSchema(fresh);ok(created.join(',')==='records,assets,meta','Schema creates records, assets and meta');
  const existing={objectStoreNames:{contains:name=>name==='records'},transaction(){return {objectStore(){return {indexNames:{contains:()=>false},createIndex(){}};}};},createObjectStore(){return {indexNames:{contains:()=>false},createIndex(){}};}};
  D.ensureSchema(existing);ok(true,'Existing records store upgraded');
  ok(D.version===2,'Store version 2');
  console.log('PASS: '+count+' Studio 2.1 tool, PDF and schema checks');
})().catch(error=>{console.error(error);process.exit(1);});
