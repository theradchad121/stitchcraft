/** Legacy schema-2 codec: no DOM, storage writes, or current-project state.
 * The historical normalization stages retain their original order and limits.
 * Unknown workspace fields remain a documented legacy limitation.
 */
function createLegacyCodec(E,platform,clone=structuredClone){
const uid=()=>platform.ids.next();
function validateRecordSchema(p){
 if(!p||typeof p.title!=='string'||!p.spec||typeof p.spec.size!=='string'||!p.options||!Array.isArray(p.notes)||!Array.isArray(p.assembly)||!Array.isArray(p.pieces))throw Error('Incomplete project structure.');
 if(!Number.isFinite(p.options.hook)||!E.BASES[p.spec.type])throw Error('Unsupported saved settings.');
 if(p.options.construction&&!['standard','limited-sew','no-sew'].includes(p.options.construction))throw Error('Unsupported construction setting.');
 for(const key of ['recipe','palette','yarnByColor'])if(p[key]!=null&&!Array.isArray(p[key]))throw Error('Unsupported '+key+' structure.');
 if(p.yarnByColor?.some(c=>!c||typeof c!=='object'))throw Error('Incomplete color allowance.');
 if(p.spec.accessories!=null&&!Array.isArray(p.spec.accessories))throw Error('Unsupported accessories.');
 return true;
}
function normalizeRecord(raw){
 const r=raw&&typeof raw==='object'&&!Array.isArray(raw)?clone(raw):{raw};
 r.id=typeof r.id==='string'&&r.id?r.id:uid();
 r.checked=Array.isArray(r.checked)?r.checked:[];
 try{
  if(r.schemaVersion>2)throw Error('This record uses a newer project schema.');
  if(['name','notes','projectStatus'].some(key=>r[key]!=null&&typeof r[key]!=='string'))throw Error('Unsupported project details.');
  if(r.componentProgress!=null&&(typeof r.componentProgress!=='object'||Array.isArray(r.componentProgress)||Object.values(r.componentProgress).some(value=>!value||typeof value!=='object'||Object.values(value).some(flag=>typeof flag!=='boolean'))))throw Error('Unsupported component checklist.');
  if(r.stitchCounters!=null&&(typeof r.stitchCounters!=='object'||Array.isArray(r.stitchCounters)||Object.values(r.stitchCounters).some(n=>!Number.isInteger(n)||n<0)))throw Error('Unsupported stitch counters.');
  if(r.readiness!=null&&(typeof r.readiness!=='object'||Array.isArray(r.readiness)||Object.values(r.readiness).some(v=>typeof v!=='boolean')))throw Error('Unsupported readiness checklist.');
  if(r.countChecks!=null&&(typeof r.countChecks!=='object'||Array.isArray(r.countChecks)||Object.keys(r.countChecks).length>10000||Object.values(r.countChecks).some(v=>!Number.isInteger(v)||v<0||v>100000)))throw Error('Unsupported end-of-round counts.');
  if(r.checkedAt!=null&&(typeof r.checkedAt!=='object'||Array.isArray(r.checkedAt)||Object.keys(r.checkedAt).length>10000||Object.values(r.checkedAt).some(v=>typeof v!=='string'||!Number.isFinite(Date.parse(v)))))throw Error('Unsupported completion timestamps.');
  if(r.revisions!=null&&(!Array.isArray(r.revisions)||r.revisions.some(item=>!item||typeof item.label!=='string'||typeof item.at!=='string'||!item.state||typeof item.state!=='object')))throw Error('Unsupported revision history.');
  if(r.finishingChecks!=null&&(typeof r.finishingChecks!=='object'||Array.isArray(r.finishingChecks)||Object.values(r.finishingChecks).some(v=>typeof v!=='boolean')))throw Error('Unsupported finishing checklist.');
  if(r.piecePairs!=null&&(!Array.isArray(r.piecePairs)||r.piecePairs.length>100||r.piecePairs.some(p=>!p||typeof p.id!=='string'||typeof p.a!=='string'||typeof p.b!=='string'||p.a===p.b||typeof p.notes!=='string'||p.notes.length>20000||!p.applied||typeof p.applied!=='object'||Array.isArray(p.applied)||Object.values(p.applied).some(v=>typeof v!=='boolean'))))throw Error('Unsupported piece pairs.');
  if(r.roundNotes!=null&&(typeof r.roundNotes!=='object'||Array.isArray(r.roundNotes)||Object.keys(r.roundNotes).length>10000||Object.values(r.roundNotes).some(v=>typeof v!=='string'||v.length>4000)))throw Error('Unsupported round notes.');
  const p=r.pattern;
  validateRecordSchema(p);
  p.checks=E.validatePattern(p);E.prepareConstructionOrder(p);
  if(!p.checks.rows)throw Error('No pattern rounds.');
  const keys=new Set(p.pieces.flatMap(piece=>{const copies=Math.max(1,Number(piece.addedPart?.quantity)||1);return Array.from({length:copies},(_,copy)=>piece.rows.map(row=>piece.id+(copies>1?':piece'+(copy+1):'')+':'+row.number)).flat();}));
  r.checked=[...new Set(r.checked.filter(k=>keys.has(k)))];
  r.legacy=false;r.schemaVersion=2;
 }catch(error){r.legacy=true;r.legacyReason=String(error.message||error);}
 return r;
}

function normalizeWorkspace(value){const w=value&&typeof value==='object'?value:{};return {palettes:Array.isArray(w.palettes)?w.palettes.filter(p=>p&&typeof p.id==='string'&&typeof p.name==='string'&&p.colors&&typeof p.colors==='object'&&!Array.isArray(p.colors)&&Object.entries(p.colors).every(([k,v])=>E.PART_COLOR_KEYS.includes(k)&&typeof v==='string'&&/^#[0-9a-f]{6}$/i.test(v))).slice(0,100):[],trash:Array.isArray(w.trash)?w.trash.filter(t=>t?.record).slice(0,5):[],preferences:{fontSize:[20,24,26,30,34,40].includes(Number(w.preferences?.fontSize))?Number(w.preferences.fontSize):26},changedAt:typeof w.changedAt==='string'?w.changedAt:null,lastBackupAt:typeof w.lastBackupAt==='string'?w.lastBackupAt:null,lastBuilderBackup:typeof w.lastBuilderBackup==='string'?w.lastBuilderBackup:''};}
function mergeWorkspace(old,incoming){if(!incoming)return old;const w=normalizeWorkspace(incoming),palettes=[...old.palettes];for(const p of w.palettes)if(!palettes.some(x=>JSON.stringify(x)===JSON.stringify(p)))palettes.push({...p,id:uid()});return {...old,palettes:palettes.slice(0,100),trash:[...w.trash,...old.trash].slice(0,5)};}

const SAMPLE_FIELDS={name:'Sample name',brand:'Yarn brand / line',shade:'Shade / color',hook:'Hook (mm)',gauge:'Stitches / 10 cm',rowGauge:'Rounds / 10 cm',width:'Finished width (cm)',height:'Finished height (cm)',grams:'Actual yarn used (g)',meters:'Actual yarn used (m)',notes:'Notes'};
const SAMPLE_NUMBERS=['hook','gauge','rowGauge','width','height','grams','meters'];

function validSamples(value){if(value==null)return [];if(!Array.isArray(value)||value.length>500)throw Error('Notebook must contain at most 500 samples.');for(const s of value){if(!s||typeof s!=='object'||typeof s.id!=='string'||typeof s.name!=='string'||!s.name.trim())throw Error('A notebook sample has no name or ID.');for(const k of Object.keys(SAMPLE_FIELDS)){const v=s[k];if(SAMPLE_NUMBERS.includes(k)){if(v!=null&&(!Number.isFinite(v)||v<=0))throw Error('Invalid sample measurement: '+k);}else if(v!=null&&(typeof v!=='string'||v.length>20000))throw Error('Invalid notebook text: '+k);}if(!['dk','worsted','bulky','other'].includes(s.yarn))throw Error('Invalid sample yarn weight.');}return clone(value);}
const notebookNormalize=normalizeWorkspace;normalizeWorkspace=function(v){const w=notebookNormalize(v);w.samples=validSamples(v?.samples);w.backupReminderAfter=typeof v?.backupReminderAfter==='number'?v.backupReminderAfter:0;return w;};
const notebookMerge=mergeWorkspace;mergeWorkspace=function(old,incoming){const merged=notebookMerge(old,incoming),samples=validSamples(old.samples);for(const s of validSamples(incoming?.samples)){const same=samples.some(x=>{const a={...x},b={...s};delete a.id;delete b.id;return JSON.stringify(a)===JSON.stringify(b);});if(!same)samples.push({...s,id:uid()});}if(samples.length>500)throw Error('Import would exceed the 500-sample notebook limit.');return {...merged,samples};};

function validateCompanionRecord(r){if(r.sampleReview!=null&&(!r.sampleReview||typeof r.sampleReview!=='object'||!['not tested','in progress','needs revision','sample completed'].includes(r.sampleReview.status)||typeof r.sampleReview.notes!=='string'||r.sampleReview.notes.length>12000))throw Error('Unsupported sample review.');if(r.previousInstructions){validateRecordSchema(r.previousInstructions.pattern);E.validatePattern(r.previousInstructions.pattern);}}

const companionNormalize=normalizeRecord;normalizeRecord=function(raw){const previous=raw?.pattern&&!raw.pattern.guidanceVersion?clone(raw.pattern):null,r=companionNormalize(raw);if(!r.legacy&&previous){r.previousInstructions||={at:platform.clock.iso(),pattern:previous};r.pattern.guidanceVersion=2;r.guidanceNotice=true;}if(r.guideChecks!=null&&(typeof r.guideChecks!=='object'||Array.isArray(r.guideChecks)||Object.values(r.guideChecks).some(x=>typeof x!=='boolean'))){r.legacy=true;r.legacyReason='Unsupported guided progress data.';}try{validateCompanionRecord(r);}catch(error){r.legacy=true;r.legacyReason=error.message;}return r;};

const comfortNormalize=normalizeRecord;normalizeRecord=function(raw){const r=comfortNormalize(raw);try{if(r.progressPhotos!=null&&(!Array.isArray(r.progressPhotos)||r.progressPhotos.length>20||r.progressPhotos.some(x=>!x||typeof x.id!=='string'||typeof x.target!=='string'||typeof x.caption!=='string'||x.caption.length>500||typeof x.data!=='string'||x.data.length>500000||!/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(x.data))))throw Error('Unsupported local photo data.');if(r.pairReviews!=null&&(typeof r.pairReviews!=='object'||Array.isArray(r.pairReviews)||Object.values(r.pairReviews).some(v=>!v||typeof v!=='object'||Object.values(v).some(x=>typeof x!=='boolean'))))throw Error('Unsupported pair review data.');}catch(e){r.legacy=true;r.legacyReason=e.message;}return r;};

const comfortWorkspace=normalizeWorkspace;normalizeWorkspace=function(v){const w=comfortWorkspace(v);w.preferences.hand=v?.preferences?.hand==='left'?'left':'right';w.preferences.largeTargets=v?.preferences?.largeTargets===true;return w;};

const YARN_WEIGHTS=['fingering','sport','dk','worsted','bulky','other'];
function validYarnInventory(value){if(value==null)return [];if(!Array.isArray(value)||value.length>200)throw Error('Yarn inventory must contain at most 200 entries.');const seen=new Set();return clone(value).map(entry=>{if(!entry||typeof entry!=='object'||Array.isArray(entry)||typeof entry.id!=='string'||!entry.id||seen.has(entry.id)||typeof entry.name!=='string'||!entry.name.trim()||entry.name.length>200||!YARN_WEIGHTS.includes(entry.weight)||!Number.isInteger(entry.skeins)||entry.skeins<0||entry.skeins>999||(entry.brand!=null&&(typeof entry.brand!=='string'||entry.brand.length>200))||(entry.dyeLot!=null&&(typeof entry.dyeLot!=='string'||entry.dyeLot.length>200))||(entry.notes!=null&&(typeof entry.notes!=='string'||entry.notes.length>1000))||(entry.skeinMeters!=null&&(!Number.isFinite(entry.skeinMeters)||entry.skeinMeters<0||entry.skeinMeters>100000)))throw Error('Unsupported yarn inventory entry.');seen.add(entry.id);return {...entry,name:entry.name.trim(),brand:entry.brand||'',dyeLot:entry.dyeLot||'',notes:entry.notes||'',skeinMeters:entry.skeinMeters??null};});}
function validYarnShopping(value){if(value==null)return [];if(!Array.isArray(value)||value.length>500)throw Error('Shopping list must contain at most 500 entries.');const seen=new Set();return clone(value).map(item=>{if(!item||typeof item!=='object'||Array.isArray(item)||typeof item.key!=='string'||!item.key||seen.has(item.key)||typeof item.checked!=='boolean')throw Error('Unsupported yarn shopping entry.');seen.add(item.key);return {key:item.key,checked:item.checked};});}
const yarnWorkspace=normalizeWorkspace;normalizeWorkspace=function(v){const w=yarnWorkspace(v);w.yarnInventory=validYarnInventory(v?.yarnInventory);w.yarnShopping=validYarnShopping(v?.yarnShopping);return w;};
const yarnMerge=mergeWorkspace;mergeWorkspace=function(old,incoming){const merged=yarnMerge(old,incoming);if(!incoming)return merged;const inventory=validYarnInventory(old?.yarnInventory),shopping=validYarnShopping(old?.yarnShopping);for(const entry of validYarnInventory(incoming?.yarnInventory)){const i=inventory.findIndex(item=>item.id===entry.id);if(i<0)inventory.push({...entry,id:entry.id});else inventory[i]=entry;}for(const item of validYarnShopping(incoming?.yarnShopping)){const i=shopping.findIndex(x=>x.key===item.key);if(i<0)shopping.push(item);else shopping[i]=item;}return {...merged,yarnInventory:inventory,yarnShopping:shopping};};

return Object.freeze({validateRecordSchema,normalizeRecord,normalizeWorkspace,mergeWorkspace,validSamples});
}
