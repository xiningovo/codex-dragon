// A portrait hover is independent of the shortcut rail. Never move the
// portrait, the buttons or the quota bubble in order to make room for it.
const xiTodayPeekCss=`
.td-peek{position:absolute;z-index:5;pointer-events:none;user-select:none;
 width:min(218px,calc(100vw - 16px));border:1px solid #d1c1ee;border-radius:13px;
 background:linear-gradient(120deg,#f6f1ff,#fff);box-shadow:0 5px 18px #27105524;
 padding:8px 11px;color:#453361;font-size:12px;line-height:1.4;text-align:left}
.dock:is(.dragging,[data-panel],[data-alert])~.td-peek{visibility:hidden}
.td-peek-top,.td-peek-next{display:flex;align-items:baseline;gap:6px}
.td-peek-top{color:#633cad;font-weight:650}
.td-peek-top span,.td-peek-next span{flex:none;font-size:11px;color:#776397;font-weight:500}
.td-peek-top span{margin-left:auto}
.td-peek-top b{font-size:14px}
.td-peek-track{height:4px;border-radius:5px;background:#e8dff6;overflow:hidden;margin:4px 0 6px}
.td-peek-track i{display:block;height:100%;border-radius:inherit;background:linear-gradient(90deg,#9667d9,#6740b4)}
.td-peek-next b{font-weight:550;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
`;

function xiTodayPeek({dock,controls,blocked,area,read}){
  const root=dock.getRootNode(),face=dock.querySelector('.portrait');
  const box=el('div','td-peek','',root);
  box.hidden=true;box.id='xi-today-peek';box.setAttribute('role','tooltip');
  const top=el('div','td-peek-top','今日完成率',box);
  const count=el('span','','',top),rate=el('b','','',top);
  const fill=el('i','','',el('div','td-peek-track','',box));
  const line=el('div','td-peek-next','',box);
  const label=el('span','','下一项',line),name=el('b','','',line);
  let timer=0,reading=0,check=0,priorTitle=null;
  const blockedNow=()=>document.hidden||root.host?.hidden||!dock.isConnected||
    dock.hasAttribute('data-alert')||dock.classList.contains('dragging')||controls.panel()||blocked();
  function clear(){
    clearTimeout(timer);timer=0;
    if(box.hidden)return;
    box.hidden=true;name.textContent='';
    if(face.getAttribute('aria-describedby')===box.id)face.removeAttribute('aria-describedby');
    if(priorTitle!==null&&!face.hasAttribute('title'))face.setAttribute('title',priorTitle);
    priorTitle=null;
  }
  function place(){
    const w=innerWidth,h=innerHeight,margin=8,gap=10;
    const pet=dock.getBoundingClientRect(),width=box.offsetWidth,height=box.offsetHeight;
    if(!pet.width||!width||!height||width<144)return clear();
    const left=dock.classList.contains('left');
    const obstacles=[...area(),pet].filter(r=>r?.width&&r.height);
    let ceiling=pet.top;
    for(const node of root.querySelectorAll('.bubble,.bubble-handle,.recap,.size,.shortcuts,.restart-quick,.preheat-quick,.look-pal,.task-progress,.quota-detail')){
      if(node.hidden)continue;
      const r=node.getBoundingClientRect();
      if(!r.width||!r.height)continue;
      obstacles.push(r);
      if(node.matches('.bubble,.task-progress'))ceiling=Math.min(ceiling,r.top);
    }
    const align=Math.max(margin,Math.min(w-width-margin,left?pet.left:pet.right-width));
    const side=left?pet.right+gap:pet.left-width-gap;
    const spots=[[align,pet.top-height-16],[side,pet.top+6],[side,pet.bottom-height],
      [align,ceiling-height-gap],[align,pet.bottom+gap]];
    // Allow for a rail taller than the dragon, and for changing composer height.
    for(const r of obstacles)spots.push([align,r.top-height-gap],[side,r.top-height-gap]);
    for(const [x,y] of spots){
      if(x<margin||y<margin||x+width>w-margin||y+height>h-margin)continue;
      if(obstacles.some(r=>x<r.right+4&&x+width>r.left-4&&y<r.bottom+4&&y+height>r.top-4))continue;
      box.style.left=Math.round(x)+'px';box.style.top=Math.round(y)+'px';
      return;
    }
    clear();
  }
  function update(now){
    let data;
    try{data=read()}catch{return clear()}
    if(!data?.total||!Number.isFinite(data.percent))return clear();
    reading=now+10000;check=now+250;
    count.textContent=data.done+' / '+data.total;
    rate.textContent=data.percent+'%';fill.style.width=rate.textContent;
    label.hidden=!data.next;
    name.textContent=data.next?.name||'今天的任务已全部完成';
    if(box.hidden){
      // Avoid painting the host's native tooltip above the task name.
      priorTitle=face.getAttribute('title');face.removeAttribute('title');
      if(!face.hasAttribute('aria-describedby'))face.setAttribute('aria-describedby',box.id);
      box.hidden=false;
    }
    place();
  }
  function enter(e){
    if(e.pointerType!=='mouse'||e.buttons||timer||!box.hidden||blockedNow())return;
    timer=setTimeout(()=>{
      timer=0;
      if(!blockedNow()&&face.matches(':hover'))update(Date.now());
    },240);
  }
  function tick(){
    if(box.hidden)return;
    if(blockedNow()||!face.matches(':hover'))return clear();
    const now=Date.now();
    if(now>=reading||reading-now>10000)update(now);
    else if(now>=check){check=now+250;place()}
  }
  const bindings=[
    [face,'pointerenter',enter],[face,'pointerleave',clear],[face,'pointercancel',clear],
    [face,'pointerdown',clear],[window,'blur',clear],[window,'resize',clear],
    [document,'visibilitychange',clear],[document,'keydown',clear],[document,'dragover',clear]
  ];
  for(const [node,type,fn] of bindings)node.addEventListener(type,fn,true);
  return {tick,dispose(){
    clear();box.remove();
    for(const [node,type,fn] of bindings)node.removeEventListener(type,fn,true);
  }};
}
