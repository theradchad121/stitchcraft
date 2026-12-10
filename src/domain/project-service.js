/** Project operations, independent of DOM and global UI state. */
function createProjectService({runtime, codec, clone=structuredClone}) {
  function title(record) {
    return typeof record.name==='string' && record.name.trim()
      ? record.name.trim()
      : typeof record.pattern?.title==='string' ? record.pattern.title : 'Recovered project';
  }
  function upsert(library, record) {
    const next=[...library], index=next.findIndex(item=>item.id===record.id);
    if(index<0) next.unshift(clone(record));
    else next[index]=clone(record);
    return next;
  }
  function duplicate(record) {
    const copy=clone(record);
    copy.id=runtime.ids.next();
    copy.name=title(record)+' (copy)';
    copy.checked=[];
    for(const field of ['pairReviews','progressPhotos','guideChecks','sampleReview','roundNotes','stitchCounters','readiness','workStep','checkedAt','countChecks']) delete copy[field];
    copy.componentProgress={};
    copy.finishingChecks={};
    copy.piecePairs=(copy.piecePairs||[]).map(pair=>({...pair,applied:{}}));
    copy.updatedAt=runtime.clock.iso();
    // Preserve legacy semantics: instructions, unknown fields and revisions stay.
    return copy;
  }
  function snapshot(record) {
    return {
      name:record.name||'', notes:record.notes||'', edited:record.edited||null,
      projectStatus:record.projectStatus||'planned', checked:[...record.checked],
      componentProgress:clone(record.componentProgress||{}), workStep:record.workStep||null
    };
  }
  function revisions(record,label,force=false) {
    const history=Array.isArray(record.revisions)?record.revisions:[];
    if(!force && history[0]?.label===label && runtime.clock.now()-new Date(history[0].at).getTime()<30000) return history;
    return [{id:runtime.ids.next(),at:runtime.clock.iso(),label,state:snapshot(record)},...history].slice(0,10);
  }
  function prepareImport({library,current,records,currentId,workspace,incomingWorkspace}) {
    const imported=records.map(record=>clone(record)), ids=new Set(library.map(record=>record.id));
    let active=current;
    for(const record of imported) {
      const originalId=record.id;
      if(ids.has(record.id)) record.id=runtime.ids.next();
      ids.add(record.id);
      if(originalId===currentId) active=record;
    }
    const mergedWorkspace=codec.mergeWorkspace(workspace,incomingWorkspace);
    return {library:[...imported,...library],current:active,workspace:mergedWorkspace,count:imported.length};
  }
  function writeStore(key,library,current,workspace) {
    // One synchronous write; errors go to the caller's existing recovery UI.
    runtime.storage.setItem(key,JSON.stringify({schemaVersion:2,library,currentId:current?.id||null,workspace}));
  }
  return Object.freeze({title,upsert,duplicate,snapshot,revisions,prepareImport,writeStore});
}

