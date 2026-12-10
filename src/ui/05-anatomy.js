function diagramSVG(pattern,selected=''){
 const pieces=pattern.pieces,attachments=pattern.attachments||[],depth=id=>{let n=0,seen=new Set();while(id!=='body'&&!seen.has(id)){seen.add(id);const a=attachments.find(a=>a.part===id);if(!a)break;id=a.host;n++;}return n;},levels=new Map();for(const p of pieces){const d=depth(p.id);if(!levels.has(d))levels.set(d,[]);levels.get(d).push(p);}
 const pos=new Map();let y=50;for(const [d,list]of [...levels].sort((a,b)=>a[0]-b[0])){list.forEach((p,i)=>pos.set(p.id,{x:list.length===1?300:85+(i%4)*145,y:y+Math.floor(i/4)*100}));y+=Math.ceil(list.length/4)*100+50;}
 const lines=attachments.map((a,i)=>{const p=pos.get(a.part),h=pos.get(a.host);return p&&h?'<path d="M'+h.x+' '+(h.y+22)+' L'+p.x+' '+(p.y-22)+'" stroke="'+(selected===a.part?'#654878':'#c1b2c7')+'" stroke-width="'+(selected===a.part?4:1.5)+'" fill="none"/>':'';}).join('');
 const nodes=pieces.map(p=>{const xy=pos.get(p.id),n=attachments.findIndex(a=>a.part===p.id)+1,label=(n?n+'. ':'')+p.name;return '<g><rect x="'+(xy.x-66)+'" y="'+(xy.y-22)+'" width="132" height="44" rx="14" fill="'+colorHex(p.color)+'" fill-opacity=".2" stroke="'+(selected===p.id?'#654878':'#9985a5')+'"/><text x="'+xy.x+'" y="'+(xy.y-1)+'" text-anchor="middle">'+esc(label.length>19?label.slice(0,18)+'…':label)+'</text><text x="'+xy.x+'" y="'+(xy.y+14)+'" text-anchor="middle" font-size="10">'+p.rows.length+' '+(p.mode==='row'?'rows':'rounds')+'</text></g>';}).join('');
 return '<svg class="attachment-diagram" viewBox="0 0 610 '+y+'" role="img" aria-label="Exploded component connection map. Numbered parts connect to their attachment hosts; exact placements appear in the list below.">'+lines+nodes+'</svg>';
}
function attachmentList(pattern,selected=''){return '<ol class="connection-list">'+(pattern.attachments||[]).map(a=>{const part=pattern.pieces.find(p=>p.id===a.part),host=pattern.pieces.find(p=>p.id===a.host);return '<li class="'+(selected===a.part?'active':'')+'"><b>'+esc(part?.name||a.part)+' → '+esc(host?.name||a.host)+'</b><br>'+esc(a.placement)+'. '+a.span+' attachment positions · '+esc(a.interface)+'. '+(a.hostRound?'Host round '+a.hostRound+', stitches '+a.hostOffset+'–'+(a.hostOffset+a.span-1)+'. ':'')+esc(a.joinTiming?.replaceAll('-',' ')||'')+'</li>';}).join('')+'</ol>';}
// Layout templates are software-tested schematics. None has a verified physical sample.
const ANATOMY_TEMPLATES={
 upright:{id:'upright-v1',label:'Upright body and head',physicalSampleVerified:false},
 round:{id:'round-v1',label:'Single rounded body',physicalSampleVerified:false},
 long:{id:'long-v1',label:'Long horizontal body',physicalSampleVerified:false},
 mushroom:{id:'mushroom-v1',label:'Stem and cap',physicalSampleVerified:false}
};
let anatomyView='front',anatomySelected='',anatomyProject=null;
function anatomicalTemplate(p){
 const type=p.spec.type,style=p.options.bodyStyle||'default';
 if(type==='mushroom-creature')return ANATOMY_TEMPLATES.mushroom;
 if(['whale','narwhal','seal'].includes(type))return ANATOMY_TEMPLATES.long;
 if(['red-panda','sheep','duck','spider'].includes(type))return style==='long'?ANATOMY_TEMPLATES.long:(style==='upright'||style==='default'&&type!=='spider')?ANATOMY_TEMPLATES.upright:ANATOMY_TEMPLATES.round;
 if(['ghost','slime','octopus','jellyfish','ball'].includes(type))return ANATOMY_TEMPLATES.round;
 if(['bunny','bear','cat','fox','dog','frog','mouse','panda','penguin','human','dragon','unicorn'].includes(type))return ANATOMY_TEMPLATES.upright;
 return null;
}
function exactHostReference(p,a){
 const host=p.pieces.find(piece=>piece.id===a.host),row=host?.rows.find(row=>row.number===a.hostRound);
 if(a.joinTiming==='during-host-round'&&Number.isInteger(a.hostOffset)&&Number.isInteger(a.span)&&row?.hostJoins?.some(join=>join.part===a.part&&join.offset===a.hostOffset&&join.span===a.span))return {round:a.hostRound,start:a.hostOffset,end:a.hostOffset+a.span-1};
 return null;
}
function landmarkRegion(p,a){
 const id=a.part,host=a.host,text=(a.placement||'').toLowerCase();let side=/\bleft\b/.test(text)?-1:/\bright\b/.test(text)?1:/[12]$/.test(id)?(id.endsWith('1')?-1:1):0,region=null,face='both';
 if(id==='head'||id==='face-head')region='neck';
 else if(/ear|horn|antler|ossicone|antenna|crest|halo|hat|helmet|hood|crown|headband/.test(id)){region='crown';}
 else if(/eye|muzzle|nose|beak|bill|snout|face-patch|mask|glasses|monocle/.test(id)){region='face';face='front';}
 else if(id==='mushroom-cap'||/^cap-spot/.test(id))region='cap';
 else if(/^(leg|hoof|paw|web-foot|kiwi-foot|root-foot)/.test(id)){region='feet';}
 else if(/mermaid-fin|fluke|rear-flipper/.test(id)){region='tail-tip';face='back';}
 else if(/tail/.test(id)){region='tail';face='back';}
 else if(/^(arm|wing|flipper|ghost-arm|spider-leg)/.test(id)){region='side';if(/wing/.test(id)&&p.spec.type!=='duck')face='back';}
 else if(/tentacle/.test(id)){region=host==='head'?'face':'feet';face=host==='head'?'front':'both';}
 else if(/shell|cape|mane|back-plate|back-scute/.test(id)){region='back';face='back';}
 else if(/apron|belt|sash|stole|collar|mantle|panel/.test(id)){region='torso';face='front';}
 if(!region||!['body','head','face-head','mushroom-cap','mermaid-tail'].includes(host))return null;
 return {region,side,face};
}
function landmarksFor(p,view){
 const template=anatomicalTemplate(p);if(!template)return [];
 const taken=new Map();return (p.attachments||[]).map((a,index)=>{
  const region=landmarkRegion(p,a);if(!region)return {a,index,region:null,shown:false};
  const {side,face}=region,shown=view==='side'?side<=0:face==='both'||face===view;
  let y={neck:143,crown:54,face:103,cap:73,feet:287,'tail-tip':287,tail:251,side:207,back:219,torso:212}[region.region],x=150+side*50;
  if(region.region==='side')x=150+(side||((index%2)?1:-1))*76;
  if(region.region==='feet')x=150+(side||((index%2)?1:-1))*39;
  if(template===ANATOMY_TEMPLATES.round){if(['crown','face','neck'].includes(region.region))y+=66;}
  if(template===ANATOMY_TEMPLATES.long){if(view==='side'){x={crown:226,face:238,neck:206,feet:153,'tail-tip':55,tail:72,side:169,back:125,torso:184,cap:170}[region.region];y={crown:136,face:166,neck:173,feet:246,'tail-tip':218,tail:186,side:228,back:148,torso:202,cap:130}[region.region];}else{y=Math.max(113,Math.min(255,y));}}
  else if(view==='side'){x=face==='front'?181:face==='back'?119:side<0?148:150;}
  if(view==='front')x=300-x;
  const key=Math.round(x)+':'+Math.round(y),used=taken.get(key)||0;if(shown)taken.set(key,used+1);
  if(used){x+=((used%3)-1)*23;y+=Math.ceil(used/3)*23;}
  x=Math.max(28,Math.min(272,x));y=Math.max(28,Math.min(316,y));
  return {a,index,region,shown,x,y,exact:exactHostReference(p,a)};
 });
}
function anatomySVG(p,view,selected=''){
 const template=anatomicalTemplate(p);if(!template)return '';
 const stroke='#9f90aa',fill='#eee8f0',ellipse=(x,y,rx,ry)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="2"/>';
 let shape='';if(template===ANATOMY_TEMPLATES.upright){shape=ellipse(150,221,view==='side'?50:62,78)+ellipse(150,94,view==='side'?48:61,56);if(p.spec.fantasy==='mermaid')shape+='<path d="M100 237 Q112 310 150 319 Q188 310 200 237" fill="#e5eff0" stroke="'+stroke+'" stroke-width="2"/>';}
 else if(template===ANATOMY_TEMPLATES.long)shape=view==='side'?ellipse(150,194,107,62):ellipse(150,192,76,88);
 else if(template===ANATOMY_TEMPLATES.mushroom)shape='<path d="M119 150 L108 296 Q150 310 192 296 L181 150Z" fill="'+fill+'" stroke="'+stroke+'" stroke-width="2"/><path d="M43 148 Q150 -7 257 148 Q150 188 43 148Z" fill="#f3e3e5" stroke="'+stroke+'" stroke-width="2"/>';
 else shape=ellipse(150,195,83,88);
 if(view==='front')shape+='<path d="M144 '+(template===ANATOMY_TEMPLATES.upright?108:186)+' h12" stroke="'+stroke+'" stroke-width="3"/>';
 const points=landmarksFor(p,view).filter(x=>x.shown).map(x=>'<g class="landmark '+(selected===x.a.part?'landmark-selected':'')+'" tabindex="0" role="button" data-landmark="'+esc(x.a.part)+'" aria-label="Landmark '+(x.index+1)+': '+esc(p.pieces.find(piece=>piece.id===x.a.part)?.name||x.a.part)+'; approximate diagram position"><circle cx="'+x.x+'" cy="'+x.y+'" r="12" fill="'+(x.exact?'#654878':'#fff5df')+'" stroke="'+(x.exact?'#654878':'#98641c')+'" stroke-width="2" '+(!x.exact?'stroke-dasharray="3 2"':'')+'/><text x="'+x.x+'" y="'+(x.y+4)+'" text-anchor="middle" font-size="11" fill="'+(x.exact?'white':'#724d16')+'">'+(x.index+1)+'</text></g>').join('');
 return '<svg class="anatomy-svg" viewBox="0 0 300 350" role="group" aria-label="'+{front:'Front',side:'Left side',back:'Back'}[view]+' approximate placement schematic">'+shape+points+'<text x="150" y="338" text-anchor="middle" font-size="10" fill="#706776">'+{front:'Front · character’s left is on your right',side:'Left side · front faces right',back:'Back · character’s left is on your left'}[view]+'</text></svg>';
}
function landmarkDetail(p,part){const a=(p.attachments||[]).find(a=>a.part===part);if(!a)return '<p>Select a numbered landmark or an attachment from the list.</p>';const index=p.attachments.indexOf(a)+1,exact=exactHostReference(p,a),name=p.pieces.find(piece=>piece.id===a.part)?.name||a.part,host=p.pieces.find(piece=>piece.id===a.host)?.name||a.host;
 return '<b>'+index+'. '+esc(name)+' → '+esc(host)+'</b><p>'+esc(a.placement)+'.</p>'+(exact?'<p><b>Exact host-stitch reference:</b> '+esc(host)+' round '+exact.round+', stitches '+exact.start+'–'+exact.end+'. This range is checked against the generated host-round join plan.</p>':'<p><b>Approximate host placement:</b> no exact host-round/stitch coordinates are supplied for this attachment. Pin or temporarily position it before securing.</p>')+'<p><b>Component edge:</b> '+a.span+' '+(a.interface==='folded-base'?'paired positions through both folded layers':'attachment positions')+' on the '+esc(a.partEdge)+' edge · '+esc(a.interface)+'.</p><p class="hint">Every drawn landmark is approximate and not to scale—even when an exact stitch reference is available. No physical fit has been verified.</p>';
}
function renderDiagram(){
 if(anatomyProject!==current.id){anatomyProject=current.id;anatomySelected='';}
 const p=current.pattern,template=anatomicalTemplate(p);
 $('diagram-panel').innerHTML='<details data-section-key="assembly-guidance"><summary>Assembly guidance · placement views & connections</summary><p class="anatomy-badge">Unverified physical template · schematic guidance</p><p class="anatomy-note">No physically tested placement templates have been supplied. These front/side/back layouts use software-tested drawing rules and the generated attachment records; they do not claim tested crochet fit.</p>'+(template?'<p class="hint">Layout: '+esc(template.label)+'. Numbering matches the connection list.</p><div class="view-tabs" role="tablist" aria-label="Anatomical placement view">'+['front','side','back'].map(v=>'<button type="button" class="quiet" role="tab" id="view-'+v+'" aria-controls="anatomy-view" data-anatomy-view="'+v+'" aria-selected="'+(anatomyView===v)+'" tabindex="'+(anatomyView===v?0:-1)+'">'+{front:'Front',side:'Left side',back:'Back'}[v]+'</button>').join('')+'</div><div id="anatomy-view" role="tabpanel"></div><p class="precision-legend">Solid purple: an exact host-stitch reference is available. Dashed amber: host placement is approximate. All marker positions in the drawing are schematic.</p>':'<p class="anatomy-unavailable">No anatomical layout is available for this character. Use the connection map and written placements below; this app will not invent a tested placement view.</p>')+'<label>Attachment / landmark<select id="diagram-focus"><option value="">Choose an attachment…</option>'+(p.attachments||[]).map((a,i)=>'<option value="'+esc(a.part)+'">'+(i+1)+'. '+esc(p.pieces.find(piece=>piece.id===a.part)?.name||a.part)+'</option>').join('')+'</select></label><div id="landmark-detail" class="landmark-detail" role="status"></div><p id="unmapped-landmarks" class="anatomy-note"></p><details data-section-key="connection-map"><summary>Exploded connection map & full attachment list</summary><div id="diagram-content"></div></details></details>';
 const refresh=()=>{
  if(template){$('anatomy-view').innerHTML=anatomySVG(p,anatomyView,anatomySelected);$('anatomy-view').setAttribute('aria-labelledby','view-'+anatomyView);}
  $('diagram-focus').value=anatomySelected;$('landmark-detail').innerHTML=landmarkDetail(p,anatomySelected);$('diagram-content').innerHTML='<div class="diagram-scroll">'+diagramSVG(p,anatomySelected)+'</div>'+attachmentList(p,anatomySelected);
  const marks=template?landmarksFor(p,anatomyView):[],unmapped=marks.filter(m=>!m.region).map(m=>m.index+1),other=marks.filter(m=>m.region&&!m.shown).map(m=>m.index+1);
  $('unmapped-landmarks').textContent=(unmapped.length?'No anatomical location mapped for landmarks '+unmapped.join(', ')+'. ':'')+(other.length?'Landmarks '+other.join(', ')+' are on another side or surface. Select them from the attachment list for instructions.':'');
 };
 $('diagram-panel').onclick=event=>{const tab=event.target.closest('[data-anatomy-view]'),marker=event.target.closest('[data-landmark]');if(tab){anatomyView=tab.dataset.anatomyView;uiPreferences.anatomyView=anatomyView;saveSectionPreferences();$('diagram-panel').querySelectorAll('[data-anatomy-view]').forEach(b=>{b.setAttribute('aria-selected',String(b===tab));b.tabIndex=b===tab?0:-1;});refresh();}else if(marker){anatomySelected=marker.dataset.landmark;refresh();$('diagram-focus').focus({preventScroll:true});}};
 $('diagram-panel').onkeydown=event=>{if(event.target.matches('[data-landmark]')&&['Enter',' '].includes(event.key)){event.preventDefault();event.target.dispatchEvent(new MouseEvent('click',{bubbles:true}));}const tabs=[...$('diagram-panel').querySelectorAll('[data-anatomy-view]')],i=tabs.indexOf(event.target);if(i>=0&&['ArrowLeft','ArrowRight','Home','End'].includes(event.key)){event.preventDefault();const next=event.key==='Home'?0:event.key==='End'?2:(i+(event.key==='ArrowRight'?1:2))%3;tabs[next].click();tabs[next].focus();}};
 $('diagram-focus').onchange=()=>{anatomySelected=$('diagram-focus').value;refresh();};refresh();
}

