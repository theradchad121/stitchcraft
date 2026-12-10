/* Additive first-run guidance for the classic Create screen.
   The preserved shell and generator markup stay untouched; this module adds
   only the visible Create shortcut, prompt reset and catalog shortcut. */
(() => {
  const S=StitchStudio;
  if(!S)return;
  const $=S.$;
  const form=$('generator'),prompt=$('prompt');
  if(!form||!prompt)return;

  const heading=document.querySelector('.page-heading');
  if(heading&&!$('st-create-top')){
    const wrap=document.createElement('div');
    wrap.className='st-create-cta';
    const top=document.createElement('button');
    top.type='button';
    top.id='st-create-top';
    top.className='primary st-create-top';
    top.setAttribute('aria-describedby','st-create-note');
    top.innerHTML='Create my pattern <span aria-hidden="true">&rarr;</span>';
    const note=document.createElement('span');
    note.id='st-create-note';
    note.className='st-create-note';
    note.textContent='Uses the idea and settings below. You can change them first.';
    wrap.append(top,note);
    const edition=heading.querySelector('.edition');
    heading.insertBefore(wrap,edition||null);
    top.onclick=()=>{
      if(typeof form.requestSubmit==='function')form.requestSubmit();
      else form.dispatchEvent(new Event('submit',{bubbles:true,cancelable:true}));
    };
  }

  if(heading&&!$('st-create-jumps')){
    const jumps=document.createElement('nav');
    jumps.id='st-create-jumps';jumps.className='st-create-jumps';jumps.setAttribute('aria-label','Create page shortcuts');
    const destinations=[['Idea','prompt'],['Catalog','catalog-search'],['Colors','part-color-controls'],['Size and yarn','size'],['Gauge','gauge']];
    jumps.innerHTML='<span>Jump to</span>'+destinations.map(([label,id])=>`<button type="button" data-jump="${id}">${label}</button>`).join('');
    heading.after(jumps);
    jumps.onclick=event=>{
      const trigger=event.target.closest('[data-jump]');if(!trigger)return;
      const target=$(trigger.dataset.jump);if(!target)return;
      const details=target.closest('details');if(details)details.open=true;
      target.scrollIntoView({behavior:'smooth',block:'center'});
      setTimeout(()=>{const control=target.matches('input,select,textarea,button')?target:target.querySelector('input,select,textarea,button');control?.focus({preventScroll:true});},250);
    };
  }

  const hint=prompt.nextElementSibling;
  if(hint&&hint.classList.contains('hint')){
    hint.id='st-prompt-help';
    hint.textContent='The filled-in example is only a starting point. Edit it, choose a quick idea, or clear it to build from manual controls.';
    prompt.setAttribute('aria-describedby','st-prompt-help');
  }

  if(!$('st-clear-prompt')){
    const headingRow=document.createElement('div');
    headingRow.className='st-prompt-heading';
    const label=document.createElement('span');
    label.textContent='Describe your amigurumi';
    const clear=document.createElement('button');
    clear.type='button';
    clear.id='st-clear-prompt';
    clear.className='text-button st-clear-prompt';
    clear.textContent='Clear prompt';
    headingRow.append(label,clear);
    prompt.before(headingRow);
    clear.onclick=()=>{
      prompt.value='';
      const size=$('size');
      if(size)size.value='auto';
      prompt.dispatchEvent(new Event('input',{bubbles:true}));
      prompt.focus();
    };
  }

  const catalog=[...document.querySelectorAll('details.builder-details')]
    .find(d=>/Explore the character catalog/i.test(d.querySelector('summary')?.textContent||''));
  const buildDetails=$('base-builder')?.closest('details');
  if(catalog&&buildDetails&&!$('st-browse-catalog')){
    catalog.id='st-catalog-details';
    const browse=document.createElement('button');
    browse.type='button';
    browse.id='st-browse-catalog';
    browse.className='quiet st-browse-catalog';
    browse.textContent='Browse visual catalog';
    browse.setAttribute('aria-controls',catalog.id);
    const grid=buildDetails.querySelector('.form-grid');
    if(grid)grid.before(browse);
    else buildDetails.append(browse);
    browse.onclick=()=>{
      catalog.open=true;
      catalog.scrollIntoView({behavior:'smooth',block:'start'});
      setTimeout(()=>$('catalog-search')?.focus(),50);
    };
  }
})();
