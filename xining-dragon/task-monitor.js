const xiTaskMonitorCss=`
.tm-prefs{border:1px solid #e5dcf7;background:#fff;border-radius:12px;padding:2px 10px 8px;margin:-4px 0 12px}
.tm-prefs .pref-row{min-height:36px;gap:5px;font-size:12px}
.tm-prefs .pref-row:first-child{font-weight:650;color:#574376}
.tm-prefs .pref-row select{max-width:45%;padding:4px 6px}
.tm-help{font-size:11px;line-height:1.55;color:#756587;margin-top:3px}
[data-tone=stall]{--tm:#984407;--wash:#fff2e5;--dot:#e88128}
[data-tone=wait]{--tm:#795000;--wash:#fff7d6;--dot:#dda907}
[data-tone=over]{--tm:#633bab;--wash:#f3edff;--dot:#8150c7}
[data-tone=fail]{--tm:#a52840;--wash:#ffedf0;--dot:#d63b59}
[data-tone=back]{--tm:#146848;--wash:#e2f7ef;--dot:#249e6f}
.tm-note{color:var(--tm);background:var(--wash);font-weight:550;line-height:1.55;border-radius:8px;margin-top:8px;padding:7px 8px}
.assist-alert[data-tone]{background:linear-gradient(145deg,var(--wash),#fff 58%);border-color:color-mix(in srgb,var(--dot) 46%,white);padding:11px 12px}
.assist-alert[data-tone] h4{display:flex;align-items:center;gap:8px;font-size:13px;color:var(--tm)}
.assist-alert[data-tone] h4:before{content:"";background:var(--dot);width:8px;height:8px;box-shadow:0 0 0 3px var(--wash);border-radius:50%;margin-left:3px}
.assist-alert[data-tone] .dismiss{background:#ffffffaa;color:var(--tm)}
.tm-sub{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;margin:4px 0 7px;font-size:11px;color:#71667b}
.tm-line{display:flex;gap:6px;justify-content:space-between;align-items:center;min-height:22px;font-size:11.5px;color:#6d6076}
.tm-line b{color:#413550;text-align:right;font-weight:600}
.tm-line:last-child b{color:var(--tm)}
.tm-actions{display:flex;align-items:center;gap:6px;margin-top:9px}
.tm-actions button{flex:1;min-height:30px;background:var(--wash);color:var(--tm);border-radius:8px;font-size:11.5px;text-align:center;font-weight:600;padding:4px 3px}
.tm-actions button:first-child{background:var(--tm);color:white}
.tm-actions button:hover{filter:brightness(.94)}
.tasks [data-failed] b{background:#ffedf0;color:#a52840}
@media(pointer:coarse){.tm-actions button{min-height:38px}.tm-prefs .pref-row{min-height:42px}}
`;
const xiMonitorLabels={stall:'任务可能停滞',wait:'等待你确认',over:'已超出预计用时',fail:'任务执行失败',back:'任务已恢复'};
const xiMonitorKinds={...xiTreeEvents,plan:'更新计划',start:'任务开始'};
function xiMonitorSettings(prefs,option,after){
  if(!['1','3','5','10'].includes(prefs.quietMinutes))prefs.quietMinutes='3';
  const panel=document.createElement('div');panel.className='tm-prefs';after.after(panel);
  const on=option('monitor','任务监控',null,panel);
  const delay=option('quietMinutes','无新活动提醒',['1','3','5','10'].map(n=>[n,n+' 分钟']),panel);
  const help=el('div','tm-help','',panel);
  const draw=()=>{
    delay.parentElement.hidden=!on.checked;
    help.textContent=on.checked?'等待确认时暂停判断，稍后提醒将延后 '+delay.value+' 分钟。':'已关闭异常提醒，仍可查看任务时间树。';
  };
  panel.addEventListener('change',draw);draw();
}
function xiMonitorCard(box,show,later){
  const panel=el('div','tm-card','',box);
  panel.hidden=true;
  const sub=el('div','tm-sub','',panel),lines=el('div','tm-lines','',panel);
  const actions=el('div','tm-actions','',panel);
  const open=el('button','tm-open','查看时间树',actions),snooze=el('button','tm-snooze','稍后提醒',actions);
  open.type=snooze.type='button';open.onclick=show;snooze.onclick=later;
  let last='';
  return data=>{
    if(!data){panel.hidden=true;delete box.dataset.tone;return}
    panel.hidden=false;box.dataset.tone=data.kind;
    sub.textContent=data.name;sub.title=data.name;
    snooze.hidden=!data.repeat;snooze.title=data.later;
    const key=JSON.stringify(data.rows);
    if(key===last)return;
    last=key;lines.replaceChildren();
    for(const [k,v] of data.rows){
      const row=el('div','tm-line','',lines);
      el('span','',k,row);el('b','',v,row);
    }
  };
}
// One issue per observed turn. Reads for the visible timeline are shared.
// Background reads are bounded and a stale response cannot replace a new turn.
function xiTaskMonitor(ctx,prefs,tasks,current,labelFor,tree,terminal){
  const pool=new Map();
  let busy=false,disposed=false,scanAt=0,requestAt=0,board=false;
  const delay=()=>Number(prefs.quietMinutes)*60000;
  const running=state=>state==='working'||state==='waiting';
  const enabled=id=>prefs.monitor&&(id===current()||prefs.tasks);
  function set(s,kind,now){
    if(s.issue?.kind===kind)return;
    s.issue=kind?{kind,at:now,sent:false,due:now}:null;
  }
  function state(s,t,now){
    if(s.task===t){
      if(t.failed&&t.state==='interrupted')set(s,'fail',now);
      return;
    }
    const was=s.task?.state;
    const resumed=was==='waiting'&&t.state==='working';
    const recovered=resumed&&s.issue?.seen;
    s.task=t;s.next=0;s.received=0;s.issue=null;s.sample=null;
    if(t.state==='waiting')set(s,'wait',now);
    if(resumed){
      s.resumed=now;
      if(recovered)set(s,'back',now);
    }
    if(t.state==='interrupted'&&t.failed)set(s,'fail',now);
  }
  function apply(s,raw,now){
    s.sample=raw?{raw,at:now}:null;
    if(!enabled(s.id))return;
    const reading=tree.reading(s.id,raw,now);
    if(!reading||!reading.data||reading.stale)return;
    const t=s.task;
    if(t.state==='interrupted'){
      if(raw.state==='interrupted'&&raw.end&&raw.end>=t.at-15000&&(!s.start||raw.start===s.start)){
        s.checked=true;
        if(reading.taskFailed)set(s,'fail',now);
        terminal(s.id,t,reading.taskFailed);
      }
      return;
    }
    if(!reading.live||!running(t.state))return;
    if(s.start&&reading.start!==s.start){
      if(reading.start<s.start)return;
      s.budget=0;s.base=0;s.overSent=false;s.resumed=0;s.issue=null;
    }
    s.start=reading.start;s.at=now;s.elapsed=reading.elapsed;
    const last=raw.events.at(-1);
    const at=Math.max(reading.start,raw.lastAt||0,last?.at||0,raw.samples.at(-1)?.[0]||0);
    const kind=at===raw.lastAt?raw.activity:at===last?.at?last.kind:at===reading.start?'start':'plan';
    const recovered=s.issue?.kind==='stall'&&s.issue.seen&&at>s.last;
    s.last=at;s.activity=xiMonitorKinds[kind]||'任务活动';
    if(t.state==='waiting'){set(s,'wait',now);return}
    if(reading.pending)return;
    // Freeze the first usable estimate in active time. A moving forecast
    // cannot postpone an overrun forever. The grace period is 30 seconds.
    if(!s.budget&&(reading.firstEstimate||reading.estimate>reading.elapsed)){
      s.budget=reading.firstEstimate||reading.estimate;
      s.base=reading.firstBase||reading.baseEstimate||s.budget;
    }
    if(now-Math.max(s.last,s.resumed||0)>=delay()){set(s,'stall',now);return}
    if(recovered){set(s,'back',now);return}
    if(s.issue?.kind==='back'&&now-s.issue.at<6000)return;
    if(s.budget&&s.elapsed>=s.budget+30000&&(!s.overSent||s.issue?.kind==='over')){
      set(s,'over',now);return;
    }
    s.issue=null;
  }
  async function fetchBatch(batch){
    busy=true;
    try{
      const rows=await ctx.backend.call('background',{ids:batch.map(b=>b.s.id),timeline:true},{timeout:9000});
      if(disposed||!Array.isArray(rows)||document.hidden)return;
      const now=Date.now();
      for(const [i,{s,t}] of batch.entries()){
        if(pool.get(s.id)!==s||tasks.get(s.id)!==t||(!board&&!enabled(s.id))||s.at>requestAt)continue;
        apply(s,rows[i],now);
      }
    }catch{/* Missing data cannot establish a failure or a stall. */}
    finally{busy=false}
  }
  function tick(now){
    if(disposed||(!prefs.monitor&&!board)||document.hidden||now<scanAt)return;
    scanAt=now+750;
    for(const [id,s] of pool){
      const t=tasks.get(id);
      if(!t||(!enabled(id)&&!board)||t.state==='complete'||(t.state==='interrupted'&&now-t.at>90000)){
        pool.delete(id);continue;
      }
      if(t!==s.task&&running(t.state)&&!running(s.task.state))pool.delete(id);
    }
    const pending=[];
    for(const [id,t] of tasks){
      if((!enabled(id)&&(!board||!running(t.state)))||t.state==='complete')continue;
      let s=pool.get(id);
      if(!s){
        if(!running(t.state)&&!((t.failed||t.observed)&&now-t.at<15000))continue;
        s={id,at:0,start:0,next:0};
        pool.set(id,s);
      }
      state(s,t,now);
      if(s.checked||s.issue?.kind==='fail'||t.state==='interrupted'&&now-t.at>15000)continue;
      const item=tree.recent(id,now);
      if(item){
        if(item.record&&s.received!==item.received){
          s.next=item.received+2200;
          s.received=item.received;
          apply(s,item.record,now);
        }
      }else if(now>=s.next)pending.push(s);
    }
    if(busy||!pending.length||!ctx.backend?.call||now-requestAt<1000)return;
    requestAt=now;
    const batch=pending.sort((a,b)=>a.next-b.next).slice(0,4).map(s=>{
      s.next=now+(s.task.state==='interrupted'?2400:board?2700:6500);
      return {s,t:s.task};
    });
    void fetchBatch(batch);
  }
  function valid(s,now){
    if(!s?.issue||!enabled(s.id)||tasks.get(s.id)!==s.task)return false;
    switch(s.issue.kind){
      case 'wait':return s.task.state==='waiting';
      case 'fail':return now-s.issue.at<90000;
      case 'back':return now-s.issue.at<6000;
      default:return now-s.at<20000;
    }
  }
  function next(now){
    const rank={fail:0,wait:1,stall:2,over:3,back:4};
    const list=[...pool.values()].filter(s=>valid(s,now)&&!s.issue.sent&&now>=s.issue.due);
    const s=list.sort((a,b)=>rank[a.issue.kind]-rank[b.issue.kind]||a.issue.at-b.issue.at)[0];
    if(!s)return;
    const issue=s.issue;
    issue.sent=issue.seen=true;
    if(issue.kind==='over')s.overSent=true;
    return {id:s.id,option:'monitor',label:xiMonitorLabels[issue.kind],issue};
  }
  function card(item,now){
    const s=pool.get(item.id);
    if(!valid(s,now)||s.issue!==item.issue)return null;
    const kind=s.issue.kind;
    const used=['已运行',xiTreeDuration(s.elapsed+(s.task.state==='working'?now-s.at:0))];
    const recent=['最近操作',s.activity||'任务开始'];
    const rows=kind==='stall'?[used,recent,['上次活动',xiTreeDuration(now-s.last)+'前']]:
      kind==='over'?[used,['首次预计',xiTreeDuration(s.budget,true)],['已超出',xiTreeDuration(s.elapsed+now-s.at-s.budget)]]:
      kind==='wait'?[['已等待',xiTreeDuration(now-s.task.at)],['停滞判断','已暂停']]:
      kind==='back'?[['当前状态','继续执行'],recent]:
      [['停止时间',xiTreeClock(s.task.at)],['任务状态','收到失败记录']];
    return {kind,rows,name:s.id===current()?'当前对话':'后台 · '+labelFor(s.id),
      repeat:['stall','wait','over'].includes(kind),later:prefs.quietMinutes+' 分钟后再次提醒'};
  }
  return {tick,next,card,
    board(on){
      if(on===board)return;
      board=on;scanAt=0;
      if(on)for(const s of pool.values())s.next=Math.min(s.next,(s.sample?.at||0)+2600);
      else for(const [id] of pool)if(!enabled(id))pool.delete(id);
    },
    preview(id,now){
      const s=pool.get(id);
      const sample=s&&s.task===tasks.get(id)?s.sample:null;
      return tree.preview(id,sample&&now-sample.at<20000?sample.raw:null,now);
    },
    stamp(id){
      const s=pool.get(id);
      return s?{start:s.start,last:s.last}:null;
    },
    cue(id){
      const s=pool.get(id),issue=s?.issue;
      const forecast={estimate:s?.budget||0,base:s?.base,turnStart:s?.start};
      if(!issue)return forecast;
      return {...forecast,kind:issue.kind,until:issue.sent?Number.MAX_SAFE_INTEGER:issue.due};
    },
    detail(id,now){
      const s=pool.get(id);
      if(!valid(s,now))return;
      const {kind,due}=s.issue;
      const info=kind==='stall'?' · '+xiTreeDuration(now-s.last)+'无新活动':
        kind==='over'?' · 首次预计 '+xiTreeDuration(s.budget,true):'';
      return {kind,text:xiMonitorLabels[kind]+info+(due>now?' · '+xiTreeClock(due)+' 再提醒':'')};
    },
    snooze(item,now){
      const s=pool.get(item.id);
      if(valid(s,now)&&s.issue===item.issue){s.issue.sent=false;s.issue.due=now+delay()}
    },
    reset(id){
      if(id)pool.delete(id);else pool.clear();
      scanAt=0;
    },
    dispose(){disposed=true;pool.clear()}
  };
}
