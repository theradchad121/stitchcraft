# Legacy storage schema

## Keys (exact strings)

| Key | Shape and handling |
|---|---|
| stitchcraft.projects.v2 | JSON {schemaVersion:2, library:ProjectRecord[], currentId:string or null, workspace:Workspace}. saveStore writes the envelope atomically as one localStorage value. |
| stitchcraft.builderDraft | JSON {schemaVersion:1, designMode, values, fleeceTexture, construction, designColors, customColorParts}. values stores generator input/select values as strings, excluding catalog search/files. |
| stitchcraft.ui.v1 | JSON {sections: {[key]:boolean}, anatomyView:front/side/back}. Up to 250 saved section keys. Independent of JSON backup. |
| stitchcraft.library.v1 | Read when v2 absent. Array normalized as records; non-array/raw invalid content retained as recovery record. Never deleted by initialization. |
| stitchcraft.current.v1 | Read when v2 absent. Active record replaces matching library ID or is inserted. Never deleted by initialization. |

stitchcraft.projects.v2:editor is a Web Locks name, not persisted JSON. stitchcraft.json is a filename suffix, not a storage key. No IndexedDB, PDF blob store or service worker is present in the frozen reference.

## ProjectRecord

schemaVersion (normalized to 2); id; pattern; checked (unique valid pieceId:rowNumber keys); edited (personal text or null); sourceInput; designMode; updatedAt; name; notes; projectStatus (planned, in-progress, finished, archived); componentProgress (piece IDs to stage booleans); workStep (round key or guided-action key); stitchCounters (nonnegative integer map); readiness (boolean map); revisions; finishingChecks; piecePairs; roundNotes; guideChecks; sampleReview; previousInstructions; guidanceNotice; pairReviews; progressPhotos; legacy; legacyReason. Recovered records can contain raw. Other record fields survive structuredClone normalization. Invalid optional structures mark the record legacy rather than deleting it.

Revisions: maximum 10 during checkpoint; {id,at,label,state}; state includes name,notes,edited,projectStatus,checked,componentProgress,workStep. piecePairs: maximum 100, {id,a,b,notes,applied:{pieceId:boolean}}; a != b. roundNotes: at most 10,000 keys; each value <=4,000 characters. sampleReview: {status,notes}; status is not tested/in progress/needs revision/sample completed; notes <=12,000. previousInstructions: {at,pattern} preserving pre-guidance pattern. progressPhotos: maximum 20, {id,target,caption,data}; caption <=500 and data URL <=500,000 characters; JPEG/PNG/WebP accepted by validator. pairReviews: nested boolean maps. guideChecks: boolean map.

## Generated Pattern (stored, not just regenerated from prompt)

version,prompt,spec,options,title,description,recipe,palette,difficulty,pieces,assembly,joins,fitAdjustments,neckCount,mainNote,sizeNote,sizeEstimate,rowGauge,notes,attachments,construction,makeOrder,constructionOrderVersion,checks,yarnEstimate,yarnByColor,legend; UI generation additionally sets guidanceVersion=2.

spec: type,fantasy,role,accessories,size,main,accent,colorTarget,descriptors,beginner,terms,partColors; prototypes also bodyStyle. options: yarnPalette,size,yarn,hook,terms,units,gauge,rowGauge,construction,accessories,partColors; prototypes also bodyStyle/fleeceTexture. Preserve unknown keys at every nesting level in future migrations.

Piece: id,name,color,mode,rows,max,startCount,endCount,startOpen,closed,edge,stuffing,note,finish,attachmentSpec; optional shaped,fitPlan,attachment and construction metadata. Row: number,text,count,consume; optional seed,foundation,foundationRing,ops {sc,inc,dec,repeats},staggered,shapePlan,rowShape,openingPlan,openingFrame,shortRowPlan,before,hostJoins. Attachment: part,host,method,placement,span,zone,interface,partEdge,hostEdge,coverage,partCapacity,joinTiming; optional hostBand/hostRound/hostOffset. Store full nested objects rather than reconstructing them from this abbreviated field list.

## Workspace

palettes (up to 100, {id,name,brand,colors,shades}); trash (up to five {record,deletedAt}); preferences {fontSize:20/24/26/30/34/40,hand:left/right,largeTargets:boolean}; changedAt,lastBackupAt,lastBuilderBackup; samples (up to 500); backupReminderAfter (epoch milliseconds). A sample has id,name,brand,shade,yarn,hook,gauge,rowGauge,width,height,grams,meters,notes; numeric measurements positive or null; yarn dk/worsted/bulky/other. Unknown workspace fields are currently dropped on normalization.

## Portable backup

{format:'stitchcraft-backup',schemaVersion:2,exportedAt,library,currentId,builder,originalStorage,workspace}. originalStorage contains strings for the two v1 keys. Import preview validates format and array, normalizes projects/workspace and reports conflicts. Commit merges, assigns new IDs on collisions, keeps existing projects, merges samples by content ignoring ID, and restores builder only if selected. Size limit 30 MB. Import does not restore originalStorage into v1 keys. Export does not include ui.v1. Unknown envelope fields are not retained by existing import/save.
