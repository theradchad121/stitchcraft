/* Standalone generic part patterns. These patterns do not use a catalog base,
   outfit, visual cue, or combination preset. */
(() => {
  const S=StitchStudio,E=StitchEngine,M=StitchStudioModel,F=StitchCraftStyle;
  if(!S||!E||!M)return;
  const {$,esc,notify,button}=S,YARN=globalThis.StitchCraftYarnData;
  if(!YARN)return;
  const YARNS=YARN.labels;
  const SIZES=[{key:'small',name:'Small'},{key:'medium',name:'Medium'},{key:'large',name:'Large'}];
  /* Standalone planning values, separate from the engine's fitted-garment calculations. */
  const NOMINAL_HOOK={fingering:2.5,sport:3,dk:3.5,worsted:4,bulky:5,other:4};
  const YARN_FACTOR={fingering:1.1,sport:1.3,dk:1.5,worsted:2,bulky:3.2,other:2};
  const STITCH_CM={fingering:.32,sport:.36,dk:.4,worsted:.45,bulky:.55,other:.45};
  const LENGTHS=[{key:'short',name:'Short',roundFactor:.5,flatExtra:0},{key:'medium',name:'Medium',roundFactor:1,flatExtra:2},{key:'long',name:'Long',roundFactor:1.7,flatExtra:4}];
  const TAPERS=[{key:'straight',name:'Straight'},{key:'tapered',name:'Tapered'},{key:'pointed',name:'Pointed'}];
  const NUMBER_WORDS={zero:0,one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10,eleven:11,twelve:12};
  const NUMBER_PATTERN='zero|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|\\d+';
  const PART_CATALOG=Array.isArray(E.SINGLE_PART_CATALOG)?E.SINGLE_PART_CATALOG:[];
  const SELECTABLE_PART_KEYS=new Set(E.singlePartCatalogKeys?E.singlePartCatalogKeys():PART_CATALOG.map(part=>part.key));
  const SELECTABLE_PARTS=PART_CATALOG.filter(part=>SELECTABLE_PART_KEYS.has(part.key));
  const YARN_WORDS=[['fingering',['fingering','sock']],['sport',['sport']],['dk',['double knit','double-knit','dk']],['worsted',['worsted','aran']],['bulky',['super bulky','bulky','chunky']],['other',['other']]];
  const COLOR_WORDS=new Set(['cream','white','black','grey','gray','brown','tan','beige','pink','red','orange','yellow','green','blue','purple','lavender','lilac','teal','navy','gold','silver']);
  const LENGTH_TOLERANCE_CM=1;
  const formatCm=value=>{const number=Number(value);return Number.isInteger(number)?String(number):String(Math.round(number*10)/10);};
  const escapePattern=value=>String(value).replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
  const wordPattern=words=>new RegExp('\\b(?:'+words.map(escapePattern).join('|')+')\\b','i');
  const DEFAULTS={part:'leg',size:'medium',length:'medium',taper:'tapered',quantity:'1',yarn:'worsted',hook:'4',terms:'US',color:'cream',customName:'Horn',customCategory:'Horn',customShape:'tube'};
  const CUSTOM_SHAPES={
    tube:{name:'Round tube',kind:'round',note:'This is a custom rounded tube with a closed base and end. Check its size and shape on your project.',sizes:{small:{max:9,straight:10},medium:{max:12,straight:16},large:{max:15,straight:22}}},
    round:{name:'Round piece',kind:'round',note:'This is a custom rounded piece with a closed base and end. Check its size and shape on your project.',sizes:{small:{max:18,straight:6},medium:{max:24,straight:10},large:{max:30,straight:14}}},
    flat:{name:'Flat oval',kind:'rows',note:'This is a custom flat oval worked in rows. Check its size and shape on your project.',sizes:{small:[6,8,8,6],medium:[8,10,10,8],large:[10,12,12,10]}}
  };
  const state={...DEFAULTS,requestedLengthCm:'',pattern:null,savedSignature:null,savedId:null};
  const request={text:'',parsed:null,error:'',applied:false,stale:false};
  let savingPart=false;
  const readOnlyNow=()=>typeof readOnly!=='undefined'&&readOnly;
  const findPart=key=>{const resolved=E.singlePartKey?E.singlePartKey(key):key;return PART_CATALOG.find(part=>part.key===resolved)||PART_CATALOG[0];};
  const findSize=key=>SIZES.find(size=>size.key===key)||SIZES[1];
  const findLength=key=>LENGTHS.find(length=>length.key===key)||LENGTHS[1];
  const findTaper=key=>TAPERS.find(taper=>taper.key===key)||TAPERS[1];
  const isShapePart=key=>Boolean(findPart(key)?.adjustable);
  const resolvePart=input=>{
    if(input.part!=='custom')return findPart(input.part);
    const name=String(input.customName??'').trim().slice(0,60);
    if(!name)throw Error('Enter a custom part name.');
    const key=CUSTOM_SHAPES[input.customShape]?input.customShape:'tube',shape=CUSTOM_SHAPES[key];
    return {key:'custom',name,plural:/s$/i.test(name)?name:name+'s',category:M.categories.includes(input.customCategory)?input.customCategory:'Other',kind:shape.kind,note:shape.note,sizes:shape.sizes,customShape:key};
  };
  const plural=(part,quantity)=>quantity===1?part.name.toLowerCase():part.plural;
  const range=meters=>Math.max(5,Math.ceil(meters/5)*5)+'–'+Math.max(10,Math.ceil(meters*1.5/5)*5)+' m';
  const fmt=(text,count)=>F?.formatRow?F.formatRow(text,count):String(text)+' ('+count+')';
  const formatRows=(piece,terms)=>piece.rows.map(row=>({label:(piece.mode==='row'?'Row ':'Round ')+row.number,text:convert(fmt(row.text,row.count),terms)}));
  const patternSignature=pattern=>{
    const fields=[pattern.spec.part,pattern.spec.partName,pattern.spec.category,pattern.spec.customShape||'',pattern.spec.sizeKey,pattern.spec.quantity,pattern.options.yarn,pattern.options.hook,pattern.options.terms,pattern.pieces[0].color];
    if(pattern.spec.length){if(!pattern.spec.requestedLengthCm)fields.push(pattern.spec.length);fields.push(pattern.spec.taper);}
    if(pattern.spec.requestedLengthCm)    fields.push('request:'+pattern.spec.requestedLengthCm);
    return JSON.stringify(fields);
  };
  const knownPartKey=key=>PART_CATALOG.some(part=>part.key===key)||Boolean(E.SINGLE_PART_ALIASES?.[key])||Boolean(E.RETIRED_SINGLE_PARTS?.[key]);
  const canonicalSignature=signature=>{
    if(typeof signature!=='string')return signature;
    let fields;try{fields=JSON.parse(signature);}catch{return signature;}
    if(!Array.isArray(fields)||fields.length<3||fields[0]==='custom'||!knownPartKey(fields[0]))return signature;
    const part=findPart(fields[0]);
    fields[0]=part.key;fields[1]=part.name;fields[2]=part.category;
    return JSON.stringify(fields);
  };
  const savedRecords=()=>S.list?.('component')||[];
  const isSaved=signature=>savedRecords().some(record=>canonicalSignature(record.singlePartSignature)===signature&&!record.deletedAt)||(state.savedSignature===signature&&Boolean(state.savedId)&&savedRecords().some(record=>record.id===state.savedId&&!record.deletedAt));
  const attach={projectKey:''};
  const positive=value=>{const number=Number(value);return Number.isFinite(number)&&number>0?number:null;};
  const lengthTargetMiss=pattern=>pattern?.spec?.requestedLengthCm!=null&&pattern.spec.requestedLengthMet===false;
  const lengthTargetError=pattern=>'This part cannot be built at '+formatCm(pattern.spec.requestedLengthCm)+' cm. The closest height is '+pattern.sizeEstimate+'. Choose another target or part before you save or attach it.';
  const yarnKeyFor=value=>{
    const raw=String(value??'').trim().toLowerCase();if(!raw)return null;
    if(YARNS[raw])return raw;
    return Object.entries(YARNS).find(([key,label])=>raw.includes(key)||raw.includes(String(label).toLowerCase()))?.[0]||null;
  };
  const sizeKeyFor=value=>{const key=String(value??'').toLowerCase();return ['small','medium','large'].includes(key)?key:null;};
  const projectTargets=()=>{
    const studio=(S.list?.('project')||[]).filter(record=>!record.deletedAt).map(record=>({key:'studio:'+record.id,kind:'studio',id:record.id,name:record.name||'Studio project',project:record,updatedAt:record.updatedAt||record.createdAt||''}));
    const guided=(typeof library!=='undefined'&&Array.isArray(library)?library:[]).filter(record=>record&&!record.legacy&&!record.edited&&record.pattern&&Array.isArray(record.pattern.pieces)).map(record=>({key:'guided:'+record.id,kind:'guided',id:record.id,name:record.name||record.pattern.title||'Guided pattern',project:record,updatedAt:record.updatedAt||''}));
    return [...studio,...guided].sort((a,b)=>String(b.updatedAt).localeCompare(String(a.updatedAt)));
  };
  const targetByKey=key=>projectTargets().find(target=>target.key===key)||null;
  const yarnFromStudio=record=>{
    const fields=[];
    for(const layer of record?.buildSnapshot?.layers||[])fields.push(layer.yarn,layer.snapshot?.materials,layer.snapshot?.name);
    for(const section of record?.sections||[])fields.push(section.materials);
    return yarnKeyFor(fields.filter(Boolean).join(' '));
  };
  const colorFromStudio=record=>{
    const section=(record?.sections||[]).find(item=>String(item.color||'').trim());
    if(section)return String(section.color).trim().slice(0,40);
    const layer=(record?.buildSnapshot?.layers||[]).find(item=>String(item.color||'').trim());
    if(layer)return String(layer.color).trim().slice(0,40);
    const piece=(record?.buildSnapshot?.layers||[]).find(item=>String(item.snapshot?.originalColor||'').trim());
    return piece?String(piece.snapshot.originalColor).trim().slice(0,40):'';
  };
  const hookForGauge=(gauge,yarn,fallback)=>{
    const nominal=NOMINAL_HOOK[yarn]||4,stitchCm=STITCH_CM[yarn]||.45,raw=positive(fallback)||4;
    if(!positive(gauge))return Math.max(1.5,Math.min(15,raw));
    const hook=nominal*((10/Number(gauge))/stitchCm);
    return Math.round(Math.max(1.5,Math.min(15,hook))*4)/4;
  };
  const attachedName=(name,pattern)=>{
    const suffix=' + '+pattern.spec.partName.toLowerCase();
    return (String(name||'Project').trim().slice(0,120-suffix.length)+suffix).slice(0,120);
  };

  function targetMatch(target){
    if(!target)throw Error('Choose a project first.');
    const project=target.project||{},guided=target.kind==='guided';
    const options=guided?(project.pattern?.options||{}):{},spec=guided?(project.pattern?.spec||{}):{},plan=guided?{}:(project.gaugePlan||{});
    const gauge=guided?positive(options.gauge):(positive(plan.yourGauge)||positive(plan.patternGauge));
    const rowGauge=guided?positive(options.rowGauge):(positive(plan.yourRowGauge)||positive(plan.patternRowGauge));
    const yarnKey=guided?yarnKeyFor(options.yarn):yarnFromStudio(project);
    const color=guided?String((project.pattern?.palette||[]).find(value=>value&&value!=='main')||spec.main||''):colorFromStudio(project);
    const storedSize=guided?(sizeKeyFor(options.size)||sizeKeyFor(spec.size)):sizeKeyFor(project.size);
    const terms=guided?(options.terms==='UK'?'UK':'US'):state.terms;
    const fallback=guided?positive(options.hook):positive(project.hook);
    const hook=hookForGauge(gauge,yarnKey||yarnKeyFor(state.yarn)||'worsted',fallback);
    const input={...state,yarn:yarnKey||state.yarn,hook:String(hook),terms,size:storedSize||state.size,color:color||state.color};
    const pattern=makePattern(input);
    return {target,gauge,rowGauge,yarnKey,color,sizeKey:pattern.spec.sizeKey,sizeMatched:Boolean(storedSize),terms,hook,input,pattern};
  }

  function applyTarget(target){
    if(!target)return;
    const form=$('single-part-form');
    if(form)syncForm(form);
    const match=targetMatch(target);
    for(const key of ['size','yarn','hook','terms','color'])state[key]=String(match.input[key]);
    if(form)for(const key of ['size','yarn','hook','terms','color']){const field=form.querySelector(`[name="${key}"]`);if(field)field.value=state[key];}
    attach.projectKey=target.key;
    invalidateRequestPreview();
    refreshOutput();
  }

  function joinNotes(target,match){
    const pattern=match.pattern,piece=pattern.pieces[0],size=findSize(pattern.spec.sizeKey),part=pattern.spec.part==='custom'?{name:pattern.spec.partName,plural:/s$/i.test(pattern.spec.partName)?pattern.spec.partName:pattern.spec.partName+'s'}:findPart(pattern.spec.part);
    const targetGauge=match.gauge?`${match.gauge} sts / 10 cm${match.rowGauge?' and '+match.rowGauge+' rows / 10 cm':''}`:'No stitch gauge is saved on the target.';
    const targetYarn=match.yarnKey?`${YARNS[match.yarnKey]}${match.color?' · '+match.color:''}`:'No yarn weight is saved on the target.';
    const sizeLine=match.sizeMatched?`Project size: ${size.name}. Part size: ${size.name} (matched).`:`Project size is not saved. Part size: ${size.name} (kept from the form).`;
    return [
      'JOIN NOTES (TEXT ONLY)',
      `Target project: ${target.name}.`,
      `Target gauge: ${targetGauge}. The part is planned at about ${pattern.options.gauge} sts / 10 cm and ${pattern.options.rowGauge} rows / 10 cm with a ${pattern.options.hook} mm hook. The hook is set from the stitch gauge; row gauge is a check, not a rewrite.`,
      `Target yarn: ${targetYarn}. The part uses ${YARNS[pattern.options.yarn]||pattern.options.yarn}${match.color?' · '+piece.color:''}.`,
      `Size: ${sizeLine}`,
      `Quantity: ${pattern.spec.quantity} generic ${plural(part,pattern.spec.quantity)}.`,
      '1. Work the part. Compare its width and length with the target before you join it.',
      '2. Pin the base or flat edge in place. Keep the seam straight and make paired parts symmetrical.',
      `3. Sew with matching yarn, or use a crochet join if the project allows it.${piece.mode==='round'?' Add light stuffing before the opening becomes too small.':' Do not stuff a flat piece.'}`,
      '4. Sew slowly and remove pins as you go. Bury the ends and check that the join moves freely.',
      'These notes are text only. They do not prove fit and they do not change the other project instructions.'
    ];
  }

  function previewHtml(target){
    if(!target)return '<p class="hint">Choose a project to see its gauge, yarn, size and join notes.</p>';
    try{
      const match=targetMatch(target),notes=joinNotes(target,match),size=findSize(match.pattern.spec.sizeKey),miss=lengthTargetMiss(match.pattern);
      return `<div class="single-attach-match"><dl class="single-match-list"><dt>Project</dt><dd>${target.kind==='studio'?'Studio':'Guided'} · ${esc(target.name)}</dd><dt>Gauge</dt><dd>${match.gauge?esc(match.gauge+' sts / 10 cm'+(match.rowGauge?' · '+match.rowGauge+' rows / 10 cm':'')):'Not saved'}</dd><dt>Yarn</dt><dd>${match.yarnKey?esc(YARNS[match.yarnKey]+(match.color?' · '+match.color:'')):'Not saved'}</dd><dt>Size</dt><dd>${match.sizeMatched?esc(size.name+' (matched)'):esc(size.name+' (project size not saved)')}</dd>${match.pattern.spec.requestedLengthCm?`<dt>Target length</dt><dd>${esc(formatCm(match.pattern.spec.requestedLengthCm))} cm</dd>`:''}<dt>Rows per piece</dt><dd>${match.pattern.checks.rows}</dd><dt>Stitch total</dt><dd>${match.pattern.checks.totalStitches} per piece${match.pattern.spec.quantity>1?' × '+match.pattern.spec.quantity+' = '+match.pattern.checks.totalStitches*match.pattern.spec.quantity:''}</dd><dt>Yarn allowance</dt><dd>${esc(match.pattern.yarnEstimate)}</dd></dl>${miss?`<p class="st-warning" role="alert">${esc(lengthTargetError(match.pattern))}</p>`:''}<p class="hint">The saved part will use ${esc(YARNS[match.pattern.options.yarn])} yarn, a ${esc(match.pattern.options.hook)} mm hook, ${esc(size.name)} size, and about ${esc(match.pattern.options.gauge)} sts and ${esc(match.pattern.options.rowGauge)} rows / 10 cm.</p><div class="single-join-notes"><h4>Join notes (text only)</h4><ul>${notes.slice(1).map(note=>`<li>${esc(note)}</li>`).join('')}</ul></div></div>`;
    }catch(error){return `<p class="st-warning" role="alert">${esc(error.message||String(error))}</p>`;}
  }

  function attachHtml(pattern){
    const targets=projectTargets(),selected=targetByKey(attach.projectKey),miss=lengthTargetMiss(pattern);
    const editedGuided=(typeof library!=='undefined'&&Array.isArray(library)?library:[]).filter(record=>record&&!record.legacy&&record.edited&&record.pattern).length;
    const options=targets.map(target=>`<option value="${esc(target.key)}" ${target.key===selected?.key?'selected':''}>${esc((target.kind==='studio'?'Studio · ':'Guided · ')+target.name)}</option>`).join('');
    return `<div class="single-attach"><h3>Attach to an existing project</h3><p>Save a new project copy with this generic part. The original project stays unchanged. The join notes are text only.</p><label>Existing project<select id="single-attach-project">${targets.length?`<option value="">Choose a project</option>${options}`:'<option value="">No saved projects yet</option>'}</select></label>${editedGuided?`<p class="hint">${editedGuided} personally edited guided ${editedGuided===1?'project is':'projects are'} not shown. Restore its generated text before you add a part; edited projects use fixed text and cannot show guided part progress.</p>`:''}<div id="single-attach-preview" aria-live="polite">${previewHtml(selected)}</div>${miss?`<p class="st-warning" role="alert">${esc(lengthTargetError(pattern))}</p>`:''}<div class="st-actions">${button('Save a project copy','single-attach-copy',!selected||miss||readOnlyNow()?'disabled':'')}</div><p class="hint">${miss?'Fix the length target before you save a copy.':selected?`The copy opens in ${selected.kind==='studio'?'Projects':'Create'} with ${selected.kind==='studio'?'a new part section plus a part record and build':'the part directions and join notes in its assembly'}. The original project and its progress stay unchanged.`:targets.length?'Choose a project to match its gauge, yarn and size where those values are saved.':'Create a Studio project or a guided pattern first.'}</p></div>`;
  }
  const convert=(text,terms)=>E.convert(text,terms);
  const legend=terms=>terms==='UK'?'UK terms: dc = double crochet (US single crochet), inc = 2 dc in one stitch, dec = dc 2 together, st(s) = stitch(es), MR = magic ring.':'US terms: sc = single crochet, inc = 2 sc in one stitch, dec = sc 2 together, st(s) = stitch(es), MR = magic ring.';

  function makeRoundShape(part,dimensions,length,taper,color,rowCount){
    const base=dimensions.max;
    const defaultStraight=part.adjustable?Math.max(1,Math.round(dimensions.straight*length.roundFactor)):dimensions.straight;
    const endCount=part.adjustable?(taper.key==='straight'?base:taper.key==='tapered'?Math.max(3,Math.round(base*.6)):3):(dimensions.endCount??6);
    let straight=defaultStraight;
    if(rowCount!=null){
      const shortest=E.makePiece('body',part.name,base,0,{color,endCount,stuffing:'light'});
      straight=Math.max(0,Math.round(rowCount)-shortest.rows.length);
    }
    return E.makePiece('body',part.name,base,straight,{color,endCount,stuffing:'light'});
  }

  function tuneFlatWidths(source,rowCount){
    const widths=[...source];
    while(widths.length>rowCount){
      let remove=-1,height=-1;
      for(let i=1;i<widths.length-1;i++){
        if(widths[i]>=widths[i-1]&&widths[i]>=widths[i+1]&&Math.abs(widths[i-1]-widths[i+1])<=2&&widths[i]>height){remove=i;height=widths[i];}
      }
      if(remove<0)break;
      widths.splice(remove,1);
    }
    if(widths.length<rowCount){
      const max=Math.max(...widths),at=widths.indexOf(max),extra=Array(rowCount-widths.length).fill(max);
      widths.splice(at+1,0,...extra);
    }
    return widths;
  }

  function safeTuneFlatWidths(source,rowCount){
    const widths=[...source];
    if(widths.length<rowCount){
      const max=Math.max(...widths),at=widths.indexOf(max);
      widths.splice(at+1,0,...Array(rowCount-widths.length).fill(max));
    }else while(widths.length>rowCount){
      const max=Math.max(...widths),indexes=widths.map((width,index)=>width===max?index:-1).filter(index=>index>=0);
      if(indexes.length<2)break;
      widths.splice(indexes[Math.floor(indexes.length/2)],1);
    }
    return widths;
  }

  function makeFlatShape(part,dimensions,length,taper,color,rowCount){
    let widths;
    if(part.adjustable){
      const base=dimensions.max,peak=base+2,end=taper.key==='straight'?base:taper.key==='tapered'?Math.max(2,Math.round(base*.5)):2;
      widths=taper.key==='straight'?[base,base,base]:[base,peak];
      if(taper.key!=='straight'){let current=peak;while(current>end){current=Math.max(end,current-2);widths.push(current);}}
      const at=taper.key==='straight'?1:2;
      for(let i=0;i<length.flatExtra;i++)widths.splice(at,0,widths[at]);
    }else widths=[...dimensions];
    if(rowCount!=null)widths=part.adjustable?tuneFlatWidths(widths,rowCount):safeTuneFlatWidths(widths,rowCount);
    return E.makeShapedRows('body',part.name,widths,color);
  }

  function makePieceFor(part,dimensions,length,taper,color,rowCount){
    return part.kind==='rows'?makeFlatShape(part,dimensions,length,taper,color,rowCount):makeRoundShape(part,dimensions,length,taper,color,rowCount);
  }

  const rowAdjustmentFor=(piece,base)=>{
    const delta=piece.rows.length-base.rows.length;
    return {added:Math.max(0,delta),removed:Math.max(0,-delta)};
  };

  function makePattern(input=state){
    const part=resolvePart(input),size=findSize(input.size);
    const quantity=Number(input.quantity);
    if(!Number.isInteger(quantity)||quantity<1||quantity>6)throw Error('Quantity must be a whole number from 1 to 6.');
    const yarn=YARNS[input.yarn]?input.yarn:'worsted';
    const terms=input.terms==='UK'?'UK':'US';
    const hook=Number(input.hook);
    if(!Number.isFinite(hook)||hook<1.5||hook>15)throw Error('Hook size must be between 1.5 and 15 mm.');
    const color=String(input.color??'').trim().slice(0,40)||'main';
    const rawRequestedLength=input.requestedLengthCm;
    const requestedLengthCm=positive(rawRequestedLength);
    if(rawRequestedLength!==''&&rawRequestedLength!=null&&(requestedLengthCm===null||requestedLengthCm<.5||requestedLengthCm>100))throw Error('Length must be between 0.5 and 100 cm.');
    const length=part.adjustable?findLength(input.length):null,taper=part.adjustable?findTaper(input.taper):null;
    const dimensions=part.sizes[size.key];
    const stitchCm=STITCH_CM[yarn]||.45,nominalHook=NOMINAL_HOOK[yarn]||4;
    const hookScale=Math.max(.65,Math.min(1.5,hook/nominalHook));
    const targetRows=requestedLengthCm?Math.max(1,Math.round(requestedLengthCm/(stitchCm*.9*hookScale))):null;
    const piece=makePieceFor(part,dimensions,part.adjustable?length:null,part.adjustable?taper:null,color,targetRows);
    const rowAdjustment=!part.adjustable&&targetRows!==null?rowAdjustmentFor(piece,makePieceFor(part,dimensions,null,null,color,null)):null;
    const stitchTotal=piece.rows.reduce((sum,row)=>sum+row.count,0);
    const factor=YARN_FACTOR[yarn]||2;
    const meters=stitchTotal*quantity*factor/100*1.3*hookScale;
    const widthCm=Math.max(1,Math.round(piece.max*stitchCm*hookScale));
    const heightCm=Math.max(1,Math.round(piece.rows.length*stitchCm*.9*hookScale));
    const lengthTargetMet=requestedLengthCm!==null?Math.abs(heightCm-requestedLengthCm)<=LENGTH_TOLERANCE_CM:null;
    const requestedNote=requestedLengthCm?(lengthTargetMet?`Requested finished length: ${formatCm(requestedLengthCm)} cm. The rows are tuned to about ${heightCm} cm tall at this gauge (within ${LENGTH_TOLERANCE_CM} cm). Check the row gauge before you start.`:`Requested finished length: ${formatCm(requestedLengthCm)} cm. The closest build for this part is about ${heightCm} cm tall, so the target cannot be met.`):'';
    const pattern={
      version:E.VERSION,
      prompt:'One generic '+part.name.toLowerCase()+' for any project.',
      spec:{type:'single-part',part:part.key,partName:part.name,category:part.category,customShape:part.customShape||null,...(part.adjustable?{length:length.key,taper:taper.key}:{}),requestedLengthCm:requestedLengthCm||null,...(requestedLengthCm?{requestedLengthMet:lengthTargetMet}:{}),...(rowAdjustment?{rowAdjustment}:{}),sizeKey:size.key,size:size.name,quantity,main:color,fantasy:null,role:null},
      options:{yarn,hook,terms,gauge:Math.round(10/(stitchCm*hookScale)),rowGauge:Math.round(10/(stitchCm*.9*hookScale))},
      title:'Generic '+part.name.toLowerCase(),
      description:'A standalone generic '+part.name.toLowerCase()+' pattern. Make '+quantity+'.'+(part.adjustable?(requestedLengthCm?' Taper: '+taper.name+'.':' Length: '+length.name+'. Taper: '+taper.name+'.'):'')+(requestedLengthCm?' Requested length: '+formatCm(requestedLengthCm)+' cm.':'')+' Add it to any project.',
      palette:[color],
      difficulty:'Easy',
      pieces:[piece],
      assembly:['Check the piece against your project before you attach it. Pin it in place and adjust the position while the fabric is still flat.','Sew or crochet-join the piece at the edge or surface that fits. Add any markings before the final join, then bury the yarn ends.'],
      joins:[],
      attachments:[],
      fitAdjustments:[],
      mainNote:'This pattern makes only one generic '+part.name.toLowerCase()+'. No other parts, catalog base, outfit or combination preset is included.',
      sizeNote:'Approximate widest width',
      sizeEstimate:'About '+widthCm+' cm wide × '+heightCm+' cm tall',
      yarnEstimate:range(meters),
      yarnByColor:[{color,estimate:range(meters)}],
      notes:[part.note,...(part.adjustable?[requestedLengthCm?'Taper: '+taper.name+'.':'Length: '+length.name+'. Taper: '+taper.name+'.']:[]),...(requestedNote?[requestedNote]:[]),...(rowAdjustment?.added?[`Added ${rowAdjustment.added} plain ${rowAdjustment.added===1?'row':'rows'} at the widest straight section.`]:rowAdjustment?.removed?[`Removed ${rowAdjustment.removed} plain ${rowAdjustment.removed===1?'row':'rows'} from the widest straight section where the shape allowed it.`]:[]),piece.mode==='round'?'Work tightly enough that the stuffing does not show. Use a stitch marker and move it at the start of each round.':'Keep the edges relaxed and even. Use a stitch marker and move it at the start of each row.','This is a standalone piece. It is not matched to a catalog base or outfit. Check the size and placement on your own project.'],
      legend:legend(terms),
      makeOrder:[{text:'Make '+quantity+' generic '+plural(part,quantity)+'.'}],
      construction:{mode:'standard',label:'Standalone piece',sewnJoins:0,crochetJoins:0}
    };
    pattern.checks=E.validatePattern(pattern);
    return pattern;
  }

  const estimateHeightCm=pattern=>{
    const match=/×\s*(\d+(?:\.\d+)?)\s*cm\s+tall/i.exec(String(pattern?.sizeEstimate||''));
    return match?Number(match[1]):null;
  };

  function parsePartRequest(text,base=state){
    const raw=String(text??'').trim();
    if(!raw)throw Error('Type a request first. Try: one extra leg, 8 cm, DK yarn.');
    if(raw.length>240)throw Error('Use 240 characters or fewer.');
    let work=raw.toLowerCase().replace(/[–—]/g,'-').replace(/[“”"]/g,' ').replace(/[,;]/g,' ').replace(/\s+/g,' ').trim();
    let explicitHook=null;
    const hookMatch=work.match(/\bhook\s*(?:size\s*)?(\d+(?:\.\d+)?)\s*(?:mm|millimet(?:er|re)s?)\b/)||work.match(/\b(\d+(?:\.\d+)?)\s*(?:mm|millimet(?:er|re)s?)\s*(?:crochet\s*)?hook\b/);
    if(hookMatch){explicitHook=Number(hookMatch[1]);if(explicitHook<1.5||explicitHook>15)throw Error('Hook size must be between 1.5 and 15 mm.');work=work.replace(hookMatch[0],' ');}
    let yarn=null,yarnMatch=null;
    for(const [key,words] of YARN_WORDS){const match=wordPattern(words).exec(work);if(match){yarn=key;yarnMatch=match;break;}}
    if(yarnMatch)work=work.replace(yarnMatch[0],' ');
    let terms=base.terms==='UK'?'UK':'US';
    if(/\b(?:uk|british)\b/.test(work)){terms='UK';work=work.replace(/\b(?:uk|british)\b/g,' ');}
    else if(/\b(?:us|american)\b/.test(work)){terms='US';work=work.replace(/\b(?:us|american)\b/g,' ');}
    let color=String(base.color||'cream');
    const colorMatch=work.match(/\bin\s+([a-z]+)\b/);
    if(colorMatch&&COLOR_WORDS.has(colorMatch[1])){color=colorMatch[1];work=work.replace(colorMatch[0],' ');}
    let lengthCm=null;
    const measure=work.match(/\b(\d+(?:\.\d+)?)\s*(cm|centimet(?:er|re)s?|millimet(?:er|re)s?|mm|inch(?:es)?|in)\b/);
    if(measure){
      const value=Number(measure[1]),unit=measure[2];
      lengthCm=unit==='cm'||unit.startsWith('centimet')?value:unit==='mm'||unit.startsWith('millimet')?value/10:value*2.54;
      if(!(lengthCm>=.5&&lengthCm<=100))throw Error('Length must be between 0.5 and 100 cm.');
      lengthCm=Math.round(lengthCm*10)/10;work=work.replace(measure[0],' ');
    }
    const partKeys=[...new Set(PART_CATALOG.filter(part=>wordPattern(part.words).test(work)).map(part=>part.key))];
    if(!partKeys.length)throw Error('Name one part: '+PART_CATALOG.map(part=>part.name.toLowerCase()).join(', ')+'.');
    if(partKeys.length>1)throw Error('Ask for one part type at a time.');
    const part=findPart(partKeys[0]);
    const lengthHits=[];
    const mediumLength=work.match(/\b(?:medium\s+length|length\s+medium)\b/);
    if(mediumLength){lengthHits.push('medium');work=work.replace(mediumLength[0],' ');}
    const shortMatch=work.match(/\bshort\b/);if(shortMatch){lengthHits.push('short');work=work.replace(shortMatch[0],' ');}
    const longMatch=work.match(/\blong\b/);if(longMatch){lengthHits.push('long');work=work.replace(longMatch[0],' ');}
    if(new Set(lengthHits).size>1)throw Error('Choose one length: short, medium or long.');
    const explicitLength=lengthHits[0]||null;
    const taperHits=[];
    for(const [key,words] of [['straight',['straight']],['tapered',['tapered','taper']],['pointed',['pointed']]]){
      const match=work.match(wordPattern(words));if(match){taperHits.push(key);work=work.replace(match[0],' ');}
    }
    if(new Set(taperHits).size>1)throw Error('Choose one taper: straight, tapered or pointed.');
    const explicitTaper=taperHits[0]||null;
    let explicitSize=null;
    const sizeMatch=work.match(/\b(small|medium|large|sm|med|lg)\b/);
    if(sizeMatch){explicitSize={sm:'small',med:'medium',lg:'large'}[sizeMatch[1]]||sizeMatch[1];work=work.replace(sizeMatch[0],' ');}
    let quantity=null;
    const pairMatch=work.match(new RegExp('\\b(?:('+NUMBER_PATTERN+')\\s+)?pairs?\\b'));
    if(pairMatch){const amount=pairMatch[1]?(NUMBER_WORDS[pairMatch[1]]??Number(pairMatch[1])):1;quantity=amount*2;work=work.replace(pairMatch[0],' ');}
    if(quantity===null){const amount=work.match(new RegExp('\\b('+NUMBER_PATTERN+')\\b'));if(amount)quantity=NUMBER_WORDS[amount[1]]??Number(amount[1]);}
    if(quantity===null)quantity=1;
    if(!Number.isInteger(quantity)||quantity<1||quantity>6)throw Error('Quantity must be a whole number from 1 to 6.');
    const yarnKey=yarn||yarnKeyFor(base.yarn)||'worsted';
    const hook=explicitHook??(yarn?NOMINAL_HOOK[yarnKey]:positive(base.hook)||NOMINAL_HOOK[yarnKey]);
    const currentSize=explicitSize||sizeKeyFor(base.size)||'medium';
    const currentLength=explicitLength||(LENGTHS.some(item=>item.key===base.length)?base.length:'medium');
    const sizeChoices=explicitSize?[explicitSize]:lengthCm!==null?SIZES.map(item=>item.key):[currentSize];
    const lengthChoices=part.adjustable?[currentLength]:[null];
    const taperKey=part.adjustable?(explicitTaper||findTaper(base.taper).key):null;
    const candidates=[];
    for(const sizeKey of sizeChoices)for(const lengthKey of lengthChoices){
      const candidate=makePattern({...base,part:part.key,size:sizeKey,quantity:String(quantity),yarn:yarnKey,hook:String(hook),terms,color,requestedLengthCm:lengthCm!==null?String(lengthCm):'',...(part.adjustable?{length:lengthKey,taper:taperKey}:{})});
      const height=estimateHeightCm(candidate);
      candidates.push({size:sizeKey,length:lengthKey,height,pattern:candidate,met:lengthCm!==null&&Number.isFinite(height)?Math.abs(height-lengthCm)<=LENGTH_TOLERANCE_CM:null});
    }
    let chosen=candidates[0];
    if(lengthCm!==null&&!explicitSize){
      const currentCandidate=candidates.find(item=>item.size===currentSize);
      if(!currentCandidate?.met){
        const order=Object.fromEntries(SIZES.map((item,index)=>[item.key,index]));
        chosen=candidates.filter(item=>item.met).sort((a,b)=>order[a.size]-order[b.size])[0]||[...candidates].sort((a,b)=>(a.height||Infinity)-(b.height||Infinity)||order[a.size]-order[b.size])[0];
      }else chosen=currentCandidate;
    }
    const size=findSize(chosen.size),estimate=chosen.height,rowAdjustment=chosen.pattern.spec.rowAdjustment||null;
    const lengthTargetMet=lengthCm!==null?Boolean(chosen.met):null,blocked=lengthCm!==null&&!lengthTargetMet,toleranceCm=LENGTH_TOLERANCE_CM;
    const sizeReason=explicitSize?'requested':chosen.size===currentSize?'current':lengthCm!==null?(lengthTargetMet?`smallest that meets ${formatCm(lengthCm)} cm`:`closest to ${formatCm(lengthCm)} cm`):'current';
    const sizeLabel=size.name+' ('+sizeReason+')';
    let lengthLabel;
    if(lengthCm!==null){
      lengthLabel=lengthTargetMet?`${formatCm(lengthCm)} cm target · builds about ${estimate} cm tall`:`Cannot build ${formatCm(lengthCm)} cm · closest is about ${estimate} cm tall`;
    }else if(part.adjustable){
      lengthLabel=findLength(chosen.length).name;
      if(estimate)lengthLabel+=' · about '+estimate+' cm tall';
    }else{
      lengthLabel='Fixed shape'+(estimate?' · about '+estimate+' cm tall':'');
    }
    const taperLabel=part.adjustable?findTaper(taperKey).name:(part.key==='tail'?'Tapered (fixed)':part.kind==='rows'?'Flat edge (fixed)':'Rounded closed end (fixed)');
    const rowLabel=lengthCm!==null&&!part.adjustable?(rowAdjustment?.added?`Add ${rowAdjustment.added} plain ${rowAdjustment.added===1?'row':'rows'} · about ${estimate} cm tall`:rowAdjustment?.removed?`Remove ${rowAdjustment.removed} plain ${rowAdjustment.removed===1?'row':'rows'} · about ${estimate} cm tall`:lengthTargetMet?'No plain rows needed':`No safe plain-row change · closest about ${estimate} cm tall`):'';
    const notes=[];
    if(!part.adjustable&&explicitTaper)notes.push('This part has a fixed end. The requested taper is not used.');
    if(!part.adjustable&&explicitLength&&lengthCm===null)notes.push('This part has a fixed shape. The length word is not used.');
    if(lengthCm!==null){
      if(lengthTargetMet)notes.push(`The rows are tuned to about ${estimate} cm tall for the ${formatCm(lengthCm)} cm target (within ${LENGTH_TOLERANCE_CM} cm). A different row gauge changes the length.`);
      else notes.push(`This part cannot be built at ${formatCm(lengthCm)} cm. The closest achievable height is about ${estimate} cm. Choose a target at or above that height.`);
      if(rowLabel)notes.push(rowLabel+'.');
    }
    const apply={part:part.key,size:chosen.size,length:part.adjustable?chosen.length:base.length,taper:part.adjustable?taperKey:base.taper,quantity:String(quantity),yarn:yarnKey,hook:String(hook),terms,color,requestedLengthCm:lengthTargetMet?String(lengthCm):''};
    return {part:part.key,partName:part.name,quantity,sizeKey:chosen.size,sizeLabel,lengthKey:chosen.length,lengthLabel,rowLabel,rowAdjustment,taperKey,taperLabel,lengthCm,lengthTargetMet,blocked,toleranceCm,estimate,notes,apply,yarnKey,yarnLabel:YARNS[yarnKey]||yarnKey,hook,terms,color};
  }

  function requestPreviewHtml(){
    if(request.error)return `<p class="st-warning" role="alert">${esc(request.error)}</p>`;
    if(!request.parsed)return request.stale?'<p class="hint">The form changed. Read the request again to compare it with the current choices.</p>':'<p class="hint">Example: one extra leg, 8 cm, DK yarn. The request stays on this device.</p>';
    const result=request.parsed,notes=result.notes||[],blocked=Boolean(result.blocked);
    return `<div class="single-request-result"><h3>${request.applied?'Choices applied':'Chosen part'}</h3><dl class="single-request-values"><dt>Type</dt><dd data-request-type>${esc(result.partName)}</dd><dt>Size</dt><dd data-request-size>${esc(result.sizeLabel)}</dd><dt>Length</dt><dd data-request-length>${esc(result.lengthLabel)}</dd>${result.rowLabel?`<dt>Rows</dt><dd data-request-rows>${esc(result.rowLabel)}</dd>`:''}<dt>Taper</dt><dd data-request-taper>${esc(result.taperLabel)}</dd><dt>Quantity</dt><dd data-request-quantity>${esc(result.quantity)}</dd></dl><p class="hint">Yarn: ${esc(result.yarnLabel)} · Hook: ${esc(formatCm(result.hook))} mm · Terms: ${esc(result.terms)} · Color: ${esc(result.color)}</p>${notes.length?`<ul class="single-request-notes">${notes.map(note=>`<li>${esc(note)}</li>`).join('')}</ul>`:''}<div class="st-actions">${button(blocked?'Cannot build this length':request.applied?'Generate again':'Generate this part','single-request-use',readOnlyNow()||blocked?'disabled':'')}</div>${blocked?'<p class="single-request-pending">This part cannot reach this length. Choose a longer target.</p>':request.applied?'<p class="hint">These choices are in the form and the pattern is on the right.</p>':'<p class="single-request-pending">Draft choices only. The form and pattern stay unchanged until you choose Generate this part.</p>'}</div>`;
  }

  function renderRequestPreview(){
    const box=$('single-request-preview');if(box)box.innerHTML=requestPreviewHtml();
  }

  function invalidateRequestPreview(){
    if(request.parsed||request.applied){request.parsed=null;request.applied=false;request.stale=true;renderRequestPreview();}
  }

  function requestHtml(){
    return `<section class="st-card single-request"><h2>Request a part</h2><p>Type a short request in your own words. The reader uses local text rules, not AI or a network request.</p><label for="single-request-text">Part request</label><textarea id="single-request-text" rows="2" maxlength="240" spellcheck="true" placeholder="one extra leg, 8 cm, DK yarn">${esc(request.text)}</textarea><div class="st-actions">${button('Read request','single-request-read')}${button('Clear request','single-request-clear','class="quiet"')}</div><div id="single-request-preview" aria-live="polite">${requestPreviewHtml()}</div></section>`;
  }

  function readRequest(){
    const field=$('single-request-text');request.text=field?field.value:'';
    try{request.parsed=parsePartRequest(request.text);request.error='';request.applied=false;request.stale=false;}
    catch(error){request.parsed=null;request.error=error.message||String(error);request.applied=false;request.stale=false;}
    renderRequestPreview();
  }

  function clearRequest(){
    request.text='';request.parsed=null;request.error='';request.applied=false;request.stale=false;
    const field=$('single-request-text');if(field)field.value='';
    renderRequestPreview();
  }

  function applyParsedRequest(){
    if(!request.parsed)throw Error('Read a request first.');
    if(request.parsed.blocked)throw Error('This part cannot be built at the requested length. Choose a longer target.');
    if(readOnlyNow())throw Error('This tab is read-only. Close the other StitchCraft tab and reload before editing.');
    const values=request.parsed.apply,form=$('single-part-form');
    for(const key of ['part','size','length','taper','quantity','yarn','hook','terms','color'])state[key]=String(values[key]??'');
    state.requestedLengthCm=values.requestedLengthCm||'';
    if(form)for(const key of ['part','size','length','taper','quantity','yarn','hook','terms','color','requestedLengthCm']){const field=form.querySelector(`[name="${key}"]`);if(field)field.value=state[key];}
    attach.projectKey='';request.applied=true;request.error='';request.stale=false;
    refreshOutput(true);renderRequestPreview();
  }

  function outputHtml(pattern){
    const size=findSize(pattern.spec.sizeKey),piece=pattern.pieces[0],terms=pattern.options.terms,quantity=pattern.spec.quantity;
    const fit=(pattern.spec.length&&!pattern.spec.requestedLengthCm?`${findLength(pattern.spec.length).name} length · `:'')+(pattern.spec.taper?`${findTaper(pattern.spec.taper).name} taper · `:'')+(pattern.spec.requestedLengthCm?`${formatCm(pattern.spec.requestedLengthCm)} cm target · `:'');
    const rowLabel=piece.mode==='row'?'Row':'Round',rows=formatRows(piece,terms),saved=isSaved(patternSignature(pattern)),miss=lengthTargetMiss(pattern);
    return `<section class="st-card single-output" aria-labelledby="single-title"><p class="st-eyebrow">STANDALONE PATTERN</p><h2 id="single-title">${esc(pattern.title)}</h2><p>${esc(pattern.description)}</p><div class="verification"><span class="check-tag">✓ Stitch counts checked</span><span class="untested">Not crochet-tested</span></div><p class="hint" role="status" aria-live="polite">${size.name} · ${fit}make ${quantity} · ${pattern.options.terms} terms · about ${pattern.options.gauge} sts and ${pattern.options.rowGauge} rows / 10 cm · ${pattern.checks.rows} ${rowLabel.toLowerCase()}s · ${pattern.checks.totalStitches*quantity} stitches in total. ${esc(pattern.sizeNote)}: ${esc(pattern.sizeEstimate)}.</p>${miss?`<p class="st-warning" role="alert">${esc(lengthTargetError(pattern))}</p>`:''}<h3>Materials</h3><ul class="single-materials"><li><b>Yarn:</b> ${esc(piece.color)} ${esc(YARNS[pattern.options.yarn]||pattern.options.yarn)}. Planning allowance: ${esc(pattern.yarnEstimate)} for ${quantity} piece${quantity===1?'':'s'}.</li><li><b>Hook:</b> ${esc(pattern.options.hook)} mm.</li><li><b>Notions:</b> stitch marker, yarn needle, scissors${piece.mode==='round'?', stuffing if you want a stuffed piece':''}.</li></ul><h3>Pattern</h3><p class="hint">${esc(convert(piece.note,terms))}</p><ol class="single-rows">${rows.map(row=>`<li><b>${row.label}</b><span>${esc(row.text)}</span></li>`).join('')}</ol><h3>Finishing</h3><p>${esc(convert(piece.finish,terms))}</p><h3>Use it in any project</h3>${pattern.assembly.map(text=>`<p>${esc(text)}</p>`).join('')}<div class="single-note"><strong>Before you start</strong><ul>${pattern.notes.map(note=>`<li>${esc(note)}</li>`).join('')}</ul></div><div class="st-actions">${button('Copy pattern','single-copy')}${button('Download text','single-download')}${button(saved?'Saved to Part library':'Save to Part library','single-save-part',saved||miss||readOnlyNow()?'disabled':'')}</div><p class="hint">No other pattern inputs are needed. The pattern is generic, so check the size and placement on the project you want to customize.</p>${attachHtml(pattern)}</section>`;
  }

  function partSelect(){
    const options=SELECTABLE_PARTS.map(item=>`<option value="${esc(item.key)}" ${item.key===state.part?'selected':''}>${esc(item.name)}</option>`).join('');
    let legacy='';
    if(state.part&&state.part!=='custom'&&!SELECTABLE_PART_KEYS.has(state.part)){
      const part=findPart(state.part);if(part)legacy=`<option value="${esc(state.part)}" selected disabled title="Kept for saved parts. Choose a current part for a new pattern.">${esc(part.name)} (legacy)</option>`;
    }
    return `<label>Part<select name="part">${legacy}${options}<option value="custom" ${state.part==='custom'?'selected':''}>Custom part…</option></select></label>`;
  }

  function toggleCustom(){
    const custom=$('single-custom-fields');if(custom)custom.hidden=state.part!=='custom';
    const shape=$('single-shape-fields');if(shape)shape.hidden=!isShapePart(state.part);
  }

  function refreshOutput(announce=false){
    const box=$('single-output');if(!box)return;
    toggleCustom();
    try{
      state.pattern=makePattern(state);
      box.innerHTML=outputHtml(state.pattern);
      if(announce)notify('Generic '+resolvePart(state).name.toLowerCase()+' pattern ready.');
    }catch(error){
      state.pattern=null;
      box.innerHTML=`<section class="st-card single-output"><p class="st-warning" role="alert">${esc(error.message||String(error))}</p></section>`;
    }
  }

  function syncForm(target){
    const form=target?.closest?.('#single-part-form')||$('single-part-form');
    if(!form)return false;
    const data=new FormData(form),lengthField=form.querySelector('[name="requestedLengthCm"]');
    let changed=false,partChanged=false;
    for(const key of Object.keys(DEFAULTS)){
      const value=String(data.get(key)??'');
      if(state[key]!==value){if(key==='part'){state.requestedLengthCm='';partChanged=true;}state[key]=value;changed=true;}
    }
    if(partChanged&&lengthField)lengthField.value='';
    const requestedLength=String(lengthField?.value??data.get('requestedLengthCm')??'').trim();
    if(state.requestedLengthCm!==requestedLength){state.requestedLengthCm=requestedLength;changed=true;}
    return changed;
  }

  function render(){
    $('st-content').innerHTML=`<div class="st-heading"><div><p class="st-eyebrow">ONE PIECE, ANY PROJECT</p><h1>Single parts</h1><p>Make one generic part without choosing a base, outfit, or combination preset.</p></div></div><div class="single-grid">${requestHtml()}<section class="st-card"><h2>Choose one part</h2><p>Each part pattern is standalone. Pick a size and yarn, then use the result in any project.</p><form id="single-part-form"><div class="single-form">${partSelect()}${S.select('Size','size',SIZES.map(item=>[item.key,item.name]),state.size)}<label>Target length (cm, optional)<input name="requestedLengthCm" type="number" min="0.5" max="100" step="0.1" value="${esc(state.requestedLengthCm)}" placeholder="e.g. 12"></label><div id="single-shape-fields" class="single-shape" ${isShapePart(state.part)?'':'hidden'}>${S.select('Length','length',LENGTHS.map(item=>[item.key,item.name]),state.length)}${S.select('Taper','taper',TAPERS.map(item=>[item.key,item.name]),state.taper)}</div><label>Quantity<input name="quantity" type="number" min="1" max="6" step="1" value="${esc(state.quantity)}"></label>${S.select('Yarn weight','yarn',Object.entries(YARNS),state.yarn)}<label>Hook (mm)<input name="hook" type="number" min="1.5" max="15" step="0.25" value="${esc(state.hook)}"></label>${S.select('Terms','terms',[['US','US terms'],['UK','UK terms']],state.terms)}<label>Yarn color<input name="color" type="text" maxlength="40" value="${esc(state.color)}" placeholder="e.g. cream"></label><div id="single-custom-fields" class="single-custom" ${state.part==='custom'?'':'hidden'}>${S.input('Custom part name','customName',state.customName)}${S.select('Category','customCategory',M.categories,state.customCategory)}${S.select('Shape','customShape',Object.entries(CUSTOM_SHAPES).map(([key,shape])=>[key,shape.name]),state.customShape)}</div></div><div class="st-actions">${button('Generate pattern','single-generate')}${button('Reset choices','single-reset','class="quiet"')}</div></form><p class="hint">The directions are for one generic piece. Quantity adds a make note and is saved with the part; it does not repeat the rows. Horn, fin, hoof, thumb and tentacle use length and taper choices.</p></section><div id="single-output"></div></div>`;
    const requestField=$('single-request-text');
    if(requestField)requestField.addEventListener('input',()=>{request.text=requestField.value;if(request.parsed||request.error){request.parsed=null;request.error='';request.applied=false;request.stale=false;renderRequestPreview();}});
    refreshOutput();
  }

  function currentPattern(){
    if(syncForm($('single-part-form')))refreshOutput();
    if(!state.pattern)throw Error('Make a part pattern first.');
    return state.pattern;
  }

  function textFor(pattern){
    let text=E.toText(pattern);
    const yarn=YARNS[pattern.options.yarn]||pattern.options.yarn,size=String(pattern.spec.size||'').replace(/^./,letter=>letter.toUpperCase());
    text=text.replace(/^Size: [^\n]+/m,'Size: '+size+' · '+pattern.options.terms+' terms').replace(new RegExp('^'+pattern.options.yarn+' yarn','m'),yarn+' yarn');
    if(pattern.pieces[0].mode==='row')text=text.replace(/, stuffing/g,'');
    text=text.replace(/\n\nBEFORE YOU START/,'\nTotal stitches: '+(pattern.checks.totalStitches*pattern.spec.quantity)+'\n\nBEFORE YOU START');
    return pattern.options.terms==='UK'?E.convert(text,'UK'):text;
  }

  async function copyPattern(){
    const text=textFor(currentPattern());
    try{await navigator.clipboard.writeText(text);notify('Generic part pattern copied as text.');}
    catch{
      const active=document.activeElement,area=document.createElement('textarea');area.value=text;area.setAttribute('readonly','');area.style.position='fixed';area.style.left='-9999px';document.body.append(area);area.select();
      try{notify(document.execCommand('copy')?'Generic part pattern copied as text.':'Copy failed. Select the pattern text and copy it.');}
      catch{notify('Copy failed. Select the pattern text and copy it.');}
      finally{area.remove();if(active?.focus)active.focus();}
    }
  }

  function downloadPattern(){
    const pattern=currentPattern(),part=resolvePart(state),size=findSize(pattern.spec.sizeKey);
    S.download(new Blob([textFor(pattern)],{type:'text/plain'}),'generic-'+part.key+'-'+size.key+'.txt');
  }

  function componentFor(pattern){
    const piece=pattern.pieces[0],size=findSize(pattern.spec.sizeKey),quantity=pattern.spec.quantity,terms=pattern.options.terms,rows=formatRows(piece,terms),shapeName=pattern.spec.customShape?CUSTOM_SHAPES[pattern.spec.customShape]?.name:'',choiceName=pattern.spec.length?(pattern.spec.requestedLengthCm?' · '+findTaper(pattern.spec.taper).name+' taper':' · '+findLength(pattern.spec.length).name+' length · '+findTaper(pattern.spec.taper).name+' taper'):'',requestName=pattern.spec.requestedLengthCm?' · '+formatCm(pattern.spec.requestedLengthCm)+' cm target':'';
    const instructions=[convert(piece.note,terms),...rows.map(row=>row.label+': '+row.text),convert(piece.finish,terms)].filter(Boolean).join('\n');
    return M.component({name:pattern.title+' · '+size.name+choiceName+requestName+(shapeName?' · '+shapeName:'')+(quantity>1?' × '+quantity:'')+' · '+piece.color,category:pattern.spec.category||'Other',quantity,sourceName:'StitchCraft single part',instructions,originalInstructions:instructions,materials:`${piece.color} ${YARNS[pattern.options.yarn]||pattern.options.yarn} yarn; ${pattern.options.hook} mm hook.${piece.mode==='round'?' Stuff lightly if you want a stuffed piece.':''}`,assembly:pattern.assembly.join('\n'),notes:pattern.mainNote+'\n'+pattern.notes.join('\n'),originalColor:piece.color,tags:['generic','single-part',pattern.spec.part],generatedPiece:structuredClone(piece),singlePartSignature:patternSignature(pattern),warnings:M.check(instructions)});
  }

  async function attachStudio(target,match,notes){
    const original=S.find?.(target.id)||target.project,copy=structuredClone(original),pattern=match.pattern,component=componentFor(pattern);
    const name=attachedName(original.name,pattern),oldLayers=structuredClone(copy.buildSnapshot?.layers||[]),layer=M.layer(component,oldLayers.length);
    layer.yarn=YARNS[pattern.options.yarn]||pattern.options.yarn;
    copy.id=M.id();copy.name=name;copy.createdAt=copy.updatedAt=M.stamp();
    copy.assembly=[copy.assembly,`Attached generic part: ${pattern.title}. Join notes are in its section.`].filter(Boolean).join('\n\n');
    const oldOrder=copy.buildSnapshot?.instructionOrder?.length===oldLayers.length?copy.buildSnapshot.instructionOrder:oldLayers.map(item=>item.id);
    const build=M.record('build',{name,layers:[...oldLayers,layer],instructionOrder:[...oldOrder,layer.id],notes:copy.buildSnapshot?.notes||'',assembly:copy.assembly||''});
    const section=M.combined({layers:[layer],instructionOrder:[layer.id]},[])[0];
    section.source='StitchCraft single part';
    section.assembly=[...notes,...(pattern.assembly||[])].join('\n');
    section.notes=[pattern.mainNote,...pattern.notes].filter(Boolean).join('\n');
    copy.buildId=build.id;copy.buildSnapshot=structuredClone(build);
    copy.sections=[...(copy.sections||[]),section];
    copy.notes=[copy.notes,`Added ${pattern.title} to this copy. The original project is unchanged. The join notes are in the new part section.`].filter(Boolean).join('\n\n');
    copy.size=match.sizeKey;
    copy.status=copy.checked?.length?'in-progress':'planned';copy.revisions=[];
    await S.save([component,build,copy]);
    S.projectId=copy.id;S.switchView('projects');notify('New project copy saved with a generic '+pattern.spec.partName.toLowerCase()+'. The original project is unchanged.');
    return copy;
  }

  function addedPieceFor(pattern){
    const piece=pattern.pieces[0],terms=pattern.options.terms,rows=formatRows(piece,terms),sizeName=findSize(pattern.spec.sizeKey).name,quantity=Math.max(1,Number(pattern.spec.quantity)||1);
    return {...structuredClone(piece),id:'added-'+pattern.spec.part+'-'+M.id(),name:'Added '+pattern.title.toLowerCase()+' · '+sizeName+(quantity>1?' · '+quantity+' pieces':''),rows:piece.rows.map((row,index)=>({...row,text:rows[index].text})),note:convert(piece.note,terms),finish:convert(piece.finish,terms),addedPart:{partKey:pattern.spec.part,partName:pattern.spec.partName,title:pattern.title,sizeKey:pattern.spec.sizeKey,sizeName,length:pattern.spec.length||'',taper:pattern.spec.taper||'',requestedLengthCm:pattern.spec.requestedLengthCm||null,customName:pattern.spec.part==='custom'?pattern.spec.partName:'',customCategory:pattern.spec.category||'',customShape:pattern.spec.customShape||'',quantity}};
  }

  function refreshGuidedTotals(pattern){
    const pieces=pattern.pieces||[],yarn=pattern.options?.yarn,factor=({dk:1.5,worsted:2,bulky:3.2}[yarn]||2)/100*1.3,pieceCount=piece=>Math.max(1,Number(piece.addedPart?.quantity)||1),total=pieces.reduce((sum,piece)=>sum+(piece.rows||[]).reduce((count,row)=>count+row.count,0)*pieceCount(piece),0);
    if(pattern.checks){pattern.checks.pieces=pieces.reduce((sum,piece)=>sum+pieceCount(piece),0);pattern.checks.rows=pieces.reduce((sum,piece)=>sum+(piece.rows||[]).length*pieceCount(piece),0);pattern.checks.totalStitches=total;}
    pattern.yarnEstimate=range(total*factor);
    const colorOf=piece=>!piece.color||piece.color==='main'?(pattern.spec?.main||'main'):piece.color;
    const colors=[...new Set([...(pattern.palette||[]),...pieces.map(colorOf).filter(Boolean)])];
    pattern.palette=colors;
    pattern.yarnByColor=colors.map(color=>{const stitches=pieces.filter(piece=>colorOf(piece)===color).reduce((sum,piece)=>sum+(piece.rows||[]).reduce((count,row)=>count+row.count,0)*pieceCount(piece),0);return {color,estimate:stitches?range(stitches*factor):'a few meters for embroidery'};});
    return pattern;
  }

  function attachGuided(target,match,notes){
    if(typeof library==='undefined'||typeof persist!=='function'||typeof current==='undefined')throw Error('Guided projects are not available in this view.');
    const original=target.project,copy=structuredClone(original),pattern=match.pattern,piece=pattern.pieces[0],name=attachedName(original.name||original.pattern?.title,pattern);
    copy.id=M.id();copy.name=name;copy.createdAt=copy.updatedAt=M.stamp();copy.revisions=[];
    const addedPiece=addedPieceFor(pattern),sizeName=findSize(pattern.spec.sizeKey).name;
    copy.pattern.pieces=[...(copy.pattern.pieces||[]),addedPiece];
    copy.pattern.makeOrder=[...(copy.pattern.makeOrder||[]),{kind:'make',part:addedPiece.id,text:'Make '+addedPiece.name+'.'}];
    copy.pattern.assembly=[...(copy.pattern.assembly||[]),`ADDED GENERIC PART — ${pattern.title} (matched to this project)`,`Quantity: ${pattern.spec.quantity}. Gauge: about ${pattern.options.gauge} sts / 10 cm and ${pattern.options.rowGauge} rows / 10 cm with a ${pattern.options.hook} mm hook. Yarn: ${YARNS[pattern.options.yarn]||pattern.options.yarn}${match.color?' · '+piece.color:''}.`,`Size: ${sizeName}.`,`The full directions are now guided working steps.`,...notes];
    refreshGuidedTotals(copy.pattern);
    copy.notes=[copy.notes,`Added ${pattern.title} to this copy. The original project is unchanged. The extra part and its preparation, stuffing and yarn-end checks are included in the guided progress. Its join notes are in the assembly section.`].filter(Boolean).join('\n\n');
    if(copy.projectStatus==='finished')copy.projectStatus='in-progress';
    current=copy;persist();
    if(typeof S.switchView==='function')S.switchView('create');
    if(typeof render==='function')render();
    notify('New project copy saved with a generic '+pattern.spec.partName.toLowerCase()+'. The original project is unchanged.');
    return Promise.resolve(copy);
  }

  let attaching=false;
  async function attachToProject(key=attach.projectKey){
    if(attaching)return;
    if(readOnlyNow())throw Error('This tab is read-only. Close the other StitchCraft tab and reload before editing.');
    const target=targetByKey(key);if(!target)throw Error('Choose a project first.');
    attaching=true;
    try{
      const pattern=currentPattern();
      if(lengthTargetMiss(pattern))throw Error(lengthTargetError(pattern));
      const match=targetMatch(target),notes=joinNotes(target,match);
      return await (target.kind==='studio'?attachStudio(target,match,notes):attachGuided(target,match,notes));
    }finally{attaching=false;}
  }

  async function savePart(){
    if(savingPart)return;
    if(readOnlyNow())throw Error('This tab is read-only. Close the other StitchCraft tab and reload before editing.');
    const pattern=currentPattern(),piece=pattern.pieces[0],signature=patternSignature(pattern),saveButton=document.querySelector('#single-output [data-st="single-save-part"]');
    if(lengthTargetMiss(pattern))throw Error(lengthTargetError(pattern));
    if(isSaved(signature)){
      if(saveButton){saveButton.disabled=true;saveButton.textContent='Saved to Part library';}
      notify('This generic part is already in the Part library.');return;
    }
    if(saveButton)saveButton.disabled=true;
    savingPart=true;
    try{
      const component=componentFor(pattern);
      await S.save([component]);
      state.savedSignature=signature;state.savedId=component.id;
      if(saveButton){saveButton.disabled=true;saveButton.textContent='Saved to Part library';}
      notify('Generic '+pattern.spec.partName.toLowerCase()+' saved to the Part library. Add it to a build when you need it.');
    }catch(error){
      if(saveButton)saveButton.disabled=false;
      throw error;
    }finally{savingPart=false;}
  }

  const previousChange=S.change;
  S.change=async event=>{
    if(S.view==='single'&&event.target?.id==='single-attach-project'){
      const target=targetByKey(event.target.value);attach.projectKey=event.target.value;
      if(target){applyTarget(target);return;}
      const box=$('single-attach-preview');if(box)box.innerHTML=previewHtml(null);
      const copyButton=document.querySelector('#single-output [data-st="single-attach-copy"]');if(copyButton)copyButton.disabled=true;
      return;
    }
    if(S.view==='single'&&event.target?.closest?.('#single-part-form')){
      syncForm(event.target);
      invalidateRequestPreview();
      refreshOutput();
      return;
    }
    return previousChange?.(event);
  };

  Object.assign(S,{renderSingleParts:render,singlePartPattern:makePattern,singlePartText:textFor,singlePartRequest:parsePartRequest,singlePartMatch:targetMatch,singlePartJoinNotes:joinNotes,singlePartAttach:attachToProject,singlePartAddedPiece:addedPieceFor,singlePartRefreshGuidedTotals:refreshGuidedTotals,singlePartCanonicalSignature:canonicalSignature,singlePartSignature:patternSignature,singlePartIsSaved:isSaved});
  Object.assign(S.actions,{
        'single-generate':()=>{syncForm($('single-part-form'));refreshOutput(true);},
    'single-reset':()=>{Object.assign(state,DEFAULTS,{requestedLengthCm:'',pattern:null,savedSignature:null,savedId:null});request.text='';request.parsed=null;request.error='';request.applied=false;request.stale=false;attach.projectKey='';render();notify('Single-part choices reset.');},
    'single-request-read':readRequest,
    'single-request-use':applyParsedRequest,
    'single-request-clear':clearRequest,
    'single-copy':copyPattern,
    'single-download':downloadPattern,
    'single-save-part':savePart,
    'single-attach-copy':()=>attachToProject()
  });
})();
