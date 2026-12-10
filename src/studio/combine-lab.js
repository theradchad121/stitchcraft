/* Additive combination layers for the classic manual builder.
   Everything here lives in the removable Studio block; the preserved engine and
   builder source stay byte-identical. Extra pieces are appended after the normal
   generated pattern and go through the engine's own attachment planner. */
(() => {
  const S=StitchStudio,E=StitchEngine;
  if(!S||!E||typeof createPattern!=='function')return;
  const $=S.$,esc=S.esc,notify=S.notify,cap=value=>String(value||'').replace(/-/g,' ').replace(/\b\w/g,letter=>letter.toUpperCase());
  const SLOTS=['held','back','head','feature'];
  const HELD_CONFLICT=/\b(?:fan|lantern)\b|wand|sword|blade|staff|broom|lute|dagger|shield|hammer|axe|spoon|wrench|orb|book|quiver|binocular/i;
  const BACK_CONFLICT=/wing|cape|pack|quiver|shell|mantle/i;
  const TAIL_CONFLICT=/tail|fluke|stinger|plume/i;
  const HORN_CONFLICT=/horn|antler|ossicone|crest|comb/i;
  const MANE_CONFLICT=/mane|beard|quill|ruff|collar|stole|mantle/i;
  const HEADWEAR=/\b(?:hats?|helmet|helm|hood|crown|cap|bonnet|beanie|beret|toque|tricorn|headband)\b/i;
  const TAILED_BASES=new Set(['bunny','bear','cat','fox','dog','mouse','panda','unicorn','imp','werewolf','lion','tiger','tiefling','dragonborn','dinosaur','pegasus','griffin','pigasus','minotaur','cow','deer','raccoon','otter','axolotl','jackalope','gargoyle','sphinx','crocodile','satyr','lizardfolk','catfolk','shadow-fiend','dragon','pig','horse','monkey','llama','kitsune','manticore']);
  const HORNED_BASES=new Set(['dragon','imp','tiefling','dragonborn','minotaur','gargoyle','oni','shadow-fiend','unicorn','cow','deer','jackalope','giraffe','narwhal','satyr']);
  const ROLE_OCCUPANCY={
    ninja:['headband'],knight:['held','headwear'],wizard:['held','headwear'],barbarian:['held'],bard:['held'],cleric:['neck'],druid:['held','neck'],fighter:['held','headwear'],monk:['headband','neck'],paladin:['held','headwear'],ranger:['held','headwear'],rogue:['held','headwear'],sorcerer:['held','back'],warlock:['held','headwear'],pirate:['headwear'],witch:['held','headwear'],artificer:['held'],samurai:['held','headwear'],chef:['held','headwear'],astronaut:['headwear','back'],royal:['headwear','back'],explorer:['held','headwear','back'],'magical-guardian':['held','headwear','back'],'demon-hunter':['held','back'],'spirit-swordsman':['held','back'],'shrine-guardian':['held','back']
  };
  const attach=(host,placement)=>({host,interface:'anchored-edge',coverage:'partial',placement});
  const ITEMS={
    held:[
      {key:'soft-wand',name:'Soft wand',desc:'A short flexible wand for a free hand',rules:{requiresArm:true,occupies:['held'],patternConflict:HELD_CONFLICT,summaryConflict:HELD_CONFLICT,reason:'The selected outfit or base already includes a held prop.'},build:ctx=>[wand(ctx)]},
      {key:'soft-sword',name:'Soft sword',desc:'A flat practice sword with no rigid core',rules:{requiresArm:true,occupies:['held'],patternConflict:HELD_CONFLICT,summaryConflict:HELD_CONFLICT,reason:'The selected outfit or base already includes a held prop.'},build:ctx=>[sword(ctx)]},
      {key:'soft-lute',name:'Soft lute',desc:'A small lute to hang at the side',rules:{requiresArm:true,occupies:['held'],patternConflict:HELD_CONFLICT,summaryConflict:HELD_CONFLICT,reason:'The selected outfit or base already includes a held prop.'},build:ctx=>[lute(ctx)]},
      {key:'soft-staff',name:'Soft staff',desc:'A plain walking staff for a free hand',rules:{requiresArm:true,occupies:['held'],patternConflict:HELD_CONFLICT,summaryConflict:HELD_CONFLICT,reason:'The selected outfit or base already includes a held prop.'},build:ctx=>[staff(ctx)]},
      {key:'soft-broom',name:'Soft broom',desc:'A soft broom with a flat bristle end',rules:{requiresArm:true,occupies:['held'],patternConflict:HELD_CONFLICT,summaryConflict:HELD_CONFLICT,reason:'The selected outfit or base already includes a held prop.'},build:ctx=>[broom(ctx)]},
      {key:'soft-fan',name:'Soft fan',desc:'A flat folding fan with a soft handle',rules:{requiresArm:true,occupies:['held'],patternConflict:HELD_CONFLICT,summaryConflict:HELD_CONFLICT,reason:'The selected outfit or base already includes a held prop.'},build:ctx=>[fan(ctx)]},
      {key:'soft-lantern',name:'Soft lantern',desc:'A small rounded lantern with no light or rigid frame',rules:{requiresArm:true,occupies:['held'],patternConflict:HELD_CONFLICT,summaryConflict:HELD_CONFLICT,reason:'The selected outfit or base already includes a held prop.'},build:ctx=>[lantern(ctx)]}
    ],
    back:[
      {key:'accent-cape',name:'Accent cape',desc:'A short shaped cape across the shoulders',rules:{occupies:['back'],patternConflict:BACK_CONFLICT,summaryConflict:BACK_CONFLICT,winged:true,reason:'The selected base, trait or outfit already fills the back.'},build:ctx=>[cape(ctx)]},
      {key:'accent-wings',name:'Accent wings',desc:'A pair of small decorative wings',rules:{occupies:['back','wings'],patternConflict:BACK_CONFLICT,summaryConflict:BACK_CONFLICT,winged:true,reason:'The selected base, trait or outfit already has wings or a back layer.'},build:ctx=>[wings(ctx)]},
      {key:'accent-pack',name:'Accent backpack',desc:'A small soft pack for the upper back',rules:{occupies:['back'],patternConflict:BACK_CONFLICT,summaryConflict:BACK_CONFLICT,winged:true,reason:'The selected base, trait or outfit already fills the back.'},build:ctx=>[pack(ctx)]},
      {key:'accent-quiver',name:'Accent quiver',desc:'A soft diagonal quiver with no loose arrows',rules:{occupies:['back'],patternConflict:BACK_CONFLICT,summaryConflict:BACK_CONFLICT,winged:true,reason:'The selected base, trait or outfit already fills the back.'},build:ctx=>[quiver(ctx)]},
      {key:'accent-satchel',name:'Accent satchel',desc:'A small flat satchel across the back',rules:{occupies:['back'],patternConflict:BACK_CONFLICT,summaryConflict:BACK_CONFLICT,winged:true,reason:'The selected base, trait or outfit already fills the back.'},build:ctx=>[satchel(ctx)]}
    ],
    head:[
      {key:'flower-pin',name:'Flower pin',desc:'A small flower accent for the side of the head',rules:{requiresHead:true,headwearAdjust:true,mushroomAdjust:true,adjustedReason:'Place the accent at the outer side of the head, clear of the face and any head accessory.'},build:ctx=>[pin(ctx,'flower','Flower pin','pink')]},
      {key:'star-pin',name:'Star pin',desc:'A flat star accent for the side of the head',rules:{requiresHead:true,headwearAdjust:true,mushroomAdjust:true,adjustedReason:'Place the accent at the outer side of the head, clear of the face and any head accessory.'},build:ctx=>[pin(ctx,'star','Star pin','gold')]},
      {key:'feather-pin',name:'Feather pin',desc:'A soft feather accent for the outer head',rules:{requiresHead:true,headwearAdjust:true,mushroomAdjust:true,adjustedReason:'Place the accent at the outer side of the head, opposite any feather clip and clear of the face.'},build:ctx=>[feather(ctx)]},
      {key:'moon-pin',name:'Moon pin',desc:'A flat crescent accent for the outer head',rules:{requiresHead:true,headwearAdjust:true,mushroomAdjust:true,adjustedReason:'Place the accent at the outer side of the head, clear of the face and any head accessory.'},build:ctx=>[moonPin(ctx)]}
    ],
    feature:[
      {key:'curled-tail',name:'Curled tail',desc:'A separate curled tail for a tailless character',rules:{occupies:['tail'],patternConflict:TAIL_CONFLICT,summaryConflict:TAIL_CONFLICT,baseTail:true,reason:'The selected base, trait or outfit already has a tail, fluke, stinger or plume.'},build:ctx=>[tail(ctx)]},
      {key:'small-horns',name:'Small horns',desc:'A pair of soft side horns',rules:{occupies:['horns'],patternConflict:HORN_CONFLICT,summaryConflict:HORN_CONFLICT,baseHorns:true,requiresHead:true,headwearAdjust:true,adjustedReason:'Work the horn bases at the lower sides of the head, outside the headwear rim and clear of the face.',mushroomReason:'Work the horn bases at the lower sides of the head, below the mushroom cap rim.',reason:'The selected base, trait or outfit already has horns, antlers, a crest or a comb.'},build:ctx=>[horns(ctx)]},
      {key:'neck-ruff',name:'Neck ruff',desc:'A soft ruff around the neck opening',rules:{occupies:['neck'],patternConflict:MANE_CONFLICT,summaryConflict:MANE_CONFLICT,reason:'The selected base, trait or outfit already has a mane, collar, quill cape or neck layer.'},build:ctx=>[ruff(ctx)]},
      {key:'cheek-tufts',name:'Cheek tufts',desc:'Two small tufts at the outer cheeks',rules:{occupies:['cheeks'],requiresHead:true,summaryConflict:/beard|mane|ruff/i,reason:'The selected base, trait or outfit already fills the lower face.'},build:ctx=>[tufts(ctx)]},
      {key:'forehead-gem',name:'Forehead gem',desc:'A small flat gem for the center brow',rules:{requiresHead:true,headwearAdjust:true,adjustedReason:'Place the gem on the center brow below the headwear rim and clear of the eyes.'},build:ctx=>[gem(ctx)]}
    ]
  };
  const SLOT_LABELS={held:'Held prop',back:'Back layer',head:'Head accent',feature:'Feature pack'};
  const LAYER_COLORS=[['','Auto'],'body','accent','details','outfit','pink','gold','brown','teal','cream','lavender'];
  const FINISHES=[
    {key:'none',name:'Plain finish',text:'Keep the generated face and color plan unchanged.'},
    {key:'two-tone',name:'Two-tone details',text:'Use the accent color for ear insets, muzzle, paws, belly and other detail pieces where they exist; keep the body color as the main field.'},
    {key:'stripes',name:'Surface stripes',text:'Work a few narrow contrasting surface-crochet stripes across the body or limbs, keeping the fabric flat and the stripe spacing even.'},
    {key:'spots',name:'Surface spots',text:'Embroider small flat spots in an even scattered pattern, keeping every strand close to the fabric.'},
    {key:'stars',name:'Star accents',text:'Embroider a few small flat stars on the body or accessory, keeping the points short and secure.'},
    {key:'sleepy',name:'Sleepy face',text:'Embroider closed sleepy eyelids and a small relaxed mouth over the face area.'},
    {key:'wink',name:'Wink',text:'Embroider one closed eye and one open eye, keeping the expression uneven by design.'},
    {key:'ombre',name:'Ombré wash',text:'Work a light-to-deep surface wash over the selected area, changing color gradually and keeping the fabric flat.'},
    {key:'freckles',name:'Freckles',text:'Embroider a few tiny, widely spaced freckles across the selected area.'},
    {key:'moon-spots',name:'Moon spots',text:'Embroider small crescent moon motifs at wide, even intervals on the selected area.'}
  ];
  const state={syncing:false,pendingExtras:null};
  function selectedClassic(){
    try{return typeof builderSpec==='function'?builderSpec():null;}catch{return null;}
  }
  function construction(){
    try{return typeof constructionValue==='function'?constructionValue():'standard';}catch{return 'standard';}
  }
  function partsFor(pattern){return new Set((pattern?.pieces||[]).map(piece=>piece.id));}
  function matches(ids,re){return [...ids].some(id=>!id.startsWith('lab-')&&re.test(id));}
  function summaryFor(ctx){
    const spec=ctx.spec||{},base=spec.type;
    return [E.MONSTERS[base]?.features,E.EXPANDED_BASES[base]?.features,E.FANTASY_META[spec.fantasy]?.summary,E.ROLE_META[spec.role]?.summary].filter(Boolean).join(' | ');
  }
  function accessoryIn(ctx,slot){
    const keys=[...(ctx.spec?.accessories||[]),...(ctx.pattern?.spec?.accessories||[])];
    return keys.find(key=>E.ACCESSORY_META?.[key]?.slot===slot)||null;
  }
  function context(pattern=null){
    const spec=selectedClassic()||pattern?.spec||{};
    return {spec,pattern,ids:partsFor(pattern),construction:construction(),config:{},heldHand:'right',scale:1};
  }
  function occupancyFor(spec={}){
    return new Set(ROLE_OCCUPANCY[spec.role]||[]);
  }
  function statusFor(item,slot,ctx){
    const rules=item.rules||{};
    if(E.STANDALONE.includes(ctx.spec.type))return {status:'unavailable',reason:'Standalone shapes have no free arm, back or head anchor for this extra layer.'};
    if(rules.requiresArm&&ctx.ids.size&&!matches(ctx.ids,/^arm[12]$/))return {status:'unavailable',reason:'This design has no modeled arm to anchor a held prop.'};
    if(rules.requiresHead&&ctx.ids.size&&!ctx.ids.has('head'))return {status:'unavailable',reason:'This design has no separate head piece to anchor this accent.'};
    if(rules.patternConflict&&ctx.pattern&&matches(ctx.ids,rules.patternConflict))return {status:'unavailable',reason:rules.reason||'The selected combination already occupies this layer.'};
    if(rules.baseTail&&TAILED_BASES.has(ctx.spec.type))return {status:'unavailable',reason:rules.reason||'This base already has a tail.'};
    if(rules.baseHorns&&HORNED_BASES.has(ctx.spec.type))return {status:'unavailable',reason:rules.reason||'This base already has horns, antlers or a crest.'};
    const occupied=occupancyFor(ctx.spec);
    if(ROLE_OCCUPANCY[ctx.spec.role]&&rules.occupies?.some(tag=>occupied.has(tag)))return {status:'unavailable',reason:rules.reason||'The selected outfit already occupies this layer.'};
    const neckAccessory=accessoryIn(ctx,'neck');
    if(neckAccessory&&rules.occupies?.includes('neck'))return {status:'unavailable',reason:(E.ACCESSORY_META?.[neckAccessory]?.name||cap(neckAccessory))+' already fills the neck opening.'};
    if(rules.summaryConflict&&rules.summaryConflict.test(summaryFor(ctx)))return {status:'unavailable',reason:rules.reason||'The selected base, trait or outfit already occupies this layer.'};
    if(rules.winged&&(E.WINGED_BASES.includes(ctx.spec.type)||E.WING_STYLES.includes(ctx.spec.fantasy)))return {status:'unavailable',reason:'This combination already has wings.'};
    const headAccessory=accessoryIn(ctx,'head');
    if(headAccessory&&rules.headwearAdjust)return {status:'adjusted',reason:(E.ACCESSORY_META?.[headAccessory]?.name||cap(headAccessory))+' already uses the head. '+(rules.adjustedReason||'Place the accent clear of it.')};
    if(rules.mushroomAdjust&&ctx.spec.fantasy==='mushroom')return {status:'adjusted',reason:rules.mushroomReason||'Pin the accent to the outer mushroom cap instead of the crown.'};
    if(rules.headwearAdjust&&HEADWEAR.test(summaryFor(ctx)))return {status:'adjusted',reason:rules.adjustedReason||'Pin the accent to the side of the outfit headwear.'};
    const placement={held:'Anchors to the free hand and outer arm.',back:'Attaches to the upper back below the neck.',head:'Anchors to the side of the crown, clear of the face.',feature:'Adds a separate feature layer without changing the base recipe.'};
    return {status:'fits',reason:placement[slot]||'Attaches as a surface layer.'};
  }
  function colorFor(ctx,fallback='teal',slot=''){
    const choice=ctx.config?.layerColors?.[slot];
    if(choice){
      const spec=ctx.pattern?.spec||ctx.spec||{};
      const aliases={body:spec.main,accent:spec.accent||spec.main,details:spec.accent||spec.main,outfit:E.ROLE_META?.[spec.role]?.color||spec.main,finish:spec.accent||spec.main};
      return aliases[choice]||choice;
    }
    return ctx.pattern?.spec?.accent||ctx.pattern?.options?.partColors?.details||ctx.spec?.accent||fallback;
  }
  function scaled(ctx,value,min=1){return Math.max(min,Math.round(value*(ctx.scale||1)));}
  function scaledRows(ctx,rows){return rows.map(value=>scaled(ctx,value,2));}
  function heldHost(ctx){return ctx.heldHand==='left'?'arm2':'arm1';}
  function scaleFor(ctx){
    const requested=ctx.config?.scale;
    if(requested==='small')return .85;
    if(requested==='large')return 1.18;
    const size=ctx.pattern?.spec?.size||ctx.spec?.size;
    return {small:.85,medium:1,large:1.18}[size]||1;
  }
  function wand(ctx){return E.makePiece('lab-wand','Accent wand',scaled(ctx,4),scaled(ctx,2),{startCount:4,endCount:4,close:false,edge:'open',color:colorFor(ctx,'brown','held'),attachment:attach(heldHost(ctx),'against the free hand and outer arm')});}
  function sword(ctx){return E.makeRectangle('lab-sword','Accent sword',scaled(ctx,5),scaled(ctx,2),colorFor(ctx,'silver','held'),attach(heldHost(ctx),'against the outer arm and free hand'));}
  function lute(ctx){return E.makePiece('lab-lute','Accent lute body',scaled(ctx,6),1,{startCount:4,endCount:4,close:false,edge:'open',color:colorFor(ctx,'brown','held'),attachment:attach(heldHost(ctx),'at the side of the free hand')});}
  function staff(ctx){return E.makePiece('lab-staff','Accent staff',scaled(ctx,4),scaled(ctx,3),{startCount:4,endCount:4,close:false,edge:'open',color:colorFor(ctx,'brown','held'),attachment:attach(heldHost(ctx),'against the free hand and outer arm')});}
  function broom(ctx){return E.makeRectangle('lab-broom','Accent broom bristles',scaled(ctx,6),scaled(ctx,2),colorFor(ctx,'mustard','held'),attach(heldHost(ctx),'against the free hand and outer arm'));}
  function fan(ctx){return E.makeShapedRows('lab-fan','Accent fan',scaledRows(ctx,[5,7,6]),colorFor(ctx,'pink','held'),attach(heldHost(ctx),'against the free hand and outer arm'));}
  function lantern(ctx){return E.makePiece('lab-lantern','Accent lantern',scaled(ctx,5),scaled(ctx,4),{startCount:4,endCount:4,close:false,edge:'open',color:colorFor(ctx,'gold','held'),attachment:attach(heldHost(ctx),'at the side of the free hand')});}
  function cape(ctx){return E.makeShapedRows('lab-cape','Accent cape',scaledRows(ctx,[8,10,12,12]),colorFor(ctx,'purple','back'),attach('body','across the upper back below the neck'));}
  function wings(ctx){return [0,1].map(side=>E.makeShapedRows('lab-wing'+side,'Accent wing '+(side+1),scaledRows(ctx,[4,6,8]),colorFor(ctx,'lavender','back'),attach('body','symmetrically on the upper back below the neck')));}
  function pack(ctx){return E.makePiece('lab-pack','Accent backpack',scaled(ctx,6),1,{startCount:4,endCount:4,close:false,edge:'open',color:colorFor(ctx,'brown','back'),attachment:attach('body','centered on the upper back')});}
  function quiver(ctx){return E.makeRectangle('lab-quiver','Accent quiver',scaled(ctx,5),scaled(ctx,3),colorFor(ctx,'brown','back'),attach('body','diagonally across the upper back'));}
  function satchel(ctx){return E.makeRectangle('lab-satchel','Accent satchel',scaled(ctx,6),scaled(ctx,3),colorFor(ctx,'brown','back'),attach('body','diagonally across the upper back'));}
  function pin(ctx,kind,name,fallback){return E.makeRectangle('lab-'+kind+'-pin',name,scaled(ctx,4),scaled(ctx,2),colorFor(ctx,fallback,'head'),attach('head','at the outer side of the head, clear of the face'));}
  function feather(ctx){return E.makeShapedRows('lab-feather','Accent feather',scaledRows(ctx,[2,3,4,3,2]),colorFor(ctx,'teal','head'),attach('head','at the outer side of the head, clear of the face'));}
  function moonPin(ctx){return E.makeRectangle('lab-moon-pin','Accent moon pin',scaled(ctx,4),scaled(ctx,2),colorFor(ctx,'silver','head'),attach('head','at the outer side of the head, clear of the face'));}
  function tail(ctx){return E.makePiece('lab-tail','Accent curled tail',scaled(ctx,8),scaled(ctx,2),{startCount:4,endCount:4,close:false,edge:'open',color:colorFor(ctx,'ginger','feature'),attachment:attach('body','on the lower back, curving to one side')});}
  function horns(ctx){return [1,2].map(side=>E.makePiece('lab-horn'+side,'Accent horn '+side,scaled(ctx,5),0,{startCount:4,endCount:3,close:false,edge:'open',color:colorFor(ctx,'cream','feature'),attachment:attach('head','at the upper side of the head, clear of the center crest')}));}
  function ruff(ctx){return E.makeRectangle('lab-ruff','Accent neck ruff',scaled(ctx,12),scaled(ctx,2),colorFor(ctx,'cream','feature'),attach('body','around the neck opening'));}
  function tufts(ctx){return [1,2].map(side=>E.makeShapedRows('lab-cheek-tuft'+side,'Accent cheek tuft '+side,scaledRows(ctx,[2,3,2]),colorFor(ctx,'cream','feature'),attach('head','at the outer cheek, below the eye line')));}
  function gem(ctx){return E.makeRectangle('lab-forehead-gem','Accent forehead gem',scaled(ctx,3),scaled(ctx,3),colorFor(ctx,'gold','feature'),attach('head','at the center brow, clear of the eyes'));}
  function addInstruction(item,slot,construction='standard'){
    const host={held:'free hand or outer arm',back:'upper back',head:'outer head',feature:'separate surface anchor'}[slot];
    const method=construction==='standard'
      ? 'pin and sew the flattened piece at the '+host+'.'
      : construction==='limited-sew'
        ? 'work a hook join or surface-crochet edge at the '+host+', keeping to the one main seam allowed by limited-sew construction.'
        : 'work a surface-crochet join or open-rim hook join at the '+host+', using hook-only joins.';
    return 'EXTRA LAYER · '+item.name+': make the listed piece(s), block or flatten them, then '+method+' Keep the face, original accessory and all planned attachment points clear. Use no rigid insert, and prototype the placement before making it permanent.';
  }
  function convertPiece(piece,terms){
    if(terms!=='UK')return piece;
    return {...piece,rows:piece.rows.map(row=>({...row,text:String(row.text).replace(/\bsc\b/gi,'dc')})),finish:String(piece.finish||'').replace(/\bsc\b/gi,'dc')};
  }
  function applyFinish(pattern,finish,ctx){
    if(!finish||finish.key==='none')return;
    const scope=ctx.config?.finishScope||'all';
    const accessoryId=/accessory|hat|helmet|helm|hood|crown|cap|bonnet|beanie|beret|lab-|pin|feather|ruff|tuft|horn|tail|wing|cape|pack|quiver/i;
    const scopedPieces=pattern.pieces.filter(piece=>scope==='body'?!accessoryId.test(piece.id):scope==='accessories'?accessoryId.test(piece.id):true),detailTargets=/ear|muzzle|paw|foot|hand|belly|face-patch/i;
    const finishTargets=finish.key==='two-tone'?scopedPieces.filter(piece=>detailTargets.test(piece.id)):finish.key==='sleepy'||finish.key==='wink'?scopedPieces.filter(piece=>/eye/i.test(piece.id)):scopedPieces;
    const accent=colorFor(ctx,'cream','finish');
    if(finish.key==='two-tone'){
      for(const piece of finishTargets)piece.color=accent;
      pattern.palette=[...new Set([...(pattern.palette||[]),accent])];
      pattern.yarnByColor=[...(pattern.yarnByColor||[]),...(pattern.yarnByColor?.some(entry=>entry.color===accent)?[]:[{color:accent,estimate:'a few meters for the finish'}])];
    }
    if(finish.key==='sleepy'||finish.key==='wink'){
      for(const piece of finishTargets)piece.finish=String(piece.finish||'').replace(/\bsc\b/gi,'sl st');
    }
    pattern.assembly.push('FINISH · '+finish.name+': '+finish.text);
    pattern.notes.push('FINISH: '+finish.name+'. '+finish.text+' Keep this finish removable until the main placement is checked.');
    pattern.recipe=[...(pattern.recipe||[]),finish.name];
    pattern.finishPlan={key:finish.key,name:finish.name,text:finish.text,scope,color:accent,targets:[...new Set(finishTargets.map(piece=>piece.id))],colors:[...new Set(finishTargets.map(piece=>piece.color))]};
    return pattern;
  }
  function augment(pattern,extras=readExtras()){
    const ctx=context(pattern);
    ctx.config=extras;ctx.heldHand=extras.heldHand==='left'?'left':'right';ctx.scale=scaleFor({...ctx,config:extras});
    const pieces=[],instructions=[],names=[],colors=new Set(),layerEntries=[];
    for(const slot of SLOTS){
      const key=extras[slot];if(!key)continue;
      const item=(ITEMS[slot]||[]).find(entry=>entry.key===key);if(!item)continue;
      const status=statusFor(item,slot,ctx);
      if(status.status==='unavailable')throw Error(item.name+' is unavailable: '+status.reason);
      const built=item.build(ctx);
      const made=(Array.isArray(built)?built.flat(Infinity):[built]).filter(Boolean).map(piece=>convertPiece(piece,pattern.options?.terms));
      layerEntries.push({slot,key:item.key,name:item.name,anchor:status.reason,description:item.desc,pieceIds:made.map(piece=>piece.id),colors:[...new Set(made.map(piece=>piece.color))],scale:ctx.scale,heldHand:ctx.heldHand,status:status.status,warnings:status.status==='adjusted'?[status.reason]:[]});
      for(const piece of made){
        if(!pieces.some(existing=>existing.id===piece.id)){pieces.push(piece);names.push(piece.name);colors.add(piece.color);}
      }
      instructions.push(addInstruction(item,slot,ctx.construction));
    }
    if(pieces.length){
      pattern.pieces.push(...pieces);
      E.applyConstruction(pattern,ctx.construction);
      pattern.assembly.push(...instructions);
    }
    const finish=FINISHES.find(entry=>entry.key===extras.finish)||null;
    if(finish&&finish.key!=='none')applyFinish(pattern,finish,ctx);
    const attachmentFor=part=>pattern.attachments?.find(entry=>entry.part===part);
    const fitChecks=[
      ...(layerEntries.length?['Lay every extra piece flat and compare its scale with the receiving body, head or arm before joining.']:[]),
      ...layerEntries.map(entry=>({held:'Held prop: check hand access, balance and clearance from the face; use no rigid core.',back:'Back layer: check shoulder balance, head clearance and that the join carries the piece without pulling.',head:'Head accent: check headwear overlap, pin access and clearance from the face and eyes.',feature:'Feature layer: check neck, cheek or tail clearance and add stuffing only after the placement is confirmed.'}[entry.slot])),
      ...(finish&&finish.key!=='none'?['Finish: test the selected finish on a small swatch of the same yarn and fabric before working it on the project.']:[]),
      ...layerEntries.flatMap(entry=>entry.warnings.map(warning=>entry.name+': '+warning))
    ];
    pattern.combination={
      version:1,
      construction:ctx.construction,
      scale:ctx.scale,
      heldHand:ctx.heldHand,
      layers:layerEntries.map(entry=>({...entry,attachments:entry.pieceIds.map(id=>attachmentFor(id)).filter(Boolean).map(entry=>({part:entry.part,host:entry.host,method:entry.method,placement:entry.placement}))})),
      finish:finish&&finish.key!=='none'?{key:finish.key,name:finish.name,text:finish.text,scope:ctx.config?.finishScope||'all',color:pattern.finishPlan?.color||null,targets:pattern.finishPlan?.targets||[]}:null,
      fitChecks:[...new Set(fitChecks)],
      warnings:layerEntries.flatMap(entry=>entry.warnings.map(warning=>entry.name+': '+warning)),
      summary:[...layerEntries.map(entry=>entry.name+' → '+entry.anchor),...(finish&&finish.key!=='none'?['Finish: '+finish.name]:[])].join(' · ')
    };
    if(names.length)pattern.notes.push('EXTRA LAYERS: '+names.join(', ')+'. These are additive surface pieces; keep them clear of the original face and attachment points. Prototype the placement before making it permanent.');
    if(pattern.combination.summary)pattern.notes.push('COMBINATION MANIFEST: '+pattern.combination.summary+'. Construction: '+ctx.construction+'.');
    if(pattern.combination.fitChecks.length)pattern.notes.push('PROTOTYPE FIT CHECKS: '+pattern.combination.fitChecks.join(' '));
    pattern.recipe=[...(pattern.recipe||[]),...names];
    pattern.palette=[...new Set([...(pattern.palette||[]),...colors])];
    pattern.yarnByColor=[...(pattern.yarnByColor||[]),...[...colors].filter(color=>!pattern.yarnByColor?.some(entry=>entry.color===color)).map(color=>({color,estimate:'a few meters for the extra layer'}))];
    pattern.makeOrder=[...(pattern.makeOrder||[]),...pieces.map(piece=>({text:'Make '+piece.name+' in '+piece.color+' yarn, then keep it flat for placement.'}))];
    pattern.spec={...pattern.spec,extras};
    pattern.options={...pattern.options,extras};
    if(pieces.length)pattern.checks=E.validatePattern(pattern);
    return pattern;
  }
  function readExtras(){
    const extras={};
    for(const slot of SLOTS){const select=$('combine-'+slot);if(select?.value)extras[slot]=select.value;}
    const finish=$('combine-finish');if(finish?.value)extras.finish=finish.value;
    const layerColors={};
    for(const slot of SLOTS){const select=$('combine-color-'+slot);if(select?.value)layerColors[slot]=select.value;}
    const finishColor=$('combine-color-finish');if(finishColor?.value)layerColors.finish=finishColor.value;
    if(Object.keys(layerColors).length)extras.layerColors=layerColors;
    const hand=$('combine-hand');if(hand?.value==='left')extras.heldHand='left';
    const scale=$('combine-scale');if(scale?.value&&scale.value!=='auto')extras.scale=scale.value;
    const finishScope=$('combine-finish-scope');if(finishScope?.value&&finishScope.value!=='all')extras.finishScope=finishScope.value;
    return extras;
  }
  function renderManifest(){
    const patternHost=$('pattern');if(!patternHost)return;
    patternHost.querySelector('.combination-manifest')?.remove();
    const combination=current?.pattern?.combination;
    if(!combination||current?.legacy||current?.edited)return;
    const body=patternHost.querySelector('.pattern-body');if(!body)return;
    const layerRows=combination.layers.map(layer=>{
      const pieces=(layer.pieceIds||[]).map(id=>current.pattern.pieces.find(piece=>piece.id===id)?.name||id).join(', ')||'—';
      const joins=(layer.attachments||[]).map(attachment=>attachment.method+' at '+attachment.host).join('; ')||'See assembly';
      return '<tr><td><b>'+esc(layer.name)+'</b><br><span class="hint">'+esc(layer.description||'')+'</span><br><button type="button" class="quiet" data-copy-layer="'+esc(layer.slot)+'">Copy to Parts</button></td><td>'+esc(layer.anchor||'')+'</td><td>'+esc(pieces)+'</td><td>'+esc((layer.colors||[]).join(', '))+'</td><td>'+esc(joins)+'</td></tr>';
    }).join('');
    const section=document.createElement('section');section.className='combination-manifest';section.setAttribute('aria-label','Combination layer manifest');
    section.innerHTML='<h3>Combination layer manifest</h3><p class="hint">These layers are part of this generated pattern. The manifest records placement, color and join method; it does not replace the written assembly or a physical prototype.</p><div class="combination-manifest-table"><table><thead><tr><th>Layer</th><th>Anchor</th><th>Pieces</th><th>Color</th><th>Join</th></tr></thead><tbody>'+layerRows+'</tbody></table></div>'+(combination.finish?'<p class="combination-finish"><b>Finish · '+esc(combination.finish.name)+'</b> '+esc(combination.finish.text)+'</p>':'')+((combination.fitChecks||[]).length?'<details class="combination-fit"><summary>Prototype fit checks · '+combination.fitChecks.length+'</summary><ul>'+combination.fitChecks.map(check=>'<li>'+esc(check)+'</li>').join('')+'</ul></details>':'')+(combination.layers.length?'<div class="st-actions"><button type="button" class="quiet" id="combine-copy-parts">Copy all combination pieces to Parts</button></div>':'');
    body.append(section);
    for(const button of section.querySelectorAll('[data-copy-layer]'))button.onclick=()=>copyLayer(button.dataset.copyLayer).catch(error=>notify(error.message||String(error)));
    const copy=$('combine-copy-parts');
    if(copy)copy.onclick=()=>copyAllLayers().catch(error=>notify(error.message||String(error)));
  }
  function combinationPieces(pattern=current?.pattern){
    const ids=new Set((pattern?.combination?.layers||[]).flatMap(layer=>layer.pieceIds||[]));
    return (pattern?.pieces||[]).filter(piece=>ids.has(piece.id));
  }
  async function copyLayer(slot){
    const pattern=current?.pattern;if(!pattern)throw Error('Open a generated pattern first.');
    const layer=pattern.combination?.layers?.find(entry=>entry.slot===slot);if(!layer)throw Error('That combination layer is not present in this pattern.');
    const pieces=layer.pieceIds.map(id=>pattern.pieces.find(piece=>piece.id===id)).filter(Boolean);
    if(!pieces.length)throw Error('That layer has no generated pieces to copy.');
    const source=S.M.record('source',{name:(current.name||pattern.title)+' · '+layer.name,filename:'StitchCraft combination layer',sourceType:'generated',originalPattern:structuredClone(pattern),rawText:E.toText(pattern),pages:[],importedAt:S.M.stamp()});
    const parts=pieces.map(piece=>{
      const rows=piece.rows.map(row=>(piece.mode==='row'?'Row ':'Round ')+row.number+': '+StitchCraftStyle.formatRow(row.text,row.count));
      return S.M.component({name:piece.name,category:S.M.category(piece.name),sourceId:source.id,sourceName:source.name,instructions:[piece.note,...rows,piece.finish].filter(Boolean).join('\n'),materials:piece.color+' '+pattern.options.yarn+' yarn; '+pattern.options.hook+' mm hook.',originalColor:piece.color,assembly:pattern.assembly.join('\n'),generatedPiece:structuredClone(piece),generatedPatternId:source.id,tags:['generated','combination-layer',layer.slot]});
    });
    await S.save([source,...parts]);S.switchView('library');notify(parts.length+' combination layer piece'+(parts.length===1?'':'s')+' copied to the Parts library.');
    return parts;
  }
  async function copyAllLayers(){
    const pattern=current?.pattern;if(!pattern)throw Error('Open a generated pattern first.');
    const pieces=combinationPieces(pattern);if(!pieces.length)throw Error('This pattern has no extra combination pieces to copy.');
    const source=S.M.record('source',{name:(current.name||pattern.title)+' · Extra layers',filename:'StitchCraft combination layers',sourceType:'generated',originalPattern:structuredClone(pattern),rawText:E.toText(pattern),pages:[],importedAt:S.M.stamp()});
    const parts=pieces.map(piece=>{
      const rows=piece.rows.map(row=>(piece.mode==='row'?'Row ':'Round ')+row.number+': '+StitchCraftStyle.formatRow(row.text,row.count));
      return S.M.component({name:piece.name,category:S.M.category(piece.name),sourceId:source.id,sourceName:source.name,instructions:[piece.note,...rows,piece.finish].filter(Boolean).join('\n'),materials:piece.color+' '+pattern.options.yarn+' yarn; '+pattern.options.hook+' mm hook.',originalColor:piece.color,assembly:pattern.assembly.join('\n'),generatedPiece:structuredClone(piece),generatedPatternId:source.id,tags:['generated','combination-layer','combination-set']});
    });
    await S.save([source,...parts]);S.switchView('library');notify(parts.length+' extra combination piece'+(parts.length===1?'':'s')+' copied to the Parts library.');
    return parts;
  }
  function hasExtras(extras){return Boolean(extras&&(SLOTS.some(slot=>extras[slot])||(extras.finish&&extras.finish!=='none')));}
  function setExtras(extras={}){
    state.syncing=true;
    for(const slot of SLOTS){const select=$('combine-'+slot);if(select)select.value=extras?.[slot]||'';}
    const finish=$('combine-finish');if(finish)finish.value=extras?.finish||'none';
    for(const slot of SLOTS){const select=$('combine-color-'+slot);if(select)select.value=extras?.layerColors?.[slot]||'';}
    const finishColor=$('combine-color-finish');if(finishColor)finishColor.value=extras?.layerColors?.finish||'';
    const hand=$('combine-hand');if(hand)hand.value=extras?.heldHand||'right';
    const scale=$('combine-scale');if(scale)scale.value=extras?.scale||'auto';
    const finishScope=$('combine-finish-scope');if(finishScope)finishScope.value=extras?.finishScope||'all';
    state.syncing=false;
    updateExtrasUI();
  }
  function canRemix(){
    return typeof current!=='undefined'&&current?.pattern&&!current.legacy&&!current.edited&&!readOnly;
  }
  function rowSignature(piece){
    return (piece.rows||[]).map(row=>[row.number,row.text,row.count].join('|')).join('\n');
  }
  function remixButton(){
    const button=$('combine-remix');if(!button)return;
    button.disabled=!canRemix();
    button.title=canRemix()?'Regenerate this project with the selected base, outfit and extra layers. Matching progress is kept.':current?.edited?'Restore the generated pattern before updating the combination.':'Generate a pattern first.';
  }
  function updateExtrasUI(){
    const host=$('combine-lab');if(!host)return;
    const manual=typeof designMode==='undefined'||designMode==='manual';
    const ctx=context();
    const statuses=[];
    for(const slot of SLOTS){
      const select=$('combine-'+slot);if(!select)continue;
      select.disabled=!manual||readOnly;
      for(const option of select.options){
        if(!option.value){option.disabled=!manual||readOnly;option.textContent='None';continue;}
        const item=ITEMS[slot].find(entry=>entry.key===option.value);
        const result=item?statusFor(item,slot,ctx):{status:'unavailable',reason:'Unknown layer.'};
        option.disabled=!manual||readOnly||result.status==='unavailable';
        option.textContent=item.name+' — '+(result.status==='fits'?'Fits':result.status==='adjusted'?'Adjusted':'Unavailable');
        option.title=result.reason||'';
      }
      if(select.value){
        const item=ITEMS[slot].find(entry=>entry.key===select.value),result=item&&statusFor(item,slot,ctx);
        if(result?.status==='unavailable')select.value='';
        else if(result)statuses.push(item.name+' ('+(result.status==='fits'?'fits':result.status)+')');
      }
    }
    const finish=$('combine-finish');
    if(finish){finish.disabled=!manual||readOnly;if(finish.value&&finish.value!=='none'){const info=FINISHES.find(entry=>entry.key===finish.value);if(info)statuses.push(info.name);}}
    for(const slot of SLOTS){const color=$('combine-color-'+slot);if(color)color.disabled=!manual||readOnly;}
    for(const id of ['combine-color-finish','combine-hand','combine-scale','combine-finish-scope']){const control=$(id);if(control)control.disabled=!manual||readOnly;}
    $('combine-status').textContent=!manual?'Extra layers apply to manual combinations. Switch the design source to Use manual controls.':statuses.length?'Extra layers: '+statuses.join(' · ')+'. They will be added to the generated pattern.':'Add an independent held, back, head or feature layer, or a finish, without changing the main combination.';
    const switchNote=$('combine-switch-note');if(switchNote)switchNote.hidden=manual||readOnly;
    if(typeof renderArtwork==='function')renderArtwork();
    remixButton();
    const savePreset=$('combine-save-preset');
    if(savePreset){const full=userPresets().length>=MAX_USER_PRESETS;savePreset.disabled=!manual||readOnly||full;savePreset.title=full?'Saved presets are full. Remove one before saving another.':'Save the current combination as a browser preset.';}
  }
  function remixCurrent(){
    if(!canRemix())throw Error(current?.edited?'Restore the generated pattern before updating the combination.':'Generate a pattern before updating the combination.');
    const old=current,oldPattern=old.pattern;
    const typed=typeof designMode!=='undefined'&&designMode==='prompt'?$('prompt')?.value.trim():'';
    const prompt=typed||(typeof builderPrompt==='function'?builderPrompt():old.sourceInput||oldPattern.prompt);
    const extras=readExtras();
    const nextPattern=E.generate(prompt,options());
    if(hasExtras(extras))augment(nextPattern,extras);
    const pieceIds=new Set(nextPattern.pieces.map(piece=>piece.id));
    const oldPieces=new Map((oldPattern.pieces||[]).map(piece=>[piece.id,piece])),changedPieces=new Set();
    for(const piece of nextPattern.pieces){const before=oldPieces.get(piece.id);if(before&&rowSignature(before)!==rowSignature(piece))changedPieces.add(piece.id);}
    const safeRowKeys=new Set(nextPattern.pieces.filter(piece=>!changedPieces.has(piece.id)).flatMap(piece=>piece.rows.map(row=>piece.id+':'+row.number)));
    const keepRows=object=>Object.fromEntries(Object.entries(object||{}).filter(([key])=>safeRowKeys.has(key)));
    const keepPieces=object=>Object.fromEntries(Object.entries(object||{}).filter(([key])=>pieceIds.has(key)&&!changedPieces.has(key)));
    const oldTexts=oldPattern.assembly||[],newTexts=nextPattern.assembly||[],assemblyMap=new Map();
    for(let oldIndex=0;oldIndex<oldTexts.length;oldIndex++){
      const newIndex=newTexts.indexOf(oldTexts[oldIndex]);
      if(newIndex>=0&&!assemblyMap.has(newIndex))assemblyMap.set(oldIndex,newIndex);
    }
    const finishingChecks={};
    for(const [key,value]of Object.entries(old.finishingChecks||{})){
      const match=/^assembly:(\d+)$/.exec(key);
      if(match&&assemblyMap.has(Number(match[1])))finishingChecks['assembly:'+assemblyMap.get(Number(match[1]))]=value;
    }
    const guideChecks=Object.fromEntries(Object.entries(old.guideChecks||{}).filter(([key])=>{
      const assembly=/^assembly:(\d+)$/.exec(key);
      return assembly?assemblyMap.has(Number(assembly[1])):pieceIds.has(key.split(':')[0])&&!changedPieces.has(key.split(':')[0]);
    }));
    const snapshot=structuredClone(old);delete snapshot.revisions;
    const next={...old,pattern:nextPattern,checked:(old.checked||[]).filter(key=>safeRowKeys.has(key)),checkedAt:keepRows(old.checkedAt),roundNotes:keepRows(old.roundNotes),stitchCounters:keepRows(old.stitchCounters),countChecks:keepRows(old.countChecks),componentProgress:keepPieces(old.componentProgress),finishingChecks,guideChecks,piecePairs:(old.piecePairs||[]).filter(pair=>pieceIds.has(pair.a)&&pieceIds.has(pair.b)&&!changedPieces.has(pair.a)&&!changedPieces.has(pair.b)),workStep:safeRowKeys.has(old.workStep)?old.workStep:null,revisions:[...(old.revisions||[]),{at:typeof platform!=='undefined'?platform.clock.iso():new Date().toISOString(),label:'Before combination remix',state:snapshot}].slice(-20)};
    current=next;persist();render();renderVisualizer(false);setExtras(extras);notify('Project updated from the current combination. Matching progress was kept; changed or removed rounds were reset.');
    return next;
  }
  function applyPreset(preset){
    if(!preset)return;
    if(typeof setDesignMode==='function')setDesignMode('manual');
    const base=$('base-builder'),fantasy=$('fantasy-builder'),role=$('role-builder');
    if(!base||!fantasy||!role)return;
    const requested=E.RETIRED_BASES?.[preset.base]||preset.base;
    base.value=[...base.options].some(option=>option.value===requested)?requested:preset.base;
    if(typeof constrainBuilder==='function')constrainBuilder(true);
    fantasy.value=preset.fantasy||'';
    if(typeof constrainBuilder==='function')constrainBuilder(true);
    role.value=preset.role||'';
    if(typeof updateAccessoryState==='function')updateAccessoryState();
    for(const slot of ['face','head','neck']){
      const select=$('accessory-'+slot+'-builder');
      if(select)select.value=preset.accessories?.[slot]||'';
    }
    if(typeof updateAccessoryState==='function')updateAccessoryState();
    setExtras(preset.extras||{});
    $('builder-status').textContent='Preset loaded. Review the extra layers, then choose Create my pattern.';
    $('combine-lab')?.scrollIntoView({block:'nearest'});
  }
  const presetLabel=preset=>[E.EXPANDED_BASES?.[preset.base]?.name||E.MONSTERS?.[preset.base]?.name||cap(preset.base),preset.fantasy?E.FANTASY_META?.[preset.fantasy]?.name:null,preset.role?E.ROLE_META?.[preset.role]?.name:null].filter(Boolean).join(' · ');
  const PRESETS=[
    {name:'Forest mage',base:'fox',fantasy:'fairy',role:'druid',extras:{head:'flower-pin',finish:'two-tone'}},
    {name:'Dragon chef',base:'cat',fantasy:'dragon',role:'chef',extras:{head:'star-pin',finish:'spots'}},
    {name:'Moon knight',base:'human',fantasy:'angel',role:'knight',extras:{head:'star-pin',finish:'two-tone'}},
    {name:'Travelling bard',base:'mouse',fantasy:null,role:'bard',extras:{head:'feather-pin',finish:'stripes'}},
    {name:'Pocket wizard',base:'bear',fantasy:null,role:'wizard',extras:{feature:'small-horns',finish:'stars'}},
    {name:'Festival pirate',base:'otter',fantasy:null,role:'pirate',extras:{head:'feather-pin',finish:'spots'}},
    {name:'Snowfield explorer',base:'penguin',fantasy:null,role:'explorer',extras:{head:'star-pin',finish:'two-tone'}},
    {name:'Starlit guardian',base:'human',fantasy:'angel',role:'magical-guardian',extras:{feature:'curled-tail',head:'star-pin',finish:'stars'}},
    {name:'Tidecaller',base:'otter',fantasy:'aquatic',role:'druid',extras:{head:'flower-pin',finish:'ombre'}},
    {name:'Ember monk',base:'fox',fantasy:'phoenix',role:'monk',extras:{head:'star-pin',finish:'freckles'}},
    {name:'Honey knight',base:'bee',fantasy:'fairy',role:'paladin',extras:{head:'star-pin',finish:'stripes'}},
    {name:'Lantern keeper',base:'mouse',fantasy:'angel',role:'cleric',prop:{slot:'held',key:'soft-lantern',label:'lantern'},extras:{held:'soft-lantern',head:'moon-pin',finish:'stars'}},
    {name:'Frost ranger',base:'penguin',role:'ranger',extras:{head:'feather-pin',finish:'two-tone'}},
    {name:'Desert rogue',base:'jackalope',role:'rogue',extras:{head:'star-pin',finish:'spots'}},
    {name:'Fan dancer',base:'fox',fantasy:'fairy',role:'monk',prop:{slot:'held',key:'soft-fan',label:'fan'},extras:{held:'soft-fan',head:'flower-pin',finish:'ombre'}},
    {name:'Lute player',base:'raccoon',prop:{slot:'held',key:'soft-lute',label:'lute'},extras:{held:'soft-lute',head:'feather-pin',finish:'stripes'}},
    {name:'Wing scout',base:'cat',role:'ninja',prop:{slot:'back',key:'accent-wings',label:'wing'},extras:{back:'accent-wings',head:'star-pin',finish:'two-tone'}},
    {name:'Pack hiker',base:'bear',prop:{slot:'back',key:'accent-pack',label:'pack'},extras:{back:'accent-pack',head:'star-pin',finish:'spots'}},
    {name:'Quiver scout',base:'deer',prop:{slot:'back',key:'accent-quiver',label:'quiver'},extras:{back:'accent-quiver',head:'feather-pin',finish:'two-tone'}},
    {name:'Cape guardian',base:'human',prop:{slot:'back',key:'accent-cape',label:'cape'},extras:{back:'accent-cape',head:'star-pin',finish:'stars'}}
  ];
  const USER_PRESET_KEY='stitchcraft.combine-presets.v1',MAX_USER_PRESETS=20;
  function userPresets(){
    try{
      const value=JSON.parse(localStorage.getItem(USER_PRESET_KEY)||'[]');
      return Array.isArray(value)?value.filter(preset=>preset&&typeof preset.name==='string'&&preset.base).slice(0,MAX_USER_PRESETS):[];
    }catch{return [];}
  }
  function writeUserPresets(presets){
    try{localStorage.setItem(USER_PRESET_KEY,JSON.stringify(presets.slice(0,MAX_USER_PRESETS)));return true;}catch{return false;}
  }
  function normalizeUserPreset(raw){
    if(!raw||typeof raw!=='object'||Array.isArray(raw))throw Error('A combination preset in this backup is invalid.');
    const name=typeof raw.name==='string'?raw.name.trim():'';
    if(!name||name.length>120)throw Error('A combination preset in this backup has no valid name.');
    if(typeof raw.base!=='string'||!raw.base)throw Error('A combination preset in this backup has no base.');
    const cleanObject=(value,keys)=>value&&typeof value==='object'&&!Array.isArray(value)?Object.fromEntries(keys.filter(key=>value[key]!=null).map(key=>[key,value[key]])):{};
    return {name,base:raw.base,fantasy:typeof raw.fantasy==='string'?raw.fantasy:null,role:typeof raw.role==='string'?raw.role:null,accessories:cleanObject(raw.accessories,['face','head','neck']),extras:cleanObject(raw.extras,['held','back','head','feature','finish','layerColors','heldHand','scale','finishScope']),...(typeof raw.id==='string'&&raw.id?{id:raw.id}:{})};
  }
  function validateUserPresets(presets){
    if(presets==null)return [];
    if(!Array.isArray(presets)||presets.length>MAX_USER_PRESETS)throw Error('A Studio backup contains invalid combination presets.');
    return presets.map(normalizeUserPreset);
  }
  function exportUserPresets(){return userPresets();}
  function importUserPresets(presets){
    const incoming=validateUserPresets(presets),current=userPresets(),next=[...current],names=new Set(current.map(preset=>preset.name.toLowerCase()));
    for(const preset of incoming){if(names.has(preset.name.toLowerCase()))continue;const id=preset.id&&!next.some(entry=>entry.id===preset.id)?preset.id:'user-'+Date.now()+'-'+next.length;next.push({...preset,id});names.add(preset.name.toLowerCase());}
    const limited=next.slice(0,MAX_USER_PRESETS);
    if(!writeUserPresets(limited))throw Error('Combination presets could not be restored in this browser.');
    return limited.length-current.length;
  }
  function newPresetId(){return 'user-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,8);}
  function presetFromBuilder(name,id){
    if(typeof designMode!=='undefined'&&designMode!=='manual')throw Error('Switch to manual controls before saving or updating a combination preset.');
    const spec=selectedClassic();if(!spec)throw Error('Choose a base in the manual builder first.');
    const accessories={face:null,head:null,neck:null};
    for(const slot of ['face','head','neck'])accessories[slot]=$('accessory-'+slot+'-builder')?.value||null;
    return {id,name,base:spec.type,fantasy:spec.fantasy||null,role:spec.role||null,accessories,extras:readExtras()};
  }
  function nameTaken(name,presets,exceptId){
    const normalized=String(name||'').trim().toLowerCase();
    return presets.some(preset=>preset.id!==exceptId&&preset.name.toLowerCase()===normalized)||PRESETS.some(preset=>preset.name.toLowerCase()===normalized);
  }
  function uniqueCopyName(base,presets){
    const names=new Set([...presets.map(preset=>preset.name.toLowerCase()),...PRESETS.map(preset=>preset.name.toLowerCase())]),stem=String(base||'Preset').slice(0,110).trimEnd();
    let name=stem+' copy',n=2;
    while(names.has(name.toLowerCase()))name=(stem+' copy '+n++).slice(0,120);
    return name.slice(0,120);
  }
  function presetText(preset){
    const lines=['StitchCraft combination preset',preset.name,presetLabel(preset)];
    const accessories=Object.entries(preset.accessories||{}).filter(([,key])=>key).map(([slot,key])=>cap(slot)+': '+(E.ACCESSORY_META?.[key]?.name||cap(key)));
    if(accessories.length)lines.push('Accessories: '+accessories.join(' · '));
    for(const slot of SLOTS){const key=preset.extras?.[slot];if(!key)continue;const item=(ITEMS[slot]||[]).find(entry=>entry.key===key);lines.push(SLOT_LABELS[slot]+': '+(item?.name||cap(key)));}
    const finish=FINISHES.find(entry=>entry.key===preset.extras?.finish);
    if(finish&&finish.key!=='none')lines.push('Finish: '+finish.name);
    if(preset.extras?.heldHand==='left')lines.push('Held hand: Left');
    if(preset.extras?.scale)lines.push('Extra-piece scale: '+cap(preset.extras.scale));
    const scope={body:'Body & base pieces',accessories:'Extra layers & accessories'}[preset.extras?.finishScope];
    if(scope)lines.push('Finish area: '+scope);
    const colors=Object.entries(preset.extras?.layerColors||{}).filter(([,value])=>value).map(([slot,value])=>cap(slot)+': '+cap(value));
    if(colors.length)lines.push('Layer colours: '+colors.join(' · '));
    lines.push('Saved in StitchCraft.');
    return lines.join('\n');
  }
  function renameUserPreset(id,name){
    const presets=userPresets(),preset=presets.find(entry=>entry.id===id);
    if(!preset)throw Error('That saved preset no longer exists.');
    const clean=String(name||'').trim();
    if(!clean)throw Error('Enter a preset name.');
    if(clean.length>120)throw Error('Use 120 characters or fewer.');
    if(nameTaken(clean,presets,id))throw Error('A preset with that name already exists.');
    if(!writeUserPresets(presets.map(entry=>entry.id===id?{...entry,name:clean}:entry)))throw Error('Saved presets are unavailable in this browser.');
    return clean;
  }
  function duplicateUserPreset(id){
    const presets=userPresets(),source=presets.find(entry=>entry.id===id);
    if(!source)throw Error('That saved preset no longer exists.');
    if(presets.length>=MAX_USER_PRESETS)throw Error('Saved presets are full. Remove one before duplicating.');
    const copy={...structuredClone(source),id:newPresetId(),name:uniqueCopyName(source.name,presets)};
    if(!writeUserPresets([copy,...presets]))throw Error('Saved presets are unavailable in this browser.');
    return copy;
  }
  function updateUserPreset(id){
    const presets=userPresets(),preset=presets.find(entry=>entry.id===id);
    if(!preset)throw Error('That saved preset no longer exists.');
    const next=presetFromBuilder(preset.name,preset.id);
    if(!writeUserPresets(presets.map(entry=>entry.id===id?next:entry)))throw Error('Saved presets are unavailable in this browser.');
    return next;
  }
  async function copyText(text){
    try{if(navigator.clipboard?.writeText){await navigator.clipboard.writeText(text);notify('Preset copied as text.');return true;}}catch{}
    try{
      const active=document.activeElement,area=document.createElement('textarea');area.value=text;area.setAttribute('readonly','');area.style.position='fixed';area.style.left='-9999px';document.body.append(area);area.select();
      const copied=document.execCommand?.('copy');area.remove();if(active&&typeof active.focus==='function')active.focus();notify(copied?'Preset copied as text.':'Could not copy the preset text.');return Boolean(copied);
    }catch{notify('Could not copy the preset text.');return false;}
  }
  async function copyPresetText(id){
    const preset=userPresets().find(entry=>entry.id===id);
    if(!preset)throw Error('That saved preset no longer exists.');
    return copyText(presetText(preset));
  }
  async function renamePresetDialog(id){
    if(typeof S.dialog!=='function'||typeof S.input!=='function')return false;
    const preset=userPresets().find(entry=>entry.id===id);if(!preset)throw Error('That saved preset no longer exists.');
    const {answer,data}=await S.dialog('Rename saved preset',S.input('Preset name','presetName',preset.name)+'<p class="hint">The new name is saved in this browser and included in your next full backup.</p>');
    if(answer!=='save')return false;
    const name=renameUserPreset(id,data.get('presetName'));notify('Preset renamed.');return name;
  }
  async function updatePresetDialog(id){
    if(typeof S.dialog!=='function')return false;
    if(typeof designMode!=='undefined'&&designMode!=='manual')throw Error('Switch to manual controls before updating a saved preset.');
    const preset=userPresets().find(entry=>entry.id===id);if(!preset)throw Error('That saved preset no longer exists.');
    const {answer}=await S.dialog('Update saved preset?','<p>Replace <strong>'+esc(preset.name)+'</strong> with the current manual base, trait, outfit, accessories, extra layers, colours and finish?</p>',[['Update preset','save'],['Cancel','cancel']]);
    if(answer!=='save')return false;
    const next=updateUserPreset(id);notify('Saved preset updated from the current combination.');return next.name;
  }
  async function saveCurrentPreset(){
    if(typeof S.dialog!=='function'||typeof S.input!=='function')return;
    if(typeof designMode!=='undefined'&&designMode!=='manual'){notify('Switch to manual controls before saving a combination preset.');return;}
    const spec=selectedClassic();if(!spec)return;
    const {answer,data}=await S.dialog('Save combination preset',S.input('Preset name','presetName','My combination')+'<p class="hint">The current base, trait, outfit, accessories, extra layers, colours and finish area will be saved in this browser.</p>');
    if(answer!=='save')return;
    const name=String(data.get('presetName')||'').trim();if(!name){notify('Enter a preset name.');return;}
    if(name.length>120){notify('Use 120 characters or fewer.');return;}
    const presets=userPresets();if(nameTaken(name,presets)){notify('A preset with that name already exists.');return;}
    if(presets.length>=MAX_USER_PRESETS){notify('Saved presets are full. Remove one before saving another.');return;}
    if(!writeUserPresets([presetFromBuilder(name,newPresetId()),...presets])){notify('Saved presets are unavailable in this browser.');return;}
    updateExtrasUI();notify('Combination preset saved in this browser.');
  }
  function removeUserPreset(id){
    if(!writeUserPresets(userPresets().filter(preset=>preset.id!==id))){notify('Saved presets are unavailable in this browser.');return false;}
    return true;
  }
  function openPresets(focusName=''){
    const dialog=document.createElement('dialog');dialog.className='combine-preset-dialog';dialog.setAttribute('aria-label','Combination presets');
    const custom=userPresets(),all=[...custom.map(preset=>({preset,user:true})),...PRESETS.map(preset=>({preset,user:false}))],full=custom.length>=MAX_USER_PRESETS,canUpdate=typeof designMode==='undefined'||designMode==='manual';
    const action=(preset,key,label,extra='')=>`<button type="button" class="quiet" data-${key}-preset="${esc(preset.id)}" aria-label="${esc(label+' '+preset.name)}" ${extra}>${esc(label)}</button>`;
    const capacity=custom.length+' of '+MAX_USER_PRESETS+' saved presets.'+(full?' Remove one to make room.':'');
    dialog.innerHTML=`<div class="dialog-heading"><h2>Combination presets</h2><button type="button" class="quiet" id="combine-preset-close">Close</button></div><p class="hint">Each preset loads a compatible base, trait, outfit and extra layer into the manual builder. Review it before creating the pattern. ${capacity}</p><div class="combine-preset-grid">${all.map(({preset,user},index)=>`<div class="combine-preset-wrap"><button type="button" class="st-card combine-preset" data-preset="${index}"><strong>${esc(preset.name)}</strong><span>${esc(presetLabel(preset))}</span>${user?'<small>Saved preset</small>':''}</button>${user?`<div class="combine-preset-actions">${action(preset,'rename','Rename')}${action(preset,'duplicate','Duplicate',full?'disabled title="Saved presets are full. Remove one before duplicating."':'')}${action(preset,'update','Update',canUpdate?'':'disabled title="Switch to manual controls before updating a saved preset."')}${action(preset,'copy','Copy as text')}${action(preset,'delete','Remove')}</div>`:''}</div>`).join('')}</div>`;
    document.body.append(dialog);
    dialog.querySelector('#combine-preset-close').onclick=()=>dialog.close();
    const reopen=focusName=>{if(dialog.open)dialog.close();dialog.remove();openPresets(focusName);};
    dialog.addEventListener('click',event=>{
      const rename=event.target.closest('[data-rename-preset]');
      if(rename){renamePresetDialog(rename.dataset.renamePreset).then(name=>{if(name)reopen(name);}).catch(error=>notify(error.message||String(error)));return;}
      const duplicate=event.target.closest('[data-duplicate-preset]');
      if(duplicate){try{const copy=duplicateUserPreset(duplicate.dataset.duplicatePreset);updateExtrasUI();reopen(copy.name);}catch(error){notify(error.message||String(error));}return;}
      const update=event.target.closest('[data-update-preset]');
      if(update){updatePresetDialog(update.dataset.updatePreset).then(name=>{if(name)reopen(name);}).catch(error=>notify(error.message||String(error)));return;}
      const copy=event.target.closest('[data-copy-preset]');
      if(copy){copyPresetText(copy.dataset.copyPreset).catch(error=>notify(error.message||String(error)));return;}
      const remove=event.target.closest('[data-delete-preset]');
      if(remove){if(removeUserPreset(remove.dataset.deletePreset)){updateExtrasUI();reopen();}return;}
      const button=event.target.closest('[data-preset]');if(!button)return;applyPreset(all[Number(button.dataset.preset)]?.preset);dialog.close();
    });
    dialog.onclose=()=>dialog.remove();dialog.showModal();
    if(focusName)setTimeout(()=>{const card=[...dialog.querySelectorAll('.combine-preset-wrap')].find(wrap=>wrap.textContent.includes(focusName)),target=card?.querySelector('.combine-preset')||dialog.querySelector('.combine-preset');target?.focus();},0);
  }
  function choose(list){return list[Math.floor(Math.random()*list.length)];}
  function rerollExtras(){
    const spec=selectedClassic();if(!spec)return;
    const accessories={};for(const slot of ['face','head','neck'])accessories[slot]=$('accessory-'+slot+'-builder')?.value||null;
    const ctx={spec:{...spec,accessories:Object.values(accessories).filter(Boolean)},pattern:null,ids:new Set(),construction:construction()};
    const extras={...readExtras()};delete extras.heldHand;delete extras.scale;delete extras.finishScope;
    for(const slot of SLOTS){const choices=[null,...ITEMS[slot].filter(item=>statusFor(item,slot,ctx).status!=='unavailable').map(item=>item.key)];extras[slot]=choose(choices);}
    const finishes=FINISHES.filter(entry=>entry.key!=='none');extras.finish=choose(finishes).key;
    setExtras(extras);
    $('builder-status').textContent='Extra layers rerolled; the base, trait and outfit stayed fixed.';
  }
  function surprise(){
    const bases=(E.catalogBaseKeys?E.catalogBaseKeys():Object.keys(E.BASES)).filter(base=>!E.STANDALONE.includes(base));
    const base=choose(bases),fantasies=[null,...(E.catalogFantasies?.(base)||E.allowedFantasies(base))],fantasy=choose(fantasies),roles=[null,...E.allowedRoles(base,fantasy)],role=choose(roles);
    const spec={type:base,fantasy,role,accessories:[]};
    const accessories={face:null,head:null,neck:null};
    for(const slot of ['face','head','neck']){
      const choices=[null,...E.allowedAccessories(spec,slot)];accessories[slot]=choose(choices);
      if(accessories[slot])spec.accessories.push(accessories[slot]);
    }
    const extras={};
    const ctx={spec,pattern:null,ids:new Set(),construction:construction()};
    for(const slot of SLOTS){
      const choices=[null,...ITEMS[slot].filter(item=>statusFor(item,slot,ctx).status!=='unavailable').map(item=>item.key)];
      if(choices.length>1)extras[slot]=choose(choices);
    }
    const finishes=FINISHES.filter(entry=>entry.key!=='none');if(finishes.length)extras.finish=choose(finishes).key;
    applyPreset({base,fantasy,role,accessories,extras});
    $('builder-status').textContent='Surprise combination loaded. Review it, then choose Create my pattern.';
  }
  function inject(){
    if($('combine-lab'))return;
    const anchor=document.querySelector('.accessory-builder');if(!anchor)return;
    const section=document.createElement('section');section.id='combine-lab';section.className='combine-lab';
    section.innerHTML=`<div class="combine-heading"><div><h3>Extra combination layers</h3><p class="hint">Add an independent held, back, head or feature piece, or a finish, without changing the base, trait or outfit. Extra pieces are appended to the generated pattern with their own assembly notes.</p></div><span class="combine-badge">OPTIONAL</span></div><p id="combine-switch-note" class="hint" hidden>Extra layers need manual controls. <button type="button" class="quiet" id="combine-switch-manual">Switch to manual controls</button></p><div class="combine-grid">${SLOTS.map(slot=>`<label>${SLOT_LABELS[slot]}<select id="combine-${slot}"><option value="">None</option>${ITEMS[slot].map(item=>`<option value="${item.key}">${esc(item.name)} — ${esc(item.desc)}</option>`).join('')}</select></label>`).join('')}<label>Finish<select id="combine-finish">${FINISHES.map(item=>`<option value="${item.key}">${esc(item.name)}</option>`).join('')}</select></label><label>Finish area<select id="combine-finish-scope"><option value="all">Whole project</option><option value="body">Body & base pieces</option><option value="accessories">Extra layers & accessories</option></select></label></div><details class="combine-options"><summary>Layer colours, hand & scale</summary><p class="hint">Auto keeps the existing accent plan. The scale setting changes only the extra pieces; the base pattern keeps its own size and gauge.</p><div class="combine-grid">${SLOTS.map(slot=>`<label>${SLOT_LABELS[slot]} colour<select id="combine-color-${slot}">${LAYER_COLORS.map(value=>`<option value="${Array.isArray(value)?value[0]:value}">${Array.isArray(value)?value[1]:esc(value)}</option>`).join('')}</select></label>`).join('')}<label>Finish colour<select id="combine-color-finish">${LAYER_COLORS.map(value=>`<option value="${Array.isArray(value)?value[0]:value}">${Array.isArray(value)?value[1]:esc(value)}</option>`).join('')}</select></label><label>Held hand<select id="combine-hand"><option value="right">Right hand</option><option value="left">Left hand</option></select></label><label>Extra scale<select id="combine-scale"><option value="auto">Auto from pattern size</option><option value="small">Small · 85%</option><option value="large">Large · 118%</option></select></label></div></details><p id="combine-status" role="status" class="hint">Extra layers apply to manual combinations.</p><div class="st-actions"><button type="button" class="quiet" id="combine-surprise">Surprise combination</button><button type="button" class="quiet" id="combine-reroll">Reroll extras</button><button type="button" class="quiet" id="combine-presets">Preset gallery</button><button type="button" class="quiet" id="combine-save-preset">Save preset</button><button type="button" class="quiet" id="combine-remix" disabled>Update current project</button></div>`;
    anchor.after(section);
    for(const slot of SLOTS)$('combine-'+slot).addEventListener('change',()=>{updateExtrasUI();});
    $('combine-finish').addEventListener('change',updateExtrasUI);
    $('combine-finish-scope').addEventListener('change',updateExtrasUI);
    $('combine-color-finish').addEventListener('change',updateExtrasUI);
    $('combine-switch-manual').onclick=()=>{const mode=$('design-mode');if(!mode)return;mode.value='manual';mode.dispatchEvent(new Event('change',{bubbles:true}));};
    for(const slot of SLOTS)$('combine-color-'+slot).addEventListener('change',updateExtrasUI);
    for(const id of ['combine-hand','combine-scale'])$(id).addEventListener('change',updateExtrasUI);
    $('combine-surprise').onclick=surprise;
    $('combine-reroll').onclick=rerollExtras;
    $('combine-presets').onclick=openPresets;
    $('combine-save-preset').onclick=()=>saveCurrentPreset().catch(error=>notify(error.message||String(error)));
    $('combine-remix').onclick=()=>{try{remixCurrent();}catch(error){notify(error.message||String(error));}};
    $('generator')?.addEventListener('submit',()=>{state.pendingExtras=typeof designMode!=='undefined'&&designMode==='manual'?readExtras():{};},true);
    const mode=$('design-mode');mode?.addEventListener('change',updateExtrasUI);
    for(const radio of document.querySelectorAll('[name=construction]'))radio.addEventListener('change',updateExtrasUI);
    for(const id of ['base-builder','fantasy-builder','role-builder'])$(id)?.addEventListener('change',updateExtrasUI);
    for(const slot of ['face','head','neck'])$('accessory-'+slot+'-builder')?.addEventListener('change',updateExtrasUI);
    updateExtrasUI();
  }
  const baseCreate=createPattern;
  createPattern=function(prompt,opts=options(),sourceInput=prompt){
    const extras=state.pendingExtras||{};
    state.pendingExtras=null;
    const result=baseCreate(prompt,opts,sourceInput);
    if(hasExtras(extras)&&current?.pattern){
      const backup=structuredClone(current.pattern);
      try{augment(current.pattern,extras);persist();render();setExtras(extras);notify('Extra combination layers added to the generated pattern.');}
      catch(error){current.pattern=backup;persist();render();setExtras({});notify('The base pattern was created, but the extra layer could not be added: '+error.message);}
    }
    return result;
  };
  const baseSync=typeof syncBuilderFromSpec==='function'?syncBuilderFromSpec:null;
  if(baseSync)syncBuilderFromSpec=function(spec){baseSync(spec);setExtras(spec?.extras||{});};
  const baseRender=typeof render==='function'?render:null;
  if(baseRender)render=function(){baseRender();renderManifest();};
  inject();
  setExtras(current?.pattern?.spec?.extras||{});
  S.combineLab={items:ITEMS,finishes:FINISHES,presets:PRESETS,presetLabel,presetText,renameUserPreset,duplicateUserPreset,updateUserPreset,augment,statusFor,setExtras,readExtras,remixCurrent,canRemix,renderManifest,combinationPieces,copyAllLayers,occupancyFor,exportUserPresets,validateUserPresets,importUserPresets};
})();
