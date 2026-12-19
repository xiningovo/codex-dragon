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
// This catalog drives both the outfit cards and the corresponding four-cel acts.
// Row 2 is work / approval, row 3 is success / interruption / sleep.
const xiNewLooks={
 fox:{name:'绯铃白狐',idle:'抱着金铃',sky:'foxfire',preview:2,act:'摇铃唤狐',times:[540,590,870,1350]},
 rose:{name:'暗夜蔷薇',idle:'轻嗅蔷薇',sky:'roses',preview:1,act:'蔷薇逗猫',times:[560,760,790,1330]},
 tide:{name:'沧海鲛珠',idle:'捧着贝壳',sky:'pearls',preview:1,act:'贝壳献珠',times:[610,760,850,1240]},
 luna:{name:'月桂玉兔',idle:'抱着玉兔',sky:'osmanthus',preview:2,act:'玉兔捧月',times:[530,670,930,1320]}
};
const xiRetiredLooks=new Map([['pilot','tide'],['baker','rose'],['garden','luna']]);
// Preview cells share the same atlas rows as the live character.
const xiWardrobe=[['sleepwear','星月睡衣'],['maid','茶会女仆'],['spring','新春红袄'],['xmas','圣诞冬装']];
const xiSeasonal=[['starlight','星河占星师'],['raincoat','小鸭雨衣'],['sakura','樱花和服']];
const xiLookBook=[
  ...Object.entries(xiNewLooks).map(([key,look])=>[key,look.name,key,4,3,look.preview]),
  ['classic','白龙原装','dragon-rest',3,3,0],
  ...xiWardrobe.map(([key,name],i)=>[key,name,'wardrobe',4,4,i*4]),
  ...xiSeasonal.map(([key,name],i)=>[key,name,'seasons',4,4,(i+1)*4])
];
const xiStories={
 ...Object.fromEntries(Object.entries(xiNewLooks).map(([id,look])=>[id,[look.act,id,0,look.times]])),
 letter:['拆开来信','letters',0,[620,590,880,1250]],
 heart:['给你比心','letters',4,[530,440,630,1200]],
 bubbles:['吹泡泡','letters',8,[540,720,800,850]]
};
const xiCostumeFrames={
  working:[[4,280],[5,180],[4,360],[5,240],[4,290],[5,180],[4,780],[6,160],[4,380]],
  complete:[[8,770],[9,930],[8,870],[9,2100]],
  interrupted:[[10,1450],[7,670],[10,1050]],
  waiting:[[7,2500],[4,850]],idle:[[0,4000]],sleep:[[11,4000]]
};
function xiPaintIllustration(pen,sheet,id,index){
  const w=sheet.naturalWidth/4,h=sheet.naturalHeight/3;
  const dx=id==='letters'?-6:0;
  pen.clearRect(0,0,252,252);
  pen.drawImage(sheet,(index%4)*w,Math.floor(index/4)*h,w,h,7+dx,10,238,238);
}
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
.scene-fx[data-sky=breeze] i{animation-name:xi-breeze;color:#65b4df;font-size:13px}
.scene-fx[data-sky=sugar] i{animation-name:xi-star;color:#f28ba8;font-size:13px}
.scene-fx[data-sky=leaves] i{animation-name:xi-petal;color:#7cb94b;border-radius:90% 0;background:currentColor;width:9px;height:6px}
.scene-fx[data-sky=foxfire] i{animation-name:xi-ember;width:8%;height:9%;border-radius:86% 16% 62% 52%;
  background:radial-gradient(ellipse at 40% 62%,white 12%,#95fffa 34%,#25b8e4 77%);box-shadow:0 0 6px #35e2f2ab}
.scene-fx[data-sky=roses] i{width:9%;height:7%;border-radius:85% 25% 75% 45%;
  background:linear-gradient(135deg,#ffb2c3,#da3156 58%,#7c123b);box-shadow:0 1px 1px #952a4826}
.scene-fx[data-sky=pearls] i{animation-name:xi-pearl;width:9%;aspect-ratio:1;border-radius:50%;
  background:radial-gradient(circle at 32% 26%,#fff 10%,#fce5fc 30%,#8adbe4 67%,#edfaff 78%);box-shadow:0 0 4px #6cdfec8c}
.scene-fx[data-sky=osmanthus] i{color:#f3a127;font-size:clamp(8px,calc(var(--pet) * .097),18px);text-shadow:0 0 2px #ffe392}
@keyframes xi-ember{0%{transform:translate(0,80%) rotate(-12deg) scale(.3)}28%,60%{opacity:1}
  52%{transform:translate(62%,-93%) rotate(22deg)}100%{transform:translate(-58%,-315%) rotate(-18deg) scale(.2);opacity:0}}
@keyframes xi-pearl{0%{transform:translate(0,80%) scale(.4)}25%,65%{opacity:1}
  45%{transform:translate(-90%,-115%) scale(1)}100%{transform:translate(56%,-440%) scale(.6);opacity:0}}
@keyframes xi-breeze{0%{transform:translate(-22px,19px) rotate(-12deg)}28%,66%{opacity:1}100%{transform:translate(36px,-26px) rotate(-28deg);opacity:0}}
.dock[data-story] .pose-name{opacity:1}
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
  const illustrations=new Map();
  let outfit='classic',story=null,autoStories=false,idleDue=0,rotation=0,route,storyListener;
  function markStory(id){
    if(dock.dataset.story===id)return;
    if(id)dock.dataset.story=id;
    else {delete dock.dataset.story;delete dock.dataset.storyFrame}
    storyListener?.(id);
  }
  function validSheet(image){
    return image?.naturalWidth>0&&image.naturalWidth*3===image.naturalHeight*4;
  }
  function sheetFor(key){
    if(illustrations.has(key))return illustrations.get(key);
    const url=ctx.asset('assets/'+key+'.webp');
    if(!url)return null;
    const image=document.createElement('img');
    illustrations.set(key,image);image.decoding='async';
    image.onload=()=>{
      if(!validSheet(image)){image.onerror?.();return}
      if(disposed||!mode||!showing||document.hidden)return;
      if((story?.sheet||outfit)===key){previous=-1;step=0;tick()}
    };
    image.onerror=()=>{
      illustrations.set(key,null);
      if(disposed)return;
      if(story?.sheet===key)stopStory();
      else if(!story&&outfit===key){previous=-1;step=0;tick()}
    };
    image.src=url;return image;
  }
  function stopStory(){
    story=null;markStory();
    idleDue=Date.now()+28000;previous=-1;mode='';step=0;configure();
  }
  function playStory(id,manual=true){
    if(disposed||!showing||document.hidden||waiting||!Object.hasOwn(xiStories,id))return false;
    if(manual&&story?.id===id){stopStory();return true}
    const [title,sheet,base,times]=xiStories[id];
    if(!sheetFor(sheet))return false;
    demoStart=previewStart=null;reaction='';
    story={id,title,sheet,base,times,manual,started:Date.now(),from:state.mode(Date.now(),waiting)};
    previous=-1;mode='';configure();return true;
  }
  function automatic(flag){
    if(autoStories!==!!flag)idleDue=0;
    autoStories=!!flag;
    if(!flag&&story&&!story.manual)stopStory();
  }
  function considerStory(){
    const now=Date.now();
    if(story||!showing||mode!=='idle'||delivery||reaction||activeDelivery||demoStart!=null||previewStart!=null||
       document.hidden||!autoStories||media?.matches||night||perched)return;
    if(!idleDue)idleDue=now+14000;
    if(now<idleDue)return;
    idleDue=now+28000;
    const key=xiNewLooks[outfit]?outfit:outfit==='classic'?['letter','heart','bubbles'][rotation++%3]:'';
    if(key)playStory(key,false);
  }
  function paintExtra(key,slot){
    const img=sheetFor(key);
    if(!validSheet(img)||!img.complete)return false;
    const marker=key+'-'+slot;
    if(previous!==marker){
      xiPaintIllustration(pen,img,key,slot);previous=marker;
    }
    canvas.hidden=false;photo.hidden=true;
    if(!story)witness(marker);
    if(!ready){ready=true;onSurface()}
    return true;
  }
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
    const sky=scene==='auto'?(xiNewLooks[story?.sheet||outfit]?.sky||['stars','rain','petals'][seasonRow]||'stars'):scene;
    fx.dataset.sky=sky;fx.replaceChildren();
    fxUntil=Date.now()+2000;
    const rising=['foxfire','pearls'].includes(sky),sides=rising||sky==='roses'||sky==='osmanthus';
    for(let i=0;i<(sides?6:9);i++){
      const spark=el('i','',({stars:'✦',rain:'╱',petals:'❀',breeze:'➤',sugar:i%2?'♡':'✧',osmanthus:'✿'})[sky]||'',fx);
      spark.style.left=(sides?[8,80,16,73,5,85][i]:i*37%88+3)+'%';
      spark.style.top=((rising?46:sky==='stars'?32:0)+i*13%31)+'%';
      if(sides)spark.style.scale=String([1,.82,.65,.67,.92,.74][i]);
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
    if(story)stopStory();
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
    const index=xiWardrobe.findIndex(([id])=>id===key);
    const extra=xiSeasonal.findIndex(([id])=>id===key);
    if(outfit===key&&row===index&&seasonRow===extra&&night===dark&&party===holiday)return;
    outfit=key;dock.dataset.outfit=outfit;idleDue=0;
    if(story)stopStory();
    if(Object.hasOwn(xiNewLooks,key))sheetFor(key);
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
    if(!reactions[key]||waiting||story||demoStart!=null||Date.now()<reactionEnd&&key===reaction)return;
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
    const min=media?.matches||xiNewLooks[outfit]&&['idle','sleep'].includes(mode)?1:2;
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
    if(story){
      if(Date.now()-story.started>6500||step>=4){stopStory();return}
      const index=media?.matches?3:step;
      if(!paintExtra(story.sheet,story.base+index)){
        timer=setTimeout(tick,120);return;
      }
      dock.dataset.storyFrame=String(index);
      if(index===3&&!media?.matches)burst(true);
      step=index+1;
      timer=setTimeout(tick,media?.matches?2200:story.times[index]);
      return;
    }
    if(Object.hasOwn(xiNewLooks,outfit)&&!event?.[2]){
      const pose=activeDelivery==='transfer'?'working':activeDelivery==='success'?'complete':mode;
      const frames=xiCostumeFrames[pose]||xiCostumeFrames.idle;
      const [slot,duration]=frames[media?.matches?0:step%frames.length];
      const reactionSlot={pat:9,poke:3,carry:8,spark:3,happy:8,worried:10}[reaction];
      if(paintExtra(outfit,reactionSlot??slot)){
        if(!media?.matches&&frames.length>1&&!reaction){
          step=(step+1)%frames.length;timer=setTimeout(tick,duration);
        }
        return;
      }
    }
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
    if(story&&(next==='waiting'||next==='working'&&story.from!=='working'||
       !story.manual&&(next!=='idle'||delivery||night||perched||media?.matches))){stopStory();return}
    if(next!=='idle')idleDue=0;
    if(reaction&&(now>=reactionEnd||demoStart!=null||waiting)){reaction='';previous=-1;mode=''}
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
    const effect=sample||(demoStart==null&&!story&&!reaction&&['idle','sleep'].includes(next)?delivery:'');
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
    if(story)markStory(story.id);
    const poseTitle=mode==='idle'&&xiNewLooks[outfit]?xiNewLooks[outfit].idle:xiDragonTitles[mode];
    label.textContent=story?story.title:sample?'预览 · '+xiDelivery[sample][0]:xiDelivery[effect]?.[0]||reactions[reaction]?.[0]||(previewing?'预览 · ':'')+poseTitle;
    face.setAttribute('aria-label','小白龙 · '+label.textContent+'，展开或收起用量气泡');
    tick();
  }
  function pause(){
    clearTimeout(timer);clearTimeout(fxTimer);fx.replaceChildren();token++;mode='';demoStart=previewStart=null;
    story=null;idleDue=0;markStory();
  }
  function beginPreview(){
    if(story)stopStory();
    previewStart=null;
    demoStart=demoStart==null?Date.now():null;mode='';configure();
  }
  preview.onclick=beginPreview;
  function wake(){state.wake(Date.now());configure()}
  function visibility(){if(document.hidden)pause();else configure()}
  function reduce(){if(media?.matches){fx.replaceChildren();clearTimeout(fxTimer)}mode='';configure()}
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
      waiting=request;
      if(story&&(route!==id||transition||request))stopStory();
      if(route!==id)idleDue=0;
      route=id;configure();considerStory();
      return transition;
    },
    show(flag){
      if(showing===flag)return;
      showing=flag;
      if(!flag){pause();return}
      if(!sheets[0]&&!sheets[1])load();
      configure();
    },
    onStory(fn){storyListener=fn},
    dress,react,perch,previewUpdate,updateAction,scenery,playScene,playStory,automatic,burst,surface:()=>canvas.hidden?photo:canvas,
    dispose(){
      disposed=true;storyListener=null;pause();if(seasons)seasons.onload=null;if(ward)ward.onload=null;if(play)play.onload=null;
      for(const img of illustrations.values())if(img)img.onload=img.onerror=null;
      illustrations.clear();
      for(const img of sheets)if(img)img.onload=img.onerror=null;
      document.removeEventListener('visibilitychange',visibility);
      face.removeEventListener('pointerenter',wake);
      media?.removeEventListener?.('change',reduce);
    }
  };
}
