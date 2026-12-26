const xiWorkbenchCss=`
/* Keep the handoff and project entries on the same grid as other task tools. */
.settings-page .ib-nav :is(.pw-open,.ho-open){display:flex;align-items:center;gap:7px;width:100%;min-width:0;min-height:42px;
 border:1px solid var(--cn-edge);background:white;color:var(--cn-ink);
 font-size:12px;font-weight:600;line-height:1.35;padding:6px 9px;margin:0;border-radius:11px;touch-action:manipulation}
.settings-page .ib-nav .ho-open :is(span,svg:last-child){display:none}
.settings-page .ib-nav .cn-open{background:white;border-color:var(--cn-edge);color:var(--cn-ink)}
.settings-page .ib-nav .pw-open{background:linear-gradient(115deg,#eee5ff,#f8f5ff);border-color:#d5c4f2;color:#593598}
.settings-page .ib-nav button:is(:hover,:focus-visible){background:#eee7fe;border-color:#c9b4ef;color:var(--cn-brand)}
.settings-page[data-workbench]>:not(.pw-panel){display:none!important}
.settings-page[data-workbench]{overflow:hidden;padding-block:6px 9px}
.pw-panel{display:flex;flex-direction:column;gap:7px;container:workbench / size;min-height:0;height:100%;
 font-size:12px;line-height:1.5;color:var(--cn-ink);font-variant-numeric:tabular-nums}
.pw-panel svg,.pw-open svg{flex:none;display:block}
.pw-panel button{display:inline-flex;align-items:center;justify-content:center;gap:4px;min-height:29px;min-width:0;
 border-radius:8px;padding:4px 7px;touch-action:manipulation;color:var(--cn-brand);font:inherit;font-weight:600}
.pw-panel button:is(:hover,:focus-visible){background:#ede5ff}
.pw-panel :is(button,input,textarea,.pw-scroll):focus-visible{outline:2px solid #946ed9;outline-offset:-2px}
.pw-panel button:disabled{opacity:.65;cursor:default}
.pw-top,.pw-row,.pw-meta,.pw-key,.pw-actions,.pw-sub,.pw-caption,.pw-archive,.pw-item,.pw-time{display:flex;align-items:center;gap:6px}
.pw-top{display:grid;grid-template-columns:1fr auto 1fr;flex:none}
.pw-panel .pw-back{justify-self:start;padding-left:0;gap:2px}
.pw-panel .pw-add{justify-self:end;padding:4px 7px;background:var(--cn-tint)}
.pw-panel .pw-top h4{font-size:14px;letter-spacing:.02em}
.pw-scroll{flex:1;min-height:0;overflow-y:auto;overflow-x:hidden;overscroll-behavior:contain;overflow-anchor:none;
 scroll-padding:5px;scrollbar-width:thin;scrollbar-color:#d0beea transparent;padding:0 2px 1px 0;overflow-wrap:anywhere}
.pw-card{border:1px solid #e3d7f8;background:linear-gradient(116deg,#f0eaff,#fbf9ff);padding:6px 10px 9px;border-radius:12px}
.pw-card .pw-row{gap:5px}
.pw-title{font-size:14px;font-weight:650;line-height:1.4;flex:1;min-width:0}
.pw-panel .pw-select{font-weight:650;font-size:14px;min-height:28px;min-width:0;flex:1;justify-content:flex-start;
 padding:2px 0;color:#422e65;gap:4px;overflow-wrap:anywhere}
.pw-select:after{content:'';width:6px;height:6px;flex:none;border-right:1.5px solid currentColor;border-bottom:1.5px solid currentColor;
 transform:rotate(45deg);margin:-3px 5px 0 3px}
.pw-panel .pw-star{color:#8469af;width:29px;flex:none}
.pw-star[aria-pressed=true] svg{color:#b96a0d;fill:#ffc052}
.pw-panel .pw-edit{background:white;font-size:11.5px;min-height:26px;padding:3px 6px}
.pw-meta{color:var(--cn-dim);flex-wrap:wrap;font-size:11px;gap:3px 7px;margin-top:1px}
.pw-version{font-size:11px;color:#5d3e94;font-weight:600;background:#e7dcfc;border-radius:6px;padding:1px 5px;max-width:100%}
.pw-meter{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:9px;align-items:center;margin:6px 0 1px}
.pw-track{background:#e1d7f5;height:7px;border-radius:10px;overflow:hidden}
.pw-fill{height:100%;border-radius:inherit;background:linear-gradient(90deg,#8664cf,#6543b2)}
.pw-percent{font-size:14px;color:#6239a0;line-height:1.35}
.pw-key{gap:4px 11px;flex-wrap:wrap;font-size:11px;color:#65567e}
.pw-key span:before{content:'';display:inline-block;width:6px;height:6px;border-radius:50%;background:#a699b9;margin-right:4px;vertical-align:1px}
.pw-key span:first-child:before{background:#308363}
.pw-key span:nth-child(2):before{background:#8854c9}
.pw-sub{font-size:12px;font-weight:650;justify-content:space-between;margin:9px 3px 3px}
.pw-sub .pw-small,.pw-small{font-size:11px;color:var(--cn-dim);font-weight:400}
.pw-item{min-height:33px;gap:3px;border-bottom:1px solid #efeafa}
.pw-panel .pw-toggle{flex:1;text-align:left;justify-content:flex-start;align-items:flex-start;color:#413357;gap:7px;
 padding:6px 4px;font-weight:500;line-height:1.5;overflow-wrap:anywhere}
.pw-toggle svg{margin-top:1px;color:#a48dc4}
.pw-item[data-state=done] .pw-toggle{color:#756a86}
.pw-item[data-state=done] svg,.pw-item[data-state=done] .pw-state{color:#237657}
.pw-panel .pw-state{white-space:nowrap;font-size:11px;font-weight:500;color:#726189;padding-inline:6px;flex:none}
.pw-item[data-state=doing] .pw-state{color:#633ca2;background:#f0eaff;font-weight:600;min-height:24px}
.pw-memo,.pw-info,.pw-plain{white-space:pre-wrap;user-select:text;cursor:text;overflow-wrap:anywhere}
.pw-memo{color:#56446e;margin:3px 3px 7px;font-size:11.5px}
.pw-info{display:block;font-size:11px;line-height:1.5;color:#73618c;margin:6px 3px 2px}
.pw-panel .pw-switch,.pw-panel .pw-restore{display:flex;width:100%;min-width:0;flex:1;justify-content:flex-start;text-align:left;padding:7px 4px;gap:8px}
.pw-switch+.pw-switch,.pw-archive+.pw-archive{border-top:1px solid #efeafa}
.pw-switch .pw-text,.pw-restore .pw-text{flex:1;min-width:0;color:#44335f}
.pw-text .pw-small{display:block;margin-top:2px}
.pw-switch .pw-version{flex:none;max-width:32%}
.pw-switch[data-star] svg{color:#b96a0d;fill:#ffc052}
.pw-panel .pw-switch[aria-current]{background:#f1eafa}
.pw-panel .pw-import{font-size:11.5px;background:var(--cn-tint);flex:none}
.pw-empty{padding:30px 13px 23px;background:linear-gradient(133deg,#f2edff,#faf8ff);border-radius:13px;text-align:center;line-height:1.65}
.pw-empty svg{margin:0 auto 10px;color:#7353b8}
.pw-empty b{display:block;font-size:14px;margin-bottom:5px}
.pw-empty .pw-small{font-size:12px}
.pw-foot{flex:none;border-top:1px solid var(--cn-edge);padding-top:7px}
.pw-actions{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px}
.pw-panel .pw-actions button{font-size:12px;background:var(--cn-tint);padding:5px 4px;text-align:center;min-height:32px}
.pw-panel .pw-actions button:hover{background:#e7dafc}
.pw-panel .pw-actions .pw-primary{background:#704bb4;color:white}
.pw-panel .pw-primary:hover{background:#5d399f}
.pw-panel .pw-remove{color:#9d405e;font-size:11.5px;margin-top:3px}
.pw-panel .pw-remove[data-confirm]{background:#ffe5ee}
.pw-note{font-size:11.5px;color:var(--cn-dim);margin:0 auto 5px;max-height:3.2em;overflow:auto;scrollbar-width:thin;text-align:center;overflow-wrap:anywhere}
.pw-actions:empty{display:none}
.pw-note[data-warn]{color:#995710}
.pw-form{display:grid;gap:7px;grid-template-columns:minmax(0,1fr) minmax(0,.66fr);padding-inline:2px}
.pw-form label{display:block;min-width:0;grid-column:1/-1}
.pw-form label:nth-child(-n+2){grid-column:auto}
.pw-caption{font-weight:600;justify-content:space-between;margin-bottom:3px}
.pw-form :is(input,textarea){display:block;width:100%;font:inherit;font-size:12.5px;line-height:1.5;min-height:34px;
 padding:5px 8px;resize:vertical;border-radius:9px;border:1px solid #dcd1f2;background:white;color:#372851;
 cursor:text;user-select:text;scrollbar-width:thin}
.pw-form textarea{max-height:210px}
.pw-form .pw-small{font-size:11px;font-weight:400}
.pw-plain{line-height:1.7;padding:7px 4px}
@container settings-body (width < 300px){
 .settings-page .ib-nav :is(.pw-open,.ho-open){gap:5px;padding-inline:6px;font-size:11.5px}
}
@container workbench (width < 260px){
 .pw-card{padding-inline:7px}
 .pw-key{gap:4px 7px}
 .pw-panel .pw-actions button,.pw-panel .pw-edit{font-size:11.5px}
 .pw-panel .pw-top h4{font-size:13px}
 .pw-panel .pw-item{font-size:11.5px}
 .pw-caption{flex-wrap:wrap;gap:2px}
 .pw-title{font-size:13px}
}
@container workbench (height >= 355px){
 .pw-form{gap:5px}
 .pw-form textarea[name=memo]{min-height:36px;height:41px}
}
@container workbench (height < 265px){
 .pw-panel .pw-top button,.pw-panel .pw-actions button{min-height:26px;padding-block:2px}
 .pw-foot{padding-top:4px}
 .pw-actions{gap:4px}
 .pw-note{font-size:11px;max-height:3em}
}
@container settings-body (height < 225px){
 .settings-page[data-workbench]{overflow-y:auto}
 .pw-panel{gap:4px;min-height:238px}
}
@media(pointer:coarse){
 .pw-panel button,.pw-panel .pw-actions button,.pw-panel .pw-edit,.pw-item .pw-state{min-height:36px}
 .pw-form :is(input,textarea){font-size:16px}
}
`;

// Only records deliberately added in this window are stored. A project's
// canonical folder is its identity; project names and versions can change.
function xiProjectPath(value){
  if(typeof value!=='string')return '';
  const path=value.trim().replaceAll('/','\\').replace(/^\\\\\?\\/,'').replace(/\\+$/,'');
  if(!/^[a-z]:\\[^:*?"<>|\x00-\x1f]+$/i.test(path)||path.length>520||
      path.slice(3).split('\\').some(part=>!part||/[. ]$/.test(part)||/^(con|prn|aux|nul|com\d|lpt\d)(\.|$)/i.test(part)))return '';
  return path;
}
function xiProjectTasks(text){
  const rows=[],seen=new Set();
  for(const raw of text.split(/\r?\n/)){
    const row=raw.trim().replace(/^[-*]\s+/,'');
    const mark=row.match(/^\[([ xX~✓])\]\s*/);
    const name=row.slice(mark?.[0].length||0).trim();
    if(!name||seen.has(name))continue;
    seen.add(name);
    rows.push({name,state:!mark||mark[1]===' '?'todo':mark[1]==='~'?'doing':'done'});
  }
  return rows;
}
function xiProjectLines(items){
  return items.map(t=>(t.state==='done'?'[x] ':t.state==='doing'?'[~] ':'')+t.name).join('\n');
}
function xiProjectProgress(items){
  const done=items.filter(t=>t.state==='done').length,doing=items.filter(t=>t.state==='doing').length;
  return {done,doing,todo:items.length-done-doing,percent:items.length?Math.round(done*100/items.length):null};
}
function xiProjectWorkbench(ctx,controls,current,handoff,taskNode){
  const ui=controls.ui,page=ui.pages.tasks,grid=page.querySelector('.ib-nav');
  const key='project-workbench-v1',limit=24,folderId=path=>xiProjectPath(path).toLowerCase();
  const paths={
    refresh:'M20 11a8 8 0 1 0-2 6 M20 5v6h-6',
    clock:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0 M12 7v5l3 2',
    chart:'M4 19V5 M4 19h16 M8 15v-4 M13 15V6 M18 15V9',
    box:'M3 4h7v7H3z M14 4h7v7h-7z M3 15h7v5H3z M14 15h7v5h-7z',
    folder:'M3 6a1 1 0 0 1 1-1h6l2 2h8a1 1 0 0 1 1 1v11H3z M3 10h18',
    star:'m12 2.5 3 6.1 6.8 1-4.9 4.8 1.1 6.8-6-3.2-6 3.2 1.1-6.8-4.9-4.8 6.8-1z',
    add:'M5 12h14 M12 5v14',back:'m15 5-7 7 7 7',next:'M5 12h14 M13 6l6 6-6 6',
    history:'M3 12a9 9 0 1 0 3-6.7L3 8 M3 3v5h5 M12 7v5l3 2',
    log:'M5 3h14v18H5z M8 8h8 M8 12h8 M8 16h5',
    edit:'M4 20l4.5-1L21 6.5 17.5 3 5 15.5z M14 6.5l3.5 3.5',
    todo:'M5 3.5h14Q21 3.5 21 6v12q0 2.5-2 2.5H5q-2 0-2-2.5V6q0-2.5 2-2.5z',
    done:'M5 3.5h14Q21 3.5 21 6v12q0 2.5-2 2.5H5q-2 0-2-2.5V6q0-2.5 2-2.5z M7 12l3 3 7-7'
  };
  function icon(parent,name,size=15){
    const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg'),line=document.createElementNS(ns,'path');
    for(const [k,v] of Object.entries({width:size,height:size,viewBox:'0 0 24 24',fill:'none',stroke:'currentColor',
      'stroke-linecap':'round','stroke-linejoin':'round','stroke-width':1.8,'aria-hidden':true}))svg.setAttribute(k,v);
    line.setAttribute('d',paths[name]);svg.appendChild(line);parent.prepend(svg);
  }
  function btn(parent,cls,label,click,glyph,size){
    const b=el('button','pw-'+cls,label,parent);b.type='button';b.onclick=click;
    if(glyph)icon(b,glyph,size);
    return b;
  }
  grid.appendChild(page.querySelector('.ho-open'));
  const entry=btn(grid,'open','项目工作台',open,'box',17);
  const overviewEntry=el('button','po-open','项目总览',grid);
  overviewEntry.type='button';overviewEntry.onclick=()=>enter(false,null,true);
  icon(overviewEntry,'chart',17);
  el('span','','跨项目查看进度与待办',overviewEntry);
  grid.prepend(overviewEntry);
  const panel=el('section','pw-panel','',page);panel.hidden=true;panel.setAttribute('aria-label','项目工作台');
  const header=el('div','pw-top','',panel);
  const back=btn(header,'back','任务',goBack,'back'),title=el('h4','','项目工作台',header);
  const tools=el('div','pw-header-tools','',header);
  const all=btn(tools,'all','总览',()=>{
    if(!visit){
      startVisit(false);
      visit.origin={project:selected,offset:scroll.scrollTop,...sync?.bookmark()};
    }else if(visit.pending){
      visit.pending=false;visit.scroll=visit.y||0;
    }
    showOverview();
  });
  all.setAttribute('aria-label','打开项目总览');
  const add=btn(tools,'add','添加',()=>edit(null),'add');
  const scroll=el('div','pw-scroll','',panel);scroll.tabIndex=0;
  const foot=el('div','pw-foot','',panel),note=el('div','pw-note','',foot),actions=el('div','pw-actions','',foot);
  note.setAttribute('role','status');
  let books=[],selected='',mode='',thread='',stamp=0,origin=0,top=0,stored='',blocked=false,fromHistory=false;
  let metadata=null,readFailed=false,sync=null,visit=null,addingFromOverview=false;
  const focus=node=>node?.focus({preventScroll:true});
  const where=()=>books.find(item=>folderId(item.cwd)===selected);
  const tell=(msg='',warn=false)=>{
    note.textContent=msg;note.hidden=!msg;note.toggleAttribute('data-warn',warn);
    foot.hidden=!msg&&!actions.childElementCount;
  };
  const fmt=at=>{
    const d=new Date(at);
    if(!Number.isFinite(d.getTime()))return '';
    const time=d.toTimeString().slice(0,5);
    return (day(d)===day(new Date())?'今天':day(d))+' '+time;
  };
  const vLabel=v=>v&&/^\d/.test(v)?'v'+v:v;
  function read(){
    books=[];selected='';blocked=false;
    try{
      const value=ctx.storage.get(key)??null;
      stored=JSON.stringify(value);
      if(!value)return;
      if(!Array.isArray(value.rows)||value.rows.length>limit||value.rows.some(item=>!item||!folderId(item.cwd)
        ||['name','memo','version'].some(n=>typeof item[n]!=='string')||!Array.isArray(item.tasks)||item.tasks.length>60
        ||item.tasks.some(t=>!t||typeof t.name!=='string'||!['done','todo','doing'].includes(t.state))))throw Error();
      books=value.rows;selected=value.active;
      if(!where())selected=folderId(books[0]?.cwd);
    }catch{blocked=true}
  }
  function save(rows,active){
    try{
      if(blocked)throw Error();
      if(JSON.stringify(ctx.storage.get(key)??null)!==stored){
        tell('项目已在其他窗口修改，请重新打开工作台。',true);return false;
      }
      const next={rows,active},bytes=JSON.stringify(next);
      if(rows.length)ctx.storage.set(key,next);else ctx.storage.remove(key);
      if(JSON.stringify(ctx.storage.get(key)??null)!==(rows.length?bytes:'null'))throw Error();
      books=rows;selected=active;stored=rows.length?bytes:'null';return true;
    }catch{tell('本机保存失败，请检查可用空间。',true);return false}
  }
  function layout(next,label){
    sync?.stop();sync=null;
    mode=next;stamp++;title.textContent=label;
    const toSettings=next==='main'?!visit:next==='overview'&&visit.direct&&!visit.pending;
    back.lastChild.textContent=toSettings?'任务':'返回';
    back.setAttribute('aria-label',toSettings?'返回任务设置':'返回上一页');
    all.hidden=blocked||next!=='main';
    add.hidden=blocked||next!=='main'&&next!=='overview';
    scroll.replaceChildren();actions.replaceChildren();scroll.scrollTop=0;tell();
    return stamp;
  }
  function open(){enter(true)}
  async function enter(match,restore,portfolio=false){
    origin=page.scrollTop;thread=current();page.dataset.workbench='';panel.hidden=false;
    ui.onTaskTree?.();page.scrollTop=0;read();top=0;
    if(portfolio){startVisit(true);showOverview();return}
    // Match before reading the plan. Never flash another project's data.
    if(match&&thread&&books.length>1&&books.some(p=>p.syncEnabled!==false)){
      const t=layout('matching','项目工作台');focus(back);
      el('div','pw-info','正在匹配当前对话目录…',scroll);
      let info;
      try{info=await request('info')}catch{}
      if(!live(t))return;
      const matchId=folderId(info?.cwd);
      if(matchId!==selected&&books.some(b=>folderId(b.cwd)===matchId)){
        if(!save(books,matchId))selected=matchId;
      }
    }
    main(restore?.project===selected?restore:null);focus(back);
  }
  function close(restore=false){
    if(panel.hidden)return;
    sync?.stop();sync=null;
    stamp++;panel.hidden=true;delete page.dataset.workbench;scroll.replaceChildren();actions.replaceChildren();
    page.scrollTop=origin;thread=mode=selected=stored='';books=[];metadata=null;
    const trigger=visit?.direct?overviewEntry:entry;
    visit=null;addingFromOverview=false;
    if(restore){ui.onTaskTree?.();focus(trigger)}
  }
  function goBack(){
    if(sync?.back())return;
    if(mode==='overview'){
      if(visit.direct){close(true);return}
      const previous=visit.origin?.project===selected?visit.origin:null;
      top=previous?.offset||0;visit=null;main(previous);focus(all);return;
    }
    if(visit&&(mode==='main'||mode==='add'&&addingFromOverview)){
      showOverview();return;
    }
    if(mode==='main'||mode==='matching'){close(true);return}
    if(mode==='edit'&&fromHistory){const y=top;archives();top=y;return}
    const target=mode==='choose'?'.pw-select':mode==='history'?'.pw-history':mode==='log'?'.pw-log':mode==='add'?'.pw-add':'.pw-edit';
    main();focus(panel.querySelector(target)||back);
  }
  async function request(project,cwd){
    const arg=cwd?{project,cwd,id:''}:{project,id:thread};
    const value=(await ctx.backend.call('snapshot',arg,{timeout:17000}))?.project;
    if(!value||!folderId(value.cwd)||cwd&&folderId(value.cwd)!==folderId(cwd))throw Error();
    return value;
  }
  const live=t=>t===stamp&&!panel.hidden&&thread===current();
  const activeVersion=p=>p.manual?p.version:metadata?metadata.version||'':p.version;
  function blank(hint,msg){
    const empty=el('div','pw-empty','',scroll);
    icon(empty,'folder',32);el('b','',hint,empty);el('div','pw-small',msg,empty);
  }
  function startVisit(direct){
    visit={direct,filter:'all',sort:'recent',pending:false,cache:new Map(),expanded:new Set(),scroll:0};
  }
  function showOverview(){
    const state=visit;
    addingFromOverview=false;
    const t=layout('overview','项目总览');focus(back);
    if(blocked){blank('项目记录暂时无法读取','已保留原有记录。请稍后重试。');return}
    function heading(pending){
      title.textContent=pending?'待办汇总':'项目总览';
      add.hidden=pending;
      const exits=state.direct&&!pending;
      back.lastChild.textContent=exits?'任务':'返回';
      back.setAttribute('aria-label',exits?'返回任务设置':pending?'返回项目总览':'返回项目工作台');
      if(pending)focus(back);
    }
    heading(state.pending);
    sync=xiProjectOverview({books,state,scroll,request,icon,fmt,vLabel,folderId,heading,valid:()=>live(t),
      open(row){
        const id=folderId(row.book.cwd);
        if(!live(t)||!save(books,id))return;
        top=0;
        main({source:row.source,id:row.id,anchor:row.anchor,offset:0});
        focus(back);
      }
    });
  }
  function projectList(parent,items){
    for(const other of [...items].sort((a,b)=>Number(b.star)-Number(a.star)||b.at-a.at)){
      const switcher=btn(parent,'switch','',()=>{
        if(!save(books,folderId(other.cwd)))return;
        top=0;main();focus(back);
      },other.star?'star':'folder');
      if(folderId(other.cwd)===selected)switcher.setAttribute('aria-current','true');
      switcher.toggleAttribute('data-star',!!other.star);
      const label=el('span','pw-text',other.name,switcher);
      el('span','pw-small',other.cwd,label);
      if(other.version)el('span','pw-version',vLabel(other.version),switcher);
    }
  }
  function main(restore){
    const t=layout('main','项目工作台');
    let p=where();
    if(blocked){blank('项目记录暂时无法读取','已保留原有记录。请稍后重试。');return}
    if(!p){blank('添加第一个项目','点右上角「添加」，带入当前对话目录，或手动填写项目资料。');return}
    metadata=null;readFailed=false;
    const overview=el('div','pw-overview','',scroll);
    const card=el('section','pw-card','',overview),row=el('div','pw-row','',card);
    if(books.length>1){
      const choose=btn(row,'select',p.name,()=>{
        top=scroll.scrollTop;layout('choose','切换项目');
        projectList(scroll,books);focus(back);
      });
      choose.title='切换项目';choose.setAttribute('aria-label','切换项目，当前为'+p.name);
    }else el('b','pw-title',p.name,row);
    const fav=btn(row,'star','',()=>{
      if(!save(books.map(b=>b===p?{...p,star:!p.star}:b),selected))return;
      top=scroll.scrollTop;main();focus(scroll.querySelector('.pw-star'));
    },'star',18);
    fav.title=p.star?'取消收藏':'收藏项目';fav.setAttribute('aria-label',fav.title);fav.setAttribute('aria-pressed',String(!!p.star));
    btn(row,'edit','编辑',()=>edit(p),'edit',13);
    const meta=el('div','pw-meta','',card),version=el('span','pw-version','',meta),updated=el('span','pw-time','',meta);
    const summary=el('div','pw-summary','',card);
    const tasks=el('div','pw-tasks','',overview);
    if(p.memo){el('div','pw-sub','项目备忘',overview);el('div','pw-memo',p.memo,overview)}
    const path=el('div','pw-info',p.cwd,overview);
    function showInfo(){
      const v=activeVersion(p);
      version.textContent=v?(readFailed&&!p.manual?'上次识别 ':'')+vLabel(v):'版本未填';
      version.title=p.manual?'手动填写':metadata?.source||'项目版本';
      updated.textContent=fmt(metadata?.updatedAt||p.at);
      updated.title=metadata?.updatedAt?'项目目录或清单更新时间':'手动清单更新时间';
      path.textContent=p.cwd+(readFailed?'\n目录尚未核实，仅可管理本机清单。':'');
    }
    showInfo();
    function renderTasks(items=p.tasks,manual=true){
      const {done,doing,todo,percent}=xiProjectProgress(items);
      summary.replaceChildren();tasks.replaceChildren();
      if(percent===null){el('div','pw-meta',manual?'添加清单后显示开发进度':'暂无可计算的进度',summary)}
      else{
        const meter=el('div','pw-meter','',summary);
        const track=el('div','pw-track','',meter);
        track.setAttribute('role','progressbar');track.setAttribute('aria-label',manual?'手动清单进度':'当前任务进度');
        track.setAttribute('aria-valuenow',String(percent));track.setAttribute('aria-valuetext',done+' / '+items.length);
        el('div','pw-fill','',track).style.width=percent+'%';
        el('b','pw-percent',percent+'%',meter);
        const key=el('div','pw-key','',summary);
        for(const label of ['已完成 '+done,'进行中 '+doing,'待办 '+todo])el('span','',label,key);
      }
      if(!manual)return;
      const head=el('div','pw-sub ps-manual-title','手动任务',tasks);
      el('span','pw-small',done+' / '+p.tasks.length,head);
      if(!p.tasks.length)btn(tasks,'create','添加任务',()=>edit(p,null,'tasks'),'add');
      p.tasks.forEach((task,i)=>{
        const item=el('div','pw-item','',tasks);item.dataset.state=task.state;
        const complete=task.state==='done';
        function update(state,source){
          const list=p.tasks.slice();list[i]={name:task.name,state};
          if(state==='done')list[i].before=task.state;
          const at=Date.now();
          const next={...p,tasks:list,at,tasksAt:at};
          const rows=books.map(b=>b===p?next:b);
          if(!save(rows,selected))return;
          p=next;
          const y=scroll.scrollTop;renderTasks();showInfo();scroll.scrollTop=y;
          focus(tasks.querySelectorAll('.pw-item')[i].querySelector(source));
          tell();
        }
        const toggle=btn(item,'toggle',task.name,()=>update(complete?(task.before==='doing'?'doing':'todo'):'done','.pw-toggle'),complete?'done':'todo',16);
        toggle.setAttribute('role','checkbox');toggle.setAttribute('aria-checked',String(complete));
        if(complete)el('span','pw-state','已完成',item);
        else{
          const active=task.state==='doing';
          const state=btn(item,'state',active?'进行中':'待办',()=>update(active?'todo':'doing','.pw-state'));
          state.title=active?'移回待办':'标记为进行中';state.setAttribute('aria-pressed',String(active));
        }
      });
    }
    let ready=true,proceed;
    sync=xiProjectSync({meta,summary,tasks,scroll,icon,fmt,vLabel,request,renderTasks,get:()=>p,valid:()=>live(t),restore,
      allowContinue(ok){ready=ok;if(proceed)proceed.disabled=!ok},
      origin(point){
        if(!live(t))return;
        if(point.thread!==thread){
          const node=taskNode(point.thread);
          if(!node||node.closest('[data-codex-plus-ext]')){
            tell('请先在侧栏展开原对话所在的项目。',true);return;
          }
        }
        close();
        ui.navLocate(point.thread,point.start,entry);
      },
      replace(next){
        if(!live(t)||!save(books.map(b=>b===p?next:b),selected))return false;
        p=next;return true;
      },
      applyInfo(value,failed,report){
        metadata=value;readFailed=failed;showInfo();
        if(!visit)return;
        const key=folderId(p.cwd);
        if(report)visit.cache.set(key,xiOverviewRead(value,report));
        else if(failed)visit.cache.set(key,{failed:true});
        else visit.cache.delete(key);
      }
    });
    const others=books.filter(item=>item!==p);
    if(others.length)el('div','pw-sub','其他项目',overview);
    projectList(overview,others);
    const folder=btn(actions,'folder','打开目录',async()=>{
      folder.disabled=true;tell('正在核对项目目录…');
      try{
        const value=await request('open',p.cwd);
        if(!value.opened)throw Error();
        if(live(t))tell('已请求在文件资源管理器中打开目录。');
      }catch{if(live(t))tell('无法打开，请确认这是已有对话的本机目录。',true)}
      finally{folder.disabled=false}
    },'folder');
    btn(actions,'log','更新日志',()=>showLog(p),'log');
    btn(actions,'history','历史存档',archives,'history');
    proceed=btn(actions,'continue pw-primary','继续开发',()=>{
      if(!live(t)||!ready)return;
      const selection=sync.selection();
      if(!selection)return;
      const {items,point}=selection;
      const done=[],todo=[];
      // Keep the next actionable item visible even when a long handoff
      // is shortened to fit the existing preview and composer limits.
      const ordered=point?[...items].sort((a,b)=>Number(b.state==='doing')-Number(a.state==='doing')):items;
      for(const task of ordered){
        if(task.state==='done')done.push(task.name);
        else todo.push((task.state==='doing'?'进行中 · ':'')+task.name);
      }
      const goal=point?xiCheckpointGoal(p,point,vLabel(xiCheckpointVersion(p,point)),fmt):
        '继续开发「'+p.name+'」'+(p.memo?'\n项目备忘\n'+p.memo:'');
      review({goal,cwd:p.cwd,version:activeVersion(p),done,todo},false,point);
    },'next');
    proceed.disabled=!ready;
    foot.hidden=false;scroll.scrollTop=top;
  }
  // Edit and import share the same draft; nothing is written until Apply.
  function edit(p,record=null,field='name'){
    if(!p&&books.length>=limit){tell('已添加 24 个项目，请先移除不再需要的项目。',true);return}
    addingFromOverview=mode==='overview';
    if(addingFromOverview)visit.scroll=scroll.scrollTop;
    fromHistory=mode==='history';
    if(mode==='main')top=scroll.scrollTop;
    const ticket=layout(p?'edit':'add',record?'导入任务':p?'编辑项目':'添加项目');
    const form=el('div','pw-form','',scroll);
    function input(key,label,initial,hint,length,lines=0,extra=''){
      const wrap=el('label','','',form);
      const cap=el('span','pw-caption',label,wrap);
      if(extra)el('span','pw-small',extra,cap);
      const node=el(lines?'textarea':'input','','',wrap);
      node.name=key;node.autocomplete='off';node.spellcheck=false;node.maxLength=length;
      node.placeholder=hint;node.value=initial||'';
      if(lines)node.rows=lines;
      node.onkeydown=e=>e.stopPropagation();
      return node;
    }
    const rows=[...(p?.tasks||[])];
    if(record){
      const seen=new Set(rows.map(t=>t.name));
      for(const [list,status] of [[record.done,'done'],[record.todo,'todo']]){
        for(const value of list){
          const doing=status==='todo'&&value.startsWith('进行中 · ');
          const text=doing?value.slice('进行中 · '.length):value;
          if(text&&!seen.has(text)){seen.add(text);rows.push({name:text,state:doing?'doing':status})}
        }
      }
    }
    let baseline=p&&!p.manual?activeVersion(p):'',found=p?.cwd||'';
    const name=input('name','项目名称',p?.name,'例如，周报助手',60);
    const version=input('version','版本',p?activeVersion(p):'','可选',64);
    const cwd=input('cwd','工作目录',found,'例如 D:\\开发\\周报助手',520);
    if(p){cwd.readOnly=true;cwd.title='更换目录请另加项目，避免混入原清单。'}
    const tasks=input('tasks','任务清单',xiProjectLines(rows),'每行一项，直接填写待办',5500,4,'[x] 已完成　[~] 进行中');
    const memo=input('memo','项目备忘',p?.memo,'例如，打包前核对窄窗口布局',660,2,'会带入交接预览');
    if(p&&!record){
      const remove=btn(scroll,'remove','移除项目',()=>{
        if(!remove.hasAttribute('data-confirm')){
          remove.dataset.confirm='';remove.textContent='确认移除';
          tell('将移除本机清单、备忘和版本记录，保留文件、任务日志和交接存档。',true);return;
        }
        const remaining=books.filter(b=>b!==p);
        if(save(remaining,folderId(remaining[0]?.cwd))){
          visit?.cache.delete(folderId(p.cwd));top=0;
          if(visit){visit.focus=null;showOverview()}else{main();focus(back)}
        }
      });
    }
    btn(actions,'cancel','取消',goBack);
    btn(actions,'apply pw-primary',p?'应用修改':'添加项目',()=>{
      const path=xiProjectPath(cwd.value),id=folderId(path);
      function issue(node,message){tell(message,true);node.focus()}
      if(!id)return issue(cwd,'请填写完整的 Windows 本机目录。');
      if(books.some(b=>b!==p&&folderId(b.cwd)===id))return issue(cwd,'该目录已添加，请切换到已有项目。');
      const n=name.value.trim()||path.split('\\').pop().slice(0,60);
      const v=version.value.trim(),m=memo.value.trim(),list=xiProjectTasks(tasks.value);
      if(v&&!/^v?\d[\w.+-]{0,62}$/i.test(v))return issue(version,'请填写版本号，如 1.2.0，或留空。');
      if(list.length>60||tasks.value.length>5500||list.some(t=>t.name.length>180))
        return issue(tasks,'最多 60 项，每项不超过 180 个字符。请精简后保存。');
      for(const [inputNode,value] of [[name,n],[cwd,path],[memo,m],[tasks,tasks.value],[version,v]]){
        if(value.split('\n').some(line=>/^[a-zA-Z0-9+/]{54,}={0,2}$/.test(line.trim())))
          return issue(inputNode,'长字符串可能是密钥。若为项目编号，请加上说明。');
        if(value.split('\n').some(line=>xiHandoffClean({goal:line}).redacted))
          return issue(inputNode,'检测到疑似敏感内容，请移除后再保存。');
      }
      if(list.some(task=>xiHandoffClean({goal:task.name}).redacted))
        return issue(tasks,'清单中可能含有敏感信息，请核对。');
      const item={...p,name:n,cwd:path,tasks:list,memo:m,version:v,manual:!!v&&(v!==baseline||id!==folderId(found)),star:p?.star||false,at:Date.now()};
      item.tasksAt=p&&xiProjectLines(p.tasks)===xiProjectLines(list)?p.tasksAt??p.at:item.at;
      if(!save(p?books.map(b=>b===p?item:b):[...books,item],id))return;
      if(addingFromOverview){
        visit.filter='all';visit.scroll=0;visit.focus=null;
        showOverview();return;
      }
      top=0;main();focus(back);
    });
    if(record){
      tell('同名任务保留原状态。核对后点「应用修改」。');
      field='tasks';
    }
    else tell('仅保存在本机，请勿填写敏感信息。');
    focus({name,tasks,memo}[field]);
    if(field!=='name')tasks.scrollIntoView({block:'nearest'});
    if(!p&&thread){
      let edited=false;
      for(const node of [name,cwd,version])node.addEventListener('input',()=>{
        edited=true;
        if(node===cwd&&found&&folderId(node.value)!==folderId(found)){
          if(name.value===found.split('\\').pop().slice(0,60))name.value='';
          if(version.value===baseline)version.value='';
          baseline=found='';
        }
      });
      tryFill();
      async function tryFill(){
        try{
          const v=await request('info');
          if(!live(ticket)||edited)return;
          found=xiProjectPath(v.cwd);name.value=found.split('\\').pop().slice(0,60);
          cwd.value=found;baseline=version.value=v.version||'';
          tell('已带入当前对话目录，可修改后添加。');
        }catch{if(live(ticket)&&!edited)tell('无法识别当前目录，可手动填写。')}
      }
    }
  }
  async function showLog(p){
    top=scroll.scrollTop;
    const t=layout('log','更新日志');focus(back);
    el('div','pw-info','正在读取项目更新日志…',scroll);
    try{
      const record=await request('log',p.cwd);
      if(!live(t))return;
      scroll.replaceChildren();
      if(!record.log){
        blank('暂无可读的更新日志','请检查项目目录下是否有 CHANGELOG.md 或更新日志.md。');return;
      }
      el('div','pw-sub',p.name,scroll);
      el('div','pw-info',[record.logName,fmt(record.updatedAt)].filter(Boolean).join(' · '),scroll);
      el('div','pw-plain',record.log,scroll);
      tell([record.limited?'只显示开头部分':'',record.redacted?'已过滤疑似敏感内容':''].filter(Boolean).join(' · '));
    }catch{
      if(!live(t))return;
      scroll.replaceChildren();blank('暂时无法查看日志','请确认该目录已在本机对话中使用，且目前可以访问。');
    }
  }
  function archives(){
    const p=where();
    if(mode==='main')top=scroll.scrollTop;
    layout('history','历史存档');focus(back);
    let list;
    try{list=handoff.entries().filter(r=>folderId(r.record.cwd)===selected)}
    catch{blank('无法读取本机存档','请稍后重试。');return}
    if(!list.length){blank('这个项目还没有存档','点「继续开发」打开预览，再点「存档」即可保存。');return}
    el('div','pw-sub',p.name,scroll);el('div','pw-info',p.cwd,scroll);
    for(const {record,at} of list){
      const row=el('div','pw-archive','',scroll);
      const restore=btn(row,'restore','',()=>review(record,true));
      const label=el('span','pw-text',record.goal||record.todo[0]||record.done[0]||'交接单',restore);
      el('span','pw-small',[fmt(at),vLabel(record.version)].filter(Boolean).join(' · '),label);
      if(record.done.length+record.todo.length)btn(row,'import','导入任务',()=>edit(p,record));
    }
    tell('点标题恢复预览，点「导入任务」合并清单。');
  }
  function review(record,archived,point){
    const prev=thread,which=selected,offset=scroll.scrollTop;
    const restore=point?{project:which,id:xiCheckpointId(point),offset}:
      visit&&mode==='main'?{project:which,...sync.bookmark(),offset}:null;
    const source=panel.getRootNode().activeElement;
    const index=Array.from(panel.querySelectorAll('.pw-restore')).indexOf(source);
    const before=origin,keep=top,returnVisit=visit;
    close();
    handoff.fromProject(record,archived,()=>{
      if(current()!==prev||page.hidden||!entry.isConnected)return;
      visit=returnVisit;enter(false,restore);origin=before;top=keep;
      if(selected!==which)return;
      if(archived){archives();top=keep}
      scroll.scrollTop=offset;
      focus((archived?panel.querySelectorAll('.pw-restore')[index]:panel.querySelector('.pw-continue'))||back);
    });
  }
  ui.workbenchLeave=close;ui.workbenchBack=goBack;
  return {
    changed(next){if(!panel.hidden&&next!==thread)close(true)},
    dispose(){close();ui.workbenchLeave=ui.workbenchBack=null}
  };
}
