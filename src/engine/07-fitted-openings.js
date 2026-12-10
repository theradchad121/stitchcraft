function crownFeaturePlan(spec,pieces,rimCount){
 const sides={left:[],right:[]},central=[],outsideParts=[];
 for(const piece of pieces){
  const id=piece.id,index=Number(id.match(/(\d+)$/)?.[1]||0),sideFeature=/(ear|horn|antler|ossicone|antenna|eye-stalk|eye-bump|axolotl-gill)/.test(id);
  if(sideFeature&&index){const side=id.startsWith('axolotl-gill')?(index<=3?'left':'right'):(index%2?'left':'right');sides[side].push({id,width:featureContactSpan(piece),ear:/^ear\d+$/.test(id)});}
  if(['unicorn-horn','comb','crest','dorsal-crest1','crown-crest','back-spike1','emu-plume','crescent-crest'].includes(id))central.push(piece);
 }
 const openings=[],chooseSide=(side,label)=>{const candidates=[...sides[side]].sort((a,b)=>(Number(a.ear)-Number(b.ear))||(b.width-a.width));if(!candidates.length)return;if(central.length&&candidates.every(item=>item.ear)){outsideParts.push(...candidates.map(item=>item.id));return;}const chosen=candidates[0];outsideParts.push(...candidates.slice(1).map(item=>item.id));openings.push({label,width:chosen.width,parts:[chosen.id],priority:chosen.ear?1:2});};
 chooseSide('left','left crown-feature opening');
 if(central.length){const ranked=[...central].sort((a,b)=>featureContactSpan(b)-featureContactSpan(a)),chosen=ranked[0];outsideParts.push(...ranked.slice(1).map(piece=>piece.id));openings.push({label:'center crown-feature opening',width:featureContactSpan(chosen),parts:[chosen.id],priority:3});}
 chooseSide('right','right crown-feature opening');
 if(!openings.length)return null;
 const required=()=>openings.reduce((sum,item)=>sum+item.width,0)+openings.length+1;
 while(required()>rimCount&&openings.length>1){const minimumPriority=Math.min(...openings.map(item=>item.priority)),removed=openings.filter(item=>item.priority===minimumPriority);for(const item of removed)outsideParts.push(...item.parts);for(let i=openings.length-1;i>=0;i--)if(openings[i].priority===minimumPriority)openings.splice(i,1);}
 if(required()>rimCount)return null;
 const remaining=rimCount-openings.reduce((sum,item)=>sum+item.width,0),segments=Array(openings.length+1).fill(Math.floor(remaining/(openings.length+1)));
 for(let i=0;i<remaining%segments.length;i++)segments[i]++;
 return {kind:'crown-openings',rimCount,segments,openings:openings.map(({priority,...item})=>item),outsideParts};
}
function openingRound(plan){
 const phrases=[];for(let i=0;i<plan.openings.length;i++){if(plan.segments[i])phrases.push('sc in next '+plan.segments[i]+' sts');const opening=plan.openings[i];phrases.push('ch '+opening.width+', skip '+opening.width+' sts for the '+opening.label);}if(plan.segments.at(-1))phrases.push('sc in next '+plan.segments.at(-1)+' sts');
 return {text:'Create the fitted openings: '+phrases.join('; ')+'.',count:plan.rimCount,consume:plan.rimCount,openingPlan:{segments:[...plan.segments],openings:plan.openings.map(item=>({label:item.label,width:item.width,parts:[...item.parts]}))}};
}
function openingFrameRound(plan){
 const phrases=[];for(let i=0;i<plan.openings.length;i++){if(plan.segments[i])phrases.push('sc in next '+plan.segments[i]+' sts');const opening=plan.openings[i];phrases.push('sc in each of the '+opening.width+' chains across the '+opening.label);}if(plan.segments.at(-1))phrases.push('sc in next '+plan.segments.at(-1)+' sts');
 return {text:'Frame the openings: '+phrases.join('; ')+'. Do not chain or skip again.',count:plan.rimCount,consume:plan.rimCount,ops:{sc:plan.rimCount,inc:0,dec:0,repeats:1},openingFrame:{segments:[...plan.segments],openings:plan.openings.map(item=>({label:item.label,width:item.width,parts:[...item.parts]}))}};
}
function addCrownOpeningRows(piece,plan){
 const opening=openingRound(plan),frame=openingFrameRound(plan),reinforce={...roundLine(plan.rimCount,0,0,1,plan.rimCount),text:'Sc once in every stitch around to reinforce the framed opening edges.'},firstNumber=piece.rows.length+1;
 piece.rows.push(opening,frame,reinforce);piece.rows=piece.rows.map((row,index)=>({...row,number:index+1}));piece.endCount=plan.rimCount;piece.fitPlan={...plan,openingRounds:[firstNumber],framingRound:firstNumber+1,reinforcementRound:firstNumber+2};piece.note+=' The final rounds create one measured opening row, work directly into its chain bridges, and reinforce the framed edges.';return piece;
}
