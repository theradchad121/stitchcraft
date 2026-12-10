function parsePrompt(prompt){
 if(typeof prompt!=='string'||!prompt.trim())throw Error('Describe a character, such as “a cat mermaid” or “a bunny ninja”.');
 if(prompt.length>600)throw Error('Keep your prompt under 600 characters.');
 const p=prompt.toLowerCase().replace(/beginner[- ]friendly/g,'beginnerfriendly').replace(/\bone[- ]eyed monster\b/g,'cyclops').replace(/\babominable snowman\b/g,'yeti').replace(/\btrash panda\b/g,'raccoon').replace(/\bbird person\b/g,'harpy').replace(/\blizard person\b/g,'lizardfolk').replace(/\bclockwork doll\b/g,'automaton').replace(/\bshadow demons?\b/g,'shadow fiend').replace(/\bcat(?: |-)?folk\b/g,'catfolk').replace(/\bcat eared hero(?:es)?\b/g,'catfolk').replace(/\bhalf-moon glasses\b/g,'half moon glasses').replace(/\bwind-up robot\b/g,'wind up robot').replace(/-/g,' ');
 if(/\b(?:\d+(?:\.\d+)?|one|two|three|four|five|six|seven|eight|nine|ten|twelve)\s*(?:cm|mm|inches?|feet|meters?|centimeters?|arms?|legs?|heads?|tails?|wings?|eyes?|horns?|tentacles?)\b|\d+\s*["′″]/.test(p))throw Error('Exact dimensions and numbered features are not supported yet. Choose small, medium, or large and enter your measured gauge.');
 const pose=p.match(/\b(sitting|seated|standing|lying|kneeling|crouching|posed|pose)\b/);if(pose)throw Error('Pose changes such as “'+pose[1]+'” are not generated yet. Choose the character and outfit, then shape the limbs during assembly.');
 if(/\beyes\b/.test(p)||/\b(?:big|large|tiny|sleepy|closed|sparkly|glowing|colored|coloured)\s+eye\b/.test(p))throw Error('Eye size, shape, and color are embroidery choices rather than generated stitch geometry. Create the character, then customize the eyes during finishing.');
 const tokens=p.match(/[a-z]+/g)||[],descriptors=[...new Set(tokens.filter(t=>THEME_WORDS.includes(t)))],unknown=[...new Set(tokens.filter(t=>!filler.has(t)&&!COLORS.includes(t)))];
 if(unknown.length)throw Error('Not supported yet: “'+unknown.slice(0,6).join(', ')+'”. Choose one base character, up to one mythical trait, and up to one class or outfit.');
 const bases=Object.keys(BASES).filter(s=>matchWord(p,BASES[s])).filter(s=>!(s==='panda'&&/\bred panda\b/.test(p))),ordinary=bases.filter(s=>!TRAIT_BASES.includes(s)),magical=bases.filter(s=>TRAIT_BASES.includes(s));
 if(ordinary.length>1)throw Error('Choose one base animal. Add mythical traits or a role, for example “cat mermaid” or “bunny ninja”. Two base-animal hybrids are not supported yet.');
 const roleMatches=ROLES.filter(r=>matchWord(p,ROLE_META[r].aliases||[r,r+'s']));
 const extras=FANTASIES.filter(f=>!(f==='mushroom'&&bases.includes('mushroom-creature'))&&!TRAIT_BASES.includes(f)&&!(f==='demon'&&roleMatches.includes('demon-hunter')&&(p.match(/\bdemons?\b/g)||[]).length<2)&&matchWord(p,[f,f+'s',...(f==='fairy'?['fairies']:f==='mermaid'?['mermaids','merman']:[])]));
 if(ordinary.length)extras.push(...magical);else if(magical.length>1)throw Error('Choose one mythical creature as the base, or add one mythical trait to another base character.');
 if(extras.length>1)throw Error('Use one mythical trait at a time. Choose from: '+FANTASIES.join(', ')+'.');
 const roles=roleMatches;if(roles.length>1)throw Error('Choose one class or outfit at a time. Choose from: '+ROLES.join(', ')+'.');
 let accessories=ACCESSORIES.filter(key=>matchWord(p,ACCESSORY_META[key].aliases));
 if(accessories.includes('striped-scarf'))accessories=accessories.filter(key=>key!=='scarf');
 if(!accessories.some(key=>ACCESSORY_META[key].slot==='face')&&/\b(glasses|spectacles)\b/.test(p))accessories.push('round-glasses');
 const duplicateSlot=['face','head','neck'].find(slot=>accessories.filter(key=>ACCESSORY_META[key].slot===slot).length>1);if(duplicateSlot)throw Error('Choose one '+duplicateSlot+' accessory at a time. You can combine one face, one head, and one neck accessory.');
 const type=ordinary[0]||magical[0]||((extras.length||roles.length||accessories.length)?'human':null),fantasy=extras[0]||null,role=roles[0]||null;
 if(!type)throw Error('Choose an animal, creature, or character. Try “a fox wizard”, “a dragon”, or “a mermaid”.');
 if(fantasy&&!allowedFantasies(type).includes(fantasy))throw Error(cap(type)+' cannot use that mythical trait with its current body shape. Choose another trait or an upright base.');
 if(role&&!allowedRoles(type,fantasy).includes(role)){if(fantasy==='mushroom'&&ROLE_HEADWEAR.has(role))throw Error('The mushroom cap and '+ROLE_META[role].name.toLowerCase()+' headwear occupy the same crown area. Choose one of them.');if(type==='kappa'&&ROLE_HEADWEAR.has(role))throw Error('The kappa crown dish already occupies the headwear area. Choose an outfit without a hat, hood, helmet, crown, or headband.');if(role==='ninja'&&['emu','kiwi','tengu','kappa'].includes(type))throw Error('The ninja mask would overlap this character’s beak. Choose a different outfit for this base.');throw Error(cap(type)+' cannot use that outfit with its current body shape.');}
 for(const key of accessories){const fit=accessoryCompatibility(key,{type,fantasy,role,accessories});if(fit.status==='unavailable')throw Error(ACCESSORY_META[key].name+' is unavailable for this combination. '+fit.reason);}
 if(fantasy===type)throw Error('Choose a different transformation or keep the base creature as it is.');
 if(/\b(tail|wings|winged)\b/.test(p)&&!fantasy&&!WINGED_BASES.includes(type)&&!/\b(tail)\b/.test(p))throw Error('Name a wing style such as fairy, angel, dragon, phoenix, pegasus, or griffin.');
 if(/\b(wings|winged)\b/.test(p)&&!WING_STYLES.includes(fantasy)&&!WINGED_BASES.includes(type))throw Error('Choose a winged mythical trait or a naturally winged base character.');
 if(/\btentacles\b/.test(p)&&!['cthulhu','octopus'].includes(type))throw Error('Tentacle colors currently work with the Cthulhu and octopus templates.');
 if(/\b(outfit|costume|wearing|dressed)\b/.test(p)&&!role)throw Error('Name one class or outfit, such as ranger, bard, wizard, knight, or ninja.');
 if(/\bhat\b/.test(p)&&!role&&!accessories.some(key=>ACCESSORY_META[key].slot==='head'))throw Error('Choose a hat style, such as beanie, beret, bucket hat, sun hat, or top hat.');
 const sizes=[['small',['small','tiny','mini','miniature']],['medium',['medium','standard']],['large',['large','big']]].filter(([,w])=>matchWord(p,w)).map(([s])=>s);
 if(sizes.length>1)throw Error('Choose just one size: small, medium, or large.');
 const colorTokens=type==='red-panda'?(p.replace(/\bred pandas?\b/g,'redpanda').match(/[a-z]+/g)||[]):tokens;const selectedColors=[...new Set(colorTokens.filter(t=>COLORS.includes(t)))];
 if(selectedColors.length>2)throw Error('Prompts support one body color and one targeted accent. Use “Color the parts” below the visualizer for additional colors.');
 let main=DEFAULTS[type],accent=null,colorTarget=null;
 const placement=p.match(new RegExp('\\b(?:with|and|wearing)\\s+(?:a\\s+)?([a-z]+)\\s+(?:(?:'+ROLE_COLOR_PATTERN+')\\s+)?(tummy|belly|tail|wings|shell|outfit|tentacles|accessory|accessories|round glasses|square glasses|half moon glasses|reading glasses|glasses|spectacles|monocle|beanie|beret|bucket hat|sun hat|top hat|hat|bonnet|flower crown|floral crown|leaf headband|leafy headband|star headband|feather clip|clip|striped scarf|plain scarf|scarf|kerchief|neckerchief|bowtie|bow tie)\\b'));
 if(placement&&selectedColors.includes(placement[1])){accent=placement[1];const target=placement[2];colorTarget=target==='belly'?'tummy':['tummy','tail','wings','shell','outfit','tentacles'].includes(target)?target:'accessory';const prefixColors=(p.slice(0,placement.index).replace(/\bred pandas?\b/g,'redpanda').match(/[a-z]+/g)||[]).filter(c=>COLORS.includes(c));main=prefixColors[0]||selectedColors.find(c=>c!==accent)||DEFAULTS[type];}
 else if(selectedColors.length===1)main=selectedColors[0];
 else if(selectedColors.length===2)throw Error('Give the accent color a home, such as “purple cat mermaid with a teal tail”. Use “Color the parts” below the visualizer for more detailed palettes.');
 if(/\b(tummy|belly)\b/.test(p)&&colorTarget!=='tummy')throw Error('Name both colors, for example “a pink bear with a cream tummy”.');
 if(colorTarget==='tummy'&&STANDALONE.includes(type))throw Error('Standalone shapes currently use a single body color.');
 if(colorTarget==='tentacles'&&!['cthulhu','octopus'].includes(type))throw Error('Choose Cthulhu or octopus before coloring tentacles.');
 if(colorTarget==='shell'&&!['turtle','snail','kappa'].includes(type))throw Error('Shell colors currently work with the turtle, snail, and kappa templates.');
 if(colorTarget==='accessory'&&!accessories.length)throw Error('Name an accessory before assigning its color.');
 if(colorTarget==='tummy'&&role)throw Error('The outfit covers the tummy. Choose a tummy accent or an outfit, not both.');
 const hasTail=['mermaid','dragon','demon','phoenix','griffin'].includes(fantasy)||['dragon','unicorn','cat','fox','dog','mouse','bunny','bear','panda','whale','imp','werewolf','lion','tiger','dinosaur','pegasus','griffin','pig','pigasus','minotaur','tiefling','dragonborn','cow','deer','raccoon','otter','axolotl','jackalope','kitsune','gargoyle','manticore','sphinx','platypus','crocodile','chicken','satyr','harpy','lizardfolk','basilisk','catfolk','shadow-fiend','horse','monkey','llama'].includes(type);
 if(/\btail\b/.test(p)&&!hasTail&&type!=='red-panda')throw Error('This character has no separate tail. Choose a mermaid or a tailed base.');
 if(colorTarget==='tail'&&type==='whale')throw Error('Whale currently uses one solid color.');
 if(colorTarget==='wings'&&!WING_STYLES.includes(fantasy)&&!WINGED_BASES.includes(type))throw Error('Choose a winged mythical trait or base before coloring the wings.');
 if(colorTarget==='outfit'&&!role)throw Error('Name a class or outfit first, such as ranger, bard, wizard, knight, or ninja.');
 if(/\bus\b/.test(p)&&/\buk\b/.test(p))throw Error('Choose US or UK terminology, not both.');
 return {type,fantasy,role,accessories,size:sizes[0]||'medium',main,accent,colorTarget,descriptors,beginner:matchWord(p,['beginner','beginnerfriendly','easy','simple','basic']),terms:/\buk\b/.test(p)?'UK':/\bus\b/.test(p)?'US':null};
}
