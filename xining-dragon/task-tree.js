// The task list retains its normal navigation. The tree only follows the
// selected conversation while the Tasks page is visible.
const xiTaskTreeCss=`
.task-tree{background:linear-gradient(142deg,#faf8ff,#fff);border:1px solid #dfd5f2;border-radius:15px;
 padding:11px 12px;margin:6px 0 10px;color:#37294e;container:tree / inline-size;font-size:12px;
 line-height:1.5;font-variant-numeric:tabular-nums;overflow-wrap:anywhere}
.tt-head,.tt-row,.tt-title,.tt-event,.tt-meta{display:flex;align-items:center;gap:6px}
.tt-head,.tt-meta,.tt-title{justify-content:space-between}
.tt-head strong{font-size:14px;display:flex;align-items:center;gap:7px}
.tt-head strong:before{content:"";width:7px;height:7px;background:#7855bc;border-radius:50%;box-shadow:0 0 0 3px #eae1fc;margin-left:3px}
.task-tree .tt-select{font:inherit;padding:4px 6px;background:#fff;color:#553c87;border:1px solid #e1d6f3;min-width:0;
 max-width:54%;border-radius:8px;text-overflow:ellipsis;cursor:pointer;pointer-events:auto;min-height:28px}
.tt-title{margin:8px 0 6px}
.tt-state{color:#6c5299;font-weight:650}
.task-tree[data-state=working] .tt-state{color:#3067a0}
.task-tree[data-state=waiting] .tt-state{color:#905415}
.task-tree[data-state=complete] .tt-state{color:#1d7554}
.tt-summary{font-size:11.5px;color:#6f5e85}
.tt-gauge{height:6px;border-radius:6px;background:#ece5f7;overflow:hidden;margin:0 0 10px}
.tt-gauge i{display:block;background:linear-gradient(90deg,#8862d0,#6f4bb5);height:100%;border-radius:6px}
.tt-row{padding:9px 10px;border-radius:10px;background:#f2ecfd;gap:0}
.tt-row>div{flex:1;min-width:0;display:grid;gap:2px}
.tt-row>div+div{border-left:1px solid #dbd0f0;padding-left:11px}
.tt-row span,.tt-meta,.tt-source,.tt-event time{color:#716285;font-size:11px}
.tt-row b{font-size:15px;color:#4e3679;font-weight:650}
.tt-meta{margin:6px 1px 0;flex-wrap:wrap;gap:2px 7px}
.tt-source{margin-top:4px}
.tt-lines{padding:0;margin:10px 0 3px;list-style:none}
.tt-event{position:relative;min-height:26px;gap:8px;align-items:baseline;padding:4px 0 4px 17px}
.tt-event:before{content:"";position:absolute;left:4px;top:0;bottom:0;border-left:1.5px solid #d8cdef}
.tt-event:first-child:before{top:12px}
.tt-event:last-child:before{bottom:calc(100% - 12px)}
.tt-event:after{content:"";position:absolute;left:1px;top:9px;width:7px;height:7px;background:#ad98d5;
 border-radius:50%;outline:2px solid #fcfbff}
.tt-event time{margin-left:auto;flex:none;letter-spacing:.01em}
.tt-event[data-kind=done]:after{background:#2c976e}
.tt-event[data-kind=live]:after{background:#7852cd;box-shadow:0 0 0 4px #e9ddff;outline:0}
.tt-event[data-kind=wait]:after{background:#db8631}
.tt-event[data-kind=step]{padding-left:32px;color:#63499c;font-weight:600}
.tt-event[data-kind=step]:after{height:8px;width:17px;border:solid #cbbae8;border-width:0 0 1px 1px;
 border-radius:0 0 0 5px;left:4px;top:5px;background:transparent;outline:0}
.tt-event[data-kind=live]{font-weight:650;color:#593895}
.tt-event[data-kind=wait]{color:#93541c}
.tt-event[data-kind=more]{padding-block:0}
.task-tree .tt-toggle,.task-tree .tt-retry{color:#6944a6;font-size:12px;padding:5px 7px;
 margin-left:-6px;border-radius:7px;min-height:26px;line-height:1.3;font-weight:600}
.task-tree .tt-toggle:hover,.task-tree .tt-retry:hover{background:#ede5fb}
.task-tree .tt-empty{padding-top:7px;color:#716285}
.task-tree .tt-retry{margin-top:6px}
.tt-jump{display:flex;justify-content:space-between;align-items:center;width:100%;font-size:12px;
 font-weight:600;background:#f4effd;color:#624390;padding:7px 10px;border-radius:9px;margin:4px 0 10px}
.tt-jump:after{content:"↓";font-size:15px;line-height:1}
.tt-jump:hover{background:#eae0ff}
@container tree (width < 215px){
 .tt-head{align-items:stretch;flex-direction:column}
 .task-tree .tt-select{max-width:100%}
 .tt-row b{font-size:13px}
 .tt-row{padding:7px}
 .tt-row>div+div{padding-left:6px}
 .tt-title{align-items:flex-start;flex-wrap:wrap}
 .tt-event{font-size:11px;gap:4px}
}
@media(pointer:coarse){.task-tree .tt-select,.task-tree .tt-toggle,.task-tree .tt-retry,.tt-jump{min-height:38px}}
`;
const xiTreeStates={working:'进行中',waiting:'待确认',interrupted:'已停止',complete:'已完成',inactive:'状态待核实'};
const xiTreeEvents={command:'执行命令',change:'修改文件',search:'搜索资料',tool:'调用工具',image:'处理图片',
  delegate:'协作任务',report:'更新进展',compact:'整理上下文'};
function xiTreeDuration(ms,approx=false){
  const s=approx?Math.max(1,Math.ceil(ms/1000)):Math.max(0,Math.floor(ms/1000));
  if(s>=3600)return Math.floor(s/3600)+'时'+Math.floor(s%3600/60)+'分';
  if(s>=60)return Math.floor(s/60)+'分'+(s%60?s%60+'秒':'');
  return s+'秒';
}
function xiTreeClock(at){
  const d=new Date(at);
  return [d.getHours(),d.getMinutes(),d.getSeconds()].map(n=>String(n).padStart(2,'0')).join(':');
}
// A plan is an actual denominator. Without one, report the median duration
// of longer completed turns rather than inventing a percentage from elapsed time.
function xiTreeEstimate(data,elapsed,steps,marks,activeTime){
  const done=steps.split('c').length-1;
  if(steps.length&&done===steps.length)return {hint:'步骤已完成，等待本轮结束'};
  if(done>0&&done<steps.length&&marks.length){
    const eta=xiMakeEta({autostart:false,max:steps.length,ignoreSameProgress:true,historyTimeConstant:45});
    let last=-1,count=0;
    if(marks[0][1]>0)eta.report(0,0);
    for(const [at,n] of marks){
      const t=activeTime(at);
      if(t<=last||n<count||n>done)continue;
      eta.report(n,t);last=t;count=n;
    }
    const left=eta.estimate(elapsed)*1000;
    if(count===done&&Number.isFinite(left)&&left>0&&left<86400000)return {left,hint:'按已完成步骤估算'};
  }
  const valid=data.history.filter(([ms])=>ms>elapsed&&ms<=86400000);
  const peers=valid.filter(([,n])=>n>=data.actions);
  const sample=peers.length>=3?peers:valid;
  if(sample.length<3)return {hint:data.history.length<3?'参考记录不足，暂无法估时':'可参考的较长任务不足'};
  const spans=sample.map(v=>v[0]).sort((a,b)=>a-b),mid=Math.floor(spans.length/2);
  const median=(spans[mid]+spans[(spans.length-1)>>1])/2;
  return {left:median-elapsed,byHistory:true,hint:'参考本对话 '+spans.length+' 轮耗时中位数'};
}
// Both views consume the same snapshot, pause windows and estimate.
function xiTaskReading(s,r,failed,now,past){
  const newer=s&&r?.end&&s.start>r.end;
  let state=r?.state;
  if(s&&(!state||(!r.end&&s.state==='waiting'&&s.at>=r.start-1500)||(newer&&['working','waiting'].includes(s.state))||
      (!r.end&&s.at>=r.start&&['complete','interrupted'].includes(s.state))))state=s.state;
  const live=state==='working'||state==='waiting';
  const data=r&&!(r.end&&live)?r:null;
  const start=data?.start||s?.start;
  const end=live?now:data?.end||(state==='inactive'?start:s?.at);
  const pending=state==='waiting',final=state==='complete',stale=state==='inactive';
  if(!start||!state||!end)return null;
  const windows=(s?.periods||[]).filter(([a,b])=>a>=start-1500&&a<=end&&(!b||b>=start));
  // A reloaded window may have missed part of a confirmation. Deduct only
  // the part not already represented in its live pause windows.
  if(past?.wait&&windows.length&&windows[0][0]>=past.wait){
    windows[0]=[past.wait,windows[0][1]];
  }
  const paused=at=>windows.reduce((sum,[a,b])=>sum+Math.max(0,Math.min(b||at,at)-Math.max(a,start)),0);
  const known=past?windows.reduce((sum,[a,b])=>sum+(b&&b<=past.at?b-Math.max(start,a):0),0):0;
  const restored=past?Math.max(0,past.paused-known):0;
  // The ledger has only a total for waits before a reload. Do not shift
  // old step boundaries by the full total when their order is unknown.
  const activeTime=at=>{
    const span=Math.max(0,at-start-paused(at));
    if(!restored||at===end)return Math.max(0,span-restored);
    const tracked=Math.max(1,past.at-start-paused(past.at));
    return Math.max(0,span-restored*Math.min(1,span/tracked));
  };
  const elapsed=activeTime(end);
  const livePlan=s?.steps&&!data?.end&&s.at>=start-1500&&(!data?.steps||
    s.steps!==data.steps&&s.planMarks?.at(-1)?.[0]>(data.planMarks?.at(-1)?.[0]||data.samples.at(-1)?.[0]||0));
  const steps=livePlan?s.steps:data?.steps||'';
  const marks=livePlan?s.samples:data?.samples||[];
  const planMarks=livePlan?xiStepMerge(data?.planMarks,s.planMarks):data?.planMarks;
  const stepKinds=data?.stepKinds?.length===steps.length?data.stepKinds:'';
  const done=steps.split('c').length-1;
  const pct=steps.length?Math.round(done*100/steps.length):0;
  const actions=data?.actions||0;
  const taskFailed=state==='interrupted'&&(data?.failed===true||s?.taskFailed===true);
  const label=taskFailed?'执行失败':xiTreeStates[state];
  const used=stale?'—':xiTreeDuration(elapsed);
  let leftText=live?'估算中':stale?'—':xiTreeClock(end);
  let hint='',extra='',estimate=0,byHistory=false;
  if(failed){if(live)leftText='暂无';hint=data?'读取失败，显示最近记录':'暂时无法读取本机记录'}
  else if(stale)hint='本轮长时间没有更新，已暂停估时';
  else if(pending){leftText='已暂停';hint='等待你确认后继续估时'}
  else if(live){
    const eta=xiTreeEstimate(data||{actions:0,history:[]},elapsed,steps,marks,activeTime);
    hint=eta.hint;byHistory=!!eta.byHistory;
    if(eta.left){
      estimate=elapsed+eta.left;
      leftText='约 '+xiTreeDuration(eta.left,true);
      extra='预计共 '+xiTreeDuration(elapsed+eta.left,true);
    }else leftText=done&&done===steps.length?'收尾中':'待估算';
  }else if(final&&steps.length>done)hint='任务已结束，计划仍有未勾选的步骤';
  if(windows.length&&!extra)extra='等待 '+xiTreeDuration(Math.max(0,end-start-elapsed));
  return {state,live,start,end,data,pending,final,stale,windows,steps,done,pct,actions,label,
    lastActive:activeTime(Math.min(end,Math.max(start,data?.lastAt||0,data?.events.at(-1)?.at||0,marks.at(-1)?.[0]||0))),
    elapsed,estimate,byHistory,planMarks,stepKinds,taskFailed,used,leftText,hint,extra,observed:!data};
}
function xiTaskRecord(t){
  return t&&Object.hasOwn(xiTreeStates,t.state)&&Number.isSafeInteger(t.start)&&
    typeof t.steps==='string'&&/^[pac]{0,100}$/.test(t.steps)&&Array.isArray(t.samples)&&
    Array.isArray(t.history)&&Array.isArray(t.events)?t:null;
}
function xiTaskTree(ctx,ui,head,tasks,current,labelFor,progress,prefs){
  const page=ui.pages.tasks,box=el('div','task-tree','',page);
  box.setAttribute('role','region');box.setAttribute('aria-label','任务时间树');
  const jump=el('button','tt-jump','查看任务时间树',page);
  jump.type='button';page.prepend(jump);
  jump.onclick=()=>{
    page.scrollTop+=head.getBoundingClientRect().top-page.getBoundingClientRect().top-5;
    select.focus({preventScroll:true});
  };
  const title=el('div','tt-head','',box);
  el('strong','','时间树',title);
  const select=el('select','tt-select','',title);select.setAttribute('aria-label','查看对话的时间树');
  const origin=el('button','cn-origin','定位原文',title);
  origin.type='button';origin.hidden=true;
  origin.onclick=()=>{if(record?.start)ui.navLocate?.(key,record.start,origin)};
  const empty=el('div','tt-empty','',box);
  const content=el('div','tt-content','',box);
  const top=el('div','tt-title','',content),stateEl=el('b','tt-state','',top);
  const summary=el('span','tt-summary','',top);
  const gauge=el('div','tt-gauge','',content),fill=el('i','','',gauge);
  gauge.setAttribute('role','progressbar');gauge.setAttribute('aria-label','已完成计划步骤');
  const row=el('div','tt-row','',content);
  function metric(){
    const d=el('div','','',row);
    return [el('span','','',d),el('b','','',d)];
  }
  const [timeLabel,time]=metric(),[leftLabel,left]=metric();
  const forecast=el('div','tt-forecast','',content);
  const finish=el('strong','','',forecast),confidence=el('span','','',forecast),reference=el('span','','',forecast);
  const meta=el('div','tt-meta','',content);
  const total=el('span','','',meta),source=el('span','','',meta);
  const monitorNote=el('div','tm-note','',content);monitorNote.hidden=true;
  const analysis=xiStepPanel(content);
  const lines=el('ol','tt-lines','',content);
  const retry=el('button','tt-retry','重新读取',box);retry.type='button';
  let received=0,viewing=false,disposed=false,selected='',key='',lastCurrent='',generation=0,busy=false;
  let lastPaint='',options='',next=0,open=false,expanded=false,failed=false,record=null,lastSecond=-1;
  const sessions=new Map();
  const predictions=xiEtaModel(ctx,ui,tasks,current,refresh);
  function read(id,raw,failed,now){
    const saved=predictions.history(id)?.find(row=>row.start===raw?.start);
    const past=saved?.end?{...saved,at:saved.end}:predictions.saved(id,raw?.start);
    const reading=xiTaskReading(sessions.get(id),raw,failed,now,past);
    return failed?reading:predictions.apply(id,reading,now);
  }
  function session(id){
    if(!sessions.has(id)){
      if(sessions.size>=40)sessions.delete(sessions.keys().next().value);
      sessions.set(id,{periods:[],state:'',at:0,start:0,steps:'',samples:[],planMarks:[],turn:''});
    }
    return sessions.get(id);
  }
  function transition(id,state,at=Date.now(),fresh=false,taskFailed=false){
    if(!id||!Object.hasOwn(xiTreeStates,state))return;
    const s=session(id),was=s.state;
    if(state==='interrupted'&&taskFailed)s.taskFailed=true;
    if(!fresh&&state===was)return;
    if(fresh||((state==='working'||state==='waiting')&&!['working','waiting'].includes(was))){
      s.periods=[];s.samples=[];s.planMarks=[];s.steps='';s.start=at;s.turn='';s.taskFailed=false;
      if(id===key)clear();
    }
    if(was==='waiting'&&s.periods.length)s.periods.at(-1)[1]=at;
    if(state==='waiting')s.periods.push([at,0]);
    s.state=state;s.at=at;
    if(id===key){next=0;lastSecond=-1}
  }
  function plan(id,p){
    if(!id||!Array.isArray(p?.plan)||p.plan.length>100)return;
    const s=session(id);
    if(s.state!=='working'&&s.state!=='waiting')return;
    if(s.turn&&p.turnId&&p.turnId!==s.turn)return;
    const steps=p.plan.map(v=>({pending:'p',inProgress:'a',in_progress:'a',completed:'c'})[v?.status]).join('');
    if(!steps||steps.length!==p.plan.length||steps===s.steps)return;
    const count=steps.split('c').length-1;
    if(steps.length!==s.steps.length||count<(s.samples.at(-1)?.[1]||0))s.samples=[];
    const at=Date.now();
    if(s.samples.at(-1)?.[1]!==count)s.samples.push([at,count]);
    s.planMarks.push([at,steps]);
    if(s.planMarks.length>256)s.planMarks.shift();
    s.steps=steps;if(p.turnId)s.turn=p.turnId;
    lastSecond=-1;
  }
  function node(name,at,kind=''){
    const li=el('li','tt-event','',lines);li.dataset.kind=kind;
    el('span','',name,li);
    if(at)el('time','',xiTreeClock(at),li).title=new Date(at).toLocaleString('zh-CN');
  }
  function display(now){
    const reading=read(key,record,failed,now);
    if(!failed)ui.inboxReading?.(key,reading);
    if(!viewing){
      progress.render(key,reading,labelFor);
      return;
    }
    retry.hidden=!failed;
    origin.hidden=!key||!reading?.data||failed;
    empty.hidden=content.hidden=false;
    if(!key||!reading){
      delete box.dataset.state;
      content.hidden=true;
      empty.textContent=!key?'发起任务后，这里会显示进度和用时。':busy?'正在读取本轮记录…':
        failed?'暂时无法读取本机记录。':'暂无可用的时间记录。';
      return;
    }
    empty.hidden=true;
    const {state,live,start,end,data,pending,final,stale,windows,steps,done,pct,actions,label,
      used,leftText,hint,extra}=reading;
    box.dataset.state=state;stateEl.textContent=label;
    const note=ui.monitorDetail?.(key,now);
    monitorNote.hidden=!note;
    if(note){monitorNote.dataset.tone=note.kind;monitorNote.textContent=note.text}
    summary.textContent=steps?'步骤 '+done+' / '+steps.length+' · '+pct+'%':actions?'已记录 '+actions+' 项活动':'暂无分步计划';
    gauge.hidden=!steps;
    if(steps){
      fill.style.width=pct+'%';gauge.setAttribute('aria-valuenow',String(pct));
      gauge.setAttribute('aria-valuetext',summary.textContent);
    }
    timeLabel.textContent=(live?'已用':'用时')+(data?'':' · 本次观察');
    time.textContent=used;
    leftLabel.textContent=live?'预计剩余':final?'完成时间':'停止时间';
    left.textContent=leftText;
    forecast.hidden=!reading.confidence;
    forecast.toggleAttribute('data-high',reading.confidence==='较高');
    finish.hidden=!reading.range;
    finish.textContent=reading.range?'预计完成 '+reading.range.clock:'';
    confidence.textContent=reading.confidence?'可信度 '+reading.confidence:'';
    reference.textContent=reading.reference||'';
    meta.hidden=!extra&&!hint;total.textContent=extra;source.textContent=hint;
    const records=predictions.history(key);
    const saved=records?.find(item=>item.start===start);
    analysis.show(key,failed||stale?null:xiStepSnapshot(reading,saved),records);
    const events=data?.events||[];
    const signature=JSON.stringify([key,state,label,start,data?.end,steps,events,windows,expanded]);
    if(signature===lastPaint)return;
    lastPaint=signature;lines.replaceChildren();
    node(data?'任务开始':'开始观察',start,'done');
    const history=events.map(e=>({at:e.at,name:xiTreeEvents[e.kind]+(e.count>1?' × '+e.count:'')}));
    for(const [a,b] of windows)if(b){
      history.push({at:a,name:'等待确认',kind:'wait'},{at:b,name:'继续执行',kind:'done'});
    }
    history.sort((a,b)=>a.at-b.at);
    if(history.length>3){
      const li=el('li','tt-event','',lines);li.dataset.kind='more';
      const less=el('button','tt-toggle',expanded?'收起较早活动':'展开较早 '+(history.length-3)+' 条',li);
      less.type='button';less.setAttribute('aria-expanded',String(expanded));
      less.onclick=()=>{expanded=!expanded;display(Date.now());lines.querySelector('.tt-toggle')?.focus({preventScroll:true})};
    }
    for(const e of history.slice(expanded?0:-3))node(e.name,e.at,e.kind);
    const part=steps.indexOf('a');
    if(live&&part>=0)node('第 '+(part+1)+' 步 · '+(pending?'等待确认':'正在执行'),null,'step');
    node(pending?'等待确认':live?done&&done===steps.length?'等待任务结束':'执行中':label,
      pending?sessions.get(key)?.at:live||stale?null:end,pending?'wait':live?'live':final?'done':'wait');
  }
  async function pull(id,token){
    busy=true;
    try{
      const result=await ctx.backend.call('snapshot',{id,timeline:true},{timeout:9000});
      if(disposed||token!==generation)return;
      record=xiTaskRecord(result?.timeline);
      received=Date.now();
      failed=false;
    }catch{if(token===generation)failed=true}
    finally{
      if(!disposed&&token===generation){
        busy=false;next=Date.now()+(failed?8000:record?.state==='working'?2200:5000);
        lastSecond=-1;update();
      }
    }
  }
  function clear(){
    generation++;busy=failed=expanded=false;record=null;lastPaint='';lastSecond=-1;next=0;
  }
  function update(){
    if(disposed)return;
    const now=Date.now(),id=current();
    const mounted=!document.hidden&&box.isConnected;
    // This subview covers the tree only temporarily. Preserve the selected
    // record and its focus target until the user returns to the tree.
    if(page.hasAttribute('data-directory')||page.hasAttribute('data-handoff')||page.hasAttribute('data-workbench')||page.hasAttribute('data-today')){lastSecond=-1;return}
    const panel=mounted&&!page.hidden&&!page.closest('[hidden]')&&!page.hasAttribute('data-inbox')&&!page.hasAttribute('data-board');
    if(panel!==viewing){
      viewing=panel;lastSecond=-1;
      if(panel)progress.hide();
    }
    if(id!==lastCurrent){selected='';lastCurrent=id;lastSecond=-1}
    let target='';
    if(viewing){
      const ids=[...new Set([id,...[...tasks.keys()].reverse()].filter(Boolean))];
      if(!ids.includes(selected))selected=id||ids[0]||'';
      const sig=JSON.stringify([id,ids]);
      if(sig!==options){
        options=sig;select.replaceChildren();
        for(const k of ids)el('option','',k===id?'当前对话':labelFor(k),select).value=k;
        select.hidden=!ids.length;
      }
      if(select.value!==selected)select.value=selected;
      target=selected;
    }else if(mounted)target=progress.target(id,tasks,now);
    if(mounted&&(panel||page.hasAttribute('data-board')||prefs.monitor||prefs.progressMode!=='off')){
      predictions.tick(now,panel,panel?target:'');
    }
    if(!viewing&&!target){
      if(open){open=false;key='';clear();progress.hide()}
      return;
    }
    open=true;
    if(key!==target){key=target;clear()}
    if(key&&!busy&&now>=next&&(viewing||progress.canRead())&&ctx.backend?.call)pull(key,generation);
    const second=Math.floor(now/1000);
    if(lastSecond!==second){lastSecond=second;display(now)}
  }
  function refresh(){lastSecond=-1;update()}
  select.onchange=()=>{selected=select.value;update()};
  retry.onclick=()=>{next=0;refresh()};
  ui.onTaskTree=update;
  content.hidden=retry.hidden=true;
  return {update,transition,plan,refresh,
    selectTask(id){lastCurrent=current();selected=id},
    planData(id){
      const s=sessions.get(id);
      return {periods:s?.periods.filter(([,b])=>b).slice(-128),
        ...(s?.steps?{steps:s.steps,planMarks:s.planMarks.slice()}:{})};
    },
    paused(id){
      // The inbox tracks its open wait separately, including in the background.
      return (sessions.get(id)?.periods||[]).reduce((ms,[a,b])=>ms+(b?Math.max(0,b-a):0),0);
    },
    recent(id,now){
      if(id!==key)return null;
      if(record&&!failed&&now-received<6500)return {record,received};
      return busy?{busy:true}:null;
    },
    // A board redraw must not enqueue another inbox update.
    preview(id,raw,now){
      return read(id,xiTaskRecord(raw),false,now);
    },
    reading(id,raw,now){
      const r=xiTaskRecord(raw);
      const reading=r?read(id,r,false,now):null;
      ui.inboxReading?.(id,reading);
      return reading;
    },
    dispose(){disposed=true;generation++;predictions.dispose();sessions.clear();progress.dispose();ui.onTaskTree=null}};
}
