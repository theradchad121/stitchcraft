function recipe(s){const f=[(MONSTERS[s.type]?.name||EXPANDED_BASES[s.type]?.name||cap(s.type))+' base'];if(MONSTERS[s.type])f.push(MONSTERS[s.type].features);if(EXPANDED_BASES[s.type])f.push(EXPANDED_BASES[s.type].features);if(s.fantasy)f.push(FANTASY_META[s.fantasy].summary);if(s.role)f.push(ROLE_META[s.role].summary);for(const key of s.accessories||[])f.push(ACCESSORY_META[key].summary);if(s.colorTarget)f.push(s.accent+' '+s.colorTarget);return f;}
function positive(v,min,max,label){const n=Number(v);if(!Number.isFinite(n)||n<min||n>max)throw Error(label+' must be between '+min+' and '+max+'.');return n;}
function roundLine(sc,inc,dec,repeats,prev,stagger=false){
 const input=(sc+inc+dec*2)*repeats,output=(sc+inc*2+dec)*repeats;if(input!==prev)throw Error('Internal stitch-consumption mismatch.');
 const parts=[];if(sc)parts.push('sc in next '+sc+' '+(sc===1?'st':'sts'));if(inc)parts.push(inc===1?'inc':inc+' inc');if(dec)parts.push(dec===1?'dec':dec+' dec');
 const change=inc===1&&!dec?'inc':dec===1&&!inc?'dec':null,useStagger=Boolean(stagger&&change&&repeats>1&&sc>=2&&sc%2===0);let text;
 if(useStagger){const half=sc/2,middle=[];if(half)middle.push('sc in next '+half+' '+(half===1?'st':'sts'));middle.push(change);text=middle.join(', ')+', ('+(sc?'sc in next '+sc+' sts, ':'')+change+') × '+(repeats-1)+(half?', sc in next '+half+' '+(half===1?'st':'sts'):'')+'.';}
 else text=repeats>1?'('+parts.join(', ')+') × '+repeats+'.':parts.join(', ')+'.';
 return {text,count:output,consume:input,ops:{sc,inc,dec,repeats},staggered:useStagger};
}
function transitionRound(prev,next,stagger=false){
 if(!Number.isInteger(prev)||!Number.isInteger(next)||prev<3||next<3||prev===next)throw Error('Invalid round transition.');
 const growing=next>prev,changes=Math.abs(next-prev),sc=growing?prev-changes:prev-2*changes;if(changes<1||sc<0||(growing&&changes>prev))throw Error('Round transition changes too many stitches at once.');
 if(changes>1&&sc%changes===0)return roundLine(sc/changes,growing?1:0,growing?0:1,changes,prev,stagger);
 const segments=Array(changes).fill(Math.floor(sc/changes));for(let i=0;i<sc%changes;i++)segments[i]++;
 let prefix=0,suffix=0;if(stagger&&segments[0]>=2){prefix=Math.floor(segments[0]/2);suffix=segments[0]-prefix;segments[0]=0;}
 const phrases=[],scPhrase=n=>n&&phrases.push('sc in next '+n+' '+(n===1?'st':'sts')),changePhrase=()=>phrases.push(growing?'inc':'dec');scPhrase(prefix);
 for(let i=0;i<segments.length;i++){scPhrase(segments[i]);changePhrase();}scPhrase(suffix);
 return {text:phrases.join(', ')+'.',count:next,consume:prev,ops:{sc,inc:growing?changes:0,dec:growing?0:changes,repeats:1},shapePlan:{kind:growing?'increase':'decrease',changes,segments:[...segments],prefix,suffix},staggered:Boolean(prefix||suffix)};
}
function makePiece(id,name,max,straight,o={}){
 const startCount=o.startCount??6,endCount=o.endCount??(o.close===false?max:6),closed=o.close!==false,startOpen=Boolean(o.startOpen??false),edge=o.edge||(closed?'close':'fold');
 if(!Number.isInteger(max)||max<3||!Number.isInteger(startCount)||startCount<3||startCount>max||!Number.isInteger(endCount)||endCount<3||endCount>max||!Number.isInteger(straight)||straight<0||edge==='fold'&&endCount%2)throw Error('Invalid component dimensions.');
 const rows=[startOpen?{text:'Ch '+startCount+'. Join with a slip stitch without twisting, then sc once in each chain to form an open '+startCount+'-stitch foundation ring.',count:startCount,consume:0,seed:true,foundationRing:startCount}:{text:'Work '+startCount+' sc into a magic ring. Pull ring closed.',count:startCount,consume:0,seed:true}];
 let current=startCount,shapeIndex=0;while(current<max){for(let gap=0;gap<(o.growthGap||0);gap++)rows.push(roundLine(current,0,0,1,current));const change=Math.min(6,max-current,current),next=current+change;rows.push(transitionRound(current,next,shapeIndex++%2===1||change===6));current=next;}
 for(let n=0;n<straight;n++)rows.push(roundLine(max,0,0,1,max));
 current=max;while(current>endCount){const change=Math.min(6,current-endCount,Math.floor(current/2)),next=current-change;rows.push(transitionRound(current,next,shapeIndex++%2===1||change===6));current=next;}
 const finish=closed?'Fasten off with a long sewing tail. Thread it through the front loops of the final '+endCount+' stitches, pull closed, and secure.':edge==='open'?'Fasten off with a long sewing tail. Leave the '+endCount+'-stitch rim open; do not flatten or close it.':edge==='flat'?'Slip stitch into the next stitch to smooth the edge, then fasten off with a long sewing tail. Keep this piece flat.':'Fasten off with a long sewing tail. Flatten the opening and whipstitch its '+endCount/2+' pairs of opposing stitches together. Keep the tail for assembly.';
 return {id,name,color:o.color||'main',mode:'round',rows:rows.map((r,i)=>({...r,number:i+1})),max,startCount,endCount,startOpen,closed,edge,stuffing:o.stuffing||'none',note:o.note||'Work in a continuous spiral. Mark the first stitch of every round. Do not join or turn.',finish,attachmentSpec:o.attachment||null};
}
function makeRectangle(id,name,width,height,color,attachment=null){
 if(!Number.isInteger(width)||width<2||!Number.isInteger(height)||height<1)throw Error('Invalid rectangle dimensions.');
 const rows=[{number:1,seed:true,foundation:width+1,text:'Ch '+(width+1)+'. Starting in the second chain from the hook, sc in each chain across. The skipped chain does not count as a stitch.',count:width,consume:0}];
 for(let n=2;n<=height;n++)rows.push({...roundLine(width,0,0,1,width),number:n,text:'Ch 1, turn. Sc in each stitch across. Turning chain does not count as a stitch.'});
 return {id,name,color,mode:'row',rows,max:width,startCount:width,endCount:width,startOpen:false,closed:false,edge:'flat',stuffing:'none',note:'Work back and forth in rows. Turning chains never count as stitches.',finish:'Fasten off, leaving a long sewing tail. Keep flat for assembly.',attachmentSpec:attachment};
}
function makeShapedRows(id,name,widths,color,attachment=null){
 if(!Array.isArray(widths)||!widths.length||widths.some(width=>!Number.isInteger(width)||width<2)||widths.some((width,index)=>index&&Math.abs(width-widths[index-1])>2))throw Error('Invalid shaped-row dimensions.');
 const rows=[{number:1,seed:true,foundation:widths[0]+1,text:'Ch '+(widths[0]+1)+'. Starting in the second chain from the hook, sc in each chain across. The skipped chain does not count as a stitch.',count:widths[0],consume:0}];
 for(let i=1;i<widths.length;i++){const prev=widths[i-1],next=widths[i],delta=next-prev,inc=Math.max(0,delta),dec=Math.max(0,-delta),sc=delta>=0?prev-inc:prev-2*dec;if(sc<0)throw Error('Invalid shaped-row transition.');let text='Ch 1, turn. ';
  if(!delta)text+='Sc in each stitch across.';
  else if(inc===2)text+='Inc in the first stitch'+(sc?', sc in the next '+sc+' '+(sc===1?'st':'sts'):'')+', inc in the last stitch.';
  else if(inc===1)text+=i%2?'Inc in the first stitch, then sc across the remaining stitches.':'Sc across to the last stitch, then inc in the last stitch.';
  else if(dec===2)text+='Dec over the first 2 stitches'+(sc?', sc in the next '+sc+' '+(sc===1?'st':'sts'):'')+', dec over the last 2 stitches.';
  else text+=i%2?'Dec over the first 2 stitches, then sc across.':'Sc across to the final 2 stitches, then dec.';
  rows.push({number:i+1,text,count:next,consume:prev,ops:{sc,inc,dec,repeats:1},rowShape:{change:delta,edge:Math.abs(delta)===2?'both':i%2?'start':'end'}});
 }
 return {id,name,color,mode:'row',rows,max:Math.max(...widths),startCount:widths[0],endCount:widths.at(-1),startOpen:false,closed:false,edge:'flat',stuffing:'none',shaped:true,note:'Work back and forth in shaped rows. Turning chains never count as stitches; keep both edges relaxed and even.',finish:'Fasten off, leaving a long tail for the planned edge attachment. Block the piece flat without stretching it.',attachmentSpec:attachment};
}
function convert(text,terms){return terms==='UK'?text.replace(/\bsc\b/gi,m=>m==='Sc'?'Dc':'dc'):text;}
function edgeCount(piece,edge='end'){return edge==='start'?piece.rows[0].count:piece.rows.at(-1).count;}
function edgeIsOpen(piece,edge='end'){return edge==='start'?Boolean(piece.startOpen):piece.edge==='open';}
function attachmentEdgeCapacity(piece,edge='end'){
 const count=edgeCount(piece,edge);if(edge==='start'||piece.edge==='open'||piece.edge==='flat')return count;if(piece.edge==='fold')return count/2;
 return Math.max(2,Math.min(6,count));
}
function naturalAttachmentSpan(piece,edge='end'){
 const count=edgeCount(piece,edge);if(edge==='start'||piece.edge==='open')return count;if(piece.edge==='fold')return count/2;
 return Math.max(2,Math.min(6,count));
}
function featureContactSpan(piece){const edge=piece.attachmentSpec?.partEdge||'end';return attachmentEdgeCapacity(piece,edge);}
