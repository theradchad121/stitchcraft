/* One-time, lossless Phase 1 extraction. Refuses to overwrite development sources. */
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),src=path.join(root,'src');
if(fs.existsSync(src))throw Error('src already exists; do not overwrite edited modules.');
const html=fs.readFileSync(path.join(root,'legacy/StitchCraft.html'),'utf8');
const scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
const groups=[
 ['engine',[
  ['catalog-core',null],['catalog-creatures','const MONSTERS='],['compatibility','const allowedFantasies='],
  ['prompt-vocabulary','const THEME_WORDS='],['prompt-parser','function parsePrompt('],['stitch-primitives','function recipe('],
  ['fitted-openings','function crownFeaturePlan('],['construction','function applyConstruction('],['construction-order','function prepareConstructionOrder('],
  ['validation','function validatePattern('],['generation','function generate('],['text-and-api','function toText(']
 ]],
 ['ui',[
  ['core-rendering',null],['preview-and-builder','const COLOR_HEX='],
  ['storage-and-projects','// Persistence schema 2 keeps'],['working-and-library','function renderProjectTools('],
  ['anatomy','function diagramSVG('],['palettes-and-print','function renderPalettes('],
  ['prototype-artwork','function oldPrototypeArtwork('],['design-guidance','let designSummaryTimer'],
  ['section-preferences',"const UI_PREFERENCES_KEY="],['daily-tools','// Daily-use tools:'],
  ['notebook-and-restore','// Local notebook and review-before-restore.'],['finishing-and-pairs',"let finishFilter="],
  ['health-and-notes','function resumableStep('],['search-and-cards','function previewGlasses('],
  ['pattern-preview','let previewPattern='],['sorted-catalog','const optionCollator='],
  ['yarn-and-loop-display','const yarnDisplayCache='],['guided-companion','function partReference('],
  ['comfort-and-photos','// Practical offline tools,'],['bootstrap','initializeApp().then(setupDaily)']
 ]]
];
fs.mkdirSync(src,{recursive:true});
const manifest={format:1,styles:[],engine:[],ui:[],referenceSha256:require('node:crypto').createHash('sha256').update(Buffer.from(html)).digest('hex')},mapping=[];
let shell=html;
for(let n=0;n<groups.length;n++){
 const [group,definitions]=groups[n],content=scripts[n][1];
 const starts=definitions.map(([name,marker],i)=>{const offset=marker===null?0:content.indexOf(marker);if(offset<0||i&&offset<=0)throw Error('Missing boundary '+name);return offset;});
 for(let i=1;i<starts.length;i++)if(starts[i]<=starts[i-1])throw Error('Out-of-order source boundary');
 fs.mkdirSync(path.join(src,group),{recursive:true});
 definitions.forEach(([name],i)=>{const file=`${group}/${String(i+1).padStart(2,'0')}-${name}.js`,end=starts[i+1]??content.length,text=content.slice(starts[i],end);fs.writeFileSync(path.join(src,file),text);manifest[group].push(file);const absolute=scripts[n].index+'<script>'.length+starts[i];mapping.push({file,line:html.slice(0,absolute).split('\n').length,bytes:Buffer.byteLength(text)});});
 shell=shell.replace(scripts[n][0],`<script>@@STITCHCRAFT_${group.toUpperCase()}@@</script>`);
}
fs.mkdirSync(path.join(src,'styles'),{recursive:true});
let styleIndex=0;shell=shell.replace(/<style>([\s\S]*?)<\/style>/g,(_,css)=>{const file=`styles/${++styleIndex}-app.css`;manifest.styles.push(file);fs.writeFileSync(path.join(src,file),css);return `<style>@@STITCHCRAFT_STYLE_${styleIndex}@@</style>`;});
fs.writeFileSync(path.join(src,'shell.html'),shell);
fs.writeFileSync(path.join(src,'manifest.json'),JSON.stringify(manifest,null,2)+'\n');
fs.writeFileSync(path.join(root,'docs/MODULE_MAP.md'),'# Phase 1 source modules\n\nThese compatibility modules share their original script scope and execute in manifest order. Edit source modules, then build; do not edit the generated dist file. The generation recipe is intentionally still one large function.\n\n| Module | Reference start line | UTF-8 bytes |\n|---|---:|---:|\n'+mapping.map(x=>`| src/${x.file} | ${x.line} | ${x.bytes} |`).join('\n')+'\n');
console.log(`Extracted ${mapping.length} JavaScript modules and ${styleIndex} stylesheet(s).`);
