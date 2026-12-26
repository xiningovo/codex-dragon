const xiOverviewCss=`
.settings-page .ib-nav .po-open{grid-column:1/-1;display:flex;align-items:center;gap:8px;
 border:1px solid #d9c8f4;background:linear-gradient(110deg,#eee6ff,#f9f6ff);color:#563591;
 width:100%;padding:9px 10px;min-height:43px;font-size:12px;font-weight:650;text-align:left;border-radius:11px}
.ib-nav .po-open:hover,.ib-nav .po-open:focus-visible{background:#eae0fc;border-color:#bda6e7}
.po-open span{font-size:11px;color:#75618d;font-weight:400}
.po-open:after,.po-pending:after,.po-heading:after{content:'';width:6px;height:6px;flex:none;border:solid currentColor;
 border-width:1.5px 1.5px 0 0;transform:rotate(45deg);margin:0 3px 0 auto}
.pw-panel .pw-top:has(.pw-all:not([hidden])){grid-template-columns:minmax(0,1fr) auto minmax(0,1fr)}
.pw-header-tools{display:flex;align-items:center;justify-content:end;justify-self:end;gap:3px}
.pw-panel .pw-all{font-size:11.5px;padding-inline:4px}
.pw-panel .pw-header-tools:has(.pw-all:not([hidden])) .pw-add{padding-inline:4px;gap:2px}
.po-panel{font-size:12px;line-height:1.45;--po-good:#247158;--po-muted:#756789;--po-dark:#493465;
 color:var(--cn-ink);padding-bottom:4px;overflow-wrap:anywhere}
.po-metrics{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));background:linear-gradient(110deg,#f0e9ff,#f7f4ff);
 border:1px solid #e1d7f6;border-radius:12px;padding:4px}
.pw-panel .po-metrics button{min-height:42px;gap:1px;font-weight:500;font-size:11px;padding:1px 5px;color:#675684;
 flex-direction:column;position:relative;line-height:1.35}
.po-metrics button+button:before{content:'';position:absolute;left:-1px;height:58%;border-left:1px solid #dfd4f0}
.po-metrics button b{font-size:17px;font-weight:700;color:#4d3285}
.po-metrics .po-pending b{color:#6a39b8}
.po-metrics .po-pending:after{position:absolute;right:7px;top:calc(50% - 3px);width:5px;height:5px}
.po-bar{display:flex;align-items:center;gap:3px;padding:5px 0;border-bottom:1px solid #ece5f8}
.po-filters{display:grid;grid-template-columns:3.6fr 4.7fr 4.7fr 3.6fr;gap:1px;flex:1;min-width:0}
.pw-panel .po-bar button{padding:4px 2px;line-height:1.3;min-height:28px;font-size:11.5px;font-weight:500;color:#67557e;gap:2px}
.pw-panel .po-bar button[aria-pressed=true]{font-weight:650;background:#eee7ff;color:#5e36a7}
.pw-panel .po-sort{font-size:11px;margin-left:3px;gap:3px}
.po-sort:after{content:'↓';font-weight:700}
.pw-panel .po-refresh{width:25px;color:var(--cn-brand)}
.po-refresh:disabled svg{opacity:.65}
.po-notice{color:var(--po-muted);font-size:11px;padding:4px 3px}
.po-notice[data-error]{color:#93511b}
.po-row+.po-row,.po-group+.po-group{border-top:1px solid #ece6f6}
.po-row{padding:2px 0}
.pw-panel .po-detail{width:100%;display:block;text-align:left;font-weight:400;
 line-height:1.45;font-size:12px;padding:6px 5px;color:var(--po-dark);white-space:normal}
.pw-panel .po-detail:is(:hover,:focus-visible){background:#f7f4fe}
.po-heading,.po-meter,.po-line{display:flex;align-items:center;gap:5px;min-width:0}
.po-heading{font-weight:650;line-height:1.5}
.po-heading:after{color:#967eb8;margin-left:1px;width:5px;height:5px}
.po-heading svg{fill:#ffc75e;color:#a96b12}
.po-heading .po-title{display:block;flex:1;min-width:0;font-size:13px;overflow-wrap:anywhere}
.po-heading .pw-version{font-size:10.5px;max-width:33%;font-weight:500;overflow-wrap:anywhere}
.po-badge,.po-stale{font-size:10.5px;font-weight:550;flex:none;padding:1px 5px;border-radius:6px;color:#6d50a0;background:#f0eafe}
[data-status=done] .po-badge{color:var(--po-good);background:#e6f6ef}
:is([data-status=empty],[data-status=loading]) .po-badge{color:#746982;background:#f2eff7}
.po-meter{gap:8px;margin:2px 0}
.po-meter .pw-track{flex:1;height:5px;background:#ebe5f4}
[data-status=done] .po-meter .pw-fill{background:#469c80}
.po-percent{font-size:12px;color:#6843ab;min-width:35px;text-align:right;font-weight:650}
[data-status=done] .po-percent{color:var(--po-good)}
.po-line{color:var(--po-muted);font-size:11px;gap:3px 7px;flex-wrap:wrap}
.po-next{flex:1;min-width:0;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;
 overflow:hidden;font-size:11.5px;color:#58456d;overflow-wrap:anywhere}
.po-source{color:var(--po-muted);font-size:10.5px;line-height:1.5}
.po-stale,.po-issue{background:#fff1db;color:#8b5018}
.po-issue{padding:1px 4px;border-radius:5px}
.po-path{display:block;font-size:11px;color:var(--po-muted);margin-top:2px;overflow-wrap:anywhere}
.po-group{padding:3px 0 7px}
.po-group .po-heading span:last-child{font-size:11px;color:#7755af}
.po-task{display:flex;align-items:flex-start;gap:6px;padding:4px 5px;line-height:1.5}
.po-task svg{color:#9986b2;margin-top:2px}
.po-task[data-state=doing] svg{color:#6b42b1}
.po-task span:first-of-type{flex:1;min-width:0;user-select:text;cursor:text}
.po-task .ps-status{color:var(--po-muted)}
.po-task[data-state=doing] .ps-status{background:#f0eaff;color:#633fa3}
.pw-panel .po-more{font-size:11px;padding-block:3px}
.po-blank{margin:12px 0 6px;text-align:center;border-radius:10px;color:#736187;padding:18px 12px;
 background:#f8f5fe;line-height:1.7}
.po-blank b{display:block;font-size:13px;color:#4e3870;margin-bottom:3px}
.po-blank button{margin-top:8px;background:#ede6ff}
@container workbench (width < 296px){
 .pw-panel .po-bar button{font-size:11px;padding-inline:1px}
 .pw-panel .po-bar{gap:2px}
 .po-bar .po-sort{margin-left:0}
 .pw-panel .pw-header-tools:has(.pw-all:not([hidden])) .pw-add svg{display:none}
 .pw-panel .pw-header-tools button{font-size:11.5px;padding-inline:4px}
 .po-row{margin:4px 0;padding:0;border:1px solid #ebe3f6;border-radius:10px;background:#fff}
 .pw-panel .po-row .po-detail{padding:7px}
 .po-heading .po-title{font-size:12.5px}
 .po-heading{gap:4px}
 .po-metrics{padding:3px}
}
@container workbench (width < 249px){
 .pw-panel .pw-top:has(.pw-all:not([hidden])){grid-template-columns:auto minmax(0,1fr) auto;gap:3px}
 .pw-top:has(.pw-all:not([hidden])) h4{text-align:center}
 .pw-panel .po-bar{display:grid;grid-template-columns:minmax(0,1fr) auto 24px}
 .po-filters{grid-column:1/-1}
 .pw-panel .po-bar .po-sort{grid-column:2}
 .po-heading{flex-wrap:wrap}
 .po-heading .po-title{flex:1 1 68px}
}
@container settings-body (width < 258px){
 .ib-nav .po-open span{display:none}
}
@media(pointer:coarse){
 .pw-panel .po-bar button,.pw-panel .po-more,.pw-panel .pw-all{min-height:36px}
}
`;

// One source per project. Retain just the plan shown in this visit, never
// all historical plans, handoff content or a second copy in plugin storage.
function xiOverviewRead(value,report){
  const latest=report.checkpoints[0];
  const version=typeof value.version==='string'&&/^v?\d[\w.+-]{0,63}$/i.test(value.version)?value.version:'';
  const info={version,partial:report.limited||report.redacted};
  if(report.plan.length){
    const same=latest&&latest.at===report.planAt&&JSON.stringify(latest.plan)===JSON.stringify(report.plan);
    return {...info,source:'plan',items:report.plan,at:report.planAt,anchor:same?xiCheckpointId(latest):''};
  }
  if(latest)return {...info,source:'checkpoints',items:latest.plan,at:latest.at,id:xiCheckpointId(latest)};
  return info;
}
function xiOverviewRow(book,result,now){
  const off=book.syncEnabled===false;
  if(off)result=null;
  const busy=!off&&!result;
  const {source='manual',items=book.tasks,version='',partial,failed,id,anchor}=result||{};
  const at=source==='manual'?book.tasksAt??book.at:result.at;
  const steps=busy?[]:items;
  const {done,doing,todo,percent}=xiProjectProgress(steps);
  const pending=doing+todo;
  const updated=!busy&&steps.length&&Number.isSafeInteger(at)&&at>0&&at<=now?at:0;
  const age=updated?Math.floor((now-updated)/86400000):0;
  const status=busy?'loading':!steps.length?'empty':pending?'active':'done';
  const next=steps.find(t=>t.state==='doing')||steps.find(t=>t.state==='todo');
  return {book,source,id,anchor,at:updated,items:steps,done,pending,percent,status,
    version:book.manual||!result||failed?book.version:version,off,failed,partial,
    stale:pending&&age>=3?age:0,next:next?.name||''};
}
function xiOverviewOrder(rows,sort){
  return [...rows].sort((a,b)=>
    (sort==='progress'?((b.percent??-1)-(a.percent??-1)):0)||b.at-a.at||
    a.book.name.localeCompare(b.book.name,'zh-CN')||a.book.cwd.localeCompare(b.book.cwd));
}
function xiOverviewTally(rows){
  return {count:rows.length,running:rows.filter(r=>r.status==='active').length,
    pending:rows.reduce((n,r)=>n+r.pending,0),loading:rows.filter(r=>r.status==='loading').length,
    failed:rows.filter(r=>r.failed).length};
}

// Read one folder at a time. Filtering, sorting, viewing pending steps and
// returning from a project use the same in-memory summary for this visit.
function xiProjectOverview({books,state,scroll,request,valid,open,icon,fmt,vLabel,folderId,heading}){
  let alive=true,busy=false,frame=0;
  const current=()=>alive&&valid();
  const root=el('section','po-panel','',scroll);
  const metrics=el('div','po-metrics','',root);
  const bar=el('div','po-bar','',root),filters=el('div','po-filters','',bar);
  const note=el('div','po-notice','',root),list=el('div','po-list','',root);
  const duplicated=new Set(books.filter((p,i)=>books.some((b,j)=>i!==j&&p.name===b.name)).map(p=>p.name));
  const source={plan:'自动计划',checkpoints:'历史断点',manual:'手动清单'};
  note.setAttribute('role','status');
  function button(parent,key,label,fn){
    const b=el('button','po-'+key,label,parent);b.type='button';
    b.onclick=()=>{if(current())fn(b)};
    return b;
  }
  function filter(key){state.filter=key;scroll.scrollTop=0;draw()}
  function metric(id,label,fn){
    const b=button(metrics,id,'',fn),value=el('b','','—',b);
    el('span','',label,b);
    return value;
  }
  const count=metric('count','项目',()=>filter('all'));
  const running=metric('running','进行中',()=>filter('active'));
  const pending=metric('pending','待办',()=>{
    state.y=scroll.scrollTop;state.pending=true;
    scroll.scrollTop=0;draw();heading(true);
  });
  pending.parentNode.title='查看所有未完成步骤，包含进行中';
  const options=[['all','全部'],['active','进行中'],['done','已完成'],['star','收藏']];
  const choices=options.map(([id,label])=>button(filters,id,label,()=>filter(id)));
  const sort=button(bar,'sort','',()=>{
    state.sort=state.sort==='recent'?'progress':'recent';scroll.scrollTop=0;draw();
  });
  const refresh=button(bar,'refresh','',()=>{
    if(busy)return;
    state.cache.clear();scroll.scrollTop=0;draw();load();
  });
  refresh.title='刷新项目总览';refresh.setAttribute('aria-label',refresh.title);icon(refresh,'refresh');
  const focusKey=b=>b?.dataset?.focusKey;
  function restore(key){
    if(!key)return;
    const node=[...list.querySelectorAll('button')].find(b=>focusKey(b)===key);
    node?.focus({preventScroll:true});
  }
  function line(b,row){
    const parent=el('span','po-line','',b);
    const text=row.off?'同步已关':row.failed?'同步失败':row.partial?'部分记录':'';
    if(text)el('span',row.off?'po-source':'po-source po-issue',text,parent);
    if(row.items.length)el('span','po-source',source[row.source],parent);
    if(row.stale)el('span','po-stale',row.stale+' 天未更新',parent).title=fmt(row.at);
    else if(row.at)el('span','po-source',fmt(row.at),parent);
    if(!parent.childElementCount)parent.remove();
  }
  function detail(parent,row,group){
    const book=row.book;
    const b=button(parent,'detail','',()=>{
      state.scroll=scroll.scrollTop;state.focus=focusKey(b);
      open(row);
    });
    b.dataset.focusKey='book-'+books.indexOf(book);
    b.title=book.cwd;
    b.disabled=row.status==='loading';
    const head=el('span','po-heading','',b);
    if(book.star){
      icon(head,'star',14);
      head.firstChild.removeAttribute('aria-hidden');head.firstChild.setAttribute('aria-label','已收藏');
    }
    el('span','po-title',book.name,head);
    if(group)el('span','',row.pending+' 项',head);
    else{
      if(row.version)el('span','pw-version',vLabel(row.version),head);
      el('span','po-badge',({loading:'读取中',active:'进行中',done:'已完成',empty:'暂无任务'})[row.status],head);
    }
    if(duplicated.has(book.name))el('span','po-path',book.cwd,b);
    if(!group&&row.percent!==null){
      const meter=el('span','po-meter','',b);
      const track=el('span','pw-track','',meter);
      el('span','pw-fill','',track).style.cssText='display:block;width:'+row.percent+'%';
      const percent=el('span','po-percent',row.percent+'%',meter);
      percent.title='已完成 '+row.done+' / '+row.items.length+' 步';
    }
    if(!group&&row.next){
      const next=el('span','po-next','下一步 · '+row.next,b);
      next.title=row.next;
    }
    if(row.status!=='loading')line(b,row);
    return b;
  }
  function group(row){
    const parent=el('section','po-group','',list);
    detail(parent,row,true);
    const steps=row.items.filter(t=>t.state!=='done').sort((a,b)=>Number(b.state==='doing')-Number(a.state==='doing'));
    const key=folderId(row.book.cwd),full=state.expanded.has(key);
    for(const step of full?steps:steps.slice(0,8)){
      const item=el('div','po-task','',parent);
      item.dataset.state=step.state;
      icon(item,step.state==='doing'?'clock':'todo',14);
      el('span','',step.name,item);
      el('span','ps-status',step.state==='doing'?'进行中':'待办',item);
    }
    if(steps.length>8){
      const more=button(parent,'more',full?'收起':'展开剩余 '+(steps.length-8)+' 项',()=>{
        if(full)state.expanded.delete(key);else state.expanded.add(key);
        draw();
        if(full)scroll.getRootNode().activeElement?.scrollIntoView({block:'nearest'});
      });
      more.dataset.focusKey='more-'+books.indexOf(row.book);
      more.setAttribute('aria-expanded',String(full));
    }
  }
  function draw(){
    if(!current())return;
    const y=scroll.scrollTop,focus=focusKey(scroll.getRootNode().activeElement);
    const now=Date.now();
    const rows=books.map(b=>xiOverviewRow(b,state.cache.get(folderId(b.cwd)),now));
    const totals=xiOverviewTally(rows);
    // Keep rows stationary while other directories are being read.
    const all=totals.loading?rows:xiOverviewOrder(rows,state.sort);
    refresh.disabled=!!totals.loading;
    count.textContent=String(totals.count);
    running.textContent=String(totals.running);
    pending.textContent=String(totals.pending);
    metrics.hidden=bar.hidden=state.pending||!books.length;
    for(const [i,b] of choices.entries())b.setAttribute('aria-pressed',String(options[i][0]===state.filter));
    sort.textContent=state.sort==='recent'?'最近更新':'完成率';
    sort.title=state.sort==='recent'?'按完成率从高到低排序':'按最近更新排序';
    sort.setAttribute('aria-label','当前按'+sort.textContent+'排序，点击'+sort.title);
    const shown=all.filter(r=>state.pending?r.pending:
      state.filter==='all'||(state.filter==='star'?r.book.star:r.status===state.filter));
    const text=[];
    if(state.pending)text.push(totals.pending+' 个未完成步骤 · '+shown.length+' 个项目');
    if(totals.loading)text.push('正在读取 '+(books.length-totals.loading)+' / '+books.length+' 个项目');
    if(totals.failed)text.push(totals.failed+' 个项目同步失败，仅显示手动清单');
    note.textContent=text.join('　');note.hidden=!text.length;
    note.toggleAttribute('data-error',!!totals.failed);
    list.replaceChildren();
    for(const row of shown){
      if(state.pending)group(row);
      else{
        const wrap=el('div','po-row','',list);wrap.dataset.status=row.status;
        detail(wrap,row,false);
      }
    }
    if(!shown.length&&!totals.loading){
      const box=el('div','po-blank','',list);
      if(!books.length){
        el('b','','添加第一个项目',box);
        el('div','','点右上角「添加」，核对工作目录并保存。',box);
      }else if(state.pending)el('b','','当前没有待办',box);
      else{
        el('b','',state.filter==='star'?'暂无收藏项目':'没有符合筛选条件的项目',box);
        if(state.filter==='star')el('div','','在项目工作台点星标即可收藏。',box);
        button(box,'reset','查看全部',()=>{filter('all');choices[0].focus()});
      }
    }
    restore(focus);scroll.scrollTop=y;
  }
  function repaint(){
    if(!frame)frame=requestAnimationFrame(()=>{frame=0;draw()});
  }
  async function load(){
    if(busy||!current()||document.hidden)return;
    busy=true;
    try{
      for(const book of books){
        if(!current()||document.hidden)return;
        const key=folderId(book.cwd);
        if(book.syncEnabled===false||state.cache.has(key))continue;
        let data;
        try{
          const value=await request('sync',book.cwd);
          if(!current())return;
          data=xiOverviewRead(value,xiProjectReport(value.sync));
        }catch{data={failed:true}}
        if(!current())return;
        state.cache.set(key,data);repaint();
      }
    }finally{busy=false}
  }
  function visible(){if(!document.hidden)load()}
  document.addEventListener('visibilitychange',visible);
  draw();
  scroll.scrollTop=state.scroll||0;restore(state.focus);
  load();
  return {
    back(){
      if(!state.pending)return false;
      state.pending=false;heading(false);draw();
      scroll.scrollTop=state.y||0;pending.parentNode.focus({preventScroll:true});return true;
    },
    stop(){alive=false;cancelAnimationFrame(frame);document.removeEventListener('visibilitychange',visible)}
  };
}
