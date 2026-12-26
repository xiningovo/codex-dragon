const xiBoardCss=`
.settings-page[data-board]>:not(.tb-panel){display:none!important}
.tb-open{display:flex;align-items:center;gap:9px;width:100%;padding:9px 11px;border-radius:11px;margin:3px 0 8px;
 color:#52358d;background:linear-gradient(112deg,#eee7ff,#f8f5ff);border:1px solid #ded2f6;font-size:12px}
.tb-open:before{content:"";width:15px;height:13px;background:linear-gradient(currentColor 0 0) left bottom/3px 55% no-repeat,
 linear-gradient(currentColor 0 0) center bottom/3px 100% no-repeat,linear-gradient(currentColor 0 0) right bottom/3px 76% no-repeat}
.tb-open span{margin-left:auto;font-size:11px;color:#6f558f}
.tb-open:after,.tb-inbox:after,.tb-tree:after,.tb-back:before,.tb-return:before{content:"";display:inline-block;width:5px;height:5px;
 border-top:1.5px solid;border-right:1.5px solid;transform:rotate(45deg);margin:0 2px}
.tb-back:before,.tb-return:before{transform:rotate(-135deg);margin-right:5px}
.tb-open:hover,.tb-back:hover,.tb-tree:hover,.tb-inbox:hover,.tb-return:hover{background:#eae0ff}
.tb-panel{container:board / inline-size;color:#3e3058;font-size:12px;line-height:1.42;font-variant-numeric:tabular-nums}
.tb-panel button,.tb-open,.tb-return{touch-action:manipulation}
.tb-header{position:sticky;z-index:1;top:-8px;padding:4px 0 9px;background:#fbfaff}
.tb-head,.tb-stats,.tb-line,.tb-plan,.tb-times,.tb-chat,.tb-tree,.tb-inbox,.tb-back,.tb-return{display:flex;align-items:center}
.tb-head{justify-content:space-between;gap:4px;margin-bottom:6px}
.tb-head .tb-back,.tb-inbox,.tb-return{min-height:29px;font-weight:600;color:#634199;gap:3px;border-radius:7px;padding:0 4px}
.tb-stats{border-radius:10px;background:#f1ecfc;justify-content:space-around;color:#695783;min-height:36px;gap:3px;padding:4px;font-size:11px}
.tb-stats span{white-space:nowrap;text-align:center}
.tb-stats b{margin-left:4px;font-size:14px;color:#57399a}
.tb-stats .tb-done{color:#186949}
.tb-stats .tb-errors{color:#ad375a}
.tb-list{display:grid;gap:8px;padding-bottom:6px;overflow-anchor:none}
.tb-row{--accent:#8056ce;--ink:#6542aa;--soft:#eee8fd;--edge:#e0d7f3;--surface:white;
 min-width:0;padding:7px 11px 9px;border-radius:12px;background:var(--surface);border:1px solid var(--edge);cursor:pointer}
.tb-row[data-state=waiting]{--accent:#d47a12;--ink:#8f4b0d;--soft:#ffeccf;--edge:#efd1a3;--surface:#fffbf3}
.tb-row[data-state=stall]{--accent:#d34b66;--ink:#9e3044;--soft:#ffe5ec;--edge:#f3c6d0;--surface:#fff9fb}
.tb-row[data-state=over]{--accent:#a148ad;--ink:#89348d;--soft:#f7e7fb;--edge:#e6c8ef;--surface:#fefaff}
.tb-row:is(:hover,:focus-within){border-color:var(--accent)}
.tb-line{gap:7px}
.tb-chat{font-weight:650;font-size:12.5px;min-width:0;gap:7px;flex:1;min-height:29px}
.tb-chat span{overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
.tb-chat:before{content:"";flex:none;width:7px;height:7px;border-radius:50%;background:var(--accent);box-shadow:0 0 0 3px var(--soft);margin:0 2px}
.tb-chat:hover span{text-decoration:underline;text-underline-offset:3px}
.tb-chat:after{content:'↗';font-size:12px;color:#856ba9;font-weight:600;flex:none}
.tb-row[data-state=waiting] .tb-chat:after{content:'去处理 ↗';color:var(--ink);font-size:11px}
.tb-tree{font-size:11px;flex:none;padding:0 4px;gap:3px;border-radius:7px;color:#695297;min-height:29px}
.tb-plan{gap:8px;min-height:24px;color:var(--ink);font-size:11.5px}
.tb-plan strong{font-size:11px;line-height:20px;padding:0 6px;border-radius:6px;background:var(--soft);font-weight:650;flex:none}
.tb-plan .tb-meter{flex:1;min-width:22px;height:5px;border-radius:6px;overflow:hidden;background:var(--soft)}
.tb-meter i{display:block;background:var(--accent);height:100%;border-radius:6px}
.tb-plan .tb-meter[data-unknown] i{width:100%;opacity:.42;background:repeating-linear-gradient(115deg,var(--accent) 0 4px,transparent 4px 8px)}
.tb-plan b{font-size:12px}
.tb-times{gap:3px 8px;flex-wrap:wrap;margin-top:4px;color:#6e627e;font-size:11px;justify-content:space-between}
.tb-times span{white-space:nowrap}
.tb-times:has(.tb-confidence:not([hidden])){display:grid;grid-template-columns:1fr auto;row-gap:4px}
.tb-times:has(.tb-confidence:not([hidden])) span{white-space:normal;overflow-wrap:anywhere}
.tb-times span:nth-child(even){text-align:right}
.tb-times .tb-confidence{color:#796592}
@container board (width < 231px){
 .tb-times:has(.tb-confidence:not([hidden])){display:flex}
 .tb-times .tb-finish{flex-basis:100%}
}
.tb-times .tb-finish{color:var(--ink);font-weight:600}
.tb-fallback,.tb-empty,.tb-foot{color:#75648c;font-size:11px;line-height:1.6}
.tb-fallback{margin-top:6px;color:#8e4615}
.tb-empty{border:1px dashed #d7c9ef;text-align:center;border-radius:12px;padding:24px 10px;background:#fff}
.tb-empty b{display:block;color:#584376;font-size:13px;margin-bottom:5px}
.tb-foot{padding:2px 3px}
.tb-return{font-size:12px;margin:4px 0}
@container board (width<275px){
 .tb-row{padding-inline:8px}
 .tb-plan{gap:5px}
 .tb-stats{padding:4px 2px}
 .tb-stats b{margin-left:2px;font-size:12px}
 .tb-line{gap:3px}
 .tb-chat{font-size:12px}
 .tb-times{column-gap:6px}
}
@container board (width<216px){
 .tb-stats{flex-wrap:wrap}
 .tb-plan{flex-wrap:wrap}
 .tb-head h4{font-size:11px}
}
@media(pointer:coarse){.tb-panel button,.tb-open,.tb-return{min-height:38px}}
@media(max-height:510px){.tb-header{position:static}}
`;
// The board reads the monitor's current snapshots. It does not own a timer,
// advance alerts or read conversation titles into the on-disk history.
function xiTaskBoard(controls,tasks,current,labelFor,go,tree,monitor,inbox,dismiss){
  const ui=controls.ui,page=ui.pages.tasks,rows=new Map();
  const active=t=>t&&(t.state==='working'||t.state==='waiting');
  const put=(node,value)=>{if(node.textContent!==value)node.textContent=value};
  function button(parent,kind,title,fn){
    const b=el('button','tb-'+kind,title,parent);
    b.type='button';b.onclick=fn;return b;
  }
  const entry=button(page,'open','',()=>open());
  el('b','','多任务实时看板',entry);
  const count=el('span','','',entry);
  page.prepend(entry);
  const panel=el('section','tb-panel','',page);panel.hidden=true;
  panel.setAttribute('role','region');panel.setAttribute('aria-label','多任务实时看板');
  const header=el('div','tb-header','',panel);
  const top=el('div','tb-head','',header);
  const back=button(top,'back','任务',()=>leave(true));
  back.setAttribute('aria-label','返回任务设置');
  el('h4','','实时看板',top);
  const mail=button(top,'inbox','收件箱',()=>{leave();inbox.open()});
  const stats=el('div','tb-stats','',header);
  const stat=(title,kind)=>el('b',kind,'—',el('span','',title+' ',stats));
  const total=stat('活跃',''),done=stat('今日完成','tb-done'),failed=stat('失败','tb-errors');
  const list=el('div','tb-list','',panel);
  const empty=el('div','tb-empty','',panel);
  el('b','','暂无进行中的任务',empty);
  el('span','','任务开始后会自动显示在这里。',empty);
  el('div','tb-foot','点击任务名称返回对话。今日统计来自本机收件箱。',panel);
  const restore=button(page,'return','返回实时看板',()=>open(lastId,true));restore.hidden=true;
  page.querySelector('.task-tree').before(restore);
  let lastId='',lastScroll=0,original=0,second=-1,previous='';
  function rank(id,now){
    const t=tasks.get(id);
    if(t?.state==='waiting')return 0;
    const kind=monitor.detail(id,now)?.kind;
    return kind==='stall'?1:kind==='over'?2:3;
  }
  function open(id='',fromTree=false){
    dismiss();
    if(!fromTree){lastId=id;lastScroll=0}
    if(controls.panel()!=='size'){
      page.dataset.board='';
      controls.settings('tasks');
    }
    else if(page.hidden||page.hasAttribute('data-inbox'))ui.show('tasks',true);
    if(!fromTree)original=page.scrollTop;
    restore.hidden=true;page.dataset.board='';panel.hidden=false;
    monitor.board(true);ui.onTaskTree?.();
    second=-1;previous='';
    tick(Date.now());inbox.refresh();
    page.scrollTop=lastScroll;
    const target=rows.get(id);
    if(fromTree&&target)target.tree.focus({preventScroll:true});
    else back.focus({preventScroll:true});
  }
  function leave(focus=false){
    restore.hidden=true;
    if(panel.hidden)return;
    panel.hidden=true;delete page.dataset.board;
    monitor.board(false);rows.clear();list.replaceChildren();
    page.scrollTop=original;
    if(focus){ui.onTaskTree?.();entry.focus({preventScroll:true})}
  }
  function detail(id){
    lastId=id;lastScroll=page.scrollTop;
    leave();restore.hidden=false;
    tree.selectTask(id);tree.refresh();
    page.querySelector('.tt-jump').click();
  }
  function make(id){
    const node=el('article','tb-row','',list);node.dataset.id=id;
    const line=el('div','tb-line','',node);
    const chat=button(line,'chat','',()=>{
      if(id===current()){controls.close();return}
      if(!go(id))note.hidden=false;
    });
    const name=el('span','','',chat);
    const treeButton=button(line,'tree','时间树',()=>detail(id));
    node.onclick=e=>{if(!e.target.closest('button'))chat.click()};
    const plan=el('div','tb-plan','',node);
    const status=el('strong','','',plan),step=el('span','','',plan);
    const meter=el('div','tb-meter','',plan);
    const fill=el('i','','',meter);
    const number=el('b','','',plan);
    const times=el('div','tb-times','',node);
    const used=el('span','','',times),eta=el('span','','',times),finish=el('span','tb-finish','',times);
    const note=el('div','tb-fallback','侧栏中未找到此对话。可先查看时间树，或在侧栏展开对应项目。',node);
    note.hidden=true;
    const confidence=el('span','tb-confidence','',times);
    const row={node,name,chat,tree:treeButton,status,step,number,meter,fill,used,eta,finish,confidence,note};
    rows.set(id,row);return row;
  }
  function paint(id,priority,now){
    const row=rows.get(id)||make(id);
    const t=tasks.get(id),r=monitor.preview(id,now),name=labelFor(id);
    const state=['waiting','stall','over','working'][priority];
    const label=['待确认','可能停滞','已超时',id===current()?'当前对话':'进行中'][priority];
    const live=r?.live&&!r.stale;
    const known=live&&!!r.steps;
    const title=(state==='waiting'?'前往对话处理确认':id===current()?'返回当前对话':'返回对话')+' · '+name;
    if(row.node.dataset.state!==state)row.node.dataset.state=state;
    put(row.name,name);
    if(row.chat.title!==title){
      row.chat.title=title;row.chat.setAttribute('aria-label',title);
      row.tree.setAttribute('aria-label','查看时间树 · '+name);
    }
    put(row.status,label);
    put(row.step,known?r.done+'/'+r.steps.length+' 步':live&&r.actions?r.actions+' 项活动':'');
    row.step.hidden=!row.step.textContent;
    row.meter.toggleAttribute('data-unknown',!known);
    if(known){
      const percent=r.pct+'%';
      put(row.number,percent);
      if(row.fill.style.width!==percent)row.fill.style.width=percent;
      row.meter.setAttribute('role','progressbar');row.meter.setAttribute('aria-label',name+' 的步骤进度');
      row.meter.setAttribute('aria-valuenow',String(r.pct));
    }else{
      row.fill.style.width='';put(row.number,'');
      row.meter.removeAttribute('role');row.meter.removeAttribute('aria-label');row.meter.removeAttribute('aria-valuenow');
    }
    row.number.hidden=!known;
    put(row.used,live?(r.observed?'已观察 ':'已用 ')+r.used:'同步中');
    let eta='估算中',finish='';
    if(state==='waiting'){
      eta='已等待 '+xiTreeDuration(now-t.at);finish='估时暂停';
    }else if(state==='stall'){
      const mark=monitor.stamp(id)?.last;
      eta=mark?xiTreeDuration(now-mark)+'无新活动':'暂无新活动';finish='请检查';
    }else if(live&&r.range){
      eta='还需'+r.leftText;
      finish='预计 '+r.range.clock+' 完成';
    }else if(live&&r.estimate>r.elapsed){
      const left=r.estimate-r.elapsed,at=now+left;
      const date=day(new Date(at))===day(new Date(now))?'':'明天 ';
      eta='还需约 '+xiTreeDuration(left,true);
      finish='预计 '+date+xiTreeClock(at).slice(0,5)+' 完成';
    }else if(known&&r.done===r.steps.length)eta='收尾中';
    put(row.eta,eta);put(row.finish,finish);
    row.finish.hidden=!finish;
    const level=live&&state!=='waiting'&&state!=='stall'&&r.confidence;
    put(row.confidence,level?'可信度 '+level:'');
    row.confidence.hidden=!level;
    row.confidence.toggleAttribute('data-high',level==='较高');
    row.confidence.title=r?.reference||'';
    row.eta.title=r?.hint||'还没有足够的估时依据';
  }
  function tick(now){
    if(page.hidden||page.closest('[hidden]'))return;
    const activeIds=[...tasks].filter(([,t])=>active(t)).map(([id])=>id);
    put(count,activeIds.length?String(activeIds.length):'');
    entry.setAttribute('aria-label','多任务实时看板'+(activeIds.length?' · '+activeIds.length+' 项活跃':''));
    if(panel.hidden||document.hidden)return;
    const ids=activeIds.map(id=>({id,priority:rank(id,now)}));
    ids.sort((a,b)=>a.priority-b.priority||Number(b.id===current())-Number(a.id===current())||
      tasks.get(a.id).since-tasks.get(b.id).since);
    const totals=inbox.totals();
    const valid=totals&&day(new Date(totals.at))===day(new Date(now));
    put(total,String(ids.length));put(done,valid?String(totals.complete):'—');put(failed,valid?String(totals.failed):'—');
    const order=ids.map(v=>v.id+v.priority).join('|');
    const secs=Math.floor(now/1000);
    if(order===previous&&secs===second)return;
    previous=order;second=secs;
    for(const [id,r] of rows)if(!active(tasks.get(id))){
      if(r.node.contains(page.getRootNode().activeElement))back.focus({preventScroll:true});
      r.node.remove();rows.delete(id);
    }
    empty.hidden=!!ids.length;
    const focused=page.getRootNode().activeElement;
    for(const [i,{id,priority}] of ids.entries()){
      paint(id,priority,now);
      const row=rows.get(id);
      if(list.children[i]!==row.node)list.insertBefore(row.node,list.children[i]||null);
    }
    if(focused&&list.contains(focused)&&page.getRootNode().activeElement!==focused)focused.focus({preventScroll:true});
  }
  ui.boardLeave=leave;
  return {tick,rank,open,dispose(){leave();ui.boardLeave=null}};
}
