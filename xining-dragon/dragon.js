// Lifecycle data belongs to the visible chat only. An old completion is a baseline.
function xiDragonState(){
  let route,seen=null,work=false,flash='',until=0,idleAt=0,entered=0;
  return {
    observe(id,marker,now){
      if(id!==route){
        route=id;seen=null;work=false;flash='';until=0;idleAt=entered=now;
      }
      if(!id||!marker||!Number.isFinite(marker.at)||
        !['working','complete','interrupted','inactive'].includes(marker.state))return;
      const {state,at}=marker;
      if(seen&&(at<seen.at||(at===seen.at&&state===seen.state)))return;
      // Even very short turns can start and finish between two usage reads.
      const matching=(work||at>entered)&&now-at>=-3000;
      seen={state,at};
      work=state==='working';
      flash=matching&&!work&&state!=='inactive'?state:'';
      until=flash?now+(flash==='complete'?4600:3100):0;
      idleAt=until||now;
      return flash;
    },
    mode(now,waiting){
      if(waiting)return 'waiting';
      if(work)return 'working';
      if(now<until)return flash;
      return now-idleAt>=90000?'sleep':'idle';
    },
    wake(now){idleAt=now}
  };
}
// Each [cel, exposure] is drawn from a transparent 3 x 3 atlas. Index 9 starts the work sheet.
// Long holds alternate with short accents. These are distinct drawings, not a moving still.
const xiDragonClips={
  idle:[[0,2350],[1,760],[2,1150],[0,3500],[1,660],[2,820]],
  working:[[9,215],[10,140],[9,190],[12,165],[10,200],[11,450],[13,140],[11,230],
    [10,195],[12,150],[9,180],[10,160],[12,170],[9,270],[14,350],[15,760],[11,270],[13,120]],
  waiting:[[16,850],[15,600],[16,550],[15,1200]],
  complete:[[3,330],[4,650],[3,230],[4,620],[5,1180],[4,480],[5,1110]],
  interrupted:[[17,1200],[15,580],[17,720],[15,600]],
  sleep:[[6,950],[7,1250],[8,1270],[7,1400],[8,1400],[7,1140],[8,1220],[7,1560],[8,1280]]
};
const xiDragonTitles={idle:'喝茶休息',working:'工作中',waiting:'等待确认',complete:'任务完成',
  interrupted:'任务中止',sleep:'打盹中'};
// Register the feet and laptop against a common baseline so typing doesn't slide the whole body.
const xiDragonOffsets=[
  [-2,6],[6,6],[13,6],[-5,8],[4,7],[10,8],[-3,8],[5,10],[12,9],
  [-7,8],[6,7],[20,8],[-7,10],[7,10],[20,10],[-7,10],[6,10],[15,10]
];
const xiDelivery={
 check:['查阅版本','✧',[[0,700],[1,400]],0],
 transfer:['下载中','⇣',null,10],
 lost:['连接中断','?',[[3,580],[2,650]],17],
 retry:['等待重试','◷',[[2,560],[3,600]],15],
 success:['更新完成','✦',null,4],
 failed:['更新失败','…',[[3,700],[2,950]],17],
 ready:['发现新版','✧',[[1,520],[0,840]],5]
};
const xiDragonCss=`
.portrait canvas{display:block;width:100%;height:100%;pointer-events:none;filter:drop-shadow(0 2px 3px #170e3844)}
.left .portrait canvas{scale:-1 1}
.dock[data-reaction] .pose-name{opacity:1}
.charm{position:absolute;top:16%;right:2%;pointer-events:none;color:#da5699;text-shadow:0 1px 3px white,0 0 4px white;font:bold 22px Georgia}
.dock[data-reaction] .charm{animation:xi-charm 1s ease-out both}
@keyframes xi-charm{from{opacity:0;transform:translateY(8px)}25%,75%{opacity:1}to{opacity:0;transform:translateY(-18px)}}
.dock.perched .portrait{clip-path:inset(0 0 1% 0 round 0 0 12px 12px)}
@media(prefers-reduced-motion:reduce){.dock[data-reaction] .charm{animation:none}}
.scene-fx{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:2}
.scene-fx i{position:absolute;opacity:0;font-style:normal;animation:xi-petal 1600ms ease-out var(--delay) both;
  color:#fa84ad;font-size:15px;text-shadow:0 0 3px #fff9}
.scene-fx[data-sky=stars] i{animation-name:xi-star;color:#ffcd5b}
.scene-fx[data-sky=rain] i{animation-name:xi-shower;color:#75cfff;font-weight:700}
@keyframes xi-petal{0%{opacity:0;transform:translate(9px,-12px)}23%,65%{opacity:1}100%{opacity:0;transform:translate(-15px,58px) rotate(210deg)}}
@keyframes xi-star{0%{transform:translateY(5px) scale(.4)}40%{opacity:1}100%{transform:translateY(-30px) scale(1.3);opacity:0}}
@keyframes xi-shower{0%{transform:translate(8px,-12px)}18%,72%{opacity:1}100%{transform:translate(-8px,65px);opacity:0}}
.dock[data-delivery] .pose-name{opacity:1}
.dock[data-delivery=transfer] .charm{animation:xi-bounce 850ms ease-in-out infinite}
@keyframes xi-bounce{50%{transform:translateY(5px)}}
@media(prefers-reduced-motion:reduce){.scene-fx{display:none}.dock[data-delivery] .charm{animation:none}}
.portrait:active{filter:brightness(1.08)}
.dock .preview{left:-3px;right:auto;font:12px/20px "Segoe UI Symbol",sans-serif}
.left .preview{right:-3px;left:auto}
.pose-name{position:absolute;bottom:-1px;left:50%;transform:translateX(-50%);padding:2px 7px;white-space:nowrap;
 border-radius:9px;background:#4d416ae8;color:#fff;font-size:10px;box-shadow:0 1px 3px #20172c44;pointer-events:none;
 opacity:0}
.dock:hover .pose-name,.dock:focus-within .pose-name,.dock[data-preview] .pose-name{opacity:1}
.dock[data-pose="complete"] .heading:before{background:#3baf87;box-shadow:0 0 0 2px #cef7e9}
.dock[data-pose="working"] .heading:before{animation:dragon-light 1.8s ease-in-out infinite}
.dock[data-pose="waiting"] .heading:before{background:#d6932a;box-shadow:0 0 0 2px #faecd5}
@keyframes dragon-light{50%{box-shadow:0 0 0 4px #c2a8ff65,0 0 8px #9963ee}}
@media(prefers-reduced-motion:reduce){.dock[data-pose] .heading:before{animation:none}}
`;
function xiDragon(ctx,dock,face,photo,button,onSurface){
  const state=xiDragonState();
  const preview=button('size preview','预览小白龙动作');
  preview.title='预览动作 · 再点一次结束';preview.textContent='▶';
  const label=el('span','pose-name','',dock);
  const canvas=el('canvas','','',face);
  canvas.width=canvas.height=252;canvas.hidden=true;
  const pen=canvas.getContext?.('2d',{alpha:true});
  if(!pen||!ctx.asset){
    preview.hidden=true;
    return {show(){},sync(){},surface:()=>photo,dispose(){}};
  }
  const sheets=[null,null],reports=new Set();
  const media=window.matchMedia?.('(prefers-reduced-motion: reduce)');
  let disposed=false,showing=false,waiting=false,mode='',previous=-1,step=0,token=0,timer,
      demoStart=null,drawn=new Set(),ready=false;
  const demo=[['idle',3600],['working',3550],['waiting',1600],['complete',2500],
    ['interrupted',1900],['sleep',2850]];
  const charm=el('span','charm','',dock);
  const reactions={happy:['额度恢复','✦',4],spark:['一起玩吧','✦',4],pat:['摸摸头','♡',1],poke:['戳脸啦','✧',5],carry:['起飞啦','! ',3],worried:['注意额度','! ',15]};
  let ward=null,row=-1,night=false,party='',reaction='',reactionEnd=0;
  let play=null,perched=false,seasons=null,seasonRow=-1,scene='auto',fxTimer,fxUntil=0,delivery='',deliveryUntil=0;
  const fx=el('span','scene-fx','',face);fx.setAttribute('aria-hidden','true');
  function atlas(){
    if(seasons)return;
    const url=ctx.asset('assets/seasons.webp');if(!url)return;
    seasons=document.createElement('img');seasons.decoding='async';
    seasons.onload=()=>{previous=-1;if(mode)tick()};seasons.src=url;
  }
  function scenery(value){
    if(value===scene)return;
    scene=value;
    clearTimeout(fxTimer);fx.replaceChildren();fxUntil=0;
  }
  function burst(manual=false){
    if(!showing||disposed||media?.matches||document.hidden||scene==='off'||!manual&&Date.now()<fxUntil)return;
    const sky=scene==='auto'?(['stars','rain','petals'][seasonRow]||'stars'):scene;
    fx.dataset.sky=sky;fx.replaceChildren();
    fxUntil=Date.now()+2000;
    for(let i=0;i<9;i++){
      const spark=el('i','',({stars:'✦',rain:'╱',petals:'❀'})[sky],fx);
      spark.style.left=(i*37%88+3)+'%';spark.style.top=((sky==='stars'?32:0)+i*13%31)+'%';
      spark.style.setProperty('--delay',i*65+'ms');
    }
    clearTimeout(fxTimer);fxTimer=setTimeout(()=>fx.replaceChildren(),2250);
  }
  function updateAction(key){
    if(disposed||!Object.hasOwn(xiDelivery,key)&&key!=='')return;
    if(key&&previewStart!==null){previewStart=null;mode=''}
    if(key===delivery){
      if(['retry','check','transfer'].includes(key))deliveryUntil=Date.now()+12000;
      return;
    }
    delivery=key;deliveryUntil=Date.now()+(['success','failed','ready'].includes(key)?3200:12000);
    if(xiDelivery[key]?.[2])atlas();
    if(key==='success'&&['idle','sleep'].includes(state.mode(Date.now(),waiting)))burst(true);
    mode='';previous=-1;configure();
  }
  let activeDelivery='',previewStart=null;
  const previews=['check','ready','transfer','lost','retry','failed','success'];
  function previewUpdate(){
    previewStart=previewStart===null?Date.now():null;
    if(previewStart!==null){atlas();demoStart=null;reaction=''}
    mode='';previous=-1;configure();
  }
  function playScene(){
    if(scene==='off')return;
    burst(true);
    if(['idle','sleep'].includes(mode))react('spark');
  }
  function playAtlas(){
    if(play)return;
    const url=ctx.asset('assets/play.webp');
    if(!url)return;
    play=document.createElement('img');play.decoding='async';
    play.onload=()=>{previous=-1;if(mode)tick()};play.src=url;
  }
  function perch(flag){
    if(perched===flag)return;
    perched=flag;if(flag)playAtlas();
    previous=-1;mode='';configure();
  }
  function dress(key,dark,holiday){
    const index=['sleepwear','maid','spring','xmas'].indexOf(key);
    const extra=['starlight','raincoat','sakura'].indexOf(key);
    if(row===index&&seasonRow===extra&&night===dark&&party===holiday)return;
    seasonRow=extra;if(extra>=0)atlas();
    row=index;night=dark;party=holiday;
    if(row>=0&&!ward){
      const url=ctx.asset('assets/wardrobe.webp');
      if(url){ward=document.createElement('img');ward.decoding='async';
        ward.onload=()=>{previous=-1;if(mode)tick()};ward.src=url}
    }
    previous=-1;mode='';configure();
  }
  function react(key){
    if(!reactions[key]||demoStart!=null||Date.now()<reactionEnd&&key===reaction)return;
    if(['pat','poke','carry'].includes(key))burst();
    playAtlas();previous=-1;reaction=key;reactionEnd=Date.now()+1250;mode='';configure();
  }
  function hideCanvas(){
    canvas.hidden=true;photo.hidden=false;previous=-1;
  }
  function witness(cel){
    const kind=demoStart==null?'live':'preview',key=kind+'-'+mode;
    if(activeDelivery||reports.has(key)||drawn.has(cel))return;
    drawn.add(cel);
    const min=media?.matches?1:2;
    if(drawn.size<min||typeof requestAnimationFrame!=='function')return;
    const version=token;
    requestAnimationFrame(()=>requestAnimationFrame(()=>{
      if(disposed||token!==version||document.hidden||!showing||!canvas.isConnected||canvas.hidden||reports.has(key))return;
      const b=canvas.getBoundingClientRect();
      if(b.width<8||b.height<8||b.top<0||b.left<0||b.right>innerWidth+1||b.bottom>innerHeight+1||
        (canvas.checkVisibility&&!canvas.checkVisibility({opacityProperty:true,visibilityProperty:true})))return;
      reports.add(key);
      ctx.backend.call('motion',{kind,pose:mode,frames:drawn.size,reduced:!!media?.matches,
        width:Math.round(b.width),height:Math.round(b.height)}).catch(()=>reports.delete(key));
    }));
  }
  function paint(cel){
    const extra=seasons?.naturalWidth&&seasons.complete;
    const event=xiDelivery[activeDelivery];
    const illustrated=extra&&event?.[2];
    const seasonal=extra&&seasonRow>=0;
    const dressed=row>=0&&ward?.naturalWidth&&ward.complete;
    const special=!dressed&&!seasonal&&!event&&!['spark','happy'].includes(reaction)&&play?.complete&&play.naturalWidth&&
      (reaction||perched&&['sleep','working','idle','waiting'].includes(mode));
    const sheet=illustrated||seasonal?seasons:special?play:dressed?ward:sheets[cel>=9?1:0],cell=cel%9;
    if(!sheet?.naturalWidth||!sheet.complete){hideCanvas();return}
    if(previous!==cel){
      const w=sheet.naturalWidth/3,h=sheet.naturalHeight/3;
      const [x,y]=xiDragonOffsets[cel];
      pen.clearRect(0,0,252,252);
      if(illustrated||seasonal){
        const busy=activeDelivery?activeDelivery==='transfer':mode==='working';
        const slot=illustrated?cel:4*(seasonRow+1)+(busy?(cel%2?2:3):
          reaction||mode==='complete'||activeDelivery==='success'||cel===1?1:0);
        const cw=sheet.naturalWidth/4,ch=sheet.naturalHeight/4;
        pen.drawImage(sheet,(slot%4)*cw+1,Math.floor(slot/4)*ch+1,cw-2,ch-2,5,6,242,242);
      }else if(special){
        const frame=({pat:0,poke:1,carry:2,worried:8})[reaction]??
          (mode==='working'?(cel%2?6:7):mode==='waiting'?8:mode==='sleep'?5:cel===1?4:3);
        const x=[10,427,834][frame%3],r=Math.floor(frame/3),y=[0,441,791][r];
        const sw=[414,404,413][frame%3],sh=[430,324,424][r],dh=240*sh/sw;
        pen.drawImage(sheet,x,y,sw,sh,6,252-dh,240,dh);
      }else if(dressed){
        const col=activeDelivery==='transfer'?(cel%2?2:3):activeDelivery==='success'?1:reaction?reaction==='worried'?2:1:mode==='working'?(cel===13||cel===14||cel===11?3:2):
          mode==='waiting'?2:mode==='complete'&&cel!==3||cel===1?1:0;
        const cw=sheet.naturalWidth/4,ch=sheet.naturalHeight/4;
        pen.drawImage(sheet,col*cw+3,row*ch+3,cw-6,ch-6,6,7,240,240);
      }else pen.drawImage(sheet,(cell%3)*w,Math.floor(cell/3)*h,w,h,x,y,240,240);
      previous=cel;
    }
    canvas.hidden=false;photo.hidden=true;
    witness(cel);
    if(!ready){ready=true;onSurface()}
  }
  function tick(){
    clearTimeout(timer);
    if(disposed||!showing||document.hidden)return;
    const event=xiDelivery[activeDelivery];
    const clip=event?.[2]||xiDragonClips[activeDelivery==='transfer'?'working':activeDelivery==='success'?'complete':mode];
    const [cel,ms]=clip[step];
    paint(event?(media?.matches?clip[0][0]:cel):reaction?reactions[reaction][2]:media?.matches?({sleep:7,complete:4}[mode]??clip[0][0]):cel);
    if(media?.matches)return;
    step++;
    if(step>=clip.length)step=mode==='sleep'&&!event?1:0;
    timer=setTimeout(tick,ms);
  }
  function configure(){
    if(disposed||!showing||document.hidden)return;
    const now=Date.now();
    let next=state.mode(now,waiting);
    if(reaction&&(now>=reactionEnd||demoStart!=null)){reaction='';previous=-1;mode=''}
    if(night&&next==='idle')next='sleep';
    if(demoStart!=null){
      let elapsed=now-demoStart;
      const part=demo.find(([,ms])=>{elapsed-=ms;return elapsed<0});
      if(part)next=part[0];
      else {demoStart=null;mode=''}
    }
    if(now>=deliveryUntil)delivery='';
    const sample=previewStart!==null?previews[Math.floor((now-previewStart)/1550)]:'';
    if(!sample)previewStart=null;
    const effect=sample||(demoStart==null&&!reaction&&['idle','sleep'].includes(next)?delivery:'');
    if(next===mode&&effect===activeDelivery)return;
    if(effect!==activeDelivery)previous=-1;
    activeDelivery=effect;
    if(effect)dock.dataset.delivery=effect;else delete dock.dataset.delivery;
    dock.toggleAttribute('data-demo-update',!!sample);
    mode=next;step=0;token++;drawn.clear();
    dock.dataset.pose=next;
    const previewing=demoStart!=null;
    dock.toggleAttribute('data-preview',previewing);
    preview.textContent=previewing?'■':'▶';
    preview.setAttribute('aria-pressed',String(previewing));
    if(reaction)dock.dataset.reaction=reaction;else delete dock.dataset.reaction;
    charm.textContent=xiDelivery[effect]?.[1]||reactions[reaction]?.[1]||({birthday:'🎂',xmas:'❄',spring:'福'})[party]||(row>=0&&mode==='sleep'?'Zz':'');
    label.textContent=sample?'预览 · '+xiDelivery[sample][0]:xiDelivery[effect]?.[0]||reactions[reaction]?.[0]||(previewing?'预览 · ':'')+xiDragonTitles[mode];
    face.setAttribute('aria-label','小白龙 · '+label.textContent+'，展开或收起用量气泡');
    tick();
  }
  function pause(){
    clearTimeout(timer);clearTimeout(fxTimer);fx.replaceChildren();token++;mode='';demoStart=previewStart=null;
  }
  function beginPreview(){
    previewStart=null;
    demoStart=demoStart==null?Date.now():null;mode='';configure();
  }
  preview.onclick=beginPreview;
  function wake(){state.wake(Date.now());configure()}
  function visibility(){if(document.hidden)pause();else configure()}
  function reduce(){mode='';configure()}
  face.addEventListener('pointerenter',wake);
  document.addEventListener('visibilitychange',visibility);
  media?.addEventListener?.('change',reduce);
  function load(){
    for(const [i,file] of ['dragon-rest','dragon-work'].entries()){
      const src=ctx.asset('assets/'+file+'.webp');
      if(!src)continue;
      const image=document.createElement('img');sheets[i]=image;
      image.decoding='async';
      image.onload=()=>{if(!disposed&&showing&&mode&&canvas.hidden){step=0;tick()}};
      image.onerror=()=>{sheets[i]=null};
      image.src=src;
    }
  }
  return {
    sync(id,data,request){
      const transition=state.observe(id,data?.phase,Date.now());
      waiting=request;configure();
      return transition;
    },
    show(flag){
      if(showing===flag)return;
      showing=flag;
      if(!flag){pause();return}
      if(!sheets[0]&&!sheets[1])load();
      configure();
    },
    dress,react,perch,previewUpdate,updateAction,scenery,playScene,burst,surface:()=>canvas.hidden?photo:canvas,
    dispose(){
      disposed=true;pause();if(seasons)seasons.onload=null;if(ward)ward.onload=null;if(play)play.onload=null;
      for(const img of sheets)if(img)img.onload=img.onerror=null;
      document.removeEventListener('visibilitychange',visibility);
      face.removeEventListener('pointerenter',wake);
      media?.removeEventListener?.('change',reduce);
    }
  };
}
