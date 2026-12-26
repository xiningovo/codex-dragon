const xiProjectSyncCss=`
.pw-panel .ps-toggle{font-size:11px;min-height:23px;padding:2px 6px;color:#695d82;background:#eee9f6;gap:5px}
.ps-toggle:before{content:'';background:currentColor;width:6px;height:6px;border-radius:50%}
.pw-panel .ps-toggle[aria-pressed=true]{color:#196749;background:#dff3eb}
.pw-panel .ps-toggle[data-error]{color:#975310;background:#fff1df}
.pw-panel .ps-toggle:hover,.pw-panel .ps-toggle:focus-visible{box-shadow:inset 0 0 0 1px currentColor}
.pw-card .pw-meta{gap:3px 6px;align-items:center}
.pw-panel .pw-actions:has(.pw-continue){grid-template-columns:repeat(3,minmax(0,1fr)) minmax(0,1.24fr);gap:5px}
.pw-panel .pw-actions:has(.pw-continue) button{min-height:34px;font-size:11.5px;padding-inline:3px}
.pw-actions:has(.pw-continue) :not(.pw-continue) svg{display:none}
.pw-panel .pw-card{padding-block:5px 7px}
.pw-panel .pw-card:has(.ps-toggle) .pw-time{font-size:10.5px}
.pw-panel .pw-card .pw-key{font-size:11px}
@container workbench (width < 272px){
 .pw-actions .pw-continue svg{display:none}
 .pw-panel .pw-actions:has(.pw-continue){grid-template-columns:repeat(4,minmax(0,1fr));gap:4px}
 .pw-panel .pw-actions:has(.pw-continue) button{font-size:11px;padding-inline:1px}
}
@container workbench (width < 208px){
 .pw-panel .pw-actions:has(.pw-continue){grid-template-columns:repeat(2,minmax(0,1fr))}
}
.pw-card .ps-toggle{margin-left:auto}
.pw-card .pw-time{font-size:10.5px}
.pw-card .pw-meter{margin-top:4px}
.pw-panel .ps-times{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));margin:5px 0 4px;gap:0;
 font-size:11px;line-height:1.4;color:#736088;text-align:center;padding:2px 0}
.ps-times>div+div{border-left:1px solid var(--cn-edge)}
.ps-times b{display:block;font-size:13px;color:#403059;font-weight:650;margin-top:1px;overflow-wrap:anywhere}
.ps-tabs{display:grid;grid-template-columns:repeat(3,minmax(0,1fr)) 27px;gap:2px;
 border-bottom:1px solid var(--cn-edge);padding-bottom:3px;margin-top:4px}
.pw-panel .ps-tabs button{padding:4px 2px;color:#78668e;font-weight:500;font-size:11.5px;white-space:normal;min-height:28px}
.pw-panel .ps-tabs button[aria-pressed=true]{font-weight:650;background:#ede6fc;color:#6038a6}
.pw-panel .ps-refresh{justify-self:stretch;color:#634399}
.pw-panel .ps-refresh:disabled{cursor:progress}
.ps-note{font-size:11px;line-height:1.5;background:#f6f2fe;border-radius:8px;color:#6d548e;overflow-wrap:anywhere;
 padding:6px 8px;margin:6px 0 2px}
.ps-note[data-warn]{background:#fff2df;color:#8b5118}
.ps-step{display:grid;grid-template-columns:16px minmax(0,1fr) auto;align-items:start;gap:6px;
 margin:0;padding:4px 3px;border-bottom:1px solid #efeafa;color:#403357;line-height:1.5}
.ps-step svg{margin-top:1px;color:#a091b4}
.ps-step[data-state=done] svg,.ps-step[data-state=done] .ps-status{color:#237657}
.ps-step[data-state=done] .ps-text{color:#6c627c}
.ps-step[data-state=doing] svg,.ps-step[data-state=doing] .ps-status{color:#6939b2}
.ps-step[data-state=doing] .ps-status{background:#eee6ff;font-weight:600}
.ps-status{padding:1px 5px;font-size:11px;color:#75678d;border-radius:6px}
.ps-text,.ps-event span{user-select:text;cursor:text;overflow-wrap:anywhere}
.ps-day{display:flex;align-items:center;gap:8px;font-size:11px;font-weight:650;color:#685188;padding:7px 3px 3px}
.ps-day:after{content:'';flex:1;height:1px;background:var(--cn-edge)}
.ps-day span{font-weight:400;color:#78648f}
.ps-event{display:grid;grid-template-columns:35px 15px minmax(0,1fr);align-items:start;gap:6px;
 padding:5px 3px;line-height:1.5;font-size:12px}
.ps-event time{font-size:11px;color:#73658a;padding-top:1px}
.ps-event svg{color:#277956;margin-top:2px}
.ps-event[data-kind=version] svg{color:var(--cn-brand)}
.ps-legend{color:#77658b;font-size:11px;line-height:1.5;margin:13px 3px 8px;overflow-wrap:anywhere}
.ps-muted{padding:12px 5px;text-align:center;color:var(--cn-dim)}
.pw-panel .pw-sub.ps-manual-title{margin-top:5px}
@container workbench (width < 265px){
 .ps-times b{font-size:12px}
 .pw-panel .ps-tabs button{font-size:11px}
 .ps-tabs{gap:1px;grid-template-columns:repeat(3,minmax(0,1fr)) 24px}
 .pw-card .pw-meta{column-gap:4px}
 .pw-panel .ps-toggle{font-size:10.5px;padding-inline:4px}
 .ps-step{gap:4px;font-size:11.5px}
}
@container workbench (height < 278px){
 .ps-step{padding-block:4px}
 .pw-panel .ps-times{margin-block:4px}
 .pw-panel .ps-tabs button{min-height:25px;padding-block:2px}
}
@media(pointer:coarse){
 .pw-panel .ps-toggle,.pw-panel .ps-tabs button,.pw-panel .pw-actions:has(.pw-continue) button{min-height:38px}
}
`;

// Only version changes are retained. All plan labels and elapsed intervals
// belong to the lifetime of a single visible workbench view.
function xiProjectElapsed(ms){
  if(!Number.isSafeInteger(ms)||ms<0)return '—';
  if(!ms)return '0分';
  if(ms<60000)return '不足1分';
  const min=Math.floor(ms/60000);
  return (min>=60?Math.floor(min/60)+'时':'')+(min%60||min<60?min%60+'分':'');
}
function xiProjectVersion(p,value,now){
  const version=value.version;
  if(typeof version!=='string'||!version||version.length>64||!/^v?\d[\w.+-]*$/i.test(version))return p;
  const prior=p.observedVersion||(!p.manual?p.version:'');
  if(prior===version&&p.observedVersion===version)return p;
  const next={...p,observedVersion:version};
  if(!p.manual)next.version=version;
  if(prior&&prior!==version){
    next.versionEvents=[{at:now,kind:'version',from:prior,to:version},...xiProjectVersions(p)].slice(0,30);
  }
  return next;
}
function xiProjectVersions(p){
  return Array.isArray(p.versionEvents)?p.versionEvents.filter(e=>e?.kind==='version'&&Number.isSafeInteger(e.at)
    &&[e.from,e.to].every(v=>typeof v==='string'&&/^v?\d[\w.+-]{0,63}$/i.test(v))).slice(0,30):[];
}
function xiProjectReport(raw){
  if(!raw||!Array.isArray(raw.plan)||!Array.isArray(raw.events))throw Error();
  let redacted=!!raw.redacted,limited=!!raw.limited;
  function label(v){
    if(typeof v!=='string'||!v.trim()||/[\r\n]/.test(v)){limited=true;return ''}
    const d=xiHandoffClean({goal:v});
    if(d.redacted||d.limited||!d.goal){redacted=true;return ''}
    return d.goal;
  }
  const events=[];
  function parse(steps){
    const result=[];
    if(steps.length>100){limited=true;return []}
    for(const step of steps){
      if(!['todo','doing','done'].includes(step?.state)){limited=true;return []}
      const name=label(step.name);
      if(!name||name.length>180||/[\u2028\u2029]/.test(step.name)){limited=true;return []}
      result.push({name,state:step.state});
    }
    return result;
  }
  const plan=parse(raw.plan),checkpoints=xiCheckpointRead(raw.checkpoints,parse);
  for(const e of raw.events.slice(0,60)){
    if(e?.kind!=='done'||!Number.isSafeInteger(e.at)||e.at<=0||e.at>8640000000000000)continue;
    const name=label(e.name);
    if(name)events.push({at:e.at,kind:'done',name});
  }
  const times=[raw.todayMs,raw.weekMs,raw.totalMs];
  const valid=times.every(v=>Number.isSafeInteger(v)&&v>=0)&&times[0]<=times[1]&&times[1]<=times[2];
  return {plan,planAt:raw.planAt,checkpoints,events,times:valid?times:[null,null,null],redacted,limited};
}

// One controller per visible overview. No timers or project data survive
// a switch to another project, a form, an archive, or a hidden panel.
function xiProjectSync({meta,summary,tasks,scroll,get,replace,applyInfo,renderTasks,request,valid,icon,fmt,vLabel,origin,restore,allowContinue}){
  let alive=true,timer=0,busy=false,revision=0,report=null,failed=false,tab='',lastSource='manual';
  let selectedId=restore?.id||'',picking=false,point=null,restoring=!!restore;
  let anchor=restore?.anchor;
  if(selectedId)tab='checkpoints';
  else if(restore?.source==='manual'||restore?.source==='plan')tab=restore.source;
  const enabled=()=>get().syncEnabled!==false;
  const current=()=>alive&&valid();
  function button(box,key,label,fn){
    const b=el('button','ps-'+key,label,box);
    b.type='button';b.onclick=fn;return b;
  }
  const toggle=button(meta,'toggle','',()=>{
    const next={...get(),syncEnabled:!enabled()};
    if(!replace(next))return;
    clearTimeout(timer);revision++;report=null;tab='';busy=failed=false;
    selectedId='';anchor='';picking=restoring=false;
    scroll.scrollTop=0;
    draw();
    if(enabled())pull();
    else applyInfo(null,false);
  });
  const zone=el('div','ps-zone','',scroll);tasks.before(zone);
  const times=el('div','ps-times','',zone);
  times.title='只统计已有起止记录的任务，重叠时段只计一次，含等待时间。';
  const stats=[['today','今日'],['week','本周'],['total','累计']].map(([id,label])=>{
    const item=el('div','',label,times);return el('b','ps-'+id,'—',item);
  });
  const tabs=el('div','ps-tabs','',zone);tabs.setAttribute('role','group');tabs.setAttribute('aria-label','项目进度来源和动态');
  const pages=[['plan','自动计划'],['manual','手动清单'],['activity','近期动态'],['checkpoints','历史断点']].map(([id,label])=>{
    const b=button(tabs,id,label,()=>{
      tab=id;anchor='';picking=restoring=false;
      draw();
      b.scrollIntoView({block:'nearest'});
    });return [id,b];
  });
  const refresh=button(tabs,'refresh','',()=>pull());
  icon(refresh,'refresh',15);refresh.title='立即刷新';refresh.setAttribute('aria-label',refresh.title);
  const note=el('div','ps-note','',zone);note.setAttribute('role','status');
  const legend=el('div','ps-legend','',scroll);tasks.after(legend);
  function timeline(){
    const all=[...(report?.events||[]),...xiProjectVersions(get())].sort((a,b)=>b.at-a.at);
    const groups=new Map();
    for(const event of all){
      const date=day(new Date(event.at));
      if(!groups.has(date))groups.set(date,[]);
      groups.get(date).push(event);
    }
    if(!groups.size)el('div','ps-muted','暂无完成步骤或版本变化。',tasks);
    for(const [date,events] of groups){
      const head=el('div','ps-day',date===day(new Date())?'今天':date,tasks);
      const count=events.filter(e=>e.kind==='done').length;
      if(count)el('span','','完成 '+count+' 步',head);
      for(const e of events){
        const row=el('div','ps-event','',tasks);row.dataset.kind=e.kind;
        const time=el('time','',new Date(e.at).toTimeString().slice(0,5),row);
        time.title=fmt(e.at);
        const glyph=el('div','','',row);
        icon(glyph,e.kind==='done'?'done':'log',14);
        el('span','',e.kind==='done'?e.name:'检测到版本变化 '+vLabel(e.from)+' → '+vLabel(e.to),row);
      }
    }
  }
  function choose(item,open){
    tab='checkpoints';picking=open;
    if(item)selectedId=xiCheckpointId(item);
    draw();
    const target=open?(tasks.querySelector('.pc-option[aria-current]')||tasks.querySelector('.pc-back')):
      tasks.querySelector('.pc-history');
    target?.focus({preventScroll:true});
    if(target)target.scrollIntoView({block:'nearest'});
  }
  function showSteps(items){
    for(const step of items){
      const row=el('div','ps-step','',tasks);row.dataset.state=step.state;
      const glyph=el('div','','',row);
      icon(glyph,step.state==='doing'?'clock':step.state,15);
      el('span','ps-text',step.name,row);
      el('span','ps-status',({doing:'进行中',done:'已完成',todo:'待办'})[step.state],row);
    }
  }
  function draw(){
    const on=enabled(),plan=report?.plan||[],hasPlan=plan.length>0;
    const points=report?.checkpoints||[];
    const active=scroll.getRootNode().activeElement;
    if(!tab&&tasks.contains(active)&&active.closest('.pw-item,.pw-create'))tab='manual';
    const fallback=hasPlan||!report&&!failed?'plan':xiCheckpointNext(points[0])?'checkpoints':'manual';
    const source=on?(tab||fallback):'manual';
    if(source!=='activity')lastSource=source;
    const history=source==='checkpoints';
    point=selectedId?points.find(item=>xiCheckpointId(item)===selectedId):points[0];
    const fromCheckpoint=lastSource==='checkpoints';
    const steps=fromCheckpoint?(point?.plan||[]):lastSource==='plan'?plan:get().tasks;
    summary.hidden=source==='activity'||history&&(picking||!point);
    const pendingPlan=lastSource==='plan'&&(!report&&!failed||!!anchor);
    allowContinue(!picking&&!pendingPlan&&(!fromCheckpoint||!!point));
    toggle.textContent=on?'自动同步':'同步已关';
    toggle.setAttribute('aria-pressed',String(on));toggle.toggleAttribute('data-error',failed);
    toggle.title=on?'关闭本项目自动同步':'开启本项目自动同步';
    toggle.setAttribute('aria-label',toggle.title);
    tabs.hidden=!on;times.hidden=!on||history;
    for(const [i,node] of stats.entries()){
      node.textContent=xiProjectElapsed(report?.times[i]);
      node.parentElement.title=['今日','本周','累计'][i]+'任务用时 '+node.textContent+'（含等待，重叠只计一次）';
    }
    for(const [id,b] of pages)b.setAttribute('aria-pressed',String(id===source));
    const hints=[];
    if(on){
      if(failed)hints.push('同步失败，请检查项目目录或重试。');
      else if(!report)hints.push('正在同步项目记录…');
      else if(!hasPlan&&!history&&source!=='activity')hints.push('当前没有可用的自动计划。');
      if(report?.redacted)hints.push('已过滤敏感内容。');
      if(report?.limited)hints.push('仅统计可读的部分记录。');
    }
    note.textContent=hints.join(' ');note.hidden=!hints.length;note.toggleAttribute('data-warn',failed||!!report?.limited);
    const y=scroll.scrollTop;
    const manualFocus=source==='manual'&&tasks.contains(active)&&!!active.closest('.pw-item,.pw-create');
    const focused=tasks.contains(active)&&active.tagName==='BUTTON'?active:null;
    if(!manualFocus){
      if(source==='manual')renderTasks();
      else{
        renderTasks(steps,false);
        if(source==='activity')timeline();
        else if(history){
          if(report)xiCheckpointPanel({box:tasks,book:get(),points,selected:point,picking,choose,origin,icon,fmt,vLabel});
          if(!picking)showSteps(steps);
        }else showSteps(steps);
      }
      if(focused&&history){
        const node=focused.dataset.checkpoint?
          [...tasks.querySelectorAll('.pc-option')].find(b=>b.dataset.checkpoint===focused.dataset.checkpoint):
          [...tasks.querySelectorAll('button')].find(b=>b.className===focused.className);
        (node||tabs.querySelector('.ps-checkpoints')).focus({preventScroll:true});
      }
    }
    legend.textContent=source==='activity'?'显示近期完成步骤和版本检测时间。重叠用时只计一次，含等待。':
      history&&point?(picking?'仅显示本机可读的最近 12 轮有效计划。':'按所选断点生成交接预览，发送前请核对实际进度。'):
      source==='plan'&&hasPlan?'计划更新于 '+fmt(report.planAt)+'。用时按已结束任务统计，含等待。':'';
    legend.hidden=!legend.textContent;
    if(restoring&&report){
      scroll.scrollTop=restore.offset;
      restoring=false;
    }else scroll.scrollTop=y;
  }
  const interval=15000;
  function schedule(){
    clearTimeout(timer);
    if(current()&&enabled()&&!document.hidden)timer=setTimeout(pull,interval);
  }
  async function pull(){
    if(!current()||!enabled()||busy||document.hidden)return;
    clearTimeout(timer);
    const ticket=++revision;
    busy=true;refresh.disabled=true;
    const active=()=>current()&&ticket===revision&&enabled();
    try{
      const value=await request('sync',get().cwd);
      if(!active())return;
      const next=xiProjectReport(value.sync);
      const previous=get(),book=xiCheckpointObserve(xiProjectVersion(previous,value,Date.now()),
        next,previous.manual?previous.version:value.version);
      if(book!==previous)replace(book);
      // If a newer task arrived during navigation, keep the clicked turn.
      if(anchor){
        const first=next.checkpoints[0];
        if(!first||xiCheckpointId(first)!==anchor||first.at!==next.planAt){
          selectedId=anchor;tab='checkpoints';
        }
        anchor='';
      }
      applyInfo(value,false,next);
      const changed=failed||JSON.stringify(next)!==JSON.stringify(report)||book!==previous;
      failed=false;report=next;
      if(changed)draw();
    }catch{
      if(!active())return;
      failed=true;report=null;applyInfo(null,true);draw();
    }finally{
      if(active()){busy=false;refresh.disabled=false;schedule()}
    }
  }
  function visibility(){
    if(document.hidden){clearTimeout(timer);return}
    if(current()&&enabled())pull();
  }
  document.addEventListener('visibilitychange',visibility);
  draw();
  if(enabled())pull();
  return {
    bookmark(){
      return lastSource==='checkpoints'&&point?{source:lastSource,id:xiCheckpointId(point)}:{source:lastSource};
    },
    selection(){
      if(!enabled()||lastSource==='manual')return {items:get().tasks};
      if(lastSource==='checkpoints')return point&&!picking?{items:point.plan,point}:null;
      return {items:report?.plan||[]};
    },
    back(){if(!picking)return false;choose(null,false);return true},
    stop(){alive=false;revision++;clearTimeout(timer);document.removeEventListener('visibilitychange',visibility)}
  };
}
