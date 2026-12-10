(function(root){
'use strict';
const VERSION='2.8.0';
const COLORS=['lavender','purple','lilac','pink','rose','red','orange','ginger','yellow','mustard','gold','silver','green','sage','mint','teal','blue','navy','turquoise','cream','white','ivory','beige','tan','brown','chocolate','gray','grey','black','peach','coral'];
const BASES={bunny:['bunny','bunnies','rabbit','rabbits'],bear:['bear','bears','teddy'],cat:['cat','cats','kitten','kitty'],fox:['fox','foxes'],dog:['dog','dogs','puppy'],frog:['frog','frogs'],mouse:['mouse','mice'],panda:['panda','pandas'],penguin:['penguin','penguins'],whale:['whale','whales'],ball:['ball','balls','sphere'],human:['human','person','doll'],dragon:['dragon','dragons'],unicorn:['unicorn','unicorns']};
const FANTASY_META={
 mermaid:{name:'Mermaid',summary:'Tail and two fins replace the legs'},fairy:{name:'Fairy',summary:'Two pairs of delicate wings'},dragon:{name:'Dragon',summary:'Wings, horns, and a tapered tail'},unicorn:{name:'Unicorn',summary:'Horn and embroidered mane'},angel:{name:'Angel',summary:'Feather-like wings and a soft halo'},demon:{name:'Demon',summary:'Horns, bat-like wings, and a tapered tail'},phoenix:{name:'Phoenix',summary:'Firebird wings, crest, and tail plumes'},pegasus:{name:'Pegasus',summary:'A pair of broad feather-like wings'},griffin:{name:'Griffin',summary:'Eagle beak and a pair of broad wings'},aquatic:{name:'Aquatic',summary:'Side fins and a dorsal fin'},mushroom:{name:'Mushroom',summary:'A rounded cap worn over the crown'}
};
const ROLE_META={
 ninja:{name:'Ninja',summary:'Tunic, headband, and face mask',color:'black'},knight:{name:'Knight',summary:'Helmet, shield, and soft sword',color:'silver'},wizard:{name:'Wizard',summary:'Pointed hat and soft wand',color:'purple'},barbarian:{name:'Barbarian',summary:'Wide belt and soft battle axe',color:'brown'},bard:{name:'Bard',summary:'Sash and soft lute',color:'purple'},cleric:{name:'Cleric',summary:'Stole and round medallion',color:'white'},druid:{name:'Druid',summary:'Leaf collar and soft staff',color:'sage'},fighter:{name:'Fighter',summary:'Helmet, shield, and soft sword',color:'gray'},monk:{name:'Monk',summary:'Sash, headband, and wrist wraps',color:'orange'},paladin:{name:'Paladin',summary:'Helm, shield, and soft hammer',color:'gold'},ranger:{name:'Ranger',summary:'Hood and soft quiver',color:'green'},rogue:{name:'Rogue',summary:'Hood, belt, and soft dagger',color:'black'},sorcerer:{name:'Sorcerer',summary:'Shoulder mantle and magic orb',color:'red'},warlock:{name:'Warlock',summary:'Hood and soft spellbook',color:'purple'},pirate:{name:'Pirate',summary:'Tricorn hat, eye patch, and sash',color:'navy',aliases:['pirate','pirates','corsair','corsairs']},witch:{name:'Witch',summary:'Crooked hat and soft broom',color:'black',aliases:['witch','witches']},artificer:{name:'Artificer',summary:'Goggles, tool belt, and soft wrench',color:'brown',aliases:['artificer','artificers','inventor','inventors']},samurai:{name:'Samurai',summary:'Soft helmet, sash, and sword',color:'red',aliases:['samurai']},chef:{name:'Chef',summary:'Toque, apron, and soft spoon',color:'white',aliases:['chef','chefs','cook','cooks']},astronaut:{name:'Astronaut',summary:'Helmet hood, chest panel, and backpack',color:'silver',aliases:['astronaut','astronauts']},royal:{name:'Royal',summary:'Soft crown and short cape',color:'purple',aliases:['royal','royals','king','kings','queen','queens','prince','princes','princess','princesses']},explorer:{name:'Explorer',summary:'Brim cap, backpack, and binoculars',color:'green',aliases:['explorer','explorers','adventurer','adventurers']},
 'magical-guardian':{name:'Magical guardian',summary:'Ribbon mantle, star brooch, and soft star wand',color:'pink',aliases:['magical guardian','magical guardians','magical hero','magical heroes','sparkle hero','sparkle heroes']},
 'demon-hunter':{name:'Demon hunter',summary:'Long split coat, belt, and soft moon blade',color:'navy',aliases:['demon hunter','demon hunters','night hunter','night hunters','fiend hunter','fiend hunters']},
 'spirit-swordsman':{name:'Spirit swordsman',summary:'Layered sash, charm panel, and soft spirit blade',color:'teal',aliases:['spirit swordsman','spirit swordsmen','spirit warrior','spirit warriors','spectral swordsman','spectral swordsmen']},
 'shrine-guardian':{name:'Shrine guardian',summary:'Layered shrine sash, two charm panels, and a soft staff',color:'red',aliases:['shrine guardian','shrine guardians','shrine keeper','shrine keepers','temple guardian','temple guardians']}
};
const ACCESSORY_META={
 'round-glasses':{name:'Round glasses',summary:'Soft round frames across the eye line',slot:'face',kind:'glasses',aliases:['round glasses','round spectacles'],color:'black'},
 'square-glasses':{name:'Square glasses',summary:'Soft square frames across the eye line',slot:'face',kind:'glasses',aliases:['square glasses','square spectacles'],color:'black'},
 'half-moon-glasses':{name:'Half-moon glasses',summary:'Low half-moon reading frames',slot:'face',kind:'glasses',aliases:['half moon glasses','half-moon glasses','reading glasses'],color:'gold'},
 monocle:{name:'Monocle',summary:'One soft round lens frame with no loose chain',slot:'face',kind:'glasses',aliases:['monocle'],color:'gold'},
 beanie:{name:'Beanie',summary:'A close-fitting soft cap',slot:'head',kind:'flexible-hat',aliases:['beanie','beanie hat'],color:'purple'},
 beret:{name:'Beret',summary:'A soft flat-topped beret',slot:'head',kind:'flexible-hat',aliases:['beret'],color:'red'},
 'bucket-hat':{name:'Bucket hat',summary:'A soft crown with a short brim',slot:'head',kind:'full-hat',aliases:['bucket hat'],color:'sage'},
 'sun-hat':{name:'Sun hat',summary:'A soft crown with a wide flexible brim',slot:'head',kind:'full-hat',aliases:['sun hat','sunhat'],color:'mustard'},
 'top-hat':{name:'Top hat',summary:'A tall soft crown and flat brim',slot:'head',kind:'full-hat',aliases:['top hat','topper'],color:'black'},
 bonnet:{name:'Bonnet',summary:'A soft fitted bonnet with a secure chin band',slot:'head',kind:'flexible-hat',aliases:['bonnet'],color:'pink'},
 'flower-crown':{name:'Flower crown',summary:'A soft headband with embroidered flowers',slot:'head',kind:'band',aliases:['flower crown','floral crown'],color:'green'},
 'leaf-headband':{name:'Leaf headband',summary:'A slim band with surface-crochet leaves',slot:'head',kind:'band',aliases:['leaf headband','leafy headband'],color:'green'},
 'star-headband':{name:'Star headband',summary:'A slim band with a flat soft star',slot:'head',kind:'band',aliases:['star headband','star band'],color:'gold'},
 'feather-clip':{name:'Feather clip',summary:'A soft feather-shaped side accent',slot:'head',kind:'feather',aliases:['feather clip','feather accessory','soft feather'],color:'teal'},
 scarf:{name:'Plain scarf',summary:'A short soft scarf secured to the body',slot:'neck',kind:'neckwear',aliases:['plain scarf','scarf'],color:'teal'},
 'striped-scarf':{name:'Striped scarf',summary:'A short scarf with surface-crochet stripes',slot:'neck',kind:'neckwear',aliases:['striped scarf'],color:'red'},
 kerchief:{name:'Kerchief',summary:'A flat neck kerchief with no loose ties',slot:'neck',kind:'neckwear',aliases:['kerchief','neckerchief'],color:'navy'},
 'bow-tie':{name:'Bow tie',summary:'A small flat bow secured at the neck',slot:'neck',kind:'neckwear',aliases:['bow tie','bowtie'],color:'red'}
};
const ACCESSORIES=Object.keys(ACCESSORY_META);
const PART_COLOR_KEYS=['body','details','mythical','outfit','wings','tail','shell','faceAccessory','headAccessory','neckAccessory'];
const FANTASIES=Object.keys(FANTASY_META),ROLES=Object.keys(ROLE_META);
const WING_STYLES=['fairy','dragon','angel','demon','phoenix','pegasus','griffin'];
const WINGED_BASES=['dragon','cthulhu','imp','owl','phoenix','pegasus','griffin','pigasus','bee','bat','gargoyle','manticore','sphinx','mothman','chicken','harpy','tengu','shadow-fiend','butterfly','ladybug'];
const DEFAULTS={bunny:'lavender',bear:'brown',cat:'ginger',fox:'orange',dog:'tan',frog:'green',mouse:'gray',panda:'white',penguin:'black',whale:'blue',ball:'sage',human:'peach',dragon:'green',unicorn:'white'};
