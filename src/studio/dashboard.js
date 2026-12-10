(() => {
  const S=StitchStudio,{M,$,esc,button,input,select,list,find}=S;
  const baseRenderProjects=S.renderProjects;
  const baseChange=S.change;
  const dateText=value=>{
    if(!value)return 'No activity yet';
    const date=new Date(value);
    return Number.isNaN(date.valueOf())?'No activity yet':'Last worked '+date.toLocaleDateString();
  };
  const searchText=p=>[p.name,p.notes,p.pattern?.title,...(p.sections||[]).flatMap(section=>[section.name,section.source])].join(' ').toLowerCase();
  const matches=(p,query)=>searchText(p).includes(query)&&(!S.projectFilter||(p.status||p.projectStatus||'planned')===S.projectFilter);
  const cardDate=p=>dateText(p.updatedAt||p.createdAt);
  function paceText(p){
    const pace=M.projectPace(p);
    if(pace.complete)return 'Finished · pace estimate no longer needed.';
    if(!pace.available)return 'Pace: '+pace.reason;
    const days=Math.max(1,Math.ceil(pace.remainingDays)),finish=new Date(pace.finishAt).toLocaleDateString();
    return `Pace: about ${pace.perDay.toFixed(1)} step${pace.perDay.toFixed(1)==='1.0'?'':'s'}/day · about ${days} day${days===1?'':'s'} left · finish around ${finish}${pace.confidence==='early'?' (early estimate)':''}.`;
  }
  function stats(studio,guided){
    const counts=M.projectOverview(studio,guided);
    return `${counts.active} active · ${counts.finished} finished · ${counts.total} total`;
  }
  function studioCard(p){
    const summary=M.projectSummary(p);
    return `<article class="st-card"><p class="st-eyebrow">${esc(summary.status)} · ${summary.percent}%</p><h2>${esc(p.name)}</h2><progress class="st-progress" value="${summary.checkedSteps}" max="${summary.totalSteps||1}"></progress><p>${summary.checkedSteps} of ${summary.totalSteps} steps · ${summary.remainingSteps} left</p><p class="st-pace">${esc(paceText(p))}</p><p class="st-muted">${esc(cardDate(p))}</p><div class="st-actions">${button('Continue crocheting','open-st-project',`data-id="${p.id}"`)}${button('Duplicate','duplicate-st-project',`data-id="${p.id}"`)}${button('Delete','delete-st-project',`data-id="${p.id}"`)}</div></article>`;
  }
  function guidedCard(p){
    const summary=M.projectSummary(p);
    return `<article class="st-card"><p class="st-eyebrow">${esc(summary.status)} · ${summary.percent}%</p><h2>${esc(p.name||p.pattern?.title||'Recovered project')}</h2><progress class="st-progress" value="${summary.checkedSteps}" max="${summary.totalSteps||1}"></progress><p>Guided pattern · ${summary.totalSteps?`${summary.checkedSteps} of ${summary.totalSteps} steps · ${summary.remainingSteps} left`:`${summary.checkedSteps} steps completed`}</p><p class="st-pace">${esc(paceText(p))}</p><p class="st-muted">${esc(cardDate(p))}</p><div class="st-actions">${button('Open in Create','open-classic',`data-id="${esc(p.id)}"`)}${!p.legacy?button('Copy parts to library','classic-parts',`data-id="${esc(p.id)}"`):''}</div></article>`;
  }
  S.renderProjects=function(){
    const open=find(S.projectId);
    if(open&&!open.deletedAt)return baseRenderProjects();
    const studio=list('project'),guided=typeof library==='undefined'?[]:library,query=(S.projectSearch||'').toLowerCase();
    const studioRows=M.sortProjects(studio.filter(p=>matches(p,query)),S.projectSort||'recent');
    const guidedRows=M.sortProjects(guided.filter(p=>matches(p,query)),S.projectSort||'recent');
    const last=M.lastActiveProject(studio,guided);
    const empty=!studioRows.length&&!guidedRows.length;
    $('st-content').innerHTML=`<div class="st-heading"><div><p class="st-eyebrow">PICK UP WHERE YOU LEFT OFF</p><h1>Your projects</h1><p>${esc(stats(studio,guided))}. Each project keeps its own crochet progress.</p></div><div class="st-actions">${button('Start a mixed build','go-build')}${button('Continue last project','continue-last',last?'':'disabled')}${button('Load sample project','sample-project')}</div></div><div class="st-filters">${input('Search projects, notes and sources','projectSearch',S.projectSearch||'')}${select('Status','projectFilter',[['','All statuses'],'planned','in-progress','finished','archived'],S.projectFilter||'')}${select('Sort','projectSort',[['recent','Recently worked'],['progress','Most progress'],['name','Name']],S.projectSort||'recent')}</div>${last?`<p class="st-muted">Next up: <strong>${esc(last.record.name||last.record.pattern?.title||'Untitled project')}</strong>. Continue reopens it in its original workspace.</p>`:''}<div class="st-grid">${studioRows.map(studioCard).join('')}${guidedRows.map(guidedCard).join('')}</div>${empty?`<div class="st-empty"><h2>${studio.length||guided.length?'No matching projects':'No projects yet'}</h2><p>${studio.length||guided.length?'Try another search or status, or clear the filters.':'Create a pattern, combine parts into a project, or load the sample to try Working mode.'}</p><div class="st-actions">${studio.length||guided.length?button('Clear project filters','clear-project-filters'):button('Create a pattern','go-create')+button('Load sample project','sample-project')+button('Combine parts','go-build')}</div></div>`:''}`;
  };
  S.change=async event=>{
    if(S.view==='projects'&&event.target.name==='projectSort'){S.projectSort=event.target.value;S.render();return;}
    return baseChange?.(event);
  };
  Object.assign(S.actions,{
    'continue-last':async()=>{
      const last=M.lastActiveProject(list('project'),typeof library==='undefined'?[]:library);
      if(!last)throw Error('There is no project to continue yet.');
      if(last.kind==='studio'){S.projectId=last.record.id;S.render();return;}
      await S.actions['open-classic']({dataset:{id:last.record.id}});
    },
    'clear-project-filters':()=>{S.projectSearch='';S.projectFilter='';S.render();}
  });
})();
