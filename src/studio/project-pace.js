/* Add completion timestamps to classic guided projects without changing their storage format. */
(() => {
  if(typeof persist!=='function')return;
  const base=persist;
  persist=function(){
    if(typeof current!=='undefined'&&current&&!current.legacy&&Array.isArray(current.checked)){
      const checked=new Set(current.checked);
      current.checkedAt||={};
      const at=typeof platform!=='undefined'?platform.clock.iso():new Date().toISOString();
      for(const key of checked)if(!current.checkedAt[key])current.checkedAt[key]=at;
      for(const key of Object.keys(current.checkedAt))if(!checked.has(key))delete current.checkedAt[key];
    }
    return base();
  };
})();
