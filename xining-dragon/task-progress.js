// A sibling of the dock keeps progress updates independent of shortcut layout and hover.
const xiTaskProgressCss=`
.task-progress{
 --ink:#6041a2;--accent:#794ec3;--soft:#ece5fc;--edge:#d7c6f6;
 position:absolute;z-index:2;overflow:hidden;border-radius:15px;color:#372557;
 border:1px solid var(--edge);background:linear-gradient(135deg,#fff 30%,#faf8ff);
 box-shadow:0 4px 15px #22183b29,0 1px 3px #31275012;user-select:none;
 font:12px/1.35 "Segoe UI","Microsoft YaHei UI",sans-serif;font-variant-numeric:tabular-nums;
 -webkit-app-region:no-drag;white-space:nowrap}
.task-progress[data-state=waiting]{--ink:#8a460d;--accent:#da811c;--soft:#feedd2;--edge:#f0cb8e;background:#fffaf2}
.task-progress[data-state=complete]{--ink:#116948;--accent:#269566;--soft:#d9f1e7;--edge:#a7dbc8;background:#f7fffb}
.task-progress[data-state=interrupted]{--ink:#a33451;--accent:#cc4460;--soft:#fce3ea;--edge:#f2baca;background:#fff9fa}
.task-progress button{touch-action:manipulation;outline-offset:-3px}
.tp-body{display:flex;flex-direction:column;justify-content:center;gap:7px;width:100%;height:100%;padding:9px 12px;
 border-radius:inherit;text-align:left}
.tp-body:hover{background:#62339209}
.tp-top,.tp-times{display:flex;align-items:center;gap:6px;width:100%;min-width:0}
.tp-top{color:var(--ink);font-weight:650}
.tp-top:before{content:"";width:7px;height:7px;border-radius:50%;background:var(--accent);box-shadow:0 0 0 3px var(--soft);margin:0 2px;flex:none}
.tp-caption{font-size:12px;overflow:hidden;text-overflow:ellipsis;min-width:0}
.tp-number{margin-left:auto;font-size:13px;letter-spacing:.1px;font-weight:700}
.tp-meter{display:block;width:100%;height:5px;background:var(--soft);border-radius:6px;overflow:hidden}
.tp-meter i{display:block;height:100%;border-radius:inherit;background:var(--accent)}
.tp-meter[data-busy] i{width:100%;background:repeating-linear-gradient(115deg,var(--accent) 0 5px,transparent 5px 9px);opacity:.38}
.tp-times{justify-content:space-between;font-size:11.5px;color:#665d78}
.tp-times b{color:var(--ink);font-weight:650}
.tp-next{position:absolute;top:3px;right:0;height:33px;width:52px;display:flex;align-items:center;justify-content:center;
 font-size:11.5px;font-weight:650;color:var(--ink);border-radius:11px}
.tp-next span{padding:3px 6px;border-radius:7px;background:var(--soft)}
.tp-next span:after{content:"›";margin-left:4px}
.tp-next:hover span,.tp-next:focus-visible span{background:var(--ink);color:white}
.task-progress[data-many] .tp-top{padding-right:45px}
.task-progress[data-small]{border-radius:12px}
.task-progress[data-small] .tp-body{gap:0;padding:0 11px 3px}
.task-progress[data-small] .tp-meter{position:absolute;bottom:0;left:0;height:3px}
.task-progress[data-small] .tp-times{display:none}
.task-progress[data-small] .tp-next{top:0;height:100%;padding-bottom:3px}
.task-progress[data-small] .tp-number{font-size:12px}
.task-progress[data-touch] .tp-next{min-height:40px}
.dock:has(.shortcut-peek:not([hidden]),.shortcut-editor:not([hidden]))~.task-progress,
.dock.dragging~.task-progress,.dock[data-panel]:not([data-panel=recap])~.task-progress{display:none}
.settings-page .tp-pref{margin:-4px 0 9px;padding:0 8px;gap:6px}
.tp-pref .pref-label{font-weight:600;color:#574376}
.task-progress[data-focus] .tp-body{padding-block:0}
.task-progress[data-focus] .tp-top{padding:0}
.task-progress[data-focus] .tp-top:before{display:none}
.task-progress[data-focus] .tp-number{order:-1;flex:none;margin:0;font-size:11px;padding:3px 7px;background:var(--soft);border-radius:7px}
.task-progress[data-attention]{--ink:#8f4812;--accent:#d88123;--soft:#ffedcf;--edge:#eec88a}
`;
function xiTaskProgress(dock,controls,prefs,area,blocked){
  const root=dock.getRootNode(),box=el('div','task-progress','',root);
  box.hidden=true;
  box.setAttribute('role','group');box.setAttribute('aria-label','实时任务进度');
  const body=el('button','tp-body','',box);
  body.type='button';body.setAttribute('aria-haspopup','dialog');
  const top=el('span','tp-top','',body);
  const caption=el('span','tp-caption','',top),number=el('b','tp-number','',top);
  const meter=el('span','tp-meter','',body),fill=el('i','','',meter);
  meter.setAttribute('aria-hidden','true');
  const times=el('span','tp-times','',body);
  const elapsed=el('span','','',times),remaining=el('b','','',times);
  const next=el('button','tp-next','',box),counter=el('span','','',next);
  next.type='button';next.hidden=true;
  let pinned='',shown='',lastCurrent='',available=[],latest=null,signature='',small=false;
  let open,change,priority,important='',liveCount=0;
  const bubble=dock.querySelector('.bubble');
  function reserve(room){
    const value=room?room+'px':'';
    if(bubble.style.getPropertyValue('--account-room')!==value)bubble.style.setProperty('--account-room',value);
    const height=room||parseFloat(dock.style.getPropertyValue('--account-room'));
    bubble.toggleAttribute('data-tight-stack',height>0&&height<208);
  }
  const labels={working:'执行中',waiting:'待确认',complete:'已完成',interrupted:'已中断'};
  const active=t=>t&&(t.state==='working'||t.state==='waiting');
  function hide(){
    if(!box.hidden)box.hidden=true;
    reserve(0);latest=null;signature='';
  }
  function target(current,tasks,now){
    if(!tasks.size&&!shown)return '';
    if(lastCurrent!==current){lastCurrent=current;pinned='';shown=''}
    const panel=controls.panel();
    if(prefs.progressMode==='off'||(panel&&panel!=='recap')||blocked()||root.host.hidden){
      hide();return '';
    }
    const running=[...tasks.keys()].filter(id=>active(tasks.get(id)));
    const compact=prefs.progressMode==='compact';
    liveCount=running.length;
    if(compact){
      pinned='';
      running.sort((a,b)=>priority(a,now)-priority(b,now)||Number(b===current)-Number(a===current));
    }
    const recent=tasks.get(shown);
    // Only linger for the task the user was following. Opening an old chat
    // must never replay its last completion as a new notification.
    const ending=recent&&!active(recent)&&now-recent.at<5000;
    if(!running.includes(pinned)&&!(ending&&pinned===shown))pinned='';
    const ids=new Set(running);
    if(ending)ids.add(shown);
    available=[...ids].sort((a,b)=>a===current?-1:b===current?1:a.localeCompare(b));
    const focus=(compact&&running[0])||pinned||(ids.has(current)?current:ids.has(shown)?shown:
      running.find(id=>tasks.get(id).state==='waiting')||running[0]||'');
    important=compact&&focus?(['待确认','可能停滞','已超时'][priority(focus,now)]||''):'';
    if(!focus&&latest)hide();
    if(shown!==focus){signature='';latest=null;shown=focus}
    return focus;
  }
  body.onclick=()=>{
    if(!shown||box.hidden||blocked())return;
    const id=shown;
    if(controls.panel()==='recap')controls.close();
    open(id,latest?.live);
  };
  next.onclick=()=>{
    if(available.length<2)return;
    pinned=available[(available.indexOf(shown)+1)%available.length];
    change();
  };
  function paint(){
    const {state,steps,done,pct,actions,used,leftText,hint,observed,title,live}=latest;
    const index=steps.indexOf('a'),background=shown!==lastCurrent;
    const status=latest.taskFailed?'执行失败':labels[state],known=!!steps,detail=index>=0&&live?'第 '+(index+1)+'/'+steps.length+' 步':
      known?done+'/'+steps.length+' 步':actions?actions+' 项活动':'';
    const task=background?'后台':'当前对话';
    const time=(observed?'观察 ':live?'已用 ':'用时 ')+used;
    const eta=state==='working'?(leftText.startsWith('约 ')?'还需'+leftText:leftText==='待估算'?'暂无估时':leftText):
      state==='waiting'?'估时暂停':leftText+' 结束';
    const compact=prefs.progressMode==='compact'&&live;
    const many=available.length>1&&!compact,pos=available.indexOf(shown)+1;
    const forecast=[latest.range?'预计完成 '+latest.range.clock:'',latest.confidence?'可信度 '+latest.confidence:''].filter(Boolean).join('，');
    const sig=[shown,small,state,status,detail,pct,time,eta,hint,forecast,background,title,available.length,pos,compact,liveCount,important].join('|');
    if(sig===signature)return;
    signature=sig;
    box.dataset.state=state;
    box.toggleAttribute('data-focus',compact);
    box.toggleAttribute('data-attention',compact&&!!important);
    box.toggleAttribute('data-many',many);box.toggleAttribute('data-small',small);
    next.hidden=!many;counter.textContent=pos+'/'+available.length;
    next.title='切换任务 · 当前第 '+pos+' 个，共 '+available.length+' 个';
    next.setAttribute('aria-label',next.title);
    const name=background?'后台'+(small?' ':' · '):'';
    caption.textContent=small?name+status:
      (background&&live&&state==='working'&&detail?'后台':name+status)+(detail?' · '+detail:'');
    number.textContent=known?pct+'%':small?(state==='working'&&leftText.startsWith('约 ')?leftText:used):'';
    fill.style.width=known?pct+'%':'';
    meter.toggleAttribute('data-busy',!known&&live);
    meter.hidden=compact||!known&&!live;
    if(compact){
      caption.textContent=(important?important+' · ':'')+(title||task);
      number.textContent=liveCount+' 项';
    }
    elapsed.textContent=time;remaining.textContent=eta;
    const desc=[background?task+' · '+title:task,status,detail,known?pct+'%':'',time,eta,forecast,hint].filter(Boolean).join('，');
    const action=live?'打开多任务看板':'查看任务时间树';
    body.title=desc+'\n点击'+action;
    body.setAttribute('aria-label',action+'，'+(compact?liveCount+' 项，'+caption.textContent:desc));
  }
  function position(){
    if(!latest){reserve(0);return}
    if(!area||root.host.hidden||blocked()||dock.hasAttribute('data-folded-pet')||dock.classList.contains('dragging')){
      box.hidden=true;reserve(0);return;
    }
    const vv=window.visualViewport,margin=10,pet=dock.getBoundingClientRect();
    const x0=(vv?.offsetLeft||0)+margin,y0=vv?.offsetTop||0;
    const x1=x0+Math.min(innerWidth,vv?.width||innerWidth)-2*margin;
    const y1=y0+Math.min(innerHeight,vv?.height||innerHeight)-margin;
    // The card can be beside, above or below the portrait. Reserve a row on
    // its free end only when the two cannot fit in neighbouring columns.
    const touch=matchMedia('(pointer: coarse)').matches;
    const space=parseFloat(dock.style.getPropertyValue('--account-room'))||0;
    const budget=space-(touch?52:46);
    const narrow=!bubble.hidden&&bubble.classList.contains('account-center')&&dock.hasAttribute('data-stack-progress')&&budget>=(touch?164:148);
    reserve(narrow?budget:0);
    const panel=!bubble.hidden?bubble.getBoundingClientRect():null;
    const obstacles=[...area(),pet].filter(r=>r?.width&&r?.height);
    let ceiling=pet.top,floor=pet.bottom;
    for(const node of root.querySelectorAll('.bubble,.recap,.size,.preheat-quick,.restart-quick,.shortcuts,.look-pal,.quota-detail,.bubble-handle')){
      if(node.hidden)continue;
      const r=node.getBoundingClientRect();
      if(r.width&&r.height){
        obstacles.push(r);
        if(node.matches('.bubble,.bubble-handle,.recap,.size')){
          ceiling=Math.min(ceiling,r.top);floor=Math.max(floor,r.bottom);
        }
      }
    }
    const left=dock.classList.contains('left');
    const formats=prefs.progressMode==='compact'?[true]:[false,true];
    for(const mini of formats){
      const width=Math.min(x1-x0,mini?(available.length>1?202:160):222);
      if(width<(mini?(available.length>1?178:138):215))continue;
      const height=mini?(touch?44:38):(touch?84:76);
      const aligned=Math.min(x1-width,Math.max(x0,left?pet.left:pet.right-width));
      const beside=left?pet.right+12:pet.left-width-12;
      const spots=[[aligned,ceiling-height-(mini&&narrow?8:12)],[beside,pet.top+12],
        [beside,pet.bottom-height-10],[aligned,pet.bottom+12],[aligned,floor+8]];
      if(panel){
        const px=Math.max(x0,Math.min(x1-width,left?panel.left:panel.right-width));
        const py=dock.hasAttribute('data-float-start')?panel.bottom+8:panel.top-height-8;
        if(narrow)spots.unshift([px,py]);
        else spots.push([px,py]);
        const outside=left?panel.right+12:panel.left-width-12;
        spots.push([outside,panel.bottom-height],[outside,panel.top]);
      }
      for(const [x,y] of spots){
        if(x<x0||x+width>x1||y<y0+(mini?32:36)||y+height>y1)continue;
        if(obstacles.some(r=>x<r.right+5&&x+width>r.left-5&&y<r.bottom+5&&y+height>r.top-5))continue;
        // The host's approval controls can lie outside the composer itself.
        const hit=[x+12,x+width/2,x+width-12].some(px=>[y+9,y+height/2,y+height-9].some(py=>
          document.elementsFromPoint(px,py).some(n=>n.closest('input,textarea,select,button,[role="button"],[role="dialog"],[data-codex-approval-surface],[contenteditable="true"]'))));
        if(hit)continue;
        small=mini;
        const css='left:'+Math.round(x)+'px;top:'+Math.round(y)+'px;width:'+width+'px;height:'+height+'px';
        if(box.getAttribute('style')!==css)box.setAttribute('style',css);
        box.toggleAttribute('data-touch',touch);
        paint();if(box.hidden)box.hidden=false;
        return;
      }
    }
    box.hidden=true;reserve(0);
  }
  return {target,position,hide,active:()=>!!latest,canRead:()=>!latest||!box.hidden,
    bind(show,refresh,rank){open=show;change=refresh;priority=rank},
    render(id,reading,name){
      if(id!==shown||!reading||!Object.hasOwn(labels,reading.state)){hide();return}
      latest={...reading,title:id!==lastCurrent||prefs.progressMode==='compact'?name(id):''};
      position();
    },
    dispose(){box.remove();latest=null}
  };
}
