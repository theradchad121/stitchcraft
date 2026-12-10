/* Bundled English model; worker permits only its embedded language-data request. */
(() => {
  const S=StitchStudio;let workerURL;
  async function createOCR(logger){
    if(!globalThis.Tesseract){const data=JSON.parse(document.getElementById('st-ocr-code').textContent),payload=globalThis.StitchStudioPayload;const [main,core,worker,english]=await Promise.all([payload.text(data,'main'),payload.text(data,'core'),payload.text(data,'worker'),payload.base64(data,'english')]);const script=document.createElement('script');script.textContent=main;document.head.append(script);
      const language=`const languageBytes=Uint8Array.from(atob(${JSON.stringify(english)}),c=>c.charCodeAt(0));self.fetch=async input=>{if(String(input).endsWith('/eng.traineddata'))return new Response(languageBytes);throw new Error('Offline OCR blocked an unexpected network request');};\n`;
      workerURL=URL.createObjectURL(new Blob([core,'\n',language,worker],{type:'application/javascript'}));
    }
    return Tesseract.createWorker('eng',1,{workerPath:workerURL,workerBlobURL:false,langPath:'https://stitchcraft.invalid/offline',gzip:false,cacheMethod:'none',logger});
  }
  async function ocrSource(id){
    S.writable();const source=S.find(id);const {answer,data}=await S.dialog('Recognize scanned text',`<p>English OCR runs on this device. Crochet abbreviations and stitch counts need careful review. Original PDF text stays unchanged.</p>${S.input('First page','first',1,'number')}${S.input('Last page (up to 20 per pass)','last',Math.min(source.pageCount||1,20),'number')}`, [['Recognize text','save'],['Cancel','cancel']]);if(answer!=='save')return;
    const first=Number(data.get('first')),last=Number(data.get('last'));if(!Number.isInteger(first)||!Number.isInteger(last)||first<1||last<first||last>(source.pageCount||500)||last-first>=20)throw Error('Choose an existing page range of at most 20 pages.');
    let worker,cancelled=false;const d=document.createElement('dialog');d.className='st-dialog';d.innerHTML='<h2>Reading scanned pages</h2><p role="status">Starting offline OCR…</p><button type="button">Cancel OCR</button>';document.body.append(d);d.showModal();const cancel=()=>{cancelled=true;worker?.terminate();d.close();d.remove();};d.querySelector('button').onclick=cancel;d.oncancel=e=>{e.preventDefault();cancel();};
    try{worker=await createOCR(m=>{if(d.isConnected)d.querySelector('p').textContent=m.status+' · '+Math.round((m.progress||0)*100)+'%';});if(cancelled)return;
      const recognized=[];for(let n=first;n<=last;n++){if(cancelled)return;const canvas=await S.sourceCanvas(source,n);const result=await worker.recognize(canvas);recognized.push({page:n,text:S.M.ocrClean(result.data.text),rawText:result.data.text,confidence:result.data.confidence});}
      if(cancelled)return;const next={...source,ocrPasses:[...(source.ocrPasses||[]),{at:S.M.stamp(),language:'eng',pages:recognized}],updatedAt:S.M.stamp()};await S.save([next]);d.close();d.remove();S.notify('OCR text retained separately from the original. Review and correct it before saving parts.');const pages=Array.from({length:source.pageCount||last},()=> '');for(const p of recognized)pages[p.page-1]=p.text;await S.reviewSource(id,pages);S.render();
    }catch(e){if(!cancelled)throw e;}finally{await worker?.terminate();d.remove();}
  }
  S.createOCR=createOCR;S.actions['source-ocr']=el=>ocrSource(el.dataset.id);
})();
