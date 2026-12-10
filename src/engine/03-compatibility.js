// Catalog retirement only: these stitch-identical models keep their engine aliases so old prompts and saved projects still regenerate.
const RETIRED_BASES={goliath:'human',capybara:'yeti',tiger:'otter'};
// These trait choices repeat the base silhouette or an equivalent trait. Keep them out of user-facing options.
const REDUNDANT_TRAITS={
 cthulhu:['pegasus'],imp:['dragon','demon','pegasus'],tengu:['pegasus','griffin'],'shadow-fiend':['dragon','demon','pegasus'],tiefling:['demon','pegasus'],dragonborn:['pegasus'],owl:['pegasus','griffin'],pigasus:['pegasus'],minotaur:['demon'],gargoyle:['dragon','pegasus'],manticore:['pegasus'],sphinx:['pegasus'],mothman:['pegasus'],chicken:['pegasus','griffin'],harpy:['pegasus','griffin'],penguin:['griffin'],bee:['pegasus'],bat:['pegasus']
};
const allowedFantasies=type=>STANDALONE.includes(type)?[]:FANTASIES.filter(f=>f!==type&&(!TRAIT_BASES.includes(type)||!TRAIT_BASES.includes(f))&&!(type==='basilisk'&&f==='mermaid'));
const catalogFantasies=type=>allowedFantasies(type).filter(f=>!(REDUNDANT_TRAITS[type]||[]).includes(f));
const catalogBaseKeys=()=>Object.keys(BASES).filter(key=>!RETIRED_BASES[key]);
const allowedRoles=(type,fantasy=null)=>STANDALONE.includes(type)?[]:ROLES.filter(role=>!(fantasy==='mushroom'&&ROLE_HEADWEAR.has(role))&&!(type==='kappa'&&ROLE_HEADWEAR.has(role))&&!(role==='ninja'&&['emu','kiwi','tengu','kappa'].includes(type)));
const ROLE_HEADWEAR=new Set(['wizard','witch','pirate','chef','explorer','knight','fighter','paladin','samurai','ranger','rogue','warlock','astronaut','royal','ninja','monk']);
const ROUND_ROLE_HEADWEAR={wizard:'wizard-hat',witch:'witch-hat',pirate:'pirate-hat',chef:'chef-hat',explorer:'explorer-cap',knight:'helmet',fighter:'fighter-helmet',paladin:'paladin-helm',samurai:'samurai-helmet',ranger:'ranger-hood',rogue:'rogue-hood',warlock:'warlock-hood',astronaut:'astronaut-helmet',royal:'crown'};
const ROUND_HEAD_ACCESSORIES=new Set(['beanie','beret','bucket-hat','sun-hat','top-hat','bonnet']);
const BAND_HEAD_ACCESSORIES=new Set(['flower-crown','leaf-headband','star-headband']);
const ROLE_EYEWEAR=new Set(['pirate','artificer']);
const EYE_BLOCK_BASES=new Set(['cyclops','alien','owl','mothman','frog','panda','raccoon','shadow-fiend']);
const MANE_BASES=new Set(['lion','manticore','sphinx','hedgehog','oni']);
const HARD_CROWN_BASES=new Set(['giraffe','snail','chicken','harpy','lizardfolk','tree-spirit','basilisk','phoenix','mothman','alien','bee','axolotl','kappa']);
const OPENING_CROWN_BASES=new Set(['bunny','pig','horse','monkey','koala','llama','dog','jackalope','cow','deer','minotaur','satyr','tiefling','dragonborn','unicorn','dragon','gargoyle','imp','bat','cat','fox','werewolf','kitsune','oni','shadow-fiend','catfolk','emu','moon-spirit']);
const FEATHERED_BASES=new Set(['chicken','harpy','owl','phoenix','griffin','pigasus','mothman','emu','tengu']);
function accessoryCompatibility(key,spec={}){
 const meta=ACCESSORY_META[key];if(!meta)return {status:'unavailable',reason:'Unknown accessory.',adaptation:null};
 const type=spec.type||'human',fantasy=spec.fantasy||null,role=spec.role||null;
 if(STANDALONE.includes(type))return {status:'unavailable',reason:(EXPANDED_BASES[type]?.name||MONSTERS[type]?.name||cap(type))+' uses a standalone silhouette with no accessory anchors.',adaptation:null};
 if(meta.slot==='face'){
  if(ROLE_EYEWEAR.has(role))return {status:'unavailable',reason:ROLE_META[role].name+' already occupies the eye line.',adaptation:null};
  if(EYE_BLOCK_BASES.has(type))return {status:'unavailable',reason:'This base has a special eye layout that needs a custom frame shape.',adaptation:null};
  if(role==='ninja')return {status:'adjusted',reason:'The mask uses the lower face.',adaptation:'Fit the frames first and keep them entirely above the ninja mask.'};
  if(['knight','fighter','paladin','astronaut','ranger','rogue','warlock'].includes(role))return {status:'adjusted',reason:'The outfit frames the face.',adaptation:'Fit the frames inside the open face area before attaching the headwear.'};
 }
 if(meta.slot==='head'){
  if(ROLE_HEADWEAR.has(role))return {status:'unavailable',reason:ROLE_META[role].name+' already includes headwear in the same space.',adaptation:null};
  if(fantasy==='mushroom')return {status:'unavailable',reason:'The mushroom cap already covers the crown.',adaptation:null};
  if(meta.kind==='feather'&&(FEATHERED_BASES.has(type)||fantasy==='phoenix'||fantasy==='griffin'||fantasy==='pegasus'||fantasy==='angel'))return {status:'unavailable',reason:'This design already has prominent feathers or wings; another feather would overlap visually.',adaptation:null};
  if(HARD_CROWN_BASES.has(type)&&meta.kind!=='feather')return {status:'unavailable',reason:'Crest, stalk, branch, or crown features already occupy the top of the head.',adaptation:null};
  if(HARD_CROWN_BASES.has(type)&&meta.kind==='feather')return {status:'adjusted',reason:'A crown feature already occupies the center of the head.',adaptation:'Place the feather low at one outer side, behind the nearest ear or stalk and clear of the center crest.'};
  const crossesCrown=fantasy==='unicorn'||fantasy==='demon'||fantasy==='dragon'||OPENING_CROWN_BASES.has(type);
  if(crossesCrown)return {status:'adjusted',reason:'Ears, horns, or a central feature cross the crown area.',adaptation:meta.kind==='feather'?'Place the feather at one outer side, behind the nearest ear and clear of horns.':BAND_HEAD_ACCESSORIES.has(key)?'Use the fitted split band and its two-stitch back overlap to route the band around crown features.':'Use the checked chain-opening row, work into every bridge chain on the framing row, then reinforce.'};
  if(fantasy==='angel')return {status:'adjusted',reason:'The halo shares the crown area.',adaptation:'Place the halo above and slightly behind the accessory so both outlines stay visible.'};
 }
 if(meta.slot==='neck'){
  if(MANE_BASES.has(type))return {status:'unavailable',reason:'The mane or quill cape already surrounds the neck.',adaptation:null};
  if(['druid','astronaut'].includes(role))return {status:'unavailable',reason:ROLE_META[role].name+' already fills the neck opening.',adaptation:null};
  if(['cleric','sorcerer','royal'].includes(role))return {status:'adjusted',reason:'The outfit has a front or shoulder layer near the neck.',adaptation:role==='cleric'?'Shift the accessory knot to one side of the stole.':'Fit the accessory first and layer the mantle or cape behind it.'};
  if(type==='vampire')return {status:'adjusted',reason:'The vampire cape begins at the shoulders.',adaptation:'Fit the accessory first and attach the cape behind it, keeping the front clear.'};
 }
 return {status:'fits',reason:'Fits the available '+meta.slot+' area.',adaptation:null};
}
const allowedAccessories=(spec,slot)=>ACCESSORIES.filter(key=>(!slot||ACCESSORY_META[key].slot===slot)&&accessoryCompatibility(key,spec).status!=='unavailable');
