const xiConversationCss=`
/* Four task destinations share one grid. Only its contents change at narrow widths. */
.settings-page[data-page=tasks]{--cn-ink:#422e65;--cn-brand:#6840ac;--cn-edge:#e7def6;
 --cn-dim:#75628f;--cn-tint:#f2ecfd;--cn-paper:#fcfaff;--cn-gap:8px}
.settings-page[data-directory]>:not(.cn-panel){display:none!important}
.settings-page[data-directory]{overflow:hidden;padding-block:6px 9px}
.ib-nav{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:var(--cn-gap);margin:3px 0 12px}
.ib-nav :is(.tb-open,.tt-jump,.ib-open,.cn-open){display:flex;align-items:center;justify-content:flex-start;
 width:100%;min-width:0;min-height:42px;gap:7px;margin:0;padding:6px 9px;color:var(--cn-ink);font-size:12px;
 background:#fff;border:1px solid var(--cn-edge);border-radius:11px;font-weight:600;line-height:1.35;touch-action:manipulation}
.ib-nav :is(.tb-open,.tt-jump):before,.ib-nav :is(.tb-open,.tt-jump):after{display:none}
.ib-nav .cn-open{color:#5d369f;background:linear-gradient(108deg,#eee5ff,#f6f2ff);border-color:#d8c8f2}
.ib-nav button:is(:hover,:focus-visible){background:#f0e8ff;border-color:#cbb8ef;color:var(--cn-brand)}
.ib-nav button svg{flex:none;color:var(--cn-brand)}
.ib-nav .tb-open span,.ib-nav .ib-unread{margin-left:auto;flex:none;font-size:10.5px}
.ib-nav .tb-open span{border-radius:8px;background:#eee8fa;color:var(--cn-brand);padding:1px 5px}
.ib-nav .tb-open span:empty{display:none}
.cn-history{display:flex;align-items:center;justify-content:space-between;gap:5px;flex-wrap:wrap}
.cn-warn{grid-column:1/-1;flex-basis:100%;font-size:11px;color:#924d11}
.ib-panel .ib-origin,.tt-head .cn-origin{font-size:11.5px;min-height:28px;border-radius:7px;padding:3px 6px;
 color:var(--cn-brand);font-weight:600;background:var(--cn-tint);white-space:nowrap}
.ib-panel .ib-origin{margin-left:auto}
.ib-panel .ib-origin:after,.cn-origin:after{content:' ↗'}
.tt-head:has(.cn-origin:not([hidden])){display:grid;grid-template-columns:auto minmax(0,1fr) auto;align-items:center}
.tt-head .cn-origin{grid-column:3}
.tt-head:has(.cn-origin:not([hidden])) .tt-select{margin-left:auto;max-width:100%}
.cn-panel{height:100%;min-height:0;display:flex;flex-direction:column;container:directory / size;gap:8px;
 font-size:12px;color:var(--cn-ink);font-variant-numeric:tabular-nums;line-height:1.45}
.cn-panel button{min-width:0;border-radius:8px;touch-action:manipulation;font-size:12px;color:var(--cn-brand);font-weight:600}
.cn-panel :is(button,.cn-scroll):focus-visible{outline:2px solid #8c67d6;outline-offset:-2px}
.cn-panel :is(button:not(.cn-jump)):is(:hover,:focus-visible){background:#eae0fb}
.cn-panel svg,.cn-open svg{display:block;flex:none}
.cn-top,.cn-foot,.cn-back,.cn-stars,.cn-searchbar,.cn-jump .cn-meta,.cn-group,.cn-return,.cn-latest,.cn-reply,.cn-status,.cn-stat{display:flex;align-items:center}
.cn-top,.cn-foot{flex:none;gap:5px;justify-content:space-between}
.cn-top{display:grid;grid-template-columns:1fr auto 1fr}
.cn-panel .cn-top h4{font-size:14px;font-weight:650;letter-spacing:.02em}
.cn-panel :is(.cn-back,.cn-stars,.cn-return,.cn-latest){min-height:30px;gap:4px;padding:4px 6px;white-space:nowrap}
.cn-panel .cn-back{justify-self:start;padding-left:0}
.cn-panel .cn-stars{justify-self:end;font-size:11.5px;background:var(--cn-tint)}
.cn-panel .cn-stars[aria-pressed=true]{background:#fff0d0;color:#91500b}
.cn-stars[aria-pressed=true] svg,.cn-star[aria-pressed=true] svg{fill:#f7b642;stroke:#b06a13}
.cn-searchbar{min-height:36px;flex:none;gap:7px;background:white;border:1px solid #dcd0f2;border-radius:10px;
 padding:3px 5px 3px 10px;color:#8069ab}
.cn-searchbar:focus-within{border-color:#9976d8;box-shadow:0 0 0 2px #ece3fb}
.cn-panel .cn-search{box-sizing:border-box;min-width:0;flex:1;width:0;border:0;outline:none;background:transparent;
 font:inherit;font-size:12.5px;line-height:1.6;color:#392954;user-select:text;cursor:text;padding:2px 0}
.cn-panel .cn-search:focus-visible{outline:none}
.cn-search::placeholder{color:#8b7ca2}
.cn-panel .cn-clear,.cn-panel .cn-star{display:grid;place-items:center;width:28px;min-height:27px;flex:none}
.cn-scroll{min-height:0;flex:1;overflow-y:auto;overscroll-behavior:contain;overflow-anchor:none;
 padding-right:2px;scrollbar-width:thin;scrollbar-color:#cebde9 transparent;scroll-padding:6px 0}
.cn-list{min-width:0}
.cn-group{gap:9px;font-size:11px;font-weight:600;color:var(--cn-dim);padding:2px 3px 5px}
.cn-group:not(:first-child){margin-top:9px}
.cn-group:after{content:'';background:#ece6f8;height:1px;flex:1}
.cn-row{min-width:0;display:grid;grid-template-columns:minmax(0,1fr) 45px;align-items:center;column-gap:4px;
 border:1px solid transparent;border-bottom-color:#eee8f7;padding:3px 3px 4px 5px}
.cn-row:has(.cn-jump:hover),.cn-row:focus-within{background:#f6f1fe;border-radius:9px}
.cn-row[data-selected]{background:#f3edfe;border-color:#d9c7f4;border-radius:10px}
.cn-panel .cn-jump{align-self:stretch;grid-area:1/1/3/2;text-align:left;padding:5px 1px 4px 3px;color:#402f5b}
.cn-name{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;line-height:1.5;font-size:12.5px;
 font-weight:600;overflow:hidden;overflow-wrap:anywhere}
.cn-name mark{color:#5b329d;background:#e6d9fc;border-radius:3px}
.cn-jump .cn-meta{gap:5px 9px;flex-wrap:wrap;margin-top:5px;font-size:11px;font-weight:400;color:#78698d}
.cn-state{display:inline-flex;align-items:center;gap:4px;color:#725e8b}
.cn-state:before{content:'';width:5px;height:5px;background:currentColor;border-radius:50%}
.cn-row[data-state=complete] .cn-state{color:#217757}
.cn-row[data-state=failed] .cn-state{color:#b13857}
.cn-row[data-state=working] .cn-state{color:#3165a4}
.cn-row[data-state=waiting] .cn-state{color:#965714}
.cn-panel .cn-star{justify-self:center;color:#9684b5;min-height:26px;width:35px}
.cn-panel .cn-reply{justify-content:center;gap:3px;min-height:24px;font-size:11px}
.cn-panel .cn-more{width:100%;min-height:34px;margin:8px 0 5px;background:var(--cn-tint)}
.cn-stat,.cn-status,.cn-empty{font-size:11.5px;color:var(--cn-dim);overflow-wrap:anywhere}
.cn-empty{text-align:center;background:#f8f5ff;border-radius:12px;padding:24px 10px;line-height:1.7}
.cn-status{flex:none;justify-content:space-between;gap:5px;border-radius:8px;color:#604193;background:#f1ebfb;padding:6px 8px}
.cn-status[data-error]{color:#924d11;background:#fff2e2}
.cn-panel .cn-retry,.cn-panel .cn-fold{padding:4px 6px;flex:none;font-size:11.5px}
.cn-panel .cn-fold{background:#fff}
.tools:has([data-directory][data-peek]){position:fixed;top:auto;bottom:12px;right:12px;left:auto}
.left .tools:has([data-directory][data-peek]){left:12px;right:auto}
.settings-fields:has([data-directory][data-peek]){height:auto}
.settings-fields:has([data-directory][data-peek]) .settings-nav,.settings-page[data-peek] :is(.cn-top,.cn-searchbar,.cn-scroll){display:none}
.settings-fields:has([data-directory][data-peek]) .settings-body{container-type:normal;flex:auto}
.settings-page[data-peek] .cn-panel{height:auto;min-height:0;container-type:inline-size;gap:4px}
.settings-fields:has([data-directory][data-peek]) .settings-head{padding-block:6px 0}
.settings-page[data-peek] .cn-foot{border:0;padding:0}
@container directory (width < 225px){
 .cn-foot{flex-wrap:wrap}
 .cn-top{grid-template-columns:auto minmax(0,1fr) auto}
 .cn-panel .cn-top h4{text-align:center}
}
.cn-foot{border-top:1px solid var(--cn-edge);padding-top:6px}
.cn-panel .cn-return{background:var(--cn-tint);padding-inline:9px}
.cn-panel .cn-latest{margin-left:auto}
@container settings-body (width < 300px){
 .ib-nav{gap:6px}
 .ib-nav :is(.tb-open,.tt-jump,.ib-open,.cn-open){padding-inline:6px;gap:5px;font-size:11.5px}
 .ib-nav button svg{width:15px}
 .ib-nav .tb-open span,.ib-nav .ib-unread{font-size:10px;padding-inline:3px}
}
@container directory (width < 260px){
 .cn-panel .cn-top h4{font-size:13px}
 .cn-panel .cn-stars{gap:3px;padding-inline:5px}
 .cn-panel .cn-jump{padding-left:1px}
 .cn-row{column-gap:2px;padding-left:3px}
 .cn-jump .cn-meta{column-gap:7px}
 .cn-name{font-size:12px}
 .cn-panel :is(.cn-return,.cn-latest){font-size:11.5px;padding-inline:4px}
}
@container directory (height < 245px){
 .cn-panel .cn-top button,.cn-panel .cn-foot button{min-height:24px;padding-block:2px}
 .cn-status{padding-block:3px}
 .cn-foot{padding-top:2px}
 .cn-searchbar{min-height:29px;padding-block:0}
}
@container settings-body (height < 200px){
 .settings-page[data-directory]{overflow-y:auto}
 .cn-panel{min-height:222px;gap:4px}
}
@media(pointer:coarse){
 .cn-panel :is(.cn-top button,.cn-foot button,.cn-star,.cn-reply,.cn-more,.cn-clear),.ib-panel .ib-origin,.tt-head .cn-origin{min-height:36px}
 .cn-panel .cn-search{font-size:16px}
 .cn-searchbar{min-height:40px}
}
`;

// The directory is a view of one local thread. Only bookmark identifiers
// persist, and title searches run only while the user has this view open.
function xiConversationNav(ctx,controls,current,taskNode){
  const ui=controls.ui,page=ui.pages.tasks,grid=page.querySelector('.ib-nav');
  const board=page.querySelector('.tb-open'),jump=grid.querySelector('.tt-jump');
  const positions=xiReadingPosition(ctx,current);
  const paths={
    board:'M4 20v-8h3v8z M11 20V4h3v16z M18 20V9h3v11z',
    directory:'M8 5h13 M8 12h13 M8 19h13 M3 5h.4 M3 12h.4 M3 19h.4',
    tree:'M5 4v12q0 3 3 3h3 M5 8h6 M12 5h8v6h-8z M12 16h8v6h-8z',
    star:'M12 2.5l3 6.1 6.8 1-4.9 4.8 1.1 6.8-6-3.2-6 3.2 1.1-6.8-4.9-4.8 6.8-1Z',
    back:'M15 5l-7 7 7 7',search:'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0 M16 16l5 5',
    clear:'M6 6l12 12 M18 6L6 18',reply:'M6 18L18 6 M7 6h11v11',
    restore:'M9 5l-5 5 5 5 M4 10h10a5 5 0 0 1 0 10h-3',
    down:'M12 4v15 M5 12l7 7 7-7'
  };
  function icon(parent,name,size=16){
    const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg'),p=document.createElementNS(ns,'path');
    for(const [k,v] of Object.entries({width:size,height:size,viewBox:'0 0 24 24',fill:'none',stroke:'currentColor',
        'stroke-width':1.8,'stroke-linejoin':'round','stroke-linecap':'round','aria-hidden':'true'}))svg.setAttribute(k,v);
    p.setAttribute('d',paths[name]);svg.appendChild(p);parent.prepend(svg);
  }
  function button(parent,cls,label,click,symbol='',size=15){
    const b=el('button','cn-'+cls,label,parent);b.type='button';b.onclick=click;
    if(symbol)icon(b,symbol,size);
    return b;
  }
  const name=(b,label)=>{b.title=label;b.setAttribute('aria-label',label)};
  const focus=node=>node?.focus({preventScroll:true});
  grid.prepend(board);
  board.querySelector('b').textContent='实时看板';name(board,'多任务实时看板');icon(board,'board',17);
  jump.textContent='任务时间树';name(jump,'查看任务时间树');icon(jump,'tree',17);
  const entry=button(grid,'open','对话目录',()=>open(entry),'directory',17);
  const panel=el('section','cn-panel','',page);panel.hidden=true;
  panel.setAttribute('aria-label','长对话导航');
  const top=el('div','cn-top','',panel);
  const back=button(top,'back','任务',()=>leave(true),'back');
  name(back,'返回任务设置');
  el('h4','','对话目录',top);
  const stars=button(top,'stars','',()=>{onlyStars=!onlyStars;refresh()},'star',14);
  const starCount=el('span','','收藏',stars);
  const bar=el('div','cn-searchbar','',panel);
  icon(bar,'search');
  const search=el('input','cn-search','',bar);
  search.type='text';search.maxLength=128;search.placeholder='搜索当前对话的任务';
  search.setAttribute('aria-label',search.placeholder);search.autocomplete='off';search.spellcheck=false;
  const clear=button(bar,'clear','',()=>{search.value='';refresh();focus(search)},'clear');
  name(clear,'清空搜索');
  const status=el('div','cn-status','',panel);status.hidden=true;
  const message=el('span','','',status);message.setAttribute('role','status');
  const retry=button(status,'retry','重试',()=>refresh());
  const fold=button(status,'fold','收起目录',()=>peek(!page.hasAttribute('data-peek')));
  fold.hidden=true;
  function peek(on){
    page.toggleAttribute('data-peek',on);
    fold.textContent=on?'展开目录':'收起目录';
    fold.setAttribute('aria-expanded',String(!on));
    if(on)focus(fold);
  }
  const scroll=el('div','cn-scroll','',panel);
  const list=el('div','cn-list','',scroll);
  const more=button(scroll,'more','查看更多',()=>load(true));more.hidden=true;
  const foot=el('div','cn-foot','',panel);
  const stat=el('span','cn-stat','',foot);stat.setAttribute('role','status');
  const restore=button(foot,'return','返回阅读位置',()=>travel('return'),'restore');restore.hidden=true;
  const latest=button(foot,'latest','回到最新消息',()=>travel('latest'),'down');
  const states={working:'进行中',waiting:'待确认',complete:'已完成',interrupted:'已停止',failed:'执行失败',inactive:'待核实'};
  const token=r=>r.turnId||String(r.start);
  const fmt=ms=>xiTreeClock(ms).slice(0,5);
  let id='',modeKey='',selected='',trigger,originTop=0,onlyStars=false,disposed=false;
  let favorites=new Set(),rows=[],total=0,limited=false,composing=false,timer,revision=0,action=0,changing='',offset=0;
  function tell(text='',error=false,again=false){
    if(!text&&page.hasAttribute('data-peek'))peek(false);
    status.hidden=!text;message.textContent=text;retry.hidden=!again;
    fold.hidden=!page.hasAttribute('data-peek')&&(error||!text||!positions.has(id));
    status.toggleAttribute('data-error',error);
  }
  function toolbar(){
    stars.setAttribute('aria-pressed',String(onlyStars));
    starCount.textContent=favorites.size?'收藏 '+favorites.size:'收藏';
    name(stars,onlyStars?'查看全部任务':'只看收藏');
    clear.hidden=!search.value;
    restore.hidden=!positions.has(id);stat.hidden=!restore.hidden;
    stat.textContent=limited?'部分记录 · '+total+' 轮':(search.value.trim()?'找到 ':'共 ')+total+' 轮';
    latest.disabled=!id;
  }
  function remember(row,b){
    const key=token(row);
    if(favorites.has(key))favorites.delete(key);
    else if(favorites.size<1024)favorites.add(key);
    else {tell('本对话已收藏 1024 轮，请先取消部分收藏。',true);return}
    try{
      if(favorites.size)ctx.storage.set(modeKey,[...favorites]);
      else ctx.storage.remove(modeKey);
    }catch{tell('本机暂时无法保存收藏。',true)}
    if(onlyStars){
      focus(stars);refresh();
    }else{paintStar(b,row);toolbar()}
  }
  function paintStar(b,row){
    const on=favorites.has(token(row));
    b.setAttribute('aria-pressed',String(on));
    name(b,(on?'取消收藏':row.hasReply?'收藏本轮和回复':'收藏本轮')+' · '+row.title);
  }
  function addTitle(parent,title,query){
    const text=el('span','cn-name','',parent);
    const i=query?title.toLowerCase().indexOf(query.toLowerCase()):-1;
    if(i<0){text.textContent=title;return}
    text.textContent=title.slice(0,i);
    el('mark','',title.slice(i,i+query.length),text);
    el('span','',title.slice(i+query.length),text);
  }
  function append(row,query){
    const date=new Date(row.start),stamp=day(date);
    if(!rows.length||stamp!==day(new Date(rows.at(-1).start))){
      const today=new Date(),yesterday=new Date();yesterday.setDate(today.getDate()-1);
      const label=stamp===day(today)?'今天':stamp===day(yesterday)?'昨天':(date.getFullYear()===today.getFullYear()?'':date.getFullYear()+' 年 ')+
        (date.getMonth()+1)+' 月 '+date.getDate()+' 日';
      el('div','cn-group',label,list);
    }
    rows.push(row);
    const item=el('article','cn-row','',list);
    item.dataset.key=token(row);item.dataset.state=row.state;
    item.toggleAttribute('data-selected',selected===token(row));
    const openRow=button(item,'jump','',()=>travel('user',row));
    name(openRow,'定位原文 · '+row.title+' · '+stamp+' '+fmt(row.start));
    addTitle(openRow,row.title,query);
    const meta=el('span','cn-meta','',openRow);
    el('time','',fmt(row.start),meta);
    el('span','cn-state',states[row.state]||'待核实',meta);
    const elapsed=row.end>0?row.end-row.start:row.state==='working'?Date.now()-row.start:0;
    if(elapsed>0){
      const duration=el('span','',elapsed<1000?'不足1秒':xiTreeDuration(elapsed),meta);
      duration.title='本轮总用时，含等待确认';
    }
    const star=button(item,'star','',()=>remember(row,star),'star',16);
    paintStar(star,row);
    if(row.hasReply){
      const answer=button(item,'reply','回复',()=>travel('reply',row),'reply',12);
      name(answer,'定位回复 · '+row.title);
    }
  }
  const read=(thread,params)=>ctx.backend.call('snapshot',{id:thread,directory:true,...params},{timeout:17000});
  function valid(ticket,thread){
    return !disposed&&!panel.hidden&&ticket===revision&&thread===id&&id===current();
  }
  async function load(next=false){
    clearTimeout(timer);
    const ticket=++revision,thread=id,query=search.value.trim(),cursor=next?offset:0,oldCount=next?rows.length:0;
    if(!thread){
      list.removeAttribute('aria-busy');tell('请先打开一个对话，再查看任务目录。');toolbar();return;
    }
    const args={cursor,query};
    if(onlyStars)args.favorites=[...favorites];
    if(!next){rows=[];total=offset=0;limited=false;list.replaceChildren();scroll.scrollTop=0;more.hidden=true;toolbar()}
    more.disabled=true;list.setAttribute('aria-busy','true');
    if(!next)el('div','cn-empty','正在读取本机记录…',list);
    try{
      const data=(await read(thread,args))?.directory;
      if(!valid(ticket,thread))return;
      if(!Array.isArray(data?.rows)||!Number.isInteger(data.total))throw Error();
      if(!next)list.replaceChildren();
      total=data.total;limited=!!data.limited;
      const known=new Set(rows.map(token));
      for(const row of data.rows){
        if(!Number.isSafeInteger(row?.start)||row.start<1||typeof row.title!=='string'||known.has(token(row)))continue;
        known.add(token(row));append(row,query);
      }
      offset=cursor+data.rows.length;
      more.hidden=!data.more||!data.rows.length;
      if(!more.hidden)more.textContent='查看更多 · 剩余 '+Math.max(0,total-offset)+' 轮';
      if(!rows.length){
        el('div','cn-empty',query?'没有匹配的任务，试试更短的关键词。':
          onlyStars?'尚无可显示的收藏。点亮任务旁的星标即可收藏。':'这里还没有可显示的任务。',list);
      }else if(next){
        const added=list.querySelectorAll('.cn-jump')[oldCount];
        if(added){focus(added);added.scrollIntoView({block:'nearest'})}
      }
      if(limited&&status.hidden)tell('对话较长，仅展示可读取的部分记录。');
      toolbar();
    }catch{
      if(!valid(ticket,thread))return;
      if(!next)list.replaceChildren();
      tell('暂时无法读取本机对话记录。',true,true);
    }finally{
      if(valid(ticket,thread)){more.disabled=false;list.removeAttribute('aria-busy')}
    }
  }
  function refresh(defer=false){
    revision++;clearTimeout(timer);tell();toolbar();
    if(defer){more.hidden=true;timer=setTimeout(()=>load(),300)}
    else void load();
  }
  search.oncompositionstart=()=>{composing=true;revision++;clearTimeout(timer)};
  search.oncompositionend=()=>{composing=false;refresh(true)};
  search.oninput=()=>{if(!composing)refresh(true)};
  search.onkeydown=e=>{
    if(e.isComposing||composing)return;
    if(e.key==='Enter'){e.preventDefault();refresh()}
    else if(e.key==='ArrowDown'){
      const first=list.querySelector('.cn-jump');
      if(first){e.preventDefault();first.focus()}
    }
  };
  function select(key){
    selected=key;
    for(const item of list.querySelectorAll('.cn-row'))item.toggleAttribute('data-selected',item.dataset.key===key);
  }
  async function travel(where,row){
    const ticket=++action,thread=id;
    let error='';
    try{
      if(where==='return')error=await positions.back(id);
      else if(where==='latest')error=positions.latest(id);
      else error=await positions.go(id,row.turnId,where==='reply');
    }catch{error='无法定位，当前客户端可能没有提供消息位置。'}
    if(ticket!==action||disposed||panel.hidden||thread!==id||thread!==current())return;
    if(error)tell(error,true);
    else{
      select(row?token(row):'');
      const note=where==='return'?'已返回原阅读位置':where==='latest'?'已回到最新消息':
        '已定位到 '+fmt(row.start)+' 的'+(where==='reply'?'回复':'提问');
      if(where==='return')peek(false);
      tell(note);
      if(where==='return')focus(latest);
      else if(innerWidth<760||innerHeight<540)peek(true);
    }
    toolbar();
  }
  function init(){
    onlyStars=composing=limited=false;total=offset=0;selected='';search.value='';rows=[];list.replaceChildren();more.hidden=true;
    modeKey='conversation-stars-v1-'+id;favorites=new Set();
    if(id)try{
      const stored=ctx.storage?.get(modeKey);
      if(Array.isArray(stored))favorites=new Set(stored.filter(k=>typeof k==='string'&&/^[-a-zA-Z0-9_]{1,100}$/.test(k)).slice(0,1024));
    }catch{}
    refresh();
  }
  function open(source,waitForThread=false){
    trigger=source;originTop=page.scrollTop;id=current();
    panel.hidden=false;page.dataset.directory='';page.scrollTop=0;
    ui.onTaskTree?.();
    if(!waitForThread)init();
    else{search.value='';list.replaceChildren();more.hidden=true;toolbar()}
    focus(back);
  }
  function leave(focusBack=false){
    if(panel.hidden)return;
    clearTimeout(timer);revision++;action++;positions.cancel();changing='';
    panel.hidden=true;delete page.dataset.directory;delete page.dataset.peek;
    search.value='';rows=[];list.replaceChildren();tell();
    page.scrollTop=originTop;
    if(focusBack){ui.onTaskTree?.();focus(trigger?.isConnected?trigger:entry)}
    trigger=null;
  }
  function changed(thread){
    positions.reset();
    if(panel.hidden)return;
    if(changing&&(!thread||thread===changing))return;
    if(thread!==id){action++;changing='';id=thread;init()}
  }
  async function locate(thread,at,source){
    if(!thread||!/^[-a-zA-Z0-9_]{1,100}$/.test(thread)||!Number.isSafeInteger(at))return;
    open(source,thread!==current());
    const ticket=++action;
    if(thread!==current()){
      const node=taskNode(thread);
      if(!node||node.closest('[data-codex-plus-ext]')){
        leave(true);
        const warn=source.parentElement.querySelector('.cn-warn')||el('div','cn-warn','',source.parentElement);
        warn.textContent='请先在侧栏展开对应项目。';warn.setAttribute('role','status');
        setTimeout(()=>warn.remove(),4500);return;
      }
      changing=thread;revision++;
      tell('正在打开对应的对话…');
      (node.querySelector('a[href]')||node).click();
      for(let i=0;i<40&&thread!==current()&&ticket===action;i++)await new Promise(resolve=>setTimeout(resolve,100));
      if(ticket!==action)return;
      changing='';
      if(thread!==current()){id=current();init();tell('没有切换到目标对话，请先从侧栏打开。',true);return}
      id=thread;init();
    }
    try{
      const data=(await read(thread,{at}))?.directory;
      if(ticket!==action||id!==thread||current()!==thread)return;
      const row=data?.rows?.length===1&&data.rows[0];
      if(row?.start!==at){tell('这轮任务没有唯一的原文记录，请在目录中查找。',true);return}
      await travel('user',row);
      if(selected===token(row)){
        const item=list.querySelector('[data-selected]');
        item?.scrollIntoView({block:'nearest'});
      }
    }catch{if(ticket===action)tell('暂时无法读取这轮任务的原文位置。',true)}
  }
  ui.navLeave=leave;ui.navLocate=locate;
  return {changed,dispose(){
    disposed=true;leave();positions.reset();ui.navLocate=ui.navLeave=null;
  }};
}
