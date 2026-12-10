function oldPrototypeArtwork(spec){const type=spec.type,style=$('body-style').value,body=colorHex(designColors.body||spec.main),detail=colorHex(designColors.details||'cream'),tail=colorHex(designColors.tail||body),upright=style==='upright'||style==='default'&&['red-panda','sheep','duck'].includes(type),long=style==='long'||style==='default'&&type==='seal';let parts='';const oval=(x,y,rx,ry,color)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+color+'" stroke="#493b52" stroke-width="3"/>';
 if(type==='spider')for(let i=0;i<4;i++){const y=150+i*24;parts+='<path d="M112 '+y+' Q'+(55-i*5)+' '+(y-35)+' 30 '+(y+20)+' M208 '+y+' Q'+(265+i*5)+' '+(y-35)+' 290 '+(y+20)+'" fill="none" stroke="'+detail+'" stroke-width="10" stroke-linecap="round"/>';}
 if(type==='red-panda')parts+=oval(238,235,32,65,tail)+'<path d="M213 219h48 M211 240h52 M217 262h40" stroke="#855c45" stroke-width="10"/>';
 parts+=oval(160,210,long?113:75,long?60:upright?90:76,body);
 const fy=upright?118:190;if(upright)parts+=oval(160,fy,65,56,body);
 if(['red-panda','sheep'].includes(type)){parts+=oval(106,fy-39,20,26,detail)+oval(214,fy-39,20,26,detail);for(const x of [108,137,183,212])parts+=oval(x,283,13,20,'#855c45');}
 if(type==='red-panda')parts+=oval(134,fy+5,19,23,detail)+oval(186,fy+5,19,23,detail);
 if(type==='duck')parts+=oval(94,218,26,43,colorHex(designColors.wings||body))+oval(226,218,26,43,colorHex(designColors.wings||body))+oval(160,fy+23,35,12,'#de7b39')+oval(125,290,25,10,'#de7b39')+oval(195,290,25,10,'#de7b39');
 if(type==='seal')parts+=oval(104,251,40,15,body)+oval(216,251,40,15,body)+oval(269,205,26,14,tail)+oval(266,232,26,14,tail);
 if(type==='mushroom-creature')parts='<path d="M115 149h90l15 150H100Z" fill="'+body+'" stroke="#493b52" stroke-width="3"/><path d="M45 160 Q160 -15 275 160 Q160 199 45 160Z" fill="'+detail+'" stroke="#493b52" stroke-width="3"/>'+oval(115,126,15,11,'#f3e8cf')+oval(184,104,17,12,'#f3e8cf')+oval(215,149,14,9,'#f3e8cf');
 const eyeY=type==='mushroom-creature'?231:fy;parts+='<circle cx="141" cy="'+eyeY+'" r="5" fill="#332c37"/><circle cx="179" cy="'+eyeY+'" r="5" fill="#332c37"/>';
 const glasses=(spec.accessories||[]).find(k=>E.ACCESSORY_META[k]?.kind==='glasses');if(glasses)parts+=previewGlasses(glasses,colorHex(designColors.faceAccessory||E.ACCESSORY_META[glasses].color),eyeY,141,179,16);
 return '<svg viewBox="0 0 320 350" role="img" aria-label="Prototype concept: '+esc(E.PROTOTYPES[type].name)+', '+esc(style)+' body">'+parts+'<text x="160" y="337" text-anchor="middle" font-size="11" fill="#706776">Prototype schematic · not to scale</text></svg>';
}

