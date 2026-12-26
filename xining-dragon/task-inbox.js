const xiInboxCss=`
.ib-nav{display:flex;gap:8px;align-items:stretch;margin:4px 0 10px}
.ib-nav .tt-jump,.ib-open{flex:1;min-width:0;margin:0;justify-content:center;gap:6px;line-height:1.4}
.ib-open{display:flex;align-items:center;border-radius:9px;background:#eee7ff;color:#60409b;font-weight:650;padding:7px 5px}
.ib-open:hover{background:#e2d8fc}
.ib-open svg,.ib-panel svg,.task-count svg{display:block;flex:none}
.ib-unread{min-width:17px;padding:1px 4px;background:#be386a;color:#fff;border-radius:12px;font-size:10px;text-align:center}
.dock .task-count[data-inbox]{display:flex;align-items:center;justify-content:center;background:#a62b60;border:1px solid #fff;z-index:2;gap:3px;padding:0 6px;color:white;min-width:28px;height:22px;font-weight:700;border-radius:12px}
.dock .task-count[data-inbox]:hover{background:#89204c}
.dock .task-count[data-inbox][data-small]{padding:0 4px;min-width:21px}
.task-count[data-small] svg{display:none}
.settings-page[data-inbox]:not([data-directory])>:not(.ib-panel){display:none!important}
.ib-panel{container:ib / inline-size;line-height:1.45;font-size:12px;color:#3f335b}
.ib-panel button{min-height:29px;color:#60429b;font-weight:600;text-align:center;touch-action:manipulation;border-radius:7px}
.ib-panel button:is(:hover,:focus-visible){background:#ede6fd;color:#462978}
.ib-panel button:disabled{opacity:.52;cursor:default}
.ib-top,.ib-line,.ib-filters,.ib-actions,.ib-footer,.ib-confirm{display:flex;align-items:center;gap:7px}
.ib-top,.ib-footer{justify-content:space-between}
.ib-top{padding-bottom:7px}
.ib-top h4{font-size:14px}
.ib-back{display:flex;align-items:center;gap:2px}
.ib-filters{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.ib-filters select{width:100%;min-width:0;border-radius:8px;padding:6px;font:inherit;color:#574176;background:#fff;border:1px solid #ded4ef;cursor:pointer}
.ib-list{display:grid;gap:9px;margin:9px 0 6px}
.ib-row{min-width:0;padding:8px 10px 6px;background:white;border:1px solid #e4dcf3;border-radius:12px}
.ib-line{min-width:0;gap:5px}
.ib-tag{background:#eee9f6;color:#685c81;font-weight:650;font-size:11px;flex:none;padding:3px 6px;border-radius:6px}
.ib-row[data-state=waiting] .ib-tag,.ib-row[data-state=stall] .ib-tag{background:#fff0d4;color:#98510c}
.ib-row[data-state=complete] .ib-tag{background:#dcf6ea;color:#136a4b}
.ib-row[data-state=failed] .ib-tag{background:#ffe5eb;color:#ae2647}
.ib-row[data-state=working] .ib-tag{background:#e2efff;color:#28588c}
.ib-name{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:12px}
.ib-dot{width:7px;height:7px;background:#bd3166;border-radius:50%;flex:none}
.ib-panel .ib-pin,.ib-panel .ib-delete{display:grid;place-items:center;flex:0 0 28px;color:#827093}
.ib-pin[aria-pressed=true]{color:#9c5900;background:#fff3d9}
.ib-pin[aria-pressed=true] svg{fill:#ffcf66}
.ib-when{font-size:11px;color:#75668a;font-variant-numeric:tabular-nums}
.ib-metrics{display:flex;flex-wrap:wrap;gap:3px 12px;padding:6px 0 7px;color:#625377}
.ib-metrics b{font-weight:650;color:#372850}
.ib-actions{border-top:1px solid #f0eaf8;padding-top:3px;gap:3px;flex-wrap:wrap}
.ib-actions button{font-size:11.5px;padding:0 6px}
.ib-actions .ib-chat{background:#f3efff}
.ib-actions .ib-delete{margin-left:auto}
.ib-panel .ib-delete:hover,.ib-panel .ib-clear,.ib-panel .ib-yes{color:#aa3052}
.ib-confirm{flex-wrap:wrap;justify-content:flex-end;color:#8b3654;font-size:11.5px}
.ib-confirm span{flex:1;min-width:92px}
.ib-confirm button{padding:0 6px}
.ib-panel .ib-yes{background:#ffebf1}
.ib-empty{padding:22px 12px;text-align:center;color:#75668a;background:#f5f1fc;border-radius:12px}
.ib-summary,.ib-warning,.ib-footer{font-size:11px;color:#736382;line-height:1.6}
.ib-summary{margin-top:7px}
.ib-warning{color:#903712}
.ib-footer{flex-wrap:wrap}
.ib-footer button{font-size:11px}
.ib-history{padding-top:6px}
.ib-history .tt-lines{margin:5px 0 2px;padding-left:0}
.ib-history .tt-event{font-size:11px}
.ib-panel .ib-more{width:100%;background:#f1ebff}
@container ib (width<260px){
 .ib-row{padding-inline:7px}
 .ib-actions button{padding-inline:4px;font-size:11px}
 .ib-metrics{column-gap:7px;font-size:11px}
 .ib-top h4{font-size:12px}
 .ib-top{gap:3px}
}
@media(pointer:coarse){
 .ib-panel button,.ib-open,.ib-filters select{min-height:38px}
 .ib-panel .ib-pin,.ib-panel .ib-delete{flex-basis:35px}
}
`;
function xiTaskInbox(ctx,controls,prefs,badge,tasks,current,labelFor,go,tree,changed){
  const ui=controls.ui,page=ui.pages.tasks;
  const labels={waiting:'待确认',failed:'执行失败',stall:'可能停滞',working:'进行中',complete:'已完成',interrupted:'已停止',inactive:'待核实'};
  const rank=Object.keys(labels);
  const symbols={
    mail:'M3 5h18v14H3z M3 6l9 7 9-7',back:'M15 5l-7 7 7 7',
    pin:'M12 2l3 6.4 7 .9-5.1 5 1.3 7L12 18l-6.2 3.3 1.3-7-5.1-5 7-.9z',
    remove:'M4 6h16M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7M14 10v7'
  };
  function icon(parent,kind,size=15){
    const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg'),path=document.createElementNS(ns,'path');
    for(const [k,v] of Object.entries({width:size,height:size,viewBox:'0 0 24 24',fill:'none',stroke:'currentColor',
      'stroke-linecap':'round','stroke-linejoin':'round','stroke-width':'1.85','aria-hidden':'true'}))svg.setAttribute(k,v);
    path.setAttribute('d',symbols[kind]);svg.appendChild(path);parent.prepend(svg);
  }
  function button(parent,cls,name,fn,title){
    const b=el('button','ib-'+cls,name,parent);b.type='button';b.onclick=fn;
    if(title){b.title=title;b.setAttribute('aria-label',title)}
    return b;
  }
  function select(title){
    const node=el('select','','',filters);
    node.setAttribute('aria-label',title);
    node.onchange=()=>{limit=12;pending=expanded='';page.scrollTop=0;draw()};
    return node;
  }
  function option(node,name,value){el('option','',name,node).value=value}
  const nav=el('div','ib-nav','',page);
  page.prepend(nav);
  const jump=button(nav,'open','任务收件箱',()=>open());
  icon(jump,'mail');
  const count=el('span','ib-unread','',jump);count.hidden=true;
  nav.appendChild(page.querySelector('.tt-jump'));
  const panel=el('section','ib-panel','',page);panel.hidden=true;
  panel.setAttribute('aria-label','任务收件箱');
  const top=el('div','ib-top','',panel);
  const back=button(top,'back','任务',()=>leave(true),'返回任务设置');icon(back,'back',13);
  el('h4','','任务收件箱',top);
  const all=button(top,'all','全部已读',()=>{pending='';void call('all')});
  const filters=el('div','ib-filters','',panel);
  const status=select('任务状态'),date=select('任务日期');
  option(status,'全部状态','');option(status,'仅未读','unread');option(status,'已置顶','pin');
  for(const code of rank)option(status,labels[code],code);
  const summary=el('div','ib-summary','',panel);summary.setAttribute('role','status');
  const warning=el('div','ib-warning','',panel);warning.hidden=true;
  const list=el('div','ib-list','',panel);
  const footer=el('div','ib-footer','',panel);
  const observed=new Map();
  let totals=null,rows=[],revision=-1,unread=0,expanded='',pending='',limit=12,disposed=false,loading=true;
  let scroll=0,refreshAt=0,chain=Promise.resolve(),lastDay='',today=day(new Date());
  const key=r=>r.id+'/'+r.start;
  function paintBadge(){
    count.hidden=!unread;count.textContent=unread>99?'99+':String(unread);
    badge.toggleAttribute('data-inbox',!!unread);
    if(unread){
      badge.hidden=false;badge.textContent=count.textContent;
      icon(badge,'mail',13);
      badge.toggleAttribute('data-small',badge.parentElement.getBoundingClientRect?.().width<86);
      badge.title=unread+' 条未读任务，打开收件箱';
    }else badge.title='查看其他对话的任务';
    badge.setAttribute('aria-label',badge.title);
    if(unread)ui.flag('tasks',unread,unread+' 条任务未读');
  }
  function showMessage(text){warning.hidden=!text;warning.textContent=text}
  function call(op,r={},value){
    if(!ctx.backend?.call||disposed)return Promise.resolve();
    const ids=r.id?[r.id]:[];
    const inbox=op==='note'?{...r,op,id:undefined}:{op,start:r.start,value};
    inbox.countOnly=panel.hidden;
    // Preserve the order of quick transitions and user edits across async reads.
    chain=chain.then(async()=>{
      if(disposed&&op==='list')return;
      try{
        const result=await ctx.backend.call('background',{ids,inbox},{timeout:10000});
        if(disposed)return;
        if(['clear','delete','resume'].includes(op)||op==='note'&&['complete','interrupted','failed'].includes(r.state))ui.etaChanged?.();
        if(inbox.countOnly&&Number.isInteger(result?.unread)){
          totals=result.today||null;
          showMessage(result.broken?'暂时无法保存历史，请检查本机存储。':'');
          if(unread!==result.unread){unread=result.unread;changed();paintBadge()}
          return;
        }
        if(!Array.isArray(result?.rows))throw Error();
        loading=false;
        showMessage(result.broken?'暂时无法保存历史，请检查本机存储。':'');
        if(result.revision===revision&&op==='list'){
          if(!panel.hidden&&lastDay!==day(new Date()))draw();
          return;
        }
        revision=result.revision;rows=result.rows;
        const midnight=new Date().setHours(0,0,0,0);
        totals={at:Date.now(),complete:0,failed:0};
        for(const item of rows)if(item.end>=midnight&&['complete','failed'].includes(item.state))totals[item.state]++;
        unread=rows.filter(v=>!v.read).length;
        changed();paintBadge();
        if(!panel.hidden)draw();
      }catch{
        if(disposed)return;
        loading=false;showMessage('收件箱暂时不可用，请稍后重试。');
        if(!panel.hidden)draw();
      }
    });
    return chain;
  }
  function refresh(){refreshAt=Date.now()+7000;void call('list')}
  function open(){
    if(controls.panel()!=='size')controls.settings('tasks');else ui.show('tasks',true);
    scroll=page.scrollTop;page.dataset.inbox='';panel.hidden=false;
    pending=expanded='';limit=12;page.scrollTop=0;
    draw();refresh();back.focus({preventScroll:true});ui.onTaskTree?.();
  }
  function leave(focus=false){
    if(panel.hidden)return;
    panel.hidden=true;delete page.dataset.inbox;pending=expanded='';
    revision=-1;rows=[];loading=true;
    list.replaceChildren();page.scrollTop=scroll;
    if(focus){jump.focus({preventScroll:true});ui.onTaskTree?.()}
  }
  function dates(){
    const now=new Date(),today=day(now);
    if(lastDay===today)return;
    const prev=date.value;
    lastDay=today;date.replaceChildren();option(date,'最近 7 天','');
    for(let i=0;i<7;i++){
      const d=new Date(now);d.setDate(now.getDate()-i);
      const text=day(d);
      option(date,(i===0?'今天 · ':i===1?'昨天 · ':'')+text.slice(5).replace('-','/'),text);
    }
    if(prev&&[...date.options].some(o=>o.value===prev))date.value=prev;
  }
  function confirm(parent,r){
    const group=el('div','ib-confirm','',parent);
    el('span','',r?'删除这条记录？':'清空全部记录，含置顶？',group);
    button(group,'no','取消',()=>{pending='';draw()});
    button(group,'yes',r?'删除':'确认清空',()=>{pending='';void call(r?'delete':'clear',r)});
  }
  function line(parent,title,at,kind){
    const item=el('li','tt-event','',parent);item.dataset.kind=kind||'';
    el('span','',title,item);
    const time=el('time','',xiTreeClock(at),item);time.title=new Date(at).toLocaleString('zh-CN');
  }
  const analysisMode={};
  function history(parent,r){
    const box=el('div','ib-history','',parent);
    const tools=el('div','cn-history','',box);
    if(r.steps)el('div','ib-when','步骤 '+(r.steps.split('c').length-1)+' / '+r.steps.length,tools);
    if(!r.approx){
      const origin=button(tools,'origin','定位原文',()=>ui.navLocate?.(r.id,r.start,origin));
    }
    if(r.end)xiStepPanel(box,analysisMode).show(r.id,r,rows.filter(item=>item.id===r.id));
    const lines=el('ol','tt-lines','',box);
    line(lines,r.approx?'开始观察':'任务开始',r.start,'done');
    for(const e of r.events)line(lines,xiTreeEvents[e.kind]+(e.count>1?' × '+e.count:''),e.at);
    if(r.end||r.state!=='working')line(lines,labels[r.state],r.end||r.at,r.state==='complete'?'done':'wait');
    if(r.paused)el('div','ib-when','已扣除确认等待 '+xiTreeDuration(r.paused),box);
    if(!r.end&&r.state!=='inactive'&&tasks.get(r.id)&&['working','waiting'].includes(tasks.get(r.id).state)){
      button(box,'live','查看实时进度 →',()=>{
        leave();tree.selectTask(r.id);tree.refresh();page.querySelector('.tt-jump').click();
      });
    }
  }
  function render(r){
    const item=el('article','ib-row','',list),k=key(r);
    item.dataset.state=r.state;item.dataset.key=k;
    const head=el('div','ib-line','',item);
    if(!r.read)el('span','ib-dot','',head).setAttribute('aria-label','未读');
    el('span','ib-tag',labels[r.state],head);
    const name=labelFor(r.id);
    el('strong','ib-name',name,head).title=name;
    const pin=button(head,'pin','',()=>void call('pin',r,!r.pin),r.pin?'取消置顶':'置顶任务');
    pin.setAttribute('aria-pressed',String(r.pin));icon(pin,'pin',16);
    const d=new Date(r.at),dateText=day(d)===lastDay?'今天':day(d).slice(5).replace('-','/');
    el('div','ib-when',dateText+' '+xiTreeClock(r.at)+(r.id===current()?' · 当前对话':'')+(r.pin?' · 已置顶':''),item);
    const metrics=el('div','ib-metrics','',item);
    const eta=el('span','','首次预计 ',metrics),actual=el('span','',r.end?r.approx?'观察用时 ':'实际用时 ':r.state==='waiting'?'已运行 ':'记录用时 ',metrics);
    el('b','',r.estimate?xiTreeDuration(r.estimate,true):'暂无',eta);
    el('b','',xiTreeDuration((r.end||r.wait||Math.max(r.at,r.events.at(-1)?.at||0))-r.start-r.paused),actual);
    if(pending===k){confirm(item,r);return}
    const actions=el('div','ib-actions','',item);
    const read=()=>{if(!r.read)void call('read',r)};
    button(actions,'chat','返回对话',()=>{
      read();
      if(r.id===current()){controls.close();return}
      if(!go(r.id)){expanded=k;draw();chain.then(()=>showMessage('侧栏没有找到这个对话，已展开本轮时间树。'))}
    });
    const toggle=button(actions,'tree',expanded===k?'收起':'时间树',()=>{
      expanded=expanded===k?'':k;read();draw();
    });
    toggle.setAttribute('aria-expanded',String(expanded===k));
    if(!r.read)button(actions,'read','标已读',read);
    const del=button(actions,'delete','',()=>{pending=k;draw();list.querySelector('.ib-no')?.focus()},'删除本条记录');
    icon(del,'remove');
    if(expanded===k)history(item,r);
  }
  function draw(){
    if(panel.hidden)return;
    dates();
    const root=page.getRootNode(),focused=root.activeElement,was=focused?.closest('.ib-row')?.dataset.key;
    const pos=page.scrollTop;
    const items=rows.filter(r=>(!date.value||day(new Date(r.at))===date.value)&&
      (!status.value||(status.value==='unread'?!r.read:status.value==='pin'?r.pin:r.state===status.value)));
    const priority=r=>r.pin?-1:Math.min(3,rank.indexOf(r.state));
    items.sort((a,b)=>priority(a)-priority(b)||b.at-a.at);
    summary.textContent=loading?'正在读取…':'共 '+items.length+' 条　·　未读 '+items.filter(r=>!r.read).length;
    if(!unread&&root.activeElement===all)back.focus({preventScroll:true});
    all.disabled=!unread;
    list.replaceChildren();footer.replaceChildren();
    if(!loading&&!items.length)el('div','ib-empty',rows.length?'没有符合筛选条件的任务':prefs.monitor?'新任务和提醒会出现在这里':'开启任务监控后，这里会记录新任务。',list);
    for(const r of items.slice(0,limit))render(r);
    if(items.length>limit)button(list,'more','查看更多',()=>{limit+=12;draw()});
    if(pending==='all')confirm(footer);
    else {
      el('span','','仅保留本机最近 7 天的记录',footer);
      if(rows.length)button(footer,'clear','清空历史',()=>{pending='all';draw();footer.querySelector('.ib-no')?.focus()});
    }
    page.scrollTop=pos;
    if(was){
      const row=[...list.children].find(n=>n.dataset.key===was);
      const next=[...(row?.querySelectorAll('button')||[])].find(n=>n.className===focused.className);
      (next||row?.querySelector('.ib-tree')||back).focus({preventScroll:true});
    }
  }
  function reading(id,r){
    const t=tasks.get(id);
    if(!prefs.monitor||!t||!r?.data||!r.live||!['working','waiting'].includes(t.state)||id!==current()&&!prefs.tasks)return;
    const old=observed.get(id),same=old?.start===r.start;
    const estimate=(same&&old.estimate)||Math.round(r.firstEstimate||r.estimate)||0;
    const base=(same&&old.base)||Math.round(r.firstBase||r.baseEstimate)||estimate;
    const stalled=!r.pending&&ui.monitorDetail?.(id,Date.now())?.kind==='stall';
    const state=r.pending?'waiting':stalled?'stall':'working';
    const mark=[r.start,state,estimate,r.steps,r.actions,r.planMarks?.at(-1)?.[0],r.stepKinds].join('/');
    if(same&&mark===old.mark)return;
    if(observed.size>48)observed.delete(observed.keys().next().value);
    observed.set(id,{start:r.start,mark,estimate,base});
    void call('note',{id,state,since:t.since,start:r.start,estimate,base,lookup:false,
      steps:r.steps,planMarks:r.planMarks,stepKinds:r.stepKinds,periods:r.windows?.filter(([,b])=>b).slice(-128),
      events:r.data.events?.map(e=>({at:e.at,kind:e.kind,count:e.count})),
      paused:state==='waiting'?0:tree.paused(id,Date.now())});
  }
  function transition(id,t,previous){
    if(!prefs.monitor||!t||id!==current()&&!prefs.tasks)return;
    if(t.state==='working'&&previous?.state!=='waiting'){observed.delete(id);return}
    if(!t.observed&&t.state!=='waiting')return;
    const old=observed.get(id);
    const state=t.failed?'failed':t.state;
    void call('note',{id,state,since:t.since,start:old?.start,estimate:old?.estimate,base:old?.base,
      ...tree.planData(id),lookup:true,end:t.ended||t.at,paused:state==='waiting'?0:tree.paused(id,Date.now())});
  }
  function wake(){if(!document.hidden)refresh()}
  ui.inboxLeave=leave;ui.inboxReading=reading;
  const start=setTimeout(()=>void call(prefs.monitor?'resume':'list'),350);
  window.addEventListener('focus',wake);
  document.addEventListener('visibilitychange',wake);
  return {paintBadge,transition,leave,unread:()=>unread,open,refresh,totals:()=>totals,
    tick(now){
      if(document.hidden||now<refreshAt)return;
      refreshAt=now+7000;
      const date=day(new Date(now));
      if(!panel.hidden||page.hasAttribute('data-board')||today!==date)refresh();
      today=date;
    },
    dispose(){
      disposed=true;clearTimeout(start);ui.inboxLeave=ui.inboxReading=null;
      window.removeEventListener('focus',wake);document.removeEventListener('visibilitychange',wake);
    }
  };
}
