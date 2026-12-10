/* End-of-round count checks for classic crochet mode. */
(() => {
  const S=StitchStudio;
  if(!S)return;
  const {$,esc,notify}=S;
  if(Array.isArray(typeof DAILY_FIELDS!=='undefined'?DAILY_FIELDS:null)&&!DAILY_FIELDS.includes('countChecks'))DAILY_FIELDS.push('countChecks');
  function currentStep(){
    if(typeof current==='undefined'||!current?.pattern||current.legacy||current.edited)return null;
    if(typeof workSteps!=='function')return null;
    return workSteps().find(item=>item.key===current.workStep)||null;
  }
  function targetFor(step){
    const count=Number(step?.row?.count);
    return Number.isInteger(count)&&count>=0?count:null;
  }
  function savedValue(key){
    const value=current?.countChecks?.[key];
    return Number.isInteger(value)&&value>=0?value:'';
  }
  function advice(row,actual){
    if(typeof countAdvice==='function')return countAdvice(row,actual);
    const difference=actual-row.count;
    return 'Expected '+row.count+'; counted '+actual+'. '+(difference===0?'The count matches.':Math.abs(difference)+(difference>0?' extra stitches.':' stitches short.'))+' Recount before changing the instructions.';
  }
  function recoverySteps(step,actual,target){
    const difference=actual-target,label=step.piece.mode==='row'?'row':'round';
    return [
      'Place a stitch marker in the first stitch of this '+label+', then recount in groups of ten instead of one long run.',
      difference>0?'Look for a repeat worked twice, an extra stitch made at the join, or a turning chain counted as a stitch.':'Look for a missed stitch at the join, a stitch worked into only one loop, or a skipped stitch inside a repeat.',
      'Compare this total with the previous '+label+' count. If the previous count was verified, undo back to it and work this '+label+' again.',
      'Check the count twice before changing the written pattern. The written total is the target; the pattern is not automatically wrong.'
    ];
  }
  function recoveryHtml(step,actual,target,previous){
    if(target==null||actual===''||actual===target)return '';
    const label=step.piece.mode==='row'?'row':'round';
    return `<details class="count-recovery" open><summary>My count is off — recover step by step</summary><p>You are ${Math.abs(actual-target)} stitch${Math.abs(actual-target)===1?'':'es'} ${actual>target?'over':'short'} on this ${label}. Pause before ripping anything out.</p><ol>${recoverySteps(step,actual,target).map(text=>`<li>${esc(text)}</li>`).join('')}</ol>${previous?`<button type="button" class="quiet" id="count-previous">Open previous step</button>`:''}</details>`;
  }
  function bindPrevious(previous){
    const button=$('count-previous');if(!button||!previous)return;
    button.onclick=()=>{current.workStep=previous.key;if(typeof persist==='function')persist();render();$('work-panel')?.scrollIntoView({block:'start'});};
  }
  function renderCheck(){
    if(typeof working==='undefined'||!working)return;
    const panel=$('work-panel');if(!panel)return;
    const step=currentStep();if(!step)return;
    const target=targetFor(step),key=step.key,steps=typeof workSteps==='function'?workSteps():[],index=steps.findIndex(item=>item.key===key),previous=index>0?steps[index-1]:null;
    const actual=savedValue(key);
    panel.insertAdjacentHTML('beforeend',`<section class="count-check" id="round-count-check"><h3>End-of-round count</h3><p class="hint">Count every completed stitch after this ${step.piece.mode==='row'?'row':'round'}. This check is separate from the counter and does not complete the step.</p><form id="round-count-form"><label>My count after the ${step.piece.mode==='row'?'row':'round'}<input id="round-actual-count" type="number" min="0" step="1" inputmode="numeric" value="${actual}" ${typeof readOnly!=='undefined'&&readOnly?'disabled':''}></label><button type="submit" class="primary" ${typeof readOnly!=='undefined'&&readOnly?'disabled':''}>Check count</button></form><p id="round-count-result" role="status" class="${actual!==''&&actual===target?'count-ok':'count-check-message'}">${actual===''?'Enter the number of stitches you counted.':actual===target?'✓ '+target+' stitches — matches the written total.':esc(advice(step.row,actual))}</p>${recoveryHtml(step,actual,target,previous)}</section>`);
    bindPrevious(previous);
    const form=$('round-count-form');form.onsubmit=event=>{
      event.preventDefault();
      if(typeof readOnly!=='undefined'&&readOnly)return;
      const value=Number($('round-actual-count').value);
      if(!Number.isInteger(value)||value<0){$('round-count-result').textContent='Enter a whole stitch count of zero or more.';$('round-count-result').className='count-check-message';return;}
      if(typeof recordDaily==='function')recordDaily('project',typeof dailyState==='function'?dailyState():null,'end-of-round count');
      current.countChecks||={};current.countChecks[key]=value;
      if(typeof persist==='function')persist();
      const result=$('round-count-result');result.className=value===target?'count-ok':'count-check-message';result.textContent=value===target?'✓ '+target+' stitches — matches the written total.':advice(step.row,value);
      const section=$('round-count-check');section?.querySelector('.count-recovery')?.remove();
      if(value!==target&&section)section.insertAdjacentHTML('beforeend',recoveryHtml(step,value,target,previous));
      bindPrevious(previous);
      if(value===target)notify('Count verified for this step.');
    };
  }
  const baseRenderWork=typeof renderWork==='function'?renderWork:null;
  if(baseRenderWork)renderWork=function(){baseRenderWork();renderCheck();};
  S.countCheck={render:renderCheck,recoverySteps};
})();
