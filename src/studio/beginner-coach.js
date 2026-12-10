/* Additive beginner coach for the classic generated pattern and crochet mode.
   It adds a first-step card, an offline plain-English row helper and four basic
   stitch entries to the existing technique dialog. Stored directions and the
   engine are never changed. */
(() => {
  const S=StitchStudio;
  if(!S)return;
  const $=S.$,esc=S.esc;

  const TERMS=[
    ['dc2tog','double crochet 2 together','Work two double crochet stitches together into one.'],
    ['hdc2tog','half double crochet 2 together','Work two half double crochet stitches together into one.'],
    ['sc2tog','single crochet 2 together','Work two single crochet stitches together into one.'],
    ['sl st','slip stitch','Insert the hook, yarn over, and pull through the stitch and the loop on the hook.'],
    ['hdc','half double crochet','Yarn over, insert the hook and pull up a loop, then yarn over and pull through all three loops.'],
    ['dc','double crochet','Yarn over, insert the hook and pull up a loop, then yarn over and pull through two loops twice.'],
    ['tr','treble crochet','Yarn over twice, insert the hook and pull up a loop, then pull through two loops three times.'],
    ['BLO','back loop only','Work only into the back loop of each stitch, leaving the front loop free.'],
    ['FLO','front loop only','Work only into the front loop of each stitch.'],
    ['inc','increase','Work two single crochet stitches into the same stitch.'],
    ['dec','decrease','Work two stitches together so they become one.'],
    ['sc','single crochet','Insert the hook, yarn over, pull up a loop, yarn over again, and pull through both loops.'],
    ['ch','chain','Yarn over and pull through the loop on the hook.'],
    ['yo','yarn over','Wrap the working yarn over the hook.'],
    ['sts','stitches','More than one stitch.'],
    ['st','stitch','One completed stitch.'],
    ['sk','skip','Miss the stated stitch or space and work into the next one.'],
    ['sp','space','The open gap, usually under a chain.'],
    ['rnd','round','One circuit around the piece.'],
    ['rep','repeat','Work the bracketed or stated section again.'],
    ['tog','together','Combine the named stitches into one.'],
    ['magic ring','magic ring','An adjustable loop; work the starting stitches into it, then pull the tail to close.'],
    ['magic loop','magic ring','An adjustable loop; work the starting stitches into it, then pull the tail to close.'],
    ['MR','magic ring','An adjustable loop; work the starting stitches into it, then pull the tail to close.'],
    ['FO','fasten off','Cut the yarn and pull the end through the live loop.']
  ];
  const TERM_BY_KEY=new Map(TERMS.map(term=>[term[0].toLowerCase(),term]));
  const UK_OVERRIDES={
    dc2tog:['double crochet 2 together (UK = US single crochet 2 together)','Work two UK double crochet (US single crochet) stitches together into one.'],
    dc:['double crochet (UK = US single crochet)','Work one US single crochet for each UK dc.'],
    hdc:['half treble crochet (UK = US half double crochet)','Work one US half double crochet for each UK htr.'],
    tr:['treble crochet (UK = US double crochet)','Work one US double crochet for each UK tr.'],
    inc:['increase','Work two UK double crochet (US single crochet) stitches into the same stitch.'],
    dec:['decrease','Work two UK double crochet (US single crochet) stitches together.']
  };
  const TERM_RE=new RegExp('\\b(?:'+TERMS.map(term=>term[0].replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|')+')\\b','gi');
  const BASIC_TECHNIQUES={
    single:{
      title:'Single crochet · the base stitch',
      caption:'US single crochet = UK double crochet. This is the main stitch in these patterns.',
      steps:[
        'Insert the hook through the next stitch, unless the row says to work into a chain space or a specific loop.',
        'Yarn over and pull up a loop. You now have two loops on the hook.',
        'Yarn over again and pull through both loops. One single crochet is complete.'
      ],
      diagram:'<path class="st-anim-dash" d="M30 160H270"/><path d="M60 160L80 125L100 160L120 125L140 160L160 125L180 160L200 125L220 160"/><path class="st-anim-dash" d="M150 125C145 70 215 65 220 105C224 132 198 145 188 120"/><circle class="st-anim-pulse" cx="220" cy="80" r="14"/><text x="150" y="210">hook through next stitch</text><text x="235" y="55">pull through</text>'
    },
    ring:{
      title:'Magic ring · starting in the round',
      caption:'An adjustable loop gives a closed center. Follow the written start if your pattern uses a chain ring instead.',
      steps:[
        'Make a loop with the yarn tail behind the working yarn, or wrap the yarn around two fingers.',
        'Insert the hook into the loop, yarn over, and pull up a loop.',
        'Work the first round’s stitches into the loop. Pull the tail to close the center after the first few stitches.'
      ],
      diagram:'<circle class="st-anim-pulse" cx="150" cy="120" r="45"/><path class="st-anim-dash" d="M150 75C160 35 205 45 195 82"/><path d="M105 120H75M195 120H225"/><text x="150" y="205">adjustable loop</text><text x="150" y="25">first round</text>'
    },
    chain:{
      title:'Chain · the starting stitch',
      caption:'A chain makes the foundation or a turning chain between rows.',
      steps:[
        'Yarn over and pull through the loop on the hook.',
        'Repeat for the stated number of chains. The loop on the hook is not counted as a chain.',
        'For a turning chain, work the stated number, then turn the piece before the next row.'
      ],
      diagram:'<ellipse class="st-anim-pulse" cx="75" cy="120" rx="28" ry="18"/><ellipse class="st-anim-pulse st-delay-1" cx="130" cy="120" rx="28" ry="18"/><ellipse class="st-anim-pulse st-delay-2" cx="185" cy="120" rx="28" ry="18"/><ellipse class="st-anim-pulse st-delay-3" cx="240" cy="120" rx="24" ry="16"/><path d="M55 160C70 185 100 185 115 160"/><text x="150" y="205">chain</text>'
    },
    finish:{
      title:'Slip stitch & fasten off',
      caption:'Use the finish named by the pattern. A slip stitch joins; fastening off ends the working yarn.',
      steps:[
        'For a slip stitch, insert the hook, yarn over, and pull through the stitch and the loop on the hook.',
        'Cut the yarn leaving the tail named by the pattern.',
        'Pull the cut end through the last loop and snug it. Weave in the end later as directed.'
      ],
      diagram:'<path class="st-anim-dash" d="M55 160C100 80 150 210 195 120C215 80 245 95 235 130"/><path d="M190 150L270 90" stroke-dasharray="6 5"/><circle class="st-anim-pulse" cx="190" cy="150" r="12"/><text x="150" y="210">cut a tail</text><text x="245" y="65">pull through</text>'
    },
    increase:{
      title:'Increase · two stitches in one',
      caption:'Work two single crochet stitches into the same stitch. This adds one stitch to the round.',
      steps:[
        'Work the first single crochet into the next stitch as usual.',
        'Insert the hook into the same stitch again and work a second single crochet.',
        'Count both stitches in the new round. The increase is complete; move to the next stitch.'
      ],
      diagram:'<path class="st-anim-dash" d="M40 160H260"/><path d="M80 160L95 120M80 160L65 120"/><path d="M150 160L170 105M150 160L130 105"/><circle class="st-anim-pulse" cx="150" cy="160" r="12"/><text x="150" y="210">two stitches into one</text><text x="220" y="80">new stitch</text>'
    },
    decrease:{
      title:'Decrease · two stitches into one',
      caption:'Work two stitches together so they share one base. This removes one stitch from the round.',
      steps:[
        'Insert the hook into the next stitch, yarn over and pull up a loop.',
        'Insert the hook into the following stitch, yarn over and pull up a loop.',
        'Yarn over and pull through all three loops. One stitch now remains where two were.'
      ],
      diagram:'<path class="st-anim-dash" d="M40 160H260"/><path d="M105 160L125 105M105 160L85 105"/><path d="M105 105C130 70 170 70 195 105"/><circle class="st-anim-pulse" cx="150" cy="105" r="14"/><text x="150" y="210">join two stitches</text><text x="245" y="65">one loop remains</text>'
    },
    seam:{
      title:'Whipstitch seam · joining two edges',
      caption:'Place the edges together and work small stitches through both layers. Check the front before continuing.',
      steps:[
        'Pin the two edges together with the right sides facing the way the pattern directs. Count the stitches on each edge.',
        'Thread a yarn needle with matching yarn. Bring the needle through both layers at the first pair of stitches.',
        'Work small whipstitches through both layers, keeping the tension even. Do not pull the seam tight enough to pucker it.'
      ],
      diagram:'<path d="M70 175C100 140 125 190 150 155C175 190 205 140 230 175"/><path class="st-anim-dash" d="M90 120C120 80 180 80 210 120"/><path d="M90 120L100 145M120 102L128 132M150 95L150 128M180 102L172 132M210 120L200 145"/><circle class="st-anim-pulse" cx="150" cy="150" r="10"/><text x="150" y="215">through both layers</text><text x="245" y="70">even tension</text>'
    }
  };
  if(typeof TECHNIQUES==='object'&&TECHNIQUES){
    for(const [key,value] of Object.entries(BASIC_TECHNIQUES))if(!TECHNIQUES[key])TECHNIQUES[key]=value;
  }

  function termFor(key,terms){
    const base=TERM_BY_KEY.get(String(key).toLowerCase());
    if(!base)return null;
    const override=terms==='UK'?UK_OVERRIDES[base[0].toLowerCase()]:null;
    return override?[base[0],...override]:base;
  }
  function plainRow(text,terms='US'){
    return String(text||'')
      .replace(TERM_RE,key=>termFor(key,terms)?.[1]||key)
      .replace(/\s*[x×]\s*(\d+)\b/gi,' × $1 times')
      .replace(/\((\d+)\)/g,'($1 stitches)');
  }
  function termsFor(text,terms='US'){
    const found=new Map();
    for(const match of String(text||'').matchAll(TERM_RE)){
      const term=termFor(match[0],terms);
      if(term&&!found.has(term[0]))found.set(term[0],term);
    }
    return [...found.values()];
  }
  function techniqueKeysFor(text,terms='US'){
    const source=String(text||''),keys=[];
    if(/magic (?:ring|loop)|\bMR\b/i.test(source))keys.push('ring');
    if(/\bch\b|chain/i.test(source))keys.push('chain');
    if((terms==='UK'?/\bdc\b|double crochet/i:/\bsc\b|single crochet/i).test(source))keys.push('single');
    if(/\bsl st\b|fasten off|\bFO\b/i.test(source))keys.push('finish');
    if(/\binc\b|increase/i.test(source))keys.push('increase');
    if(/\bdec\b|decrease|2tog/i.test(source))keys.push('decrease');
    if(/\b(?:sew|seam|whipstitch|needle)\b/i.test(source))keys.push('seam');
    return [...new Set(keys)].filter(key=>typeof TECHNIQUES==='object'&&TECHNIQUES?.[key]);
  }
  function techniqueLinks(keys){
    if(!keys.length)return '';
    return '<span class="technique-links">'+keys.map(key=>'<button type="button" class="quiet" data-help="'+esc(key)+'">'+esc(TECHNIQUES[key].title.split(' · ')[0])+' help</button>').join('')+'</span>';
  }
  function currentStep(){
    if(!current||current.legacy||current.edited||typeof workSteps!=='function')return null;
    return workSteps().find(step=>step.key===current.workStep)||null;
  }
  function addFirstStep(){
    if(!current||current.legacy||current.edited||readOnly||working)return;
    const steps=typeof workSteps==='function'?workSteps():[];
    const first=steps.find(step=>!current.checked?.includes(step.key));
    const body=$('pattern')?.querySelector('.pattern-body');
    if(!first||!body||document.querySelector('.st-first-step'))return;
    const terms=current.pattern.options?.terms,key=techniqueKeysFor(first.row.text,terms)[0],label=first.piece.mode==='row'?'Row':'Round',position=steps.indexOf(first)+1;
    const section=document.createElement('section');
    section.className='st-first-step';
    section.setAttribute('aria-labelledby','st-first-title');
    section.innerHTML='<p class="st-eyebrow">READY TO START</p><h3 id="st-first-title">'+esc(first.piece.name)+' · '+label+' '+esc(first.row.number)+'</h3><p class="st-first-row">'+esc(first.row.text)+'</p><p class="st-first-meta">'+esc(first.row.count)+' stitches after this step · step '+position+' of '+steps.length+'</p><p class="hint">You do not need to read the whole pattern first. Start here, then use the step helper in crochet mode for a plain-English explanation.</p><div class="st-actions"><button type="button" class="primary" id="st-first-start"'+(readOnly?' disabled':'')+'>Start this step</button>'+(key?'<button type="button" class="quiet" data-help="'+esc(key)+'">Show me the first stitch</button>':'')+'</div>';
    body.prepend(section);
    const start=$('st-first-start');
    if(start)start.onclick=()=>{
      if(readOnly)return;
      current.workStep=first.key;
      working=true;
      if(typeof persist==='function')persist();
      render();
      $('work-panel')?.scrollIntoView({block:'start'});
    };
  }
  function addStepHelper(){
    if(!working||!current||current.legacy||current.edited)return;
    const panel=$('work-panel');
    if(!panel||panel.querySelector('#st-step-help'))return;
    const step=currentStep(),instruction=panel.querySelector('.work-instruction');
    if(!step||!instruction)return;
    const patternTerms=current.pattern.options?.terms,terms=termsFor(step.row.text,patternTerms),keys=techniqueKeysFor(step.row.text,patternTerms);
    const glossary=terms.length?'<dl class="st-step-glossary">'+terms.map(term=>'<dt>'+esc(term[0])+'</dt><dd><b>'+esc(term[1])+'</b> '+esc(term[2])+'</dd>').join('')+'</dl>':'';
    const details=document.createElement('details');
    details.id='st-step-help';
    details.className='st-step-help';
    details.innerHTML='<summary>Explain this step in plain English</summary><div class="st-step-body"><p class="st-step-plain">'+esc(plainRow(step.row.text,patternTerms))+'</p><p class="hint">Plain-English helper only. Follow the written row above; it controls the stitch count.</p>'+glossary+'<p class="st-step-count"><b>'+esc(step.row.count)+' stitches</b> should be on the piece after this step.</p>'+(keys.length?'<div class="st-step-links">'+techniqueLinks(keys)+'</div>':'')+'</div>';
    instruction.insertAdjacentElement('afterend',details);
  }

  const LEFT_KEY='stitchcraft.left-handed.v1';
  function leftHandedOn(){try{return localStorage.getItem(LEFT_KEY)==='1';}catch{return false;}}
  function setLeftHanded(on){try{localStorage.setItem(LEFT_KEY,on?'1':'0');}catch{}}
  function mirrorDiagram(){
    const svg=$('technique-content')?.querySelector('.technique-svg'),group=svg?.querySelector('g');
    if(!svg||!group)return;
    const shapes=[...group.children].filter(element=>element.tagName.toLowerCase()!=='text');
    if(shapes.length){
      const wrap=document.createElementNS('http://www.w3.org/2000/svg','g');
      wrap.setAttribute('transform','translate(300,0) scale(-1,1)');
      group.insertBefore(wrap,group.firstElementChild);
      for(const shape of shapes)wrap.append(shape);
    }
    for(const text of group.querySelectorAll('text')){
      const x=Number(text.getAttribute('x'));if(!Number.isFinite(x))continue;
      text.setAttribute('x',String(300-x));
      const anchor=text.getAttribute('text-anchor')||'start';
      if(anchor==='start')text.setAttribute('text-anchor','end');else if(anchor==='end')text.setAttribute('text-anchor','start');
    }
    svg.classList.add('st-mirrored');
    const label=svg.getAttribute('aria-label')||'';
    if(!/^Mirrored/.test(label))svg.setAttribute('aria-label','Mirrored for left-handed crochet. '+label);
  }
  function enhanceTechnique(){
    const content=$('technique-content');if(!content)return;
    if(!content.querySelector('#st-left-handed')){
      const toggle=document.createElement('label');
      toggle.className='inline-check st-left-toggle';
      toggle.innerHTML='<input type="checkbox" id="st-left-handed" '+(leftHandedOn()?'checked':'')+'> Left-handed view';
      content.prepend(toggle);
    }
    if(leftHandedOn())mirrorDiagram();
    if(!content.querySelector('.st-left-note')){
      const note=document.createElement('p');note.className='hint st-left-note';note.textContent=leftHandedOn()?'Mirrored diagram for left-handed crochet. Written steps and stitch order stay the same; swap left and right in placement notes.':'Right-handed view. Turn on left-handed view to mirror the diagram without reversing the written steps.';
      content.append(note);
    }
    const box=content.querySelector('#st-left-handed');
    box.onchange=()=>{setLeftHanded(box.checked);showTechnique(lastTechnique);};
  }
  let lastTechnique='';
  if(typeof showTechnique==='function'){
    const baseShowTechnique=showTechnique;
    showTechnique=function(key){lastTechnique=key;baseShowTechnique(key);enhanceTechnique();};
  }
  Object.assign(S,{leftHanded:{on:leftHandedOn,set:setLeftHanded,mirror:mirrorDiagram}});

  const baseRender=typeof render==='function'?render:null;
  if(baseRender)render=function(){baseRender();addFirstStep();};
  const baseWork=typeof renderWork==='function'?renderWork:null;
  if(baseWork)renderWork=function(){baseWork();addStepHelper();};
  S.beginnerCoach={plainRow,termsFor,techniqueKeysFor,techniques:BASIC_TECHNIQUES};
})();
