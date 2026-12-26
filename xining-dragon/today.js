const xiTodayCss=`
.settings-page .ib-nav:has(.td-open) .po-open,.settings-page .ib-nav .td-open{
 display:flex;align-items:center;justify-content:flex-start;grid-column:auto;gap:7px;min-width:0;min-height:42px;
 width:100%;padding:6px 9px;font-weight:600;font-size:12px;line-height:1.35;border-radius:11px;text-align:left}
.settings-page .ib-nav .td-open{border:1px solid #d1bff3;background:linear-gradient(120deg,#ede3ff,#faf7ff);color:#57328e}
.ib-nav:has(.td-open) .po-open span,.ib-nav:has(.td-open) .po-open:after{display:none}
.settings-page .ib-nav .td-open:is(:hover,:focus-visible){background:#eae0fb;border-color:#c7aeed}
.settings-page[data-today]>:not(.td-panel){display:none!important}
.settings-page[data-today]{overflow:hidden;padding-block:6px 9px}
.td-panel{display:flex;flex-direction:column;gap:6px;container:today / size;height:100%;min-height:0;
 font-size:12px;line-height:1.5;color:var(--cn-ink);font-variant-numeric:tabular-nums;overflow-wrap:anywhere}
.td-panel button{display:inline-flex;align-items:center;justify-content:center;gap:4px;min-width:0;min-height:29px;
 padding:4px 7px;border-radius:8px;color:var(--cn-brand);font:inherit;font-weight:600;touch-action:manipulation}
.td-panel svg,.td-open svg{display:block;flex:none}
.td-panel :is(button,input,select,.td-scroll):focus-visible{outline:2px solid #9470dc;outline-offset:-2px}
.td-panel button:is(:hover,:focus-visible){background:#eee7fc}
.td-panel button:disabled{opacity:.6;cursor:default}
.td-top{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:4px}
.td-panel .td-top h4{font-size:14px;white-space:nowrap}
.td-panel .td-back{justify-self:start;padding-left:0;gap:1px}
.td-tools{justify-self:end;display:flex;gap:3px}
.td-panel .td-notify{width:27px;padding:3px}
.td-panel .td-notify[aria-pressed=false]{color:#958aa7}
.td-panel .td-add{background:#f0ebfe;padding-inline:6px;gap:1px}
.td-tabs,.td-foot{display:flex;align-items:center;gap:4px;flex:none}
.td-tabs{padding:3px;background:#f5f1fb;border-radius:10px}
.td-panel .td-tabs button{flex:1;padding:3px 1px;min-height:25px;color:#77658b;font-size:11.5px;white-space:normal}
.td-panel .td-tabs button[aria-pressed=true]{color:#6840b5;background:white;box-shadow:0 1px 3px #5332821a}
.td-scroll{flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain;overflow-anchor:none;scroll-padding:4px;
 scrollbar-width:thin;scrollbar-color:#d1beef transparent;padding:0 2px 1px 0}
.td-summary{background:linear-gradient(115deg,#f0e9ff,#fcfaff);border:1px solid #e1d5fa;border-radius:12px;
 padding:7px 10px;margin-bottom:4px}
.td-line,.td-stats,.td-clock,.td-meta,.td-caption,.td-group-head,.td-pick-head{display:flex;align-items:center;gap:5px}
.td-line{font-weight:650;font-size:12px}
.td-line .td-count{font-weight:400;color:#726183;flex:1;font-size:11px}
.td-percent{font-size:14px;color:#683db1}
.td-track{height:6px;background:#e5dbf6;margin:4px 0 5px;border-radius:7px;overflow:hidden}
.td-fill{height:100%;background:linear-gradient(90deg,#936bd6,#6843b1);border-radius:7px}
.td-stats,.td-meta,.td-caption{flex-wrap:wrap;gap:2px 7px;font-size:11px;color:#716080}
.td-stats,.td-caption,.td-group-head,.td-pick-head{justify-content:space-between}
.td-row{display:grid;grid-template-columns:24px minmax(0,1fr) auto;align-items:center;gap:3px;border-bottom:1px solid #eee7f8;
 padding:4px 0}
.td-panel .td-check{padding:4px 2px;align-self:start;color:#8972aa}
.td-panel .td-edit{display:block;width:100%;text-align:left;line-height:1.45;font-weight:550;color:#392c51;padding:3px;
 white-space:normal;overflow-wrap:anywhere}
.td-name{display:block;overflow-wrap:anywhere}
.td-meta{gap:2px 5px;font-size:10.5px;margin-top:3px;font-weight:400}
.td-priority{padding:1px 5px;border-radius:6px;background:#f1eef7;color:#6a5e7c;flex:none}
[data-rank=high] .td-priority{background:#ffe6ed;color:#a53556}
[data-rank=normal] .td-priority{background:#fff0d9;color:#92510d}
.td-meta .td-project{display:block;max-width:100%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.td-overdue{color:#a83650;font-weight:600}
.td-row[data-done] .td-name{text-decoration:line-through;color:#776f82}
.td-row[data-done] .td-check,.td-ok{color:#27775f}
.td-clock{flex-direction:column;gap:1px;align-items:flex-end;font-size:10.5px;color:#6e607f}
.td-panel .td-timer{min-height:25px;padding:3px 5px;font-size:11px;font-weight:500;gap:2px;background:#f5f1fc}
.td-panel .td-timer[aria-pressed=true]{background:#e4f6ef;color:#21745b}
.td-panel .td-section{display:flex;justify-content:flex-start;width:100%;font-size:11px;color:#705888;
 padding:3px 4px;min-height:26px;margin:2px 0 0}
.td-section:after{content:'';border-right:1.5px solid;border-bottom:1.5px solid;width:5px;height:5px;
 transform:rotate(-45deg);margin-left:3px}
.td-section[aria-expanded=true]:after{transform:rotate(45deg);margin-top:-3px}
.td-row[data-done]{padding-block:2px}
.td-row[data-done] .td-meta{margin-top:1px}
.td-foot{gap:6px;padding-top:6px;border-top:1px solid var(--cn-edge)}
.td-panel .td-foot button{flex:1;font-size:12px;min-height:33px;padding:4px;background:#f0ebfc}
.td-panel .td-foot .td-main{background:#714cb5;color:white}
.td-panel .td-foot .td-main:hover{background:#603ba3}
.td-note,.td-hint{font-size:11px;line-height:1.5;color:#6d5c82;overflow-wrap:anywhere}
.td-note{max-height:3.4em;overflow-y:auto;text-align:center;scrollbar-width:thin}
.td-note[data-error]{color:#9c421d}
.td-empty{text-align:center;line-height:1.8;background:#f8f5ff;color:#76628d;font-size:11.5px;padding:19px 12px;border-radius:11px}
.td-empty b{display:block;color:#513673;font-size:13px;margin-bottom:3px}
.td-form{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px}
.td-form label{display:block;grid-column:1/-1;min-width:0;font-weight:600}
.td-form label[data-half]{grid-column:auto}
.td-form :is(select,input){appearance:auto;width:100%;box-sizing:border-box;display:block;min-width:0;
 background:white;border:1px solid #dcd1ef;border-radius:8px;padding:5px 7px;color:#412e5d;line-height:1.35;
 font:inherit;font-weight:400;font-size:12px;min-height:32px;margin-top:3px;user-select:text;cursor:text}
.td-form select{cursor:pointer}
.td-form :is(input,select):disabled{color:#695e79;background:#f6f3fc}
.td-panel .td-delete{font-size:11.5px;color:#a53d53;font-weight:500;margin-block:4px}
.td-form .td-hint{grid-column:1/-1}
.td-group-head,.td-pick-head{font-weight:600;line-height:1.5;padding:6px 3px}
.td-group-head{font-size:12px;color:#543579;border-bottom:1px solid #e8def6}
.td-group+.td-group{margin-top:6px}
.td-panel .td-option{display:flex;align-items:flex-start;justify-content:flex-start;width:100%;text-align:left;font-size:12px;
 font-weight:500;color:#493861;gap:6px;line-height:1.5;min-height:33px;margin:2px 0;padding:6px 5px;
 white-space:normal;overflow-wrap:anywhere}
.td-option svg{margin-top:1px;color:#957eb7}
.td-option .td-step{flex:1;min-width:0}
.td-option .td-tag,.td-group-head .td-tag{font-size:10.5px;font-weight:400;color:#76628d;flex:none}
.td-panel .td-option[aria-pressed=true]{background:#f0eaff;color:#60379b}
.td-option[aria-pressed=true] svg{color:#7046b1}
.td-panel .td-carry{font-size:11.5px}
@container today (width < 281px){
 .td-panel .td-top h4{font-size:13px}
 .td-panel .td-add svg{display:none}
 .td-panel .td-add{padding-inline:5px}
 .td-panel .td-tools{gap:1px}
 .td-panel .td-foot button,.td-panel .td-edit,.td-panel .td-option{font-size:11.5px}
 .td-row{grid-template-columns:21px minmax(0,1fr) auto;gap:2px}
 .td-form{grid-template-columns:minmax(0,1.1fr) minmax(0,.9fr);gap:6px}
 .td-form input[type=date]{padding-inline:2px;font-size:11px}
}
@container today (width < 240px){
 .td-form label[data-half]{grid-column:1/-1}
 .td-panel .td-top h4{font-size:12px}
 .td-top{grid-template-columns:auto minmax(0,1fr) auto;text-align:center}
}
@container settings-body (height < 225px){
 .settings-page[data-today]{overflow-y:auto}
 .td-panel{min-height:233px}
}
@media(pointer:coarse){
 .td-panel .td-tabs button,.td-panel .td-foot button,.td-panel .td-check,.td-panel .td-timer{min-height:36px}
 .td-form input,.td-form select{font-size:16px}
}
`;

// User-owned daily copies. Project snapshots are read only by the import
// picker; edits, timing and reminders never mutate the project workbench.
function xiTodayClock(ms){
  if(!ms)return '0 分';
  if(ms<60000)return Math.max(1,Math.floor(ms/1000))+' 秒';
  const min=Math.floor(ms/60000);
  return (min>=60?Math.floor(min/60)+' 小时':'')+(min%60?min%60+' 分':'');
}
function xiTodayStop(task,now){
  return task.started?{...task,spent:xiTodaySpent(task,now),started:0}:task;
}
function xiTodayKey(t){
  return [t.date,xiProjectPath(t.cwd).toLowerCase(),t.name.trim()].join('\n');
}
function xiTodayValid(t){
  return t&&typeof t.name==='string'&&!!t.name.trim()&&t.name.length<=180&&
    typeof t.id==='string'&&!!t.id&&typeof t.cwd==='string'&&typeof t.project==='string'&&
    (!t.cwd||!!xiProjectPath(t.cwd))&&['high','normal','low'].includes(t.priority)&&
    /^\d{4}-\d\d-\d\d$/.test(t.date)&&xiTodayDate(new Date(t.date+'T12:00:00').getTime())===t.date&&
    (t.time===''||!!xiTodayDue(t))&&Number.isInteger(t.minutes)&&t.minutes>=0&&t.minutes<=1440&&
    [t.started,t.spent,t.created,t.notified,t.doneAt].every(n=>Number.isSafeInteger(n)&&n>=0);
}
function xiTodayStore(ctx){
  const key='today-tasks-v1';
  function read(){
    const value=ctx.storage.get(key)??null;
    if(value!==null&&(!Array.isArray(value.rows)||value.rows.length>500||!value.rows.every(xiTodayValid)||
      new Set(value.rows.map(r=>r.id)).size!==value.rows.length))throw Error();
    return {rows:value?.rows||[],notify:value?.notify!==false,stamp:JSON.stringify(value)};
  }
  function commit(previous,rows,notify=previous.notify){
    if(read().stamp!==previous.stamp)return null;
    if(!rows.every(xiTodayValid)||rows.length>500)throw Error();
    const value={rows,notify};
    ctx.storage.set(key,value);
    const saved=read();
    if(saved.stamp!==JSON.stringify(value))throw Error();
    // Keep the list's task identities stable for a settings-only change.
    return {...saved,rows};
  }
  return {read,commit};
}
function xiTodayCenter({ctx,controls,dock,blocked,area}){
  const ui=controls.ui,page=ui.pages.tasks,grid=page.querySelector('.ib-nav'),store=xiTodayStore(ctx);
  const icons={
    calendar:'M4 5h16v16H4z M4 10h16 M8 3v5 M16 3v5 M8 15l3 3 5-5',
    back:'m15 5-7 7 7 7',plus:'M5 12h14 M12 5v14',
    bell:'M5 17h14l-2-3V9a5 5 0 0 0-10 0v5z M10 20q2 2 4 0 M12 2v2',
    muted:'M3 3l18 18 M5 17h11 M5 17l2-3V9 M10 5a5 5 0 0 1 7 4v4 M10 20q2 2 4 0',
    check:'M4 4h16v16H4z M7 12l3 3 7-7',empty:'M4 4h16v16H4z',
    play:'M7 4l12 8-12 8z',pause:'M8 5v14 M16 5v14',
    list:'M9 6h11 M9 12h11 M9 18h11 M4 6h1 M4 12h1 M4 18h1'
  };
  function icon(parent,type,size=15){
    const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg'),path=document.createElementNS(ns,'path');
    for(const [key,v] of Object.entries({width:size,height:size,viewBox:'0 0 24 24',fill:'none',stroke:'currentColor',
      'stroke-width':1.8,'stroke-linejoin':'round','stroke-linecap':'round','aria-hidden':true}))svg.setAttribute(key,v);
    path.setAttribute('d',icons[type]);svg.appendChild(path);parent.prepend(svg);
  }
  function button(parent,key,label,handler,glyph){
    const b=el('button','td-'+key,label,parent);b.type='button';b.onclick=handler;
    if(glyph)icon(b,glyph,key==='check'||key==='open'?17:15);
    return b;
  }
  const focus=b=>b?.focus({preventScroll:true});
  const priorities={high:'紧急',normal:'重要',low:'普通'};
  const sections={today:'今日',tomorrow:'明日',late:'逾期',all:'全部'};
  const entry=button(grid,'open','今日任务',()=>open(),'calendar');grid.prepend(entry);
  const panel=el('section','td-panel','',page);panel.hidden=true;panel.setAttribute('aria-label','今日任务中心');
  const top=el('div','td-top','',panel),back=button(top,'back','任务',goBack,'back');
  const title=el('h4','','今日任务',top),tools=el('div','td-tools','',top);
  const bell=button(tools,'notify','',()=>{
    if(save(data.rows,!data.notify)){
      reflect();tell(data.notify?'已开启截止提醒，前台空闲时显示。':'已关闭截止提醒。');
    }
  });
  const add=button(tools,'add','添加',()=>form(),'plus');
  const tabs=el('div','td-tabs','',panel);tabs.setAttribute('role','group');tabs.setAttribute('aria-label','任务日期');
  const tabBtns=Object.entries(sections).map(([k,label])=>button(tabs,k,label,()=>{
    tab=k;render();focus(tabs.querySelector('.td-'+k));
  }));
  const scroll=el('div','td-scroll','',panel);scroll.tabIndex=0;
  const note=el('div','td-note','',panel);note.setAttribute('role','status');
  const foot=el('div','td-foot','',panel);
  let folded=false,tab='today',mode='',data=null,revision=0,origin=0,offset=0,trigger=null,refreshStats=null;
  let lastMinute=0,lastSecond=0,alertAt=0,disposed=false,seq=0,pickerResume=null;
  const peek=xiTodayPeek({dock,controls,blocked,area,read:()=>xiTodayView(store.read().rows,'today',Date.now(),null)});
  function tell(text='',warn=false){
    note.hidden=!text;note.textContent=text;note.toggleAttribute('data-error',warn);
  }
  function save(rows,notify=data.notify){
    if(rows.length>500){tell('最多保留 500 项，请先删除不再需要的任务。',true);return false}
    try{
      const saved=store.commit(data,rows,notify);
      if(!saved){tell('清单已在其他窗口变化，请重新打开今日任务。',true);return false}
      data=saved;alertAt=0;tell();return true;
    }catch{tell('本机保存失败，请检查任务内容和可用空间。',true);return false}
  }
  function reflect(){
    bell.replaceChildren();icon(bell,data.notify?'bell':'muted',16);
    bell.setAttribute('aria-pressed',String(data.notify));
    bell.title=data.notify?'关闭截止提醒':'开启截止提醒';bell.setAttribute('aria-label',bell.title);
  }
  function layout(next,label){
    revision++;mode=next;refreshStats=pickerResume=explainForm=null;
    title.textContent=label;
    const root=next==='main'||next==='error';
    back.lastChild.textContent=root?'任务':'返回';back.setAttribute('aria-label',root?'返回任务设置':'返回任务列表');
    tabs.hidden=tools.hidden=next!=='main';
    scroll.replaceChildren();foot.replaceChildren();foot.hidden=false;scroll.scrollTop=0;tell();
    return revision;
  }
  // The closed inbox only receives counts. Ask for its local records on
  // opening this page; keep just category medians for the visible session.
  let sampleTicket=0,refs=new Map(),sampleDate='',explainForm=null;
  async function estimates(){
    const id=++sampleTicket;
    sampleDate=xiTodayDate(Date.now());refs=new Map();
    try{
      const result=await ctx.backend.call('background',{ids:[],inbox:{op:'list'}},{timeout:5500});
      if(disposed||id!==sampleTicket||panel.hidden)return;
      refs=xiTodayRefs(result?.rows,Date.now());
      if(mode==='main')refreshStats?.(Date.now());
      if(mode==='edit')explainForm?.();
    }catch{} // The personal list and manual estimates work offline.
  }
  function open(start='today'){
    if(disposed||!panel.hidden)return;
    origin=page.scrollTop;page.dataset.today='';page.scrollTop=0;panel.hidden=false;ui.onTaskTree?.();
    tab=start;
    try{data=store.read()}catch{
      layout('error','今日任务');foot.hidden=true;
      el('div','td-empty','任务暂时无法读取，已保留原记录。',scroll);focus(back);return;
    }
    render();focus(back);estimates();
  }
  function close(restore=false){
    if(panel.hidden)return;
    revision++;sampleTicket++;refs=new Map();mode='';data=trigger=refreshStats=pickerResume=explainForm=null;
    panel.hidden=true;delete page.dataset.today;scroll.replaceChildren();foot.replaceChildren();
    page.scrollTop=origin;
    if(restore){ui.onTaskTree?.();focus(entry)}
  }
  function goBack(){
    if(mode==='main'||mode==='error'){close(true);return}
    render(offset,trigger);
  }
  function fromTab(){return xiTodayDate(Date.now(),tab==='tomorrow'?1:0)}
  function baseTask(name,project,date){
    const now=Date.now();
    return {id:now.toString(36)+'-'+(++seq)+'-'+Math.random().toString(36).slice(2,9),
      name,project:project?.name||'',cwd:project?.cwd||'',date,time:'',minutes:0,priority:'low',
      doneAt:0,created:now,spent:0,started:0,notified:0};
  }
  function books(){
    const value=ctx.storage.get('project-workbench-v1');
    if(!value)return [];
    if(!Array.isArray(value.rows)||value.rows.length>24)throw Error();
    return value.rows.filter(p=>p&&typeof p.name==='string'&&xiProjectPath(p.cwd)&&Array.isArray(p.tasks));
  }
  function safe(name){
    return typeof name==='string'&&!!name.trim()&&name.length<=180&&!/[\r\n\u2028\u2029]/.test(name)&&
      !xiHandoffClean({goal:name}).redacted;
  }
  function focusAfter(target){
    if(!target)return;
    const node=[...panel.querySelectorAll('button')].find(n=>n.dataset.tdKey===target);
    if(node){focus(node);node.scrollIntoView({block:'nearest'})}
    else focus(back);
  }
  function render(y=0,target){
    layout('main','今日任务');reflect();
    const now=Date.now();
    const view=xiTodayView(data.rows,tab,now,refs);
    lastMinute=Math.floor(now/60000);
    for(const [i,b] of tabBtns.entries()){
      const key=Object.keys(sections)[i];
      b.setAttribute('aria-pressed',String(key===tab));
      b.textContent=sections[key]+(key==='late'&&view.overdue?' '+view.overdue:'');
    }
    const summary=el('div','td-summary','',scroll);
    const line=el('div','td-line',sections[tab]+(tab==='late'?'任务':'进度'),summary);
    const late=tab==='late';
    el('span','td-count',late?'未完成 '+view.total+' 项':'已完成 '+view.done+' / '+view.total,line);
    const high=view.items.filter(t=>t.priority==='high').length;
    el('b','td-percent',late?(high?'紧急 '+high+' 项':''):view.percent===null?'—':view.percent+'%',line);
    const track=el('div','td-track','',summary);
    track.hidden=late;
    if(!late&&view.total){
      track.setAttribute('role','progressbar');track.setAttribute('aria-label',sections[tab]+'完成率');
      track.setAttribute('aria-valuenow',String(view.percent));
      el('div','td-fill','',track).style.width=view.percent+'%';
    }
    const stats=el('div','td-stats','',summary);
    const actual=el('span','','',stats),left=el('span','','',stats);
    const clocks=[],labels=[];
    refreshStats=at=>{
      const v=xiTodayView(data.rows,tab,at,refs);
      for(const [task,eta] of labels){
        const estimate=xiTodayEstimate(task,refs);
        eta.textContent=estimate.ms?(estimate.count?'约 ':'')+xiTodayClock(estimate.ms):'待估';
        eta.title=estimate.count?'参考 '+estimate.count+' 轮「'+estimate.kind+'」的历史用时':
          estimate.ms?'手填预计用时':'点任务名称可手填预计用时';
      }
      actual.textContent='已计时 '+xiTodayClock(v.actual);
      left.textContent=!v.total?'暂无安排':!v.pending?'全部完成':v.left?
        '预计剩余 '+xiTodayClock(v.left)+(v.unknown?' · 另 '+v.unknown+' 项待估':''):'剩余 '+v.pending+' 项待估';
      for(const [task,node] of clocks)node.textContent=xiTodayClock(xiTodaySpent(task,at));
    };
    if(!view.total){
      const blank=el('div','td-empty','',scroll);
      el('b','',tab==='late'?'没有逾期任务':'还没有任务',blank);
      el('div','',tab==='late'?'有截止时间的未完成任务会在到期后显示。':'点「添加」安排任务，或从已有项目选入。',blank);
    }
    let finished=false;
    for(const task of view.items){
      const done=!!task.doneAt;
      if(done&&!finished){
        finished=true;
        const fold=button(scroll,'section','已完成 · '+view.done,()=>{
          folded=!folded;render(scroll.scrollTop,'completed');
        });
        fold.dataset.tdKey='completed';
        fold.setAttribute('aria-expanded',String(!folded));
      }
      if(done&&folded)continue;
      const row=el('div','td-row','',scroll);row.dataset.rank=task.priority;row.toggleAttribute('data-done',done);
      const check=button(row,'check','',()=>{
        const at=Date.now(),next={...xiTodayStop(task,at),doneAt:done?0:at};
        if(save(data.rows.map(t=>t===task?next:t)))render(scroll.scrollTop,folded&&!done?'completed':check.dataset.tdKey);
      },done?'check':'empty');
      check.dataset.tdKey='done-'+task.id;
      check.setAttribute('role','checkbox');check.setAttribute('aria-checked',String(done));
      check.setAttribute('aria-label',(done?'撤销完成 ':'完成 ')+task.name);
      const edit=button(row,'edit','',()=>form(task));
      edit.dataset.tdKey='edit-'+task.id;edit.title='编辑 '+task.name;
      el('span','td-name',task.name,edit);
      const meta=el('span','td-meta','',edit);
      if(!done)el('span','td-priority',priorities[task.priority],meta);
      if(task.project)el('span','td-project',task.project,meta).title=task.cwd;
      const due=xiTodayDue(task),late=!done&&(task.date<xiTodayDate(now)||due&&due<now);
      const date=tab==='all'||tab==='late'?task.date.slice(5)+' ':'';
      if(date||task.time)el('span',late?'td-overdue':'',date+task.time+(late?' 已逾期':task.time?' 前':''),meta);
      if(done)el('span','td-ok','已完成',meta);
      const tools=el('div','td-clock','',row);
      if(!done){
        labels.push([task,el('span','td-estimate','',tools)]);
        const timer=button(tools,'timer','',()=>{
          const at=Date.now();
          const rows=data.rows.map(t=>t===task&&!task.started?{...task,started:at}:xiTodayStop(t,at));
          if(save(rows)){
            render(scroll.scrollTop,timer.dataset.tdKey);
            if(!task.started)tell('关闭窗口后仍计时，暂停或完成任务时停止。');
          }
        },task.started?'pause':'play');
        timer.dataset.tdKey='time-'+task.id;
        timer.setAttribute('aria-pressed',String(!!task.started));timer.title=task.started?'暂停计时':'开始计时，其他任务会自动暂停';
        timer.setAttribute('aria-label',timer.title+' '+task.name);
        const elapsed=el('span','',task.started?'计时中':task.spent?xiTodayClock(task.spent):'计时',timer);
        if(task.started)clocks.push([task,elapsed]);
      }else el('span','',task.spent?'用时 '+xiTodayClock(task.spent):'未计时',tools);
    }
    refreshStats(now);
    if(tab==='today'&&view.carry.length){
      const carry=button(foot,'carry','昨日 '+view.carry.length+' 项移至今天',()=>{
        const date=xiTodayDate(Date.now()),existing=new Set(data.rows.map(xiTodayKey));
        let count=0;
        const rows=data.rows.map(t=>{
          if(!view.carry.includes(t))return t;
          const next={...t,date,notified:0};
          if(existing.has(xiTodayKey(next)))return t;
          existing.add(xiTodayKey(next));count++;return next;
        });
        if(save(rows)){
          render();focus(back);
          tell('已移入 '+count+' 项，保留截止时刻。'+(count<view.carry.length?'同名任务留在昨天。':''));
        }
      });carry.title='仅移动昨天未完成且今天没有同名任务的记录';
    }
    const pick=button(foot,'pick td-main','从项目选入',picker,'list');pick.dataset.tdKey='picker';
    add.dataset.tdKey='add';
    scroll.scrollTop=y;focusAfter(target);
  }
  function form(task){
    offset=scroll.scrollTop;trigger=task?'edit-'+task.id:'add';
    layout('edit',task?'编辑任务':'添加任务');
    const box=el('div','td-form','',scroll);
    function field(key,label,type,value,half=false){
      const wrap=el('label','','',box);wrap.toggleAttribute('data-half',half);
      el('span','td-caption',label,wrap);
      const input=el(type==='select'?'select':'input','','',wrap);
      input.name=key;input.autocomplete='off';
      if(type!=='select'){input.type=type;input.value=value}
      input.onkeydown=e=>{if(e.key!=='Escape')e.stopPropagation()};
      return input;
    }
    function option(node,label,value){el('option','',label,node).value=value}
    const name=field('name','任务名称','text',task?.name||'');name.maxLength=180;name.placeholder='例如，检查窄屏布局';
    const project=field('project','所属项目','select');option(project,'独立任务','');
    let projects=[];
    try{projects=books()}catch{tell('无法读取项目列表，仍可添加独立任务。',true)}
    if(task?.cwd&&!projects.some(p=>p.cwd===task.cwd))projects.push({name:task.project,cwd:task.cwd});
    for(const p of projects){
      const same=projects.filter(b=>b.name===p.name).length>1;
      option(project,p.name+(same?' · '+p.cwd:''),p.cwd);
    }
    project.value=task?.cwd||'';
    const date=field('date','安排日期','date',task?.date||fromTab(),true);
    const time=field('time','截止时间（可选）','time',task?.time||'',true);
    const priority=field('priority','优先级','select','',true);
    for(const [value,label] of Object.entries(priorities))option(priority,label,value);
    priority.value=task?.priority||'low';
    const minutes=field('minutes','预计用时（分钟）','number',task?.minutes||'',true);
    minutes.min=1;minutes.max=1440;minutes.step=1;minutes.placeholder='自动估算';
    const hint=el('div','td-hint','',box);
    function explain(){
      const est=xiTodayEstimate({name:name.value.trim()},refs);
      const text=minutes.value?'使用手填时长。':est.count?'参考 '+est.count+' 轮「'+est.kind+'」，约 '+xiTodayClock(est.ms)+'。':'历史不足时显示待估。';
      hint.textContent=text+(data.notify?'设置截止时间后，可在前台提前 10 分钟提醒。':'截止提醒已关闭，在任务列表点铃铛可开启。');
    }
    explainForm=name.oninput=minutes.oninput=explain;explain();
    if(task){
      const del=button(scroll,'delete','删除任务',()=>{
        if(!del.hasAttribute('data-confirm')){
          del.dataset.confirm='';del.textContent='确认删除';tell('只删除此任务和它的计时记录，不影响项目原清单。',true);return;
        }
        if(save(data.rows.filter(t=>t!==task))){render(offset);focus(back)}
      });
    }
    button(foot,'cancel','取消',goBack);
    button(foot,'save td-main',task?'保存修改':'添加任务',()=>{
      const issue=(b,msg)=>{tell(msg,true);b.focus()};
      const title=name.value.trim(),duration=Number(minutes.value);
      if(!title)return issue(name,'请填写任务名称。');
      if(!safe(title))return issue(name,'任务名称可能含有敏感信息，请核对。');
      if(!date.value||date.value.length!==10||date.value<'1000-01-01')return issue(date,'请填写有效日期。');
      if(minutes.validity.badInput||minutes.value&&(!Number.isInteger(duration)||duration<1||duration>1440))
        return issue(minutes,'请填写 1 到 1440 之间的整数分钟，或留空。');
      const p=projects.find(p=>p.cwd===project.value);
      const next={...(task||baseTask(title,p,date.value)),name:title,cwd:p?.cwd||'',project:p?.name||'',
        priority:priority.value,minutes:duration,date:date.value,time:time.value};
      if(time.validity.badInput||next.time&&!xiTodayDue(next))return issue(time,'请检查截止时间。');
      if(task&&xiTodayDue(task)!==xiTodayDue(next))next.notified=0;
      if(data.rows.some(t=>t!==task&&xiTodayKey(t)===xiTodayKey(next)))return issue(name,'这一天已有同项目的同名任务。');
      if(!save(task?data.rows.map(t=>t===task?next:t):[...data.rows,next]))return;
      if(tab!=='all'&&tab!=='late'&&next.date!==fromTab())
        tab=next.date===xiTodayDate(Date.now())?'today':next.date===xiTodayDate(Date.now(),1)?'tomorrow':'all';
      render(task?offset:0,'edit-'+next.id);
    });
    focus(name);
  }
  function picker(){
    offset=scroll.scrollTop;trigger='picker';
    const ticket=layout('picker','从项目选入');
    focus(back);
    const target=fromTab(),planned=tab==='tomorrow'?'tomorrow':'today';
    const valid=()=>mode==='picker'&&revision===ticket&&!disposed;
    const chosen=new Map(),existing=new Set(data.rows.map(xiTodayKey));
    el('div','td-hint',target+' · 只复制选中任务，不影响项目清单。',scroll);
    button(foot,'cancel','取消',goBack);
    const apply=button(foot,'import td-main','选入'+sections[planned],()=>{
      if(!valid()||!chosen.size)return;
      if(save([...data.rows,...chosen.values()])){
        tab=target===xiTodayDate(Date.now())?'today':target===xiTodayDate(Date.now(),1)?'tomorrow':'all';
        render();focus(back);tell('已选入 '+chosen.size+' 项，点任务名可调整优先级和时间。');
      }
    });
    apply.disabled=true;
    let list;
    try{list=books()}catch{tell('无法读取项目清单，请稍后重试。',true);return}
    if(!list.length){
      el('div','td-empty','请先在「项目总览」添加项目。',scroll);return;
    }
    let cursor=0,failures=0,partial=0,busy=false;
    function group(p,info){
      const seen=new Set();
      const available=info.items.filter(t=>{
        if(t.state==='done'||!safe(t.name)||seen.has(t.name))return false;
        seen.add(t.name);return true;
      });
      if(!available.length)return;
      const group=el('section','td-group','',scroll);
      const same=list.some(b=>b!==p&&b.name===p.name);
      const head=el('div','td-group-head','',group);
      el('span','',p.name,head).title=p.cwd;
      el('span','td-tag',({manual:'手动清单',checkpoints:'历史断点',plan:'自动计划'})[info.source],head);
      if(same)el('div','td-hint',p.cwd,group);
      for(const step of available){
        const task=baseTask(step.name,p,target),key=xiTodayKey(task);
        const b=button(group,'option','',()=>{
          if(b.disabled)return;
          if(chosen.has(key))chosen.delete(key);else chosen.set(key,task);
          mark();apply.disabled=!chosen.size;
          apply.textContent='选入'+sections[planned]+(chosen.size?' · '+chosen.size:'');
        });
        b.disabled=existing.has(key);
        function mark(){
          const yes=chosen.has(key);
          b.setAttribute('aria-pressed',String(yes));
          b.replaceChildren();icon(b,yes?'check':'empty');
          el('span','td-step',step.name,b);
          if(b.disabled||step.state==='doing')el('span','td-tag',b.disabled?'已选入':'进行中',b);
        }
        mark();
      }
    }
    async function read(){
      if(busy||!valid()||document.hidden)return;
      busy=true;
      while(valid()&&cursor<list.length&&!document.hidden){
        const p=list[cursor++];
        tell('正在读取项目 '+cursor+' / '+list.length);
        let info;
        if(p.syncEnabled!==false){
          try{
            const request={project:'sync',cwd:p.cwd,id:''};
            const value=(await ctx.backend.call('snapshot',request,{timeout:17000}))?.project;
            if(!valid())return;
            if(xiProjectPath(value?.cwd).toLowerCase()!==xiProjectPath(p.cwd).toLowerCase())throw Error();
            info=xiOverviewRead(value,xiProjectReport(value.sync));
            if(info.partial)partial++;
          }catch{failures++}
        }
        if(!valid())return;
        group(p,info?.items?info:{source:'manual',items:p.tasks});
      }
      busy=false;
      if(!valid()||cursor<list.length)return;
      pickerResume=null;
      if(!scroll.querySelector('.td-group'))el('div','td-empty','没有可选的未完成步骤。',scroll);
      tell([failures?failures+' 个项目同步失败，仅查看手动清单。':'',partial?'部分记录不可用。':''].join(''),!!failures);
    }
    pickerResume=read;read();
  }
  function tick(now){
    if(disposed)return;
    peek.tick();
    if(document.hidden||panel.hidden)return;
    if(pickerResume)pickerResume();
    if(mode!=='main'||lastSecond===Math.floor(now/1000))return;
    lastSecond=Math.floor(now/1000);
    if(lastMinute!==Math.floor(now/60000)){
      if(sampleDate!==xiTodayDate(now))estimates();
      const y=scroll.scrollTop,target=scroll.getRootNode().activeElement?.dataset?.tdKey;
      try{data=store.read()}catch{tell('无法刷新，请稍后重新打开。',true);return}
      render(y,target);
    }else if(data.rows.some(t=>t.started))refreshStats?.(now);
  }
  // Called only after foreground, visibility and higher priority alerts
  // have been checked. A scheduled deadline can yield at most one notice.
  function remind(now){
    if(disposed||!panel.hidden||document.hidden||now<alertAt&&alertAt-now<=15000)return;
    alertAt=now+15000;
    try{
      const snapshot=store.read();
      if(!snapshot.notify)return;
      const task=xiTodayReminder(snapshot.rows,now);
      if(!task)return;
      const due=xiTodayDue(task),mins=Math.ceil((due-now)/60000);
      const rows=snapshot.rows.map(t=>t===task?{...t,notified:due}:t);
      if(!store.commit(snapshot,rows))return;
      const label=mins>0?mins+' 分钟后截止':due<now?'任务已到期':'任务到期';
      return {key:'today/'+task.id+'/'+due,option:'today',label,
        text:task.time+' · '+task.name.slice(0,65)+(task.name.length>65?'…':''),
        daily:task.date<xiTodayDate(now)?'late':task.date===xiTodayDate(now)?'today':'tomorrow'};
    }catch{}
  }
  ui.todayLeave=close;ui.todayBack=goBack;
  return {open,tick,remind,dispose(){
    disposed=true;close();peek.dispose();ui.todayLeave=ui.todayBack=null;
  }};
}
