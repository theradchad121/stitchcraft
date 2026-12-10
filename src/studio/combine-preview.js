/* Schematic overlay for the additive combination layers. This is deliberately
   separate from the pattern artwork: it shows which extra layer/finish is
   selected and roughly where it belongs, without claiming stitch fit. */
(() => {
  const S=StitchStudio;
  const $=S.$,esc=S.esc;
  if(!S||typeof renderArtwork!=='function')return;

  const SLOT_ORDER=['held','back','head','feature'];
  const COLOR=(key,fallback)=>{
    try{
      if(typeof designColors!=='undefined'&&designColors?.[key])return colorHex(designColors[key]);
    }catch{}
    try{return colorHex(key,fallback);}catch{return fallback;}
  };
  const names={};
  for(const slot of SLOT_ORDER)for(const item of S.combineLab?.items?.[slot]||[])names[slot+':'+item.key]=item.name;
  for(const finish of S.combineLab?.finishes||[])names['finish:'+finish.key]=finish.name;

  function selected(){
    try{return S.combineLab?.readExtras?.()||{};}catch{return {};}
  }

  function artwork(extras){
    const accent=COLOR('accent','#c4a7d7'),body=COLOR('body','#a78bca'),detail=COLOR('details','#d8c29e'),outfit=COLOR('outfit','#76528f');
    const ink='#433948';
    const chosen=(slot,fallback)=>{
      const choice=extras.layerColors?.[slot];if(!choice)return fallback;
      return {body,accent,details:detail,outfit}[choice]||COLOR(choice,fallback);
    };
    const heldColor=chosen('held',accent),backColor=chosen('back',accent),headColor=chosen('head',accent),featureColor=chosen('feature',detail),finishColor=chosen('finish',accent);
    const layer=[];
    const label=[];
    const line=(d,color,width=4,extra='')=>`<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
    const shape=(d,color,extra='',outline=ink,outlineWidth=2.6)=>`<path d="${d}" fill="${color}" stroke="${outline}" stroke-width="${outlineWidth}" stroke-linejoin="round" ${extra}/>`;
    const circle=(cx,cy,r,color,extra='',outline=ink)=>`<circle cx="${cx}" cy="${cy}" r="${r}" fill="${color}" stroke="${outline}" stroke-width="2.4" ${extra}/>`;

    if(extras.back){
      label.push(names['back:'+extras.back]);
      if(extras.back==='accent-wings')layer.push(
        shape('M116 223 Q64 169 48 201 Q55 240 107 258Z',backColor,'opacity=".86"'),
        shape('M204 223 Q256 169 272 201 Q265 240 213 258Z',backColor,'opacity=".86"'),
        line('M98 213 L62 205 M222 213 L258 205',ink,2,'opacity=".45"')
      );
      else if(extras.back==='accent-cape')layer.push(shape('M116 197 Q160 181 204 197 L230 286 Q160 316 90 286Z',backColor,'opacity=".82"'));
      else if(extras.back==='accent-pack')layer.push(shape('M128 202 H192 V264 H128Z',backColor,'opacity=".9"'),line('M128 222 H192',ink,2.4,'opacity=".45"'));
      else if(extras.back==='accent-quiver')layer.push(shape('M194 192 L226 276 L207 284 L174 201Z',backColor,'opacity=".9"'),line('M181 196 L216 278',ink,1.8,'opacity=".4"'));
      else if(extras.back==='accent-satchel')layer.push(shape('M136 211 H188 V265 H136Z',backColor,'opacity=".92"'),shape('M136 211 H188 V231 Q162 239 136 231Z',backColor,'opacity=".78"'),line('M136 231 Q162 239 188 231',ink,2,'opacity=".45"'),circle(162,235,2.2,detail));
      else layer.push(shape('M128 207 H192 V260 H128Z',backColor,'opacity=".7"'));
    }

    if(extras.head){
      label.push(names['head:'+extras.head]);
      if(extras.head==='flower-pin')layer.push(circle(213,84,10,headColor),circle(213,84,4,'#f2d47a'),circle(200,78,6,headColor),circle(226,78,6,headColor),circle(202,96,6,headColor),circle(224,96,6,headColor));
      else if(extras.head==='star-pin')layer.push(shape('M211 66 L218 82 L235 84 L222 94 L226 111 L211 101 L196 111 L200 94 L187 84 L204 82Z',headColor,'opacity=".94"'));
      else if(extras.head==='feather-pin')layer.push(shape('M211 99 Q241 57 248 35 Q258 62 239 101 Q225 112 211 99Z',headColor,'opacity=".92"'),line('M212 101 Q230 72 244 48',ink,1.8,'opacity=".5"'));
      else if(extras.head==='moon-pin')layer.push(shape('M216 76 A14 14 0 1 0 216 104 A11 11 0 1 1 216 76Z',headColor,'opacity=".94"'),circle(221,90,2,'#f2d47a'));
      else layer.push(circle(213,84,9,headColor));
    }

    if(extras.feature){
      label.push(names['feature:'+extras.feature]);
      if(extras.feature==='curled-tail')layer.push(line('M218 276 Q270 289 259 254 Q252 228 279 225',featureColor,9),line('M218 276 Q270 289 259 254 Q252 228 279 225',ink,3.2,'opacity=".65"'));
      else if(extras.feature==='small-horns')layer.push(shape('M126 82 Q112 52 130 43 Q137 61 142 78Z',featureColor),shape('M194 82 Q208 52 190 43 Q183 61 178 78Z',featureColor));
      else if(extras.feature==='neck-ruff')layer.push(shape('M106 181 Q160 202 214 181 Q204 211 160 218 Q116 211 106 181Z',featureColor,'opacity=".94"'));
      else if(extras.feature==='cheek-tufts')layer.push(shape('M114 132 Q97 117 108 104 Q124 114 132 128Z',featureColor),shape('M206 132 Q223 117 212 104 Q196 114 188 128Z',featureColor));
      else if(extras.feature==='forehead-gem')layer.push(shape('M160 81 L168 96 L160 111 L152 96Z',featureColor,'opacity=".95"'));
      else layer.push(circle(160,96,8,featureColor));
    }

    if(extras.held){
      label.push(names['held:'+extras.held]);
      const hand=extras.heldHand==='left';
      const x=hand?62:258;
      if(extras.held==='soft-wand')layer.push(line(`M${x} 252 L${x+4} 173`,detail,5),circle(x+4,169,7,heldColor));
      else if(extras.held==='soft-sword')layer.push(shape(`M${x} 248 L${x-4} 174 L${x+5} 176 L${x+8} 248Z`,heldColor),line(`M${x-10} 240 H${x+18}`,ink,4));
      else if(extras.held==='soft-lute')layer.push(shape(`M${x-2} 220 Q${x-15} 220 ${x-15} 235 Q${x-15} 249 ${x-3} 256 Q${x+13} 250 ${x+12} 234 Q${x+12} 220 ${x-2} 220Z`,heldColor),line(`M${x-1} 220 L${x+3} 187`,detail,4),circle(x-3,237,3.2,detail),line(`M${x-9} 248 H${x+8}`,ink,2,'opacity=".45"'));
      else if(extras.held==='soft-staff')layer.push(line(`M${x} 274 L${x+4} 158`,detail,5),circle(x+4,153,6,heldColor));
      else if(extras.held==='soft-broom')layer.push(line(`M${x} 251 L${x+4} 171`,detail,5),shape(`M${x-12} 246 Q${x+4} 258 ${x+20} 246 L${x+14} 270 Q${x+3} 278 ${x-7} 270Z`,heldColor),line(`M${x-9} 249 H${x+17}`,ink,2,'opacity=".4"'),line(`M${x-8} 251 L${x-10} 268`,ink,1.2,'opacity=".38"'),line(`M${x-2} 253 L${x-2} 272`,ink,1.2,'opacity=".38"'),line(`M${x+4} 252 L${x+8} 267`,ink,1.2,'opacity=".38"'));
      else if(extras.held==='soft-fan')layer.push(shape(`M${x-2} 248 L${x-17} 206 Q${x-10} 188 ${x-2} 188 Q${x+10} 188 ${x+17} 206Z`,heldColor,'opacity=".92"'),line(`M${x-2} 248 L${x-12} 202`,ink,1.4,'opacity=".38"'),line(`M${x-2} 248 L${x-2} 191`,ink,1.4,'opacity=".38"'),line(`M${x-2} 248 L${x+10} 202`,ink,1.4,'opacity=".38"'),line(`M${x-2} 248 L${x+2} 282`,detail,5),circle(x-2,248,2.2,detail));
      else if(extras.held==='soft-lantern')layer.push(shape(`M${x-9} 214 Q${x} 198 ${x+9} 214 L${x+7} 254 Q${x} 266 ${x-7} 254Z`,heldColor),line(`M${x-8} 213 H${x+8}`,detail,3),line(`M${x-7} 255 H${x+7}`,detail,3),line(`M${x-6} 198 Q${x} 188 ${x+6} 198`,detail,2.4));
      else layer.push(circle(x,238,10,heldColor));
    }

    if(extras.finish&&extras.finish!=='none'){
      label.push(names['finish:'+extras.finish]);
      if(extras.finish==='stripes')for(let y=214;y<=270;y+=16)layer.push(line(`M112 ${y} Q160 ${y-9} 208 ${y}`,finishColor,4,'opacity=".72"'));
      else if(extras.finish==='spots')for(const [x,y] of [[125,214],[190,222],[142,246],[205,259],[117,270],[172,278]])layer.push(circle(x,y,4.2,finishColor,'opacity=".8"'));
      else if(extras.finish==='freckles')for(const [x,y] of [[128,122],[141,129],[179,129],[192,122]])layer.push(circle(x,y,2.2,finishColor,'opacity=".95"','none'));
      else if(extras.finish==='moon-spots')for(const [x,y] of [[128,224],[183,241],[145,263]])layer.push(shape(`M${x} ${y-6} A7 7 0 1 0 ${x} ${y+6} A5 5 0 1 1 ${x} ${y-6}Z`,finishColor,'opacity=".95"',ink,1.2));
      else if(extras.finish==='stars')for(const [x,y] of [[130,218],[191,229],[151,260],[204,269]])layer.push(shape(`M${x} ${y-7} L${x+2} ${y-1} L${x+8} ${y} L${x+3} ${y+4} L${x+5} ${y+10} L${x} ${y+6} L${x-5} ${y+10} L${x-3} ${y+4} L${x-8} ${y} L${x-2} ${y-1}Z`,finishColor,'opacity=".85"'));
      else if(extras.finish==='two-tone')layer.push(`<path d="M112 205 Q160 188 208 205 L208 232 Q160 247 112 232Z" fill="${finishColor}" opacity=".34"/>`);
      else if(extras.finish==='ombre')for(let i=0;i<4;i++)layer.push(`<path d="M112 ${208+i*15} Q160 ${199+i*15} 208 ${208+i*15} L208 ${215+i*15} Q160 ${206+i*15} 112 ${215+i*15}Z" fill="${finishColor}" opacity="${.18+i*.13}"/>`);
      else if(extras.finish==='sleepy')layer.push(line('M127 113 Q137 121 147 113 M173 113 Q183 121 193 113',ink,3.2));
      else if(extras.finish==='wink')layer.push(line('M127 113 Q137 121 147 113',ink,3.2),circle(183,113,4.3,ink));
    }

    return {art:layer.join(''),label:label.filter(Boolean)};
  }

  function paint(){
    const host=$('character-visualizer');
    if(!host)return;
    host.querySelector('.combine-preview')?.remove();
    host.parentElement?.querySelector('.combine-preview-caption')?.remove();
    const extras=selected();
    const drawing=artwork(extras);
    if(!drawing.label.length)return;
    const summary=drawing.label.join(' · ');
    host.insertAdjacentHTML('beforeend',
      `<div class="combine-preview" aria-label="Extra layer placement preview">`+
      `<svg viewBox="0 0 320 350" aria-hidden="true" focusable="false">${drawing.art}</svg>`+
      `</div>`);
    host.insertAdjacentHTML('afterend',
      `<div class="combine-preview-caption"><b>Layer sketch</b><span>${esc(summary)}</span><small>Placement guide only; the written pattern and a prototype decide fit.</small></div>`);
  }

  const prior=renderArtwork;
  renderArtwork=function(spec=currentVisualSpec()){
    prior(spec);
    paint();
  };
  paint();
})();
