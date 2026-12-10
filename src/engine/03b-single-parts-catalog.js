/* Single-part catalog: the one authority for generic part types, sizes,
   parser words and legacy keys. Studio renders and generates from this list. */
const SINGLE_PART_CATALOG=Object.freeze([
  {key:'head',name:'Head',plural:'heads',category:'Head',kind:'round',words:['head','heads'],note:'This generic head has no face, ears, neck opening or hair. Add those features after the piece is closed.',sizes:{small:{max:30,straight:27},medium:{max:42,straight:35},large:{max:54,straight:43}}},
  {key:'body',name:'Body',plural:'bodies',category:'Body',kind:'round',words:['body','bodies','torso'],note:'This generic body has no neck opening, limbs or tail. Sew or join it where your project needs it.',sizes:{small:{max:24,straight:21},medium:{max:36,straight:29},large:{max:48,straight:40}}},
  {key:'arm',name:'Arm',plural:'arms',category:'Arm',kind:'round',words:['arm','arms'],note:'This is one generic arm with a closed base and a closed end. Make two for a pair.',sizes:{small:{max:9,straight:10},medium:{max:12,straight:16},large:{max:15,straight:22}}},
  {key:'leg',name:'Leg',plural:'legs',category:'Leg',kind:'round',words:['leg','legs'],note:'This is one generic leg with a closed base and a closed end. Make two for a pair.',sizes:{small:{max:12,straight:12},medium:{max:15,straight:18},large:{max:18,straight:24}}},
  {key:'paw',name:'Paw / hand',plural:'paws / hands',category:'Hand',kind:'round',words:['paw','paws','hand','hands'],note:'This is one generic paw or hand. Add a thumb, claws or markings after the piece is closed.',sizes:{small:{max:9,straight:6},medium:{max:12,straight:8},large:{max:15,straight:10}}},
  {key:'foot',name:'Foot',plural:'feet',category:'Foot',kind:'round',words:['foot','feet'],note:'This is one generic rounded foot. It is not a shaped shoe. Make two for a pair.',sizes:{small:{max:12,straight:6},medium:{max:15,straight:8},large:{max:18,straight:10}}},
  {key:'nose',name:'Nose',plural:'noses',category:'Face',kind:'round',words:['nose','noses'],note:'This is a small generic nose. Sew it to a face after it is closed. Add nostrils with embroidery if you want them.',sizes:{small:{max:9,straight:2},medium:{max:12,straight:3},large:{max:15,straight:4}}},
  {key:'muzzle',name:'Muzzle',plural:'muzzles',category:'Face',kind:'rows',words:['muzzle','muzzles','snout','snouts'],note:'This is a flat generic muzzle. Sew it to a face, then add the nose on top if needed.',sizes:{small:[6,8,10,10,8,6],medium:[8,10,12,12,10,8],large:[10,12,14,14,12,10]}},
  {key:'ear',name:'Ear',plural:'ears',category:'Ear',kind:'rows',words:['ear','ears'],note:'This is one flat generic ear. Make two for a pair. Fold or sew it as your project needs.',sizes:{small:[4,6,8,6,4],medium:[5,7,9,7,5],large:[6,8,10,8,6]}},
  {key:'tail',name:'Tail',plural:'tails',category:'Tail',kind:'round',words:['tail','tails'],note:'This is one tapered generic tail with a narrow closed tip and a closed base.',sizes:{small:{max:9,straight:6,endCount:3},medium:{max:12,straight:10,endCount:3},large:{max:15,straight:14,endCount:3}}},
  {key:'wing',name:'Wing',plural:'wings',category:'Wing',kind:'rows',words:['wing','wings'],note:'This is one flat generic wing. Make two for a pair. Sew it along the base edge.',sizes:{small:[4,6,8,10,10,8,6,4],medium:[6,8,10,12,12,10,8,6],large:[8,10,12,14,14,12,10,8]}},
  {key:'horn',name:'Horn',plural:'horns',category:'Horn',kind:'round',adjustable:true,words:['horn','horns'],note:'This is one generic horn with a closed base and a closed end. Add ridges or rings before you attach it.',sizes:{small:{max:9,straight:4},medium:{max:12,straight:6},large:{max:15,straight:8}}},
  {key:'fin',name:'Fin',plural:'fins',category:'Wing',kind:'rows',adjustable:true,words:['fin','fins'],note:'This is one flat generic fin worked in rows. Make two for a pair. Sew it along the base edge.',sizes:{small:{max:5},medium:{max:7},large:{max:9}}},
  {key:'hoof',name:'Hoof',plural:'hooves',category:'Foot',kind:'round',adjustable:true,words:['hoof','hooves'],note:'This is one generic hoof with a closed base and a closed end. It is a simple rounded piece, not a shaped shoe. Make two for a pair.',sizes:{small:{max:9,straight:2},medium:{max:12,straight:3},large:{max:15,straight:4}}},
  {key:'thumb',name:'Thumb',plural:'thumbs',category:'Hand',kind:'round',adjustable:true,words:['thumb','thumbs'],note:'This is one generic thumb with a closed base and a closed end. Add it to a paw or hand after both pieces are closed. Make two if your project needs a pair.',sizes:{small:{max:6,straight:3},medium:{max:9,straight:4},large:{max:12,straight:5}}},
  {key:'tentacle',name:'Tentacle',plural:'tentacles',category:'Tail',kind:'round',adjustable:true,words:['tentacle','tentacles'],note:'This is one generic tentacle with a closed base and a closed end. Add suckers with embroidery if you want them.',sizes:{small:{max:6,straight:7},medium:{max:9,straight:10},large:{max:12,straight:13}}}
]);
/* Old keys and input names keep saved parts and old requests usable after a rename.
   Add a successor here when a part type is renamed. */
const SINGLE_PART_ALIASES=Object.freeze({hand:'paw',hands:'paw',paws:'paw',torso:'body',snout:'muzzle',snouts:'muzzle'});
/* Add a key here only when a part type is retired from new manual choices.
   Its saved parts and old requests stay usable through the map above. */
const RETIRED_SINGLE_PARTS=Object.freeze({});
const singlePartKey=value=>{const key=RETIRED_SINGLE_PARTS[value]||value;return SINGLE_PART_ALIASES[key]||key;};
const singlePartCatalogKeys=()=>SINGLE_PART_CATALOG.filter(part=>!RETIRED_SINGLE_PARTS[part.key]).map(part=>part.key);
const singlePartByKey=value=>{const key=singlePartKey(value);return SINGLE_PART_CATALOG.find(part=>part.key===key)||null;};
