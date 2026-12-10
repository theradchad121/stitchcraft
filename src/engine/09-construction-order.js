function prepareConstructionOrder(p){
 if(p.constructionOrderVersion===1)return p;
 const parts=new Map(p.pieces.map(x=>[x.id,x])), attachments=p.attachments||[], children=id=>attachments.filter(a=>a.host===id), ordered=[], visiting=new Set(), seen=new Set();
 function visit(id){if(seen.has(id))return;if(visiting.has(id))throw Error('Circular assembly dependency.');visiting.add(id);for(const a of children(id))visit(a.part);visiting.delete(id);seen.add(id);ordered.push(parts.get(id));}
 for(const piece of p.pieces)visit(piece.id);
 const rewrite=text=>String(text||'').replace('Keep the final rim open and its loop live.','Fasten off; leave the final rim open.').replace('Keep all ', 'Keep all ').replace('rim stitches open and the final loop live.','rim stitches open, but fasten off the working yarn.').replace('Keep the final loop live and flatten','Fasten off and flatten').replace('Keep the final loop live for assembly. Use it for the hook join described later,','Fasten off and mark the attachment edge. Rejoin yarn for the hook join described later,').replace('Keep the final loop on a locking marker and leave the body unstuffed','Fasten off, leaving a long closing tail and the final ring open; leave the body unstuffed').replace('Align the two open rims with the component loop live.','Align the two open rims; rejoin yarn at the first matched pair.');
 p.assembly=p.assembly.map(rewrite);
 const plan=[];
 for(const part of ordered){
  part.finish=rewrite(part.finish);
  const incoming=children(part.id), during=incoming.filter(a=>a.joinTiming==='during-host-round').sort((a,b)=>a.hostRound-b.hostRound||a.hostOffset-b.hostOffset), after=incoming.filter(a=>a.joinTiming!=='during-host-round').sort((a,b)=>Number(a.interface==='matched-rim')-Number(b.interface==='matched-rim'));
  const openHost=after.some(a=>a.method==='crochet-join'&&a.joinTiming==='before-host-stuffing');
  const make='Make '+part.name+'. '+(during.length?'Attach prepared parts as you work: '+during.map(a=>parts.get(a.part).name+' at round '+a.hostRound+', stitches '+a.hostOffset+'–'+(a.hostOffset+a.span-1)).join('; ')+'. Use the working body yarn and follow the JOIN AS YOU GO cues; do not make these joins again later. ':'')+(openHost?'Leave this host open and unstuffed for the joins immediately below. ':'')+'Fasten off before setting this part aside; an open rim does not need a live loop.';
  plan.push({kind:'make',part:part.id,text:make});
  const fitted=incoming.map(a=>parts.get(a.part)).filter(x=>x.fitPlan?.kind==='crown-openings');
  if(fitted.length)plan.push({kind:'fit',part:part.id,text:'Before attaching features to '+part.name+', dry-fit '+fitted.map(x=>x.name).join(', ')+'. Align the named feature openings and pass only the specified bases through them; keep all rims accessible. Follow the accessory fit notes.'});
  const local=fitted.length?[plan.at(-1).text]:[];
  for(const a of after){
   const child=parts.get(a.part), detail=a.interface==='matched-rim'?'Match all '+a.span+' rim stitch pairs one-for-one.':a.interface==='folded-base'?'Catch both folded component layers at all '+a.span+' base positions.':a.interface==='split-band'?'Overlap exactly two band-end stitches and secure all '+a.span+' fitted positions.':'Secure all '+a.span+' planned '+(a.interface==='open-rim'?'open-rim stitches':'attachment positions')+'.';
   const rejoin=a.method==='crochet-join'?'Use the yarn specified for '+part.name+'. At the first marked '+(a.interface==='matched-rim'?'matched rim pair':'host and component position')+', insert the hook through both attachment layers, draw up a loop of a fresh strand, and leave a tail to secure. This setup loop is not an extra stitch. Work one relaxed slip stitch at each planned position; fasten off after the join and secure both ends with the hook. ':'Use the reserved sewing tail, or a fresh strand matching '+child.name+', and secure both ends. ';
   const text='Attach '+child.name+' to '+part.name+': '+a.placement+'. Use the component’s '+(a.partEdge==='start'?'foundation':'final')+' attachment edge. '+detail+' '+(a.method==='crochet-join'&&a.interface!=='matched-rim'?'Keep the host open and unstuffed; reach its stitch loops from inside. ':'')+rejoin+(a.interface==='matched-rim'?'Add final stuffing before closing the last few matched pairs. ':'');
   plan.push({kind:'attach',part:a.part,host:a.host,text});local.push(text);
  }
  if(openHost){
   // Delay closure as well as stuffing; fastening off alone does not close a ring.
   const finish=part.finish;
   part.finish='Fasten off now, leaving a long tail; keep the final opening accessible and do not stuff or draw it closed yet. '+local.join(' ')+(part.stuffing==='none'?' Leave this part unstuffed.':' After these joins, add the stated stuffing.')+' Then follow this finishing direction: '+finish;
   for(const row of part.rows)if(row.before&&/stuff/i.test(row.before)&&!/JOIN AS YOU GO/.test(row.before))row.before='Defer stuffing until the smaller parts have been attached; keep the host opening accessible.';
  }else if(local.length)part.finish+=' Before moving to the next component: '+local.join(' ');
  if(openHost)plan.push({kind:'finish',part:part.id,text:'Finish '+part.name+' after its smaller parts are attached. '+(part.stuffing==='none'?'Leave it unstuffed.':'Add the specified stuffing now.')+' Keep any rim needed for its parent join open; close only an opening explicitly marked for closure.'});
 }
 p.pieces=ordered;p.makeOrder=plan;p.constructionOrderVersion=1;
 p.notes.push('Work in the numbered Make and attach order. Separate pieces are fastened off, so only the piece currently being crocheted needs working yarn. Keep attachment rims open, not live. A later hook join starts with a fresh strand; joins inside a body round use the body yarn. Assembly details at the end are references, not a second set of joins.');
 return p;
}

