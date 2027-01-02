// One picker follows the active page. Show the dressed character and its
// companion on separate layers so a preview never bakes in a second animal.
const xiPalChooserCss=`
.pal-picker{--pal-tone:#69469f;--pal-wash:#efe6ff;min-width:0;margin:0 0 8px;border:1px solid var(--line);
 border-radius:13px;background:linear-gradient(114deg,var(--pal-wash),#fffdff 82%);color:#46315e}
.pal-top{display:flex;align-items:center;padding:0 9px 0 0;gap:7px}
.pal-top .pal-open{flex:1;display:flex;align-items:center;gap:8px;min-width:0;min-height:54px;
 border-radius:11px;padding:3px 0 3px 7px;text-align:left;color:inherit;background:none}
.pal-portrait{width:72px;flex:none;height:48px;position:relative;display:block;pointer-events:none}
.pal-portrait canvas{position:absolute;bottom:0;filter:drop-shadow(0 2px 1px #51325d23);height:auto}
.pal-portrait .pal-human{width:67%;left:16%}
.pal-picker[data-present] .pal-human{left:0}
.pal-portrait .pal-friend{width:49%;right:0;bottom:4%;transform:scaleX(-1)}
.pal-title{display:block;flex:1;min-width:0}
.pal-title :is(b,small){display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pal-title b{font-size:12.5px;font-weight:650;line-height:1.6;color:var(--pal-tone)}
.pal-title small{font-size:11px;line-height:1.5;color:#655674}
.pal-change{display:flex;align-items:center;gap:6px;font-size:11px;line-height:1.5;color:#65488d;
 background:#fff;border:1px solid #e3d9f0;border-radius:99px;padding:5px 9px;white-space:nowrap}
.pal-open:hover .pal-change,.pal-open[aria-expanded=true] .pal-change{color:white;background:#7250ac;border-color:#7250ac}
.pal-change:after{content:"";width:5px;height:5px;border:solid currentColor;border-width:0 1.5px 1.5px 0;
 transform:translateY(-1px) rotate(45deg);margin-right:1px}
.pal-open[aria-expanded=true] .pal-change:after{transform:translateY(1px) rotate(225deg)}
.pal-open[aria-expanded=true] .pal-portrait{width:95px;height:64px}
.pal-picker .fox-choice{flex:none;min-height:38px;display:grid;place-items:center}
.pal-picker .fox-choice input[type=checkbox]:checked{background:var(--pal-tone)}
.pal-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:5px;padding:2px 7px 7px}
.pal-grid button{position:relative;min-width:0;text-align:center;color:#52396f;font-size:11px;font-weight:550;
 line-height:1.45;padding:3px 0 5px;border-radius:10px;border:1px solid #e4dbef;background:#ffffffdf}
.pal-grid canvas{width:min(46px,90%);height:auto;display:block;margin:0 auto 1px;pointer-events:none}
.pal-grid button:hover{color:var(--tone);border-color:var(--tone)}
.pal-grid button[aria-pressed=true]{background:var(--wash);color:var(--tone);border-color:var(--tone);box-shadow:inset 0 0 0 1px var(--tone)}
.pal-grid button[aria-pressed=true]:after{content:"✓";position:absolute;right:2px;top:2px;border-radius:50%;
 background:var(--tone);color:white;width:14px;height:14px;line-height:14px;font-size:10px;font-weight:700}
.pal-bottom{display:flex;align-items:center;justify-content:space-between;gap:5px;flex-wrap:wrap;padding:0 8px 7px}
.pal-bottom small{flex:1;min-width:66px;font-size:10.5px;line-height:1.4;color:#665675}
.pal-bottom button{min-height:28px;color:#614585;font-size:11px;background:#fff;border-radius:8px;border:1px solid #e0d7ec;padding:4px 8px}
.pal-bottom .pal-try{background:var(--pal-tone);color:white;border-color:var(--pal-tone);display:flex;align-items:center;gap:4px}
.pal-try:before{content:"";border:4px solid transparent;border-right-width:0;border-left:6px solid}
.pal-bottom button:hover{box-shadow:0 0 0 1px var(--pal-tone)}
@container settings-body (max-width:310px){
 .pal-top,.pal-top .pal-open{gap:5px}
 .pal-top{padding-right:6px}
 .pal-top .pal-open{padding-left:4px}
 .pal-portrait{width:57px;height:39px}
 .pal-open[aria-expanded=true] .pal-portrait{width:72px;height:49px}
 .pal-change{padding:4px 7px;gap:4px}
 .pal-title b{font-size:12px}
 .pal-grid{gap:4px;padding:1px 5px 6px}
 .pal-grid button{font-size:10.5px}
 .pal-bottom{padding:0 5px 5px}
 .pal-bottom button{padding-inline:6px}
}
@container settings-body (max-width:290px){
 .theater .pal-affinity{display:none}
 .pal-grid button{letter-spacing:0}
}
@container settings-body (max-width:258px){
 .pal-grid{grid-template-columns:repeat(3,minmax(0,1fr))}
 .theater .pal-change{font-size:0;gap:0;min-height:24px}
 .pal-title small{font-size:10px}
 .pal-bottom small{flex-basis:100%}
}
@media(pointer:coarse){
 .pal-bottom button,.pal-change{min-height:36px}
 .pal-grid button{min-height:52px}
}
`;
function xiPartnerBook(ctx){
  let book,settled=false;
  const pending=new Map();
  function ready(){
    settled=true;
    for(const render of pending.values())render();
    pending.clear();
  }
  function draw(canvas,key,fallback){
    const i=xiLookBook.findIndex(([id])=>id===key);
    if(i<0||!ctx?.asset)return;
    if(!book){
      const url=xiLookAsset(ctx,'partner-book');
      if(!url)return;
      book=document.createElement('img');book.decoding='async';
      book.onload=book.onerror=ready;
      xiLoadLook(book,url);
    }
    const paint=()=>{
      if(canvas.dataset.costume!==key)return;
      const image=book?.naturalWidth?book:fallback;
      if(!image?.naturalWidth)return;
      const w=image.naturalWidth/4,h=image.naturalHeight/xiLookRows;
      const pen=canvas.getContext('2d');
      if(!pen)return;
      pen.clearRect(0,0,canvas.width,canvas.height);
      pen.drawImage(image,i%4*w,Math.floor(i/4)*h,w,h,0,0,canvas.width,canvas.height);
    };
    canvas.dataset.costume=key;
    // Deferred local assets are complete with no src until the host answers.
    if(settled||book.complete&&book.naturalWidth)paint();
    else pending.set(canvas,paint);
  }
  return {draw};
}
function xiPartnerChooser({action,choose,cards,book,pal,look,actions}){
  const box=el('section','pal-picker','',look);
  box.setAttribute('aria-label','随行伙伴');
  const top=el('div','pal-top','',box);
  const expand=action(top,'pal-open','',()=>toggle(!expanded));
  expand.setAttribute('aria-controls','xi-pal-grid');
  const pose=el('span','pal-portrait','',expand);
  pose.setAttribute('aria-hidden','true');
  const human=el('canvas','pal-human','',pose),animal=el('canvas','pal-friend','',pose);
  human.width=human.height=160;
  const title=el('span','pal-title','',expand),label=el('b','','',title),summary=el('small','','',title);
  const change=el('span','pal-change','',expand);
  const row=el('label','pref-row fox-choice','',top);
  const enabled=el('input','','',row);
  enabled.type='checkbox';enabled.setAttribute('role','switch');
  const grid=el('div','pal-grid','',box);grid.id='xi-pal-grid';
  grid.setAttribute('role','group');grid.setAttribute('aria-label','选择伙伴');
  const bar=el('div','pal-bottom','',box);
  const hint=el('small','','',bar);hint.setAttribute('role','status');
  const off=action(bar,'pal-clear','不带伙伴',()=>{select('');expand.focus({preventScroll:true})});
  const play=action(bar,'pal-try','',()=>perform(true));
  const media=window.matchMedia?.('(prefers-reduced-motion: reduce)');
  let outfit='',key='',expanded=false,visible=false,interactive=false,paint,raf=0,hold=0;
  let lastArt='',lastPal='';
  const saved=new Map();
  function stop(){
    if(raf)cancelAnimationFrame(raf);
    clearTimeout(hold);raf=hold=0;
    animal.style.translate=animal.style.rotate='';
    delete animal.dataset.action;
  }
  function rest(){
    stop();
    if(visible&&key)paint?.('idle',0,'',0);
  }
  function perform(demo){
    if(!visible||!paint||!key||document.hidden)return;
    const p=xiPartners[key],ms=xiPalDuration[p.action];
    stop();
    if(demo){
      const result=pal?.trick?.();
      hint.textContent=result==='space'?'空间不足，仅在这里预览':result==='busy'?'伙伴正忙，仅在这里预览':
        media?.matches?'已减少动态效果':p.name+' · '+p.trick;
    }
    const restore=()=>{rest();caption()};
    animal.dataset.action=p.action;
    if(media?.matches){
      if(!demo){restore();return}
      paint('idle',1,p.action,.5);
      hold=setTimeout(restore,1400);return;
    }
    const start=performance.now();
    let previous=-100;
    const frame=now=>{
      if(!visible||document.hidden||media?.matches||box.closest('[hidden]')||now-start>=ms){restore();return}
      if(now-previous>=30){
        const t=Math.max(0,(now-start)/ms),a=t*Math.PI*2;
        paint('idle',t*ms/1000,p.action,t);
        if(key==='bamboo')animal.style.translate=(-20*Math.sin(Math.PI*t))+'% '+(-53*Math.sin(Math.PI*t))+'%';
        if(key==='honey')animal.style.translate=(18*Math.sin(a))+'% '+(-29*(1-Math.cos(a)))+'%';
        previous=now;
      }
      raf=requestAnimationFrame(frame);
    };
    frame(start);
  }
  function select(next){
    if(key===next)return;
    if(next)saved.set(outfit,next);
    choose(next);
    if(key&&expanded&&!media?.matches)perform(false);
  }
  function build(){
    if(grid.childElementCount)return;
    for(const [id,p] of Object.entries(xiPartners)){
      const b=action(grid,'','',()=>select(id));
      b.dataset.pal=id;b.title=p.name+' · '+p.trick;
      b.style.setProperty('--wash',p.wash);b.style.setProperty('--tone',p.tone);
      const icon=el('canvas','','',b);icon.setAttribute('aria-hidden','true');
      xiPalPainter(icon,id)?.('idle',0,'',0);
      el('span','',p.name,b);
    }
  }
  grid.onkeydown=e=>{
    const b=e.target.closest?.('[data-pal]');
    if(!b)return;
    const cols=getComputedStyle(grid).gridTemplateColumns.split(' ').length;
    const steps={ArrowRight:1,ArrowLeft:-1,ArrowUp:-cols,ArrowDown:cols};
    if(!Object.hasOwn(steps,e.key))return;
    const i=[...grid.children].indexOf(b)+steps[e.key];
    e.preventDefault();e.stopPropagation();
    grid.children[i]?.focus();
  };
  function caption(){
    hint.textContent=interactive&&key?'点伙伴也能表演':'每套衣服单独记住';
  }
  function render(){
    if(!outfit)return;
    const p=xiPartners[key],lookName=xiNewLooks[outfit].name;
    const candidate=key||saved.get(outfit)||xiPalKey(outfit);
    const button=expanded?'收起':key?'换伙伴':'选伙伴';
    expand.setAttribute('aria-expanded',String(expanded));
    expand.setAttribute('aria-label',button+' · '+lookName+' · '+(p?.name||'不带伙伴'));
    change.textContent=button;
    label.textContent=p?p.name:'随行伙伴';
    summary.textContent=lookName;
    el('span','pal-affinity',p?key===outfit?' · 专属':' · 混搭':' · 未选择',summary);
    box.dataset.selected=key;box.dataset.costume=outfit;
    box.toggleAttribute('data-present',!!p);
    box.style.setProperty('--pal-tone',p?.tone||'#674596');
    box.style.setProperty('--pal-wash',p?.wash||'#efe8ff');
    row.hidden=!interactive||!candidate;
    if(candidate){
      enabled.dataset.option=xiPartners[candidate].option;
      enabled.checked=!!key;
      enabled.setAttribute('aria-label',xiPartners[candidate].name+'留下来');
      row.title=(key?'暂时收起':'带上')+xiPartners[candidate].name;
      enabled.onchange=()=>select(enabled.checked?candidate:'');
    }else delete enabled.dataset.option;
    grid.hidden=!expanded;
    off.hidden=!key||interactive;play.hidden=!key;
    bar.hidden=!expanded&&!(interactive&&key);
    play.textContent=p?.trick||'';
    if(!raf&&!hold)caption();
    animal.hidden=!key;
    if(!visible)return;
    if(expanded){
      build();
      for(const b of grid.children)b.setAttribute('aria-pressed',String(b.dataset.pal===key));
    }
    if(lastArt!==outfit){
      lastArt=outfit;
      book.draw(human,outfit,cards.find(c=>c.key===outfit)?.icon.firstChild);
    }
    if(lastPal!==key){
      lastPal=key;
      paint=key?xiPalPainter(animal,key):null;
      rest();
    }
  }
  function toggle(open){
    expanded=open;
    if(!open)rest();
    render();
    if(open){
      const page=box.closest('.settings-page');
      if(page){
        const rect=box.getBoundingClientRect(),bounds=page.getBoundingClientRect();
        if(rect.bottom>bounds.bottom-7)page.scrollTop+=Math.min(rect.bottom-bounds.bottom+7,rect.top-bounds.top-5);
      }
    }
  }
  function leave(){
    visible=false;expanded=false;stop();
  }
  function enter(inActions){
    interactive=inActions;
    const mount=inActions?actions:look;
    if(box.parentElement!==mount)mount.append(box);
    visible=true;render();rest();
  }
  function sync(costume,value){
    if(outfit===costume&&key===value)return;
    stop();outfit=costume;key=value;
    if(key)saved.set(outfit,key);
    render();
    if(visible)rest();
  }
  function visibility(){if(document.hidden)rest()}
  media?.addEventListener?.('change',rest);
  document.addEventListener('visibilitychange',visibility);
  return {sync,enter,leave,target:()=>expand,dispose(){
    leave();media?.removeEventListener?.('change',rest);document.removeEventListener('visibilitychange',visibility);
  }};
}
