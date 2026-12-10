// Wait for classic setup; keep Create usable even if Studio storage cannot open.
(() => {
  const begin=()=>{if(typeof ready!=='undefined'&&ready&&document.getElementById('comfort-dialog'))StitchStudio.init().catch(console.error);else setTimeout(begin,50);};
  begin();
})();
