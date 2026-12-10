/* Studio data is separate from generated stitch geometry. Never infer fit from a collage. */
globalThis.StitchStudioModel = (() => {
  const categories = ['Head','Body','Arm','Leg','Hand','Foot','Ear','Horn','Wing','Tail','Hair','Eye','Face','Mouth','Hat','Clothing','Accessory','Weapon/Prop','Decoration','Assembly','Other'];
  const categoryAliases = [
    [/paws?/i,'Hand'],[/soles?/i,'Foot'],[/beaks?|snouts?|muzzles?|noses?/i,'Face'],[/bell(?:y|ies)|tumm(?:y|ies)/i,'Body'],
    [/fins?/i,'Wing'],[/shells?/i,'Body'],[/crests?|manes?/i,'Hair'],[/antennae|tentacles?|tusks?|fangs?|teeth|spikes?|plates?|thorns?/i,'Decoration'],
    [/cheeks?|eyebrows?|tongues?/i,'Face'],[/flowers?|bows?|leaf|leaves|stems?/i,'Decoration'],[/caps?/i,'Hat'],[/bags?/i,'Accessory'],
    [/capes?|robes?|dress(?:es)?|sweaters?|scar(?:f|ves)|boots?|shoes?|gloves?|masks?/i,'Clothing'],[/crowns?|halos?/i,'Accessory']
  ];
  const partWord = 'head|body|bodies|arms?|legs?|hands?|feet|foot|ears?|horns?|wings?|tails?|hair|eyes?|faces?|mouths?|hats?|clothing|accessor(?:y|ies)|decoration|assembly|snouts?|muzzles?|bell(?:y|ies)|tumm(?:y|ies)|capes?|sash(?:es)?|bags?|flowers?|bows?|fins?|paws?|soles?|beaks?|crests?|manes?|shells?|robes?|dress(?:es)?|sweaters?|scar(?:f|ves)|boots?|shoes?|gloves?|masks?|crowns?|halos?|antennae|tentacles?|tusks?|fangs?|cheeks?|eyebrows?|noses?|tongues?|teeth|spikes?|plates?|thorns?|leaf|leaves|stems?|caps?';
  const id = () => crypto.randomUUID();
  const stamp = () => new Date().toISOString();
  const record = (kind, fields = {}) => ({id:id(),kind,version:1,createdAt:stamp(),updatedAt:stamp(),...fields});
  const category = name => {
    const raw=String(name||'');
    const alias=categoryAliases.find(([expression])=>expression.test(raw));
    if(alias)return alias[1];
    return categories.find(c => new RegExp('\\b'+c.replace('/','\\/')+'s?\\b','i').test(raw)) || (/arms?/i.test(raw)?'Arm':/legs?/i.test(raw)?'Leg':/bod(?:y|ies)/i.test(raw)?'Body':'Other');
  };
  function rows(text) {
    return text.split(/\r?\n/).map((text,i) => ({id:id(),text,index:i})).filter(x=>x.text.trim());
  }
  const stitchValue = {sc:1,hdc:1,dc:1,tr:1,dtr:1,inc:2,dec:1,sc2tog:1,hdc2tog:1,dc2tog:1,invdec:1,'2tog':1,'3tog':1};
  function splitTopLevel(text) {
    const out=[];let depth=0,current='';
    for(const char of String(text||'')){
      if('([{'.includes(char)){depth++;current+=char;}
      else if(')]}'.includes(char)){depth=Math.max(0,depth-1);current+=char;}
      else if(char===','&&depth===0){out.push(current);current='';}
      else current+=char;
    }
    out.push(current);return out;
  }
  // Advisory only: returns a stitch total only when every token is understood.
  function parseCounts(text, nested=false) {
    let total=0;
    for(const raw of splitTopLevel(text)) {
      let segment=raw.trim().replace(/^[([{]+|[)\]}]+$/g,'').trim();
      if(!segment)continue;
      if(/\b(?:around|to end|to join|each|every|repeat|continue|as needed|evenly)\b/i.test(segment))return null;
      if(/^ch(?:ain)?\s*\d+/i.test(segment))continue;
      segment=segment.replace(/^(?:mr|magic ring)\s+/i,'')
        .replace(/\b(?:in (?:the )?(?:mr|magic ring|next st|same st|first st)|through both loops|blo|flo|front loop only|back loop only)\b/gi,'')
        .replace(/\s+/g,' ').trim();
      if(!segment)continue;
      const repeat=segment.match(/^(.*?)\s*(?:[x×*]\s*(\d+)|\b(?:repeat(?:ed)?\s*)?(\d+)\s*times?)\s*$/i);
      if(repeat){
        const inner=parseCounts(repeat[1],true),times=Number(repeat[2]||repeat[3]);
        if(inner===null||!Number.isInteger(times)||times<1)return null;
        total+=inner*times;continue;
      }
      const match=segment.match(/^(\d+)?\s*(sc2tog|hdc2tog|dc2tog|invdec|2tog|3tog|sl\s*st|slst|sc|hdc|dc|tr|dtr|inc|dec)\b/i);
      if(match){
        const token=match[2].toLowerCase().replace(/\s+/g,''),rest=segment.slice(match[0].length).trim();
        if(token==='slst'){if(rest)return null;continue;}
        if(rest)return null;
        if(!match[1]&&!nested&&!/^(?:inc|dec)$/i.test(token))return null;
        total+=Number(match[1]||1)*(stitchValue[token]??1);continue;
      }
      if(/^(?:mr|magic ring|fo|fasten off|stuff|turn|join|skip|ch)$/i.test(segment))continue;
      if(/^\d+$/.test(segment))continue;
      return null;
    }
    return total;
  }
  function check(text) {
    const warnings = [];
    for(const line of String(text||'').split(/\r?\n/)) {
      const marker=line.match(/(?:\[\s*(\d+)(?:\s*sts?)?\s*\]|\(\s*(\d+)(?:\s*sts?)?\s*\)|=\s*(\d+))\.?\s*$/i);
      if(!marker)continue;
      const stated=Number(marker[1]||marker[2]||marker[3]);
      const body=line.slice(0,marker.index).replace(/^(?:rnd|round|r|row)?\s*\d+\s*[:.\-–—]\s*/i,'').trim();
      if(!body)continue;
      const computed=parseCounts(body);
      if(computed===null||computed===0)continue;
      if(computed!==stated)warnings.push('Possible stitch count mismatch: '+line);
    }
    return warnings;
  }
  function ocrClean(text) {
    return String(text||'').replace(/\r\n?/g,'\n')
      .replace(/[ \t]+/g,' ')
      .replace(/\bRnd[.,:]?\s*/gi,'Rnd ')
      .replace(/\bR0und\b/gi,'Round')
      .replace(/\bse\b/gi,'sc')
      .replace(/\bO(?=\s*(?:sc|sts?|\d))/g,'0')
      .replace(/[—–]/g,'-')
      .replace(/\s+([,.;:])/g,'$1')
      .replace(/\n{3,}/g,'\n\n').trim();
  }
  function parse(pages) {
    const parts=[]; let active=null;
    const heading = new RegExp('^(?:make\\s+(?:the\\s+)?)?((?:(?:left|right|upper|lower|front|back)\\s+)?(?:'+partWord+')(?:\\s*(?:&|and)\\s*(?:'+partWord+'))?)(?:\\s*[-–—:]?\\s*\\(?\\s*(?:make\\s*|[x×]\\s*)?(\\d+)\\s*[x×]?\\s*\\)?)?\\s*:?$','i');
    for(let page=0;page<pages.length;page++) {
      const lines=String(pages[page]||'').split(/\r?\n/);
      lines.forEach((line,index)=>{
        const clean=line.replace(/^[\s#>*_-]+/,'').replace(/[\s*_]+$/,'').trim();
        const h=clean.match(heading);
        if(h) {
          active={name:h[1].trim(),category:category(h[1]),quantity:Number(h[2]||1),instructions:'',pages:[],spans:[],confidence:'Medium'};
          parts.push(active);
        }
        if(!active){active={name:'Unclassified text',category:'Other',quantity:1,instructions:'',pages:[],spans:[],confidence:'Low'};parts.push(active);}
        active.instructions+=(active.instructions?'\n':'')+line;
        if(!active.pages.includes(page+1))active.pages.push(page+1);
        active.spans.push({page:page+1,line:index+1});
      });
    }
    return parts.filter(p=>p.instructions.trim()).map(p=>({...p,confidence:p.category!=='Other'&&/(?:rnd|round|r|row)\s*\d+\s*[:.\-–—]/i.test(p.instructions)?'High':p.confidence,warnings:check(p.instructions)}));
  }
  function component(fields) {
    return record('component',{name:'New part',category:'Other',quantity:1,instructions:'',originalInstructions:fields?.instructions||'',tags:[],notes:'',materials:'',assembly:'',favorite:false,sourceId:null,pages:[],versions:[],...fields});
  }
  function layer(part,index=0) {
    return {id:id(),componentId:part.id,componentVersion:part.version,snapshot:structuredClone(part),name:part.name,x:80+(index%5)*28,y:70+(index%5)*28,width:130,height:130,rotation:0,flipX:false,flipY:false,hidden:false,locked:false,quantity:part.quantity||1,color:'',yarn:'',notes:''};
  }
  function combined(build,sources=[]) {
    const order=['Body','Head','Face','Ear','Horn','Arm','Hand','Leg','Foot','Wing','Tail','Clothing','Accessory','Assembly'];
    const layers=build.layers.filter(l=>!l.excludeInstructions).slice().sort((a,b)=>{
      if(build.instructionOrder?.length)return build.instructionOrder.indexOf(a.id)-build.instructionOrder.indexOf(b.id);
      const ai=order.indexOf(a.snapshot.category),bi=order.indexOf(b.snapshot.category);return (ai<0?99:ai)-(bi<0?99:bi);
    });
    return layers.map(l=>({instanceId:l.id,name:l.name,quantity:l.quantity,source:sources.find(s=>s.id===l.snapshot.sourceId)?.name||l.snapshot.sourceName||'User-created',pages:l.snapshot.pages||[],materials:l.yarn||l.snapshot.materials,color:l.color||l.snapshot.originalColor||'',notes:[l.snapshot.notes,l.notes].filter(Boolean).join('\n'),assembly:l.snapshot.assembly||'',instructions:rows(l.snapshot.instructions),originalInstructions:l.snapshot.originalInstructions,component:structuredClone(l.snapshot)}));
  }
  function project(build,sources) {
    return record('project',{name:build.name,buildId:build.id,buildSnapshot:structuredClone(build),sections:combined(build,sources),assembly:build.assembly||'',status:'planned',size:'',checked:[],checkedAt:{},countChecks:{},notes:'',roundNotes:{},counters:{},readiness:{},finishing:{},pairs:[],photos:[],revisions:[],step:0});
  }
  function projectText(p) {
    return [p.name,'Combined pattern — review gauge, sizing and attachment compatibility before crocheting. A visual arrangement does not establish stitch compatibility.','',...p.sections.flatMap(s=>[s.name+' × '+s.quantity,'Source: '+s.source+(s.pages.length?' · pages '+s.pages.join(', '):''),s.materials?'Materials: '+s.materials:'',s.color?'Color: '+s.color:'',s.notes,...s.instructions.map(r=>r.text),s.assembly,'']), 'ASSEMBLY',p.assembly,p.notes].filter(x=>x!==undefined).join('\n').replace(/\n{3,}/g,'\n\n').trim();
  }
  function projectSummary(project={}) {
    const sections=Array.isArray(project.sections)?project.sections:[];
    const sectionSteps=sections.reduce((sum,section)=>sum+(Array.isArray(section.instructions)?section.instructions.length:0),0);
    const guidedSteps=Array.isArray(project.pattern?.pieces)?project.pattern.pieces.reduce((sum,piece)=>sum+(Array.isArray(piece.rows)?piece.rows.length:0),0):0;
    const totalSteps=sectionSteps||guidedSteps;
    const checked=Array.isArray(project.checked)?project.checked.length:0;
    const checkedSteps=totalSteps?Math.min(checked,totalSteps):checked;
    return {totalSteps,checkedSteps,remainingSteps:totalSteps?Math.max(0,totalSteps-checkedSteps):0,percent:totalSteps?Math.round(checkedSteps/totalSteps*100):0,status:project.status||project.projectStatus||'planned',updatedAt:project.updatedAt||project.createdAt||null};
  }
  function projectPace(project={},now=Date.now()) {
    const summary=projectSummary(project),total=summary.totalSteps,completed=summary.checkedSteps,remaining=summary.remainingSteps;
    if(!total)return {available:false,complete:false,total:0,completed:0,remaining:0,percent:0,reason:'This project has no instruction steps yet.'};
    if(remaining===0)return {available:true,complete:true,total,completed,remaining:0,percent:100,perDay:null,remainingDays:0,finishAt:null,confidence:'complete',reason:'All instruction steps are checked.'};
    const checked=new Set(Array.isArray(project.checked)?project.checked:[]),stamps=new Map();
    for(const [key,value] of Object.entries(project.checkedAt||{}))if(checked.has(key)){const time=Date.parse(value);if(Number.isFinite(time))stamps.set(key,time);}
    const revisions=(Array.isArray(project.revisions)?project.revisions:[]).slice().sort((a,b)=>Date.parse(a.at)-Date.parse(b.at));
    let previous=new Set();
    for(const revision of revisions){
      const time=Date.parse(revision.at),stateChecked=new Set(Array.isArray(revision.state?.checked)?revision.state.checked:[]);
      if(Number.isFinite(time))for(const key of stateChecked)if(checked.has(key)&&!previous.has(key)&&!stamps.has(key))stamps.set(key,time);
      previous=stateChecked;
    }
    const times=[...stamps.values()].sort((a,b)=>a-b);
    if(times.length<2)return {available:false,complete:false,total,completed,remaining,percent:summary.percent,reason:completed>1?'Finish another step to measure a pace. Completion times are recorded as you work.':'Check off at least two steps to estimate a pace.'};
    const first=times[0],last=times.at(-1),span=last-first;
    if(span<60000)return {available:false,complete:false,total,completed,remaining,percent:summary.percent,reason:'Wait at least a minute between check-ins to get a useful pace estimate.'};
    const perDay=(times.length-1)/(span/86400000),remainingDays=remaining/perDay,finish=now+remainingDays*86400000;
    return {available:true,complete:false,total,completed,remaining,percent:summary.percent,perDay,remainingDays,finishAt:new Date(finish).toISOString(),confidence:times.length>=4&&span>=86400000?'steady':'early',reason:''};
  }
  function projectOverview(studioProjects=[],guidedProjects=[]) {
    const rows=[...studioProjects,...guidedProjects].map(projectSummary);
    return {total:rows.length,planned:rows.filter(row=>row.status==='planned').length,active:rows.filter(row=>['planned','in-progress'].includes(row.status)).length,inProgress:rows.filter(row=>row.status==='in-progress').length,finished:rows.filter(row=>row.status==='finished').length,archived:rows.filter(row=>row.status==='archived').length,checkedSteps:rows.reduce((sum,row)=>sum+row.checkedSteps,0),totalSteps:rows.reduce((sum,row)=>sum+row.totalSteps,0)};
  }
  function sortProjects(projects=[],sort='recent') {
    const recent=(a,b)=>String(b.updatedAt||b.createdAt||'').localeCompare(String(a.updatedAt||a.createdAt||''));
    return projects.slice().sort((a,b)=>{
      if(sort==='name')return String(a.name||a.pattern?.title||'').localeCompare(String(b.name||b.pattern?.title||''));
      if(sort==='progress'){
        const sa=projectSummary(a),sb=projectSummary(b),ap=sa.totalSteps?sa.percent:null,bp=sb.totalSteps?sb.percent:null;
        if(ap!==null&&bp!==null&&ap!==bp)return bp-ap;
        if(ap===null&&bp===null&&sa.checkedSteps!==sb.checkedSteps)return sb.checkedSteps-sa.checkedSteps;
      }
      return recent(a,b);
    });
  }
  function lastActiveProject(studioProjects=[],guidedProjects=[]) {
    const all=[...studioProjects.map(record=>({kind:'studio',record})),...guidedProjects.map(record=>({kind:'guided',record}))].filter(entry=>entry.record&&!entry.record.deletedAt);
    const active=all.filter(({record})=>!['finished','archived'].includes(record.status||record.projectStatus||'planned'));
    return (active.length?active:all).sort((a,b)=>String(b.record.updatedAt||b.record.createdAt||'').localeCompare(String(a.record.updatedAt||a.record.createdAt||'')))[0]||null;
  }
  function alignLayer(layer,action,bounds=800) {
    if(!layer)return null;
    const size=Number(bounds)||800,next={...layer};
    if(action==='center-x')next.x=Math.round((size-(Number(next.width)||0))/2);
    else if(action==='center-y')next.y=Math.round((size-(Number(next.height)||0))/2);
    else if(action==='snap-grid'){next.x=Math.round((Number(next.x)||0)/10)*10;next.y=Math.round((Number(next.y)||0)/10)*10;}
    return next;
  }
  function materials(build,sources=[]) {
    const groups=new Map();
    for(const layer of (build?.layers||[])) {
      if(!layer)continue;
      const name=String(layer.yarn||layer.snapshot?.materials||'').trim()||'Unspecified yarn';
      const entry=groups.get(name)||{name,quantity:0,colors:new Set(),parts:new Set(),sources:new Set()};
      entry.quantity+=Number(layer.quantity)||1;
      if(layer.color)entry.colors.add(layer.color);
      if(layer.name)entry.parts.add(layer.name);
      const source=sources.find(s=>s.id===layer.snapshot?.sourceId);
      if(source)entry.sources.add(source.name);
      groups.set(name,entry);
    }
    const items=[...groups.values()].map(entry=>({name:entry.name,quantity:entry.quantity,colors:[...entry.colors],parts:[...entry.parts],sources:[...entry.sources]}));
    const weights=[...new Set(items.flatMap(item=>(item.name.match(/\b(dk|worsted|bulky|fingering|sport|aran|chunky)\b/gi)||[]).map(weight=>weight.toLowerCase())))];
    return {items,warnings:weights.length>1?['Mixed yarn weights: '+weights.join(', ')+'. Check gauge before crocheting.']:[]};
  }
  function scalePlan(input={}) {
    const get=key=>typeof input?.get==='function'?input.get(key):input[key];
    const number=(key,fallback)=>{const value=Number(get(key));return Number.isFinite(value)&&value>0?value:fallback;};
    const patternGauge=number('patternGauge',20),patternRowGauge=number('patternRowGauge',22),yourGauge=number('yourGauge',20),yourRowGauge=number('yourRowGauge',22);
    const width=number('patternWidthCm',0),height=number('patternHeightCm',0);
    const desiredWidth=number('desiredWidthCm',width),desiredHeight=number('desiredHeightCm',height);
    const stitchFactor=yourGauge/patternGauge,rowFactor=yourRowGauge/patternRowGauge;
    const countFactor=stitchFactor*(width?desiredWidth/width:1),rowCountFactor=rowFactor*(height?desiredHeight/height:1);
    const notes=['This is a planning estimate, not rewritten instructions. Adjust gradually and check the fit as you work.'];
    if(!width&&!height)notes.push('Enter the finished pattern width or height in centimeters for stitch and round targets.');
    if(width&&desiredWidth!==width)notes.push('The resize guide scales each written total toward '+desiredWidth+' cm wide; redistribute increases and decreases evenly.');
    if(height&&desiredHeight!==height)notes.push('The resize guide estimates '+Math.max(1,Math.round(desiredHeight/10*yourRowGauge))+' rows for '+desiredHeight+' cm high; add or remove rounds gradually.');
    return {patternGauge,patternRowGauge,yourGauge,yourRowGauge,patternWidthCm:width||null,patternHeightCm:height||null,desiredWidthCm:desiredWidth||null,desiredHeightCm:desiredHeight||null,stitchFactor,rowFactor,countFactor,rowCountFactor,
      targetStitches:desiredWidth?Math.round(desiredWidth/10*yourGauge):null,
      targetRows:desiredHeight?Math.round(desiredHeight/10*yourRowGauge):null,
      notes};
  }
  function countAtEnd(text){
    const match=String(text||'').match(/\((\d+)\)\s*$/)||String(text||'').match(/\[(\d+)(?:\s*sts?)?\]\s*$/i)||String(text||'').match(/=\s*(\d+)\s*$/);
    return match?Number(match[1]):null;
  }
  function resizeReport(sections=[],plan={}){
    const countFactor=Number(plan.countFactor)||Number(plan.stitchFactor)||1,rowCountFactor=Number(plan.rowCountFactor)||Number(plan.rowFactor)||1;
    const rows=[];let originalRows=0;
    for(const section of sections){
      for(const row of (section.instructions||[])){
        originalRows++;
        const original=countAtEnd(row.text);
        if(original!=null)rows.push({part:section.name,text:row.text,original,suggested:Math.max(1,Math.round(original*countFactor))});
      }
    }
    return {countFactor,rowCountFactor,rows,originalRows,estimatedRows:Math.max(1,Math.round(originalRows*rowCountFactor)),notes:['Advisory only: redistribute increases and decreases evenly, and check the fit as you work.','Suggested totals round to the nearest whole stitch and do not replace the written pattern.']};
  }
  const versionFields=['name','category','quantity','instructions','originalInstructions','materials','assembly','tags','notes','pages','sourceId','sourceName','favorite','crop','imageId','thumbnailId'];
  function versionSnapshot(part) {
    const snapshot={version:part.version||1,at:stamp()};
    for(const key of versionFields) if(part[key]!==undefined) snapshot[key]=structuredClone(part[key]);
    return snapshot;
  }
  function revise(part,changes={},at=stamp()) {
    const changed=Object.entries(changes).some(([key,value])=>JSON.stringify(part[key])!==JSON.stringify(value));
    if(!changed)return {...part,updatedAt:at};
    const versions=[...(part.versions||[]),versionSnapshot(part)].slice(-10);
    return {...part,...changes,version:(part.version||1)+1,updatedAt:at,versions};
  }
  function restoreVersion(part,index) {
    const version=(part.versions||[])[index];
    if(!version)throw Error('That saved version is unavailable.');
    const versions=[...(part.versions||[]).filter((_,i)=>i!==index),versionSnapshot(part)].slice(-10);
    const restored={...part};
    for(const key of versionFields) if(version[key]!==undefined) restored[key]=structuredClone(version[key]);
    restored.version=(part.version||1)+1;restored.updatedAt=stamp();restored.versions=versions;
    return restored;
  }
  function lineDiff(before,after) {
    const A=String(before||'').split('\n'),B=String(after||'').split('\n');
    if(A.length>400||B.length>400)return [{type:'same',text:'Diff limited to the first 400 lines of each version.'}];
    const table=Array.from({length:A.length+1},()=>new Array(B.length+1).fill(0));
    for(let i=A.length-1;i>=0;i--)for(let j=B.length-1;j>=0;j--)table[i][j]=A[i]===B[j]?table[i+1][j+1]+1:Math.max(table[i+1][j],table[i][j+1]);
    const out=[];let i=0,j=0;
    while(i<A.length&&j<B.length){
      if(A[i]===B[j]){out.push({type:'same',text:A[i]});i++;j++;}
      else if(table[i+1][j]>=table[i][j+1])out.push({type:'remove',text:A[i++]});
      else out.push({type:'add',text:B[j++]});
    }
    while(i<A.length)out.push({type:'remove',text:A[i++]});
    while(j<B.length)out.push({type:'add',text:B[j++]});
    return out;
  }
  function references(records=[]) {
    const keys=new Set(['assetId','imageId','thumbnailId','sourceId','componentId','buildId','generatedPatternId','versionOf']);
    const ids=new Set();
    const walk=value=>{
      if(!value||typeof value!=='object')return;
      if(Array.isArray(value)){value.forEach(walk);return;}
      for(const [key,item] of Object.entries(value)){
        if(keys.has(key)&&typeof item==='string')ids.add(item);
        else if(item&&typeof item==='object')walk(item);
      }
    };
    records.forEach(walk);return ids;
  }
  function remap(records,assets) {
    const map=new Map([...records,...assets].map(r=>[r.id,id()]));
    // Remap only declared references; arbitrary/unknown data must not be rewritten.
    const walk=(x,key='')=>{
      if(Array.isArray(x))return x.map(v=>walk(v,key));
      if(x&&typeof x==='object')return Object.fromEntries(Object.entries(x).map(([k,v])=>[k,walk(v,k)]));
      return ['id','sourceId','componentId','buildId','assetId','thumbnailId','imageId','versionOf','generatedPatternId'].includes(key)&&map.has(x)?map.get(x):x;
    };
    return {records:records.map(x=>({...walk(x),importedAt:stamp()})),assets:assets.map(x=>({...x,id:map.get(x.id)}))};
  }
  return {categories,id,stamp,record,category,rows,check,parseCounts,parse,ocrClean,component,layer,combined,project,projectText,projectSummary,projectPace,projectOverview,sortProjects,lastActiveProject,alignLayer,materials,scalePlan,resizeReport,countAtEnd,revise,restoreVersion,lineDiff,references,remap};
})();
