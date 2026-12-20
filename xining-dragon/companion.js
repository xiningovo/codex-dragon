// Page companion. Shares the calendar summary and the selected chat's lifecycle markers.
const xiCompanionCSS=`
:host{position:fixed;inset:0;display:block;pointer-events:none!important;
 font:12px/1.3 "Segoe UI","Microsoft YaHei UI",sans-serif;color:#382e58;font-variant-numeric:tabular-nums}
:host([hidden]),[hidden]{display:none!important}
*{box-sizing:border-box}
.dock{position:absolute;bottom:5px;right:12px;width:var(--pet,110px);height:var(--pet,110px);pointer-events:none;user-select:none}
button{appearance:none;font:inherit;text-align:inherit;cursor:pointer;color:inherit;padding:0;border:none;background:none;
 pointer-events:auto;-webkit-app-region:no-drag;outline-offset:3px}
button:focus-visible{outline:2px solid #a491f0}
.portrait{position:absolute;inset:0;display:flex;align-items:end;justify-content:center;cursor:grab;touch-action:none;border-radius:43%}
.portrait:active{cursor:grabbing}
img{display:block;width:100%;height:100%;object-fit:contain;object-position:center bottom;pointer-events:none;
 filter:drop-shadow(0 2px 3px #170e3844);transform-origin:bottom center;transition:transform .2s ease}
.left img{scale:-1 1}
.portrait:hover img{transform:translateY(-2px) rotate(-3deg)}
.portrait:active img{transform:scale(.95,.9)}
.bubble{position:absolute;bottom:calc(100% + 14px);right:0;width:150px;padding:7px 9px 6px;pointer-events:auto;border-radius:21px;
 background:linear-gradient(145deg,#fff 15%,#f4f0ff 88%);border:1.5px solid #c0b4ed;
 box-shadow:0 4px 16px #130f3929,0 0 0 1px #261b4829;text-align:center}
.left .bubble{right:auto;left:0}
.bubble:after,.bubble:before{content:"";position:absolute;background:#f6f2ff;border:1px solid #b5a5ea;border-radius:50%;pointer-events:none}
.bubble:before{bottom:-9px;left:57%;width:10px;height:7px;transform:rotate(-14deg)}
.bubble:after{bottom:-16px;left:52%;width:5px;height:4px}
.left .bubble:before{left:34%}.left .bubble:after{left:43%}
.bubble button:hover,.quota-detail button:hover{background:#8970c91a}
.bubble button{border-radius:8px;outline-offset:0}
.refresh{position:absolute;top:4px;right:6px;width:22px;height:22px;font-size:15px;line-height:20px;color:#7153b7}
.refresh:active{transform:rotate(60deg)}
.heading{display:flex;align-items:center;gap:5px;justify-content:center;font-size:11px;color:#69559d;font-weight:650}
.heading:before{content:"";display:block;height:6px;width:6px;border-radius:50%;background:#9374da;box-shadow:0 0 0 2px #e5defa}
[data-wait] .heading:before{background:#d69539;box-shadow:0 0 0 2px #faecd5}
.numbers{display:grid;grid-template-columns:1fr 1fr;margin:6px -4px 5px}
.value{padding:2px 4px 4px;font-size:10.5px;color:#776c91}
.value+.value{border-left:1px solid #dfd9ef}
strong{display:block;font-size:17px;letter-spacing:-.4px;font-weight:740;line-height:1.15;color:#59438e;margin-bottom:2px}
strong[data-small]{font-size:13px;line-height:19.5px}
strong[data-low]{color:#ae5227}
.allow-track{display:block;height:4px;border-radius:9px;background:#ded8ef;margin:4px 5px 0;overflow:hidden}
.allow-track i{display:block;height:100%;border-radius:9px;background:#8867d3}
[data-level=low] i{background:#d48a22}
[data-level=urgent] i{background:#d34f67}
[data-level=urgent] strong{color:#b03150}
.quota-detail .quota-block{padding:7px 8px;margin-top:6px;border-radius:9px;background:#ece7fa66}
.quota-detail .quota-block[data-selected]{background:#eae2ff;box-shadow:inset 0 0 0 1px #cebef6}
.quota-detail .quota-block b{color:#60419b}
.quota-detail .quota-block small{display:block;color:#6c6080;font-size:10.5px;line-height:15px}
.quota-detail .clock{margin:4px 0 2px;font-size:12px;font-weight:600}
.quota-detail button{border-radius:6px;padding:1px 7px;font-size:16px;color:#665184}
.quota-detail .missing-help{margin:7px 0 0;color:#65459b;line-height:17px}
.today{width:100%;text-align:center;padding:5px 0 2px;border-top:1px solid #dfd9ef;font-size:11px;color:#6c5b8e;white-space:nowrap}
.today b{font-size:12px;font-weight:680;color:#574788}
.size{position:absolute;right:-3px;top:1px;border-radius:9px;width:21px;height:21px;font-size:14px;
 text-align:center;color:#f2ecff;background:#63548a;opacity:0;pointer-events:none;box-shadow:0 1px 4px #08172844}
.left .size{right:auto;left:-3px}
.dock:hover .size,.dock:focus-within .size{opacity:1;pointer-events:auto}
.dragging button:not(.portrait){visibility:hidden}
@media(prefers-reduced-motion:reduce){img{transition:none}.portrait:hover img,.portrait:active img{transform:none}}
`;
function xiQuotaRows(limits,now){
  // Do not label a different period as a 5-hour or 7-day allowance.
  return [300,10080].map(minutes=>{
    const r=limits?.find(x=>x?.[1]===minutes);
    if(!r||!Number.isFinite(r[2])||!Number.isFinite(Date.parse(r[0])))return null;
    const reset=Number.isFinite(r[3])&&r[3]>0?r[3]*1000:null;
    const stale=reset?reset<=now:now-Date.parse(r[0])>=minutes*60000;
    const n=Math.max(0,Math.min(100,100-r[2]));
    return {left:stale?null:Number(n.toFixed(1)),precise:stale?null:Number(n.toFixed(4)),reset,at:Date.parse(r[0])};
  });
}
function xiCompanion(ctx,container,refresh){
  const key='companion-layout-v1';
  const clamp=(x,a,b)=>Math.min(Math.max(x,a),Math.max(a,b));
  let prefs;
  try{prefs=ctx.storage?.get(key)}catch{}
  const normalized=prefs=>({side:prefs?.side==='left'?'left':'right',
    y:Number.isFinite(prefs?.y)?clamp(prefs.y,0,1):1,
    size:Number.isInteger(prefs?.size)?clamp(prefs.size,56,240):110,collapsed:prefs?.collapsed===true});
  const options=normalized(prefs);
  const save=()=>{try{ctx.storage?.set(key,{...options});prefs={...options}}catch{}};
  function inherit(prior){
    if(prefs||!prior||drag||disposed)return;
    Object.assign(options,normalized(prior));
    save();layout();
    if(prefs)ctx.backend?.call('rendered',{view:'layout',width:options.size,height:options.size}).catch(()=>{});
  }
  const host=el('div','xi-companion','',container);
  host.setAttribute('data-codex-plus-ext','xining-dragon');
  host.style.setProperty('pointer-events','none','important');host.hidden=true;
  const root=host.attachShadow({mode:'open'});
  el('style','',xiCompanionCSS+xiDragonCss+xiControlsCss+xiAssistCss,root);
  const dock=el('div','dock','',root);
  const button=(name,label)=>{
    const b=el('button',name,'',dock);b.type='button';b.setAttribute('aria-label',label);return b;
  };
  const face=button('portrait','小白龙，展开或收起用量气泡');
  face.title='小白龙 · 单击收起或展开 · 拖到两侧吸附 · 右键复位';
  const photo=el('img','','',face);
  photo.alt='';photo.draggable=false;photo.decoding='async';
  const bubble=el('div','bubble','',dock);
  bubble.setAttribute('role','group');
  el('div','heading','Codex 剩余额度',bubble);
  const reload=el('button','refresh','↻',bubble);
  reload.type='button';reload.title='刷新本机快照与今日用量';reload.setAttribute('aria-label',reload.title);
  const numbers=el('div','numbers','',bubble);
  const labels=['5 小时','每周'];
  const amounts=labels.map((label,index)=>{
    const cell=el('button','value','',numbers);
    cell.type='button';cell.onclick=()=>showQuota(index);
    const amount=el('strong','','—',cell);
    el('span','',label,cell);
    el('i','','',el('span','allow-track','',cell));
    return amount;
  });
  const daily=el('button','today','',bubble);
  daily.type='button';daily.setAttribute('aria-haspopup','dialog');
  el('span','','今日 ',daily);
  const today=el('b','','—',daily);
  el('span','',' Token  ›',daily);
  const size=button('size','小白龙设置、用量和更新日志');
  size.textContent='⚙︎';size.title='小白龙设置、检查更新和更新日志';
  const motion=xiDragon(ctx,dock,face,photo,button,check);
  const quota=el('section','quota-detail','',dock);
  quota.hidden=true;quota.setAttribute('aria-label','额度详情');
  const heading=el('div','widgetrow','',quota);
  el('h4','','✦  额度详情',heading);
  const hide=el('button','','×',heading);
  hide.type='button';hide.setAttribute('aria-label','关闭额度详情');
  const blocks=labels.map(label=>{
    const block=el('div','quota-block','',quota);
    const top=el('div','widgetrow','',block);
    el('span','',label,top);
    return {block,left:el('b','','',top),clock:el('div','clock','',block),
      reset:el('small','','',block),at:el('small','','',block)};
  });
  const hint=el('div','missing-help','请启用或更新「用量统计」插件，查看今日明细。',quota);
  let ticker=null,trigger=null,quotaThread;
  function blocked(){
    if(!quota.hidden)return true;
    try{return !!ctx.get?.('xiningUsageDetailsV1')?.isOpen?.()}catch{return false}
  }
  const controls=xiControls(ctx,dock,size,options,layout,save,blocked,
    key=>{if(assist.prefs.updates)motion.updateAction?.(key)});
  const assist=xiAssistant(ctx,dock,motion,controls,layout,blocked);
  let limits=[],todayTokens=null,date='',received=0,source=null,anchor=null,drag=null,nextCheck=0,
    disposed=false,verified=false,frame=0,showing=false,clickAfterDrag=false,lastRequest=0;
  function stamp(ms){
    return new Date(ms).toLocaleString('zh-CN',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'});
  }
  function render(){
    const now=Date.now(), rows=xiQuotaRows(limits,now);
    const midnight=new Date(now);midnight.setHours(24,0,0,0);
    nextCheck=Math.min(now+91000,midnight.getTime(),...rows.map(r=>r?.reset).filter(n=>n>now));
    assist.quota(rows);
    const details=['Codex 本机额度快照'];
    rows.forEach((r,i)=>{
      const n=r?.left;
      const label=n!=null?n+'%':r?'待更新':'—';
      const node=amounts[i];
      if(node.textContent!==label)node.textContent=label;
      node.toggleAttribute('data-small',label.length>4||label==='待更新');
      node.toggleAttribute('data-low',n!=null&&n<=20);
      const cell=node.parentElement;
      cell.dataset.level=n==null?'missing':n<=10?'urgent':n<=20?'low':'normal';
      cell.querySelector('i').style.width=(n||0)+'%';
      cell.title=labels[i]+'剩余 '+(r?.precise!=null?r.precise+'%':label)+(r?.reset?' · '+stamp(r.reset)+' 重置':'')+(r?' · 快照 '+stamp(r.at):'')+' · 点击查看详情';
      details.push(labels[i]+'剩余 '+label+(r?.reset?' · '+stamp(r.reset)+' 重置':''));
    });
    const latest=rows.find(Boolean);
    if(latest)details.push('额度记录于 '+stamp(latest.at));
    const n=day(new Date(now))===date?todayTokens:null;
    const tokenLabel=n==null?'—':dailyNumber.format(n);
    if(today.textContent!==tokenLabel)today.textContent=tokenLabel;
    const stale=now-received>90000;
    details.push('本机今日 '+exact(n)+' Token'+(n!=null?' · '+stamp(received)+' 汇总':''));
    const wait=stale||rows.some(r=>r?.left==null);
    bubble.toggleAttribute('data-wait',wait);
    daily.title=details.at(-1)+' · 点击查看今日明细';
    details.push('点击额度查看详情，点击 ↻ 刷新');
    if(!quota.hidden)paintQuota(rows,now);
    bubble.title=details.join('\n');bubble.setAttribute('aria-label',details.join('，'));
  }
  function update(data){
    if(disposed||!data||data===source)return;
    source=data;
    received=data.at||Date.now();
    date=day(new Date(received));todayTokens=Number.isSafeInteger(data.today)?data.today:null;
    limits=data.limits||[];
    render();check();
  }
  // Layout once per changed anchor or resize. The whole overlay remains click-through.
  let bounds=null,nextProbe=0,editorPlacement=null;
  function dashboard(){
    if(anchor?.getAttribute?.('data-composer-placement')!=='home')return null;
    const panels=document.querySelectorAll('.xining-usage[data-codex-plus-ext="xining-usage"]');
    for(const n of panels){
      const b=n.shadowRoot?.querySelector('.frame article')?.getBoundingClientRect?.();
      if(b?.width>0&&b.height>0&&b.bottom>0)return b;
    }
    return null;
  }
  const placement=(r,b)=>[r?.left,r?.top,r?.right,b?.left,b?.right,b?.top,b?.bottom].map(n=>Math.round(n||0)).join('/');
  function layout(){
    if(disposed||drag)return;
    const w=window.innerWidth||globalThis.innerWidth,h=window.innerHeight||globalThis.innerHeight;
    const rect=anchor?.getBoundingClientRect?.();
    if(!rect||rect.width<=0||rect.height<=0||!anchor?.isConnected||w<192||h<155){
      if(!quota.hidden)hideQuota(false);
      showing=false;host.hidden=true;motion.show(false);return;
    }
    const left=options.side==='left',margin=12;
    const gap=left?rect.left:w-rect.right;
    if(controls.panel()&&!quota.hidden)hideQuota(false);
    const panel=controls.panel()||(!quota.hidden?'quota':assist.visible()?'alert':'');
    if(panel!=='alert')dock.querySelector('.assist-alert').hidden=true;
    let pet=clamp(options.size,56,Math.min(240,h-74,w-28));
    let bottom=h-5;
    // Keep the send button accessible even with a narrow chat or an open side panel.
    const reading=panel==='history'||panel==='update';
    const editing=panel==='size'||panel==='history';
    const panelWidth=editing?348:reading?336:panel?220:options.collapsed?0:150;
    // Keep the editor's footprint independent of the slider value, including
    // at mouse-up and when switching between a tab and its version history.
    const maxPet=Math.min(240,w-28);
    const fitsBeside=w>=panelWidth+maxPet+2*margin+14;
    let panelBottom=bottom;
    if(gap<(editing&&fitsBeside?panelWidth+maxPet+12:Math.max(pet,panelWidth))+margin+4 && rect.bottom>h-300){
      const top=anchor.closest('[data-codex-composer-root]')?.getBoundingClientRect?.().top;
      panelBottom=Math.max(106,Math.min(bottom,top>50?top-9:rect.top-144));
      if(!editing||gap<maxPet+margin+4)bottom=panelBottom;
    }
    // A growing composer must not move the editor under the pointer. Re-evaluate
    // on the next open, window resize or change of dock side.
    if(!editing)editorPlacement=null;
    else if(editorPlacement?.w===w&&editorPlacement.h===h&&editorPlacement.left===left){
      ({bottom,panelBottom}=editorPlacement);
    }else{
      // Even with a very tall draft, leave the header, tabs and a usable
      // scrolling area in view. In a very short window the editor takes priority.
      const floor=clamp(h-220,clamp(h-71,150,240),540);
      panelBottom=Math.max(panelBottom,floor);
      bottom=Math.max(bottom,Math.min(h-5,floor+66));
      editorPlacement={w,h,left,bottom,panelBottom};
    }
    // Protect all calendar cells. On a narrow home surface, rest above the card.
    const card=dashboard(),sideSpace=card?(left?card.left:w-card.right):w;
    if(!panel&&card&&sideSpace<Math.max(pet,panelWidth)+margin+4&&bottom>card.top){
      bottom=Math.min(bottom,Math.max(60,card.top-8));
    }
    // On a short wide window there is more space beside the pet than above it.
    // Use the same position for every settings tab and its release history.
    const beside=editing&&fitsBeside&&Math.min(bottom-maxPet,panelBottom)<550;
    const reserve=Math.min(bottom-56,Math.max(clamp(Math.floor(bottom*.74),250,462),bottom-maxPet));
    const clearance=beside?32:editing?reserve:
      reading?Math.min(424,Math.max(180,bottom-pet)):panel==='quota'?(hint.hidden?279:315):panel?215:45;
    if(panel)bottom=Math.min(h-5,Math.max(bottom,clearance+56));
    pet=Math.min(pet,Math.max(56,bottom-clearance));
    const expanded=!panel&&!options.collapsed&&bottom>=pet+161;
    const min=Math.min(bottom-pet,expanded?159:clearance),max=bottom-pet;
    const reach=Math.max(pet,panelWidth);
    const fits=!card||(left?rect.left+10+reach<card.left-4:rect.right-10-reach>card.right+4);
    const edge=assist.prefs.edge&&!panel&&rect.top>pet+175&&fits;
    bounds={min,max,pet,w,margin,hadCard:!!card,placement:placement(rect,card)};
    const y=edge?Math.round(rect.top-pet+3):Math.round(min+options.y*(max-min));
    dock.style.setProperty('--pet',pet+'px');
    const panelEdge=beside?panelBottom:editing?Math.max(150,Math.min(reserve-10,panelBottom)):y-10;
    dock.classList.toggle('settings-beside',beside);
    dock.style.setProperty('--settings-lift',(y-panelEdge)+'px');
    dock.style.setProperty('--panel-room',Math.max(68,panelEdge-32)+'px');
    dock.style.left=left?margin+'px':'auto';
    dock.style.right=left?'auto':margin+'px';
    if(edge){
      dock.style.left=clamp(left?rect.left+10:rect.right-pet-10,margin,w-pet-margin)+'px';dock.style.right='auto';
    }
    dock.classList.toggle('perched',edge);
    motion.perch?.(edge);
    dock.style.top=y+'px';
    dock.style.bottom='auto';
    dock.classList.toggle('left',left);
    bubble.hidden=!expanded;
    face.setAttribute('aria-expanded',String(expanded));
    host.hidden=false;showing=true;motion.show(true);
    check();
    controls.checkUpdate();
  }
  function later(){
    if(disposed||frame)return;
    if(typeof requestAnimationFrame!=='function'){layout();return}
    frame=requestAnimationFrame(()=>{frame=0;layout()});
  }
  let checking=false;
  function check(){
    if(!showing||disposed||verified||checking||document.hidden||bubble.hidden||
       (motion.surface()===photo&&!photo.naturalWidth)||!source?.activityUntil||typeof requestAnimationFrame!=='function')return;
    checking=true;
    requestAnimationFrame(()=>requestAnimationFrame(()=>{
      checking=false;
      if(disposed||!showing||!host.isConnected||document.hidden||bubble.hidden||drag)return;
      const visible=n=>{
        const b=n.getBoundingClientRect();
        return b.width>1&&b.height>1&&b.left>=0&&b.top>=0&&
          b.bottom<=innerHeight+1&&b.right<=innerWidth+1&&
          (!n.checkVisibility||n.checkVisibility({opacityProperty:true,visibilityProperty:true}));
      };
      const surface=motion.surface();
      if(!visible(surface)||!visible(bubble))return;
      const rect=surface.getBoundingClientRect(),b=bubble.getBoundingClientRect();
      const quotaRows=xiQuotaRows(limits,Date.now()).filter(r=>r?.left!=null).length;
      verified=true;
      ctx.backend.call('rendered',{view:'companion',width:Math.round(rect.width),height:Math.round(rect.height),
        bubbleWidth:Math.round(b.width),bubbleHeight:Math.round(b.height),
        quotaRows,hasToday:today.textContent!=='—'}).then(ok=>{if(!ok)verified=false}).catch(()=>{verified=false});
    }));
  }
  const resize=typeof ResizeObserver==='function'?new ResizeObserver(later):null;
  function follow(node){
    if(node&&Date.now()>=nextCheck)render();
    if(node===anchor){
      if(showing&&!drag){
        controls.checkUpdate();assist.tick();
        if(Date.now()>=nextProbe&&bounds&&(assist.prefs.edge||bounds.hadCard||anchor.getAttribute?.('data-composer-placement')==='home')){
          nextProbe=Date.now()+140;
          if(placement(anchor.getBoundingClientRect(),dashboard())!==bounds.placement)later();
        }
      }
      return
    }
    resize?.disconnect();
    anchor=node;
    if(!quota.hidden)hideQuota(false);
    if(!node){showing=false;host.hidden=true;motion.show(false);drag=null;dock.classList.remove('dragging');return}
    resize?.observe(node);
    const composer=node.closest('[data-codex-composer-root]');
    if(composer)resize?.observe(composer);
    later();
  }
  function change(patch){
    Object.assign(options,patch);save();layout();
  }
  const reset=()=>{hideQuota(false);assist.unpin();controls.close();change({side:'right',size:110,collapsed:false,y:1})};
  face.oncontextmenu=e=>{e.preventDefault();reset()};
  face.onclick=e=>{
    if(clickAfterDrag&&e.detail){clickAfterDrag=false;return}
    if(!quota.hidden){hideQuota();return}
    if(controls.panel()){controls.close();return}
    if(assist.visible()){assist.dismiss();return}
    if(e.detail&&assist.prefs.interact)motion.react?.('poke');
    change({collapsed:!options.collapsed});
  };
  face.onkeydown=e=>{
    if(e.key==='Escape'){change({collapsed:true});return}
    if(e.key==='Home'){e.preventDefault();reset();return}
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
      e.preventDefault();change({side:e.key==='ArrowLeft'?'left':'right'});
    }else if(e.key==='ArrowUp'||e.key==='ArrowDown'){
      e.preventDefault();change({y:clamp(options.y+(e.key==='ArrowUp'?-.06:.06),0,1)});
    }
  };
  face.onpointerdown=e=>{
    if(e.button!==0||drag||!bounds)return;
    const box=face.getBoundingClientRect();
    clickAfterDrag=false;
    face.setPointerCapture?.(e.pointerId);
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,left:box.left,top:box.top};
  };
  face.onpointermove=e=>{
    if(!drag&&assist.prefs.interact&&e.buttons===0){
      const r=face.getBoundingClientRect();
      if(e.clientY-r.top<r.height*.4&&Math.abs(e.movementX)>1)motion.react?.('pat');
    }
    if(!drag||e.pointerId!==drag.id)return;
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
    if(!clickAfterDrag&&Math.hypot(dx,dy)<5)return;
    const {min,max,w,pet}=bounds;
    if(!clickAfterDrag&&assist.prefs.interact)motion.react?.('carry');
    clickAfterDrag=true;
    dock.classList.add('dragging');
    dock.style.right='auto';
    dock.style.left=clamp(drag.left+dx,0,w-pet)+'px';
    dock.style.top=clamp(drag.top+dy,min,max)+'px';
  };
  function finish(e,commit){
    if(!drag||e.pointerId!==drag.id)return;
    const {w,min,max}=bounds;
    const y=clamp((drag.top+e.clientY-drag.y-min)/Math.max(1,max-min),0,1);
    drag=null;dock.classList.remove('dragging');
    if(commit&&clickAfterDrag){assist.unpin();change({side:e.clientX<w/2?'left':'right',y})}
    else layout();
  }
  face.onpointerup=e=>finish(e,true);
  face.onpointercancel=face.onlostpointercapture=e=>finish(e,false);
  function paintQuota(rows,now){
    rows.forEach((r,i)=>{
      const b=blocks[i];
      b.left.textContent=r?.left!=null?r.left+'%':'—';
      b.at.textContent=r?'快照 '+stamp(r.at):'暂无本机额度记录';
      b.reset.textContent=r?.reset?'重置 '+stamp(r.reset):'未记录重置时间';
      if(!r||r.left==null){b.clock.textContent=r?'等待新快照':'暂无快照';return}
      if(!r.reset){b.clock.textContent='暂无倒计时';return}
      const s=Math.ceil((r.reset-now)/1000),days=Math.floor(s/86400);
      const time=[Math.floor(s/3600)%24,Math.floor(s/60)%60,s%60].map(x=>String(x).padStart(2,'0')).join(':');
      b.clock.textContent='距重置 '+(days?days+' 天 ':'')+time;
    });
  }
  function stopClock(){clearInterval(ticker);ticker=null}
  function startClock(){
    stopClock();
    if(!quota.hidden&&!document.hidden)ticker=setInterval(()=>{
      if(disposed||quota.hidden||document.hidden||host.hidden||!host.isConnected){stopClock();return}
      const now=Date.now();
      if(now>=nextCheck)render();else paintQuota(xiQuotaRows(limits,now),now);
    },1000);
  }
  function hideQuota(restore=true){
    stopClock();quota.hidden=true;
    if(restore){layout();trigger?.focus?.({preventScroll:true})}
  }
  function showQuota(index){
    trigger=index<0?daily:amounts[index].parentElement;
    hint.hidden=index>=0;
    blocks.forEach(({block},i)=>block.toggleAttribute('data-selected',i===index));
    quota.hidden=false;render();layout();quota.scrollTop=0;startClock();
    hide.focus?.({preventScroll:true});
    if(typeof requestAnimationFrame==='function')requestAnimationFrame(()=>requestAnimationFrame(()=>{
      if(disposed||quota.hidden||document.hidden||!quota.isConnected||host.hidden)return;
      const b=quota.getBoundingClientRect();
      if(b.width&&b.height&&b.left>=0&&b.top>=0&&b.right<=innerWidth+1&&b.bottom<=innerHeight+1)
        ctx.backend?.call('rendered',{view:'quota-detail',width:Math.round(b.width),height:Math.round(b.height)}).catch(()=>{});
    }));
  }
  hide.onclick=()=>hideQuota();
  dock.addEventListener('keydown',e=>{
    if(!quota.hidden&&e.key==='Escape'){e.preventDefault();e.stopPropagation();hideQuota()}
  },true);
  daily.onclick=()=>{
    try{if(ctx.get?.('xiningUsageDetailsV1')?.openToday?.())return}catch{}
    showQuota(-1);
  };
  reload.onclick=()=>{
    if(Date.now()-lastRequest<1200)return;
    lastRequest=Date.now();render();refresh();
  };
  // No document-wide pointer listeners, cursor tracking, or independent polling.
  bubble.onmouseenter=render;
  photo.onload=check;
  photo.onerror=()=>{photo.hidden=true;el('span','','✦',face)};
  const url=ctx.asset?.('assets/companion.webp');
  if(url)photo.src=url;else photo.onerror();
  window.addEventListener('resize',later);
  const wake=()=>{if(document.hidden)stopClock();else{render();later();startClock()}};
  document.addEventListener('visibilitychange',wake);
  return {host,follow,update,inherit,assist,track(id,data,waiting){
    if(!quota.hidden&&quotaThread!==id){hideQuota(false);layout()}
    quotaThread=id;
    const transition=motion.sync(id,data,waiting);
    if(transition==='complete')motion.burst?.();
    controls.sync(id,data,transition);assist.track(id,data,waiting,transition);
  },dispose(){
    disposed=true;stopClock();resize?.disconnect();assist.dispose();motion.dispose();controls.dispose();
    if(frame&&typeof cancelAnimationFrame==='function')cancelAnimationFrame(frame);
    window.removeEventListener('resize',later);
    document.removeEventListener('visibilitychange',wake);
    photo.onload=photo.onerror=null;
    host.remove();
  }};
}
