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
    quiet(now){return Math.max(0,now-idleAt)},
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
 fox:{name:'绯铃白狐',idle:'抱着金铃',sky:'foxfire',scene:'狐火',preview:2,act:'摇铃唤狐',times:[540,590,870,1350]},
 rose:{name:'暗夜蔷薇',idle:'轻嗅蔷薇',sky:'roses',scene:'蔷薇花雨',preview:1,act:'蔷薇逗猫',times:[560,760,790,1330]},
 tide:{name:'沧海鲛珠',idle:'捧着贝壳',sky:'pearls',scene:'浮光珍珠',preview:1,act:'贝壳献珠',times:[610,760,850,1240]},
 luna:{name:'月桂玉兔',idle:'抱着玉兔',sky:'osmanthus',scene:'金桂飘落',preview:2,act:'玉兔捧月',times:[530,670,930,1320]},
 classic:{name:'白龙原装',idle:'喝茶休息',sky:'clouds',scene:'云纹微光',preview:2,act:'云朵茶会',times:[760,730,900,1530],breath:3.4},
 sleepwear:{name:'星月睡衣',idle:'抱着星枕',sky:'dream',scene:'入梦星灯',preview:2,act:'点亮星枕',times:[840,820,930,1590],breath:3.8},
 maid:{name:'茶会女仆',idle:'端着咖啡',sky:'foam',scene:'焦糖奶泡',preview:2,act:'拉花招待',times:[690,860,890,1500],breath:3.2},
 spring:{name:'新春红袄',idle:'抱着醒狮',sky:'fortune',scene:'金箔迎春',preview:2,act:'醒狮拜年',times:[690,660,830,1560],breath:3.1},
 xmas:{name:'圣诞冬装',idle:'捧着礼物',sky:'snow',scene:'初雪纷飞',preview:2,act:'雪夜拆礼',times:[760,720,950,1540],breath:3.6},
 starlight:{name:'星河占星师',idle:'捧着水晶球',sky:'orbit',scene:'星轨环流',preview:2,act:'星盘占卜',times:[740,780,880,1540],breath:4.2,
   offset:[-5,6,1,-3,-3,6,1,-2,-3,2,0,-2]},
 raincoat:{name:'小鸭雨衣',idle:'陪着小鸭',sky:'drizzle',scene:'晴雨水滴',preview:2,act:'小鸭躲雨',times:[740,680,920,1530],breath:3.3},
 sakura:{name:'樱花和服',idle:'手执花扇',sky:'blossom',scene:'樱吹雪',preview:2,act:'花扇引蝶',times:[720,730,910,1540],breath:3.5},
 bamboo:{name:'竹影笛仙',idle:'捧着竹笛',sky:'bamboo',scene:'翠竹飞叶',preview:2,act:'吹笛唤雀',times:[700,900,920,1520],breath:3.9},
 honey:{name:'蜂蜜小熊',idle:'抱着蜜罐',sky:'honey',scene:'蜜糖雏菊',preview:0,act:'小熊尝蜜',times:[700,790,900,1510],breath:3.6},
 arcade:{name:'霓虹玩家',idle:'握着手柄',sky:'pixel',scene:'像素爱心',preview:2,act:'满心通关',times:[580,720,880,1380],breath:3.1},
 captain:{name:'绯帆船长',idle:'拿着望远镜',sky:'sails',scene:'乘风扬帆',preview:2,act:'望海扬帆',times:[650,860,890,1490],breath:3.4}
};
const xiRetiredLooks=new Map([['pilot','tide'],['baker','rose'],['garden','luna']]);
// The legacy sheets remain available if a full-size costume cannot be decoded.
const xiWardrobe=[['sleepwear','星月睡衣'],['maid','茶会女仆'],['spring','新春红袄'],['xmas','圣诞冬装']];
const xiSeasonal=[['starlight','星河占星师'],['raincoat','小鸭雨衣'],['sakura','樱花和服']];
// One compact contact sheet, compiled from each live outfit's preview frame.
const xiLookRows=Math.ceil(Object.keys(xiNewLooks).length/4);
const xiLookBook=Object.entries(xiNewLooks).map(([key,look],i)=>[key,look.name,'lookbook',4,xiLookRows,i]);
const xiStories={
 ...Object.fromEntries(Object.entries(xiNewLooks).map(([id,look])=>[id,[look.act,id,0,look.times]])),
 letter:['拆开来信','letters',0,[620,590,880,1250]],
 heart:['给你比心','letters',4,[530,440,630,1200]],
 bubbles:['吹泡泡','letters',8,[540,720,800,850]]
};
const xiDayActs={
  stretch:['伸懒腰','days',2,[530,850,760,730],[2,3,3,2]],
  desk:['趴桌小憩','days',4,[920,920,1380,740],[4,5,5,4]],
  yawn:['打哈欠','days',0,[720,540,730,880],[0,1,1,0]],
  dreamtime:['抱云入睡','days',6,[930,1220,1480,920],[6,7,7,6]],
  lantern:['提灯预热','days',8,[590,680,1030,1310],[8,9,10,11]]
};
const xiActs={...xiStories,...xiDayActs};
// Each row is an independent four-frame act. The original three-row sheets
// keep their registration and load the two short acts separately.
const xiDayRows={stretch:0,dreamtime:4,lantern:8,yawn:12,desk:16};
const xiFullDays=new Set(['sakura','starlight','classic','sleepwear','maid','spring','xmas','tide','bamboo','honey','arcade','captain']);
const xiDayRegistration={
  'daily-fox':()=>[1,-1],
  'daily-rose':i=>[-1,i<8?1:0],
  'daily-luna':()=>[0,-1],
  'daily-raincoat':i=>[[-2,0,1,4,-2,-1,1,4,-2,0,1,4][i],i===4||i===5?1:0]
};
function xiDaySheet(look,id){
  if(!Object.hasOwn(xiDayRows,id))return '';
  if(xiFullDays.has(look))return 'daily-'+look;
  if(!Object.hasOwn(xiDayRegistration,'daily-'+look))return '';
  return (xiDayRows[id]>=12?'rest-':'daily-')+look;
}
function xiSheetRows(key){
  if(key==='lookbook'||key==='sticker-angry')return xiLookRows;
  if(key.startsWith('rest-'))return 2;
  return key.startsWith('daily-')&&xiFullDays.has(key.slice(6))?5:3;
}
function xiDaylight(hour){
  return hour>=6&&hour<11?'sunrise':hour>=11&&hour<18?'meadow':'firefly';
}
// The other scenes draw shapes in CSS. Keep the wardrobe and live bursts in sync.
const xiRisingSkies=new Set(['foxfire','pearls','clouds','dream','foam','firefly','pixel','sails']);
function xiSceneGlyph(sky,i){
  return ({sunrise:i%2?'✦':'☀',meadow:i%2?'✿':'❀',stars:'✦',rain:'╱',petals:'❀',breeze:'➤',sugar:i%2?'♡':'✧',osmanthus:'✿',snow:i%2?'❅':'❄'})[sky]||'';
}
// Iris centres in the 252px idle cel, including the costume registration offset.
const xiIris={
 fox:[106,125,144,115],rose:[105,122,144,114],tide:[105,128,146,118],luna:[106,123,143,114],
 classic:[106,126,147,117],sleepwear:[106,127,146,118],maid:[107,127,149,118],spring:[107,126,148,118],
 xmas:[105,125,147,115],starlight:[103,127,144,118],raincoat:[109,125,151,115],sakura:[107,127,147,118],
 bamboo:[106,125,145,116],honey:[106,125,146,116],arcade:[106,125,146,115],captain:[106,125,145,116]
};
const xiCostumeFrames={
  working:[[4,280],[5,180],[4,360],[5,240],[4,290],[5,180],[4,780],[6,160],[4,380]],
  complete:[[8,770],[9,930],[8,870],[9,2100]],
  interrupted:[[10,1450],[7,670],[10,1050]],
  waiting:[[7,2500],[4,850]],idle:[[0,4000]],sleep:[[11,4000]]
};
function xiPaintIllustration(pen,sheet,id,index){
  const w=sheet.naturalWidth/4,h=w;
  // Per-frame registration at the 252 px drawing scale, aligned at the shoes and keyboard.
  const [dx,dy]=xiDayRegistration[id]?.(index)??[id==='letters'?-6:xiNewLooks[id]?.offset?.[index]||0,0];
  pen.clearRect(0,0,252,252);
  if(xiSheetRows(id)!==3){
    // New cells are already aligned at the 252px drawing scale.
    pen.drawImage(sheet,(index%4)*w,Math.floor(index/4)*h,w,h,0,0,252,252);
    return;
  }
  if(id==='duet'){
    // Measure the transparent gutters between costumes, including the cat's
    // bow. Centre on the shoes, not the outstretched hand.
    const col=index%4,line=Math.floor(index/4);
    pen.drawImage(sheet,(col+[18,18,16,0][col]/362)*w,line*h,w,h,
      col===3?0:6,[11,18,9][line],238,238);
    return;
  }
  pen.drawImage(sheet,(index%4)*w,Math.floor(index/4)*h,w,h,7+dx,10+dy,238,238);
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
.portrait canvas{display:block;width:100%;height:100%;pointer-events:none;filter:drop-shadow(0 2px 3px #170e3844);
 opacity:1;transition:opacity 135ms cubic-bezier(.22,.61,.36,1),filter 135ms ease}
.portrait canvas.xi-blending{opacity:.68;filter:drop-shadow(0 2px 3px #170e3844) blur(.15px)}
.dock[data-pose="idle"] .portrait canvas{animation:xi-breathe var(--xi-breathe,3.4s) ease-in-out infinite;transform-origin:50% 100%}
.dock[data-story-paused] .portrait canvas{animation-play-state:paused;transition:none}
@keyframes xi-breathe{0%,100%{transform:translateY(0) scaleY(1)}50%{transform:translateY(-.6px) scaleY(1.006)}}
@media(prefers-reduced-motion:reduce){.portrait canvas{transition:none}.portrait canvas.xi-blending{opacity:1;filter:drop-shadow(0 2px 3px #170e3844)}.dock[data-pose="idle"] .portrait canvas{animation:none}}
.left .portrait canvas{scale:-1 1}
.dock[data-reaction] .pose-name{opacity:1}
.dock[data-lantern] .pose-name{opacity:1}
.dock[data-lantern=light] .portrait canvas{filter:drop-shadow(0 0 6px #fdae3877)}
.dock[data-story=dreamtime] .portrait canvas,.dock[data-story=desk] .portrait canvas{animation:xi-breathe 4s ease-in-out infinite;transform-origin:50% 95%}
.dock[data-story-paused] .portrait canvas{animation-play-state:paused}
.pat-hearts{position:absolute;pointer-events:none;inset:0;z-index:3}
.pat-hearts i{position:absolute;left:25%;top:22%;font:700 clamp(10px,calc(var(--pet)*.12),21px) Georgia;
 color:#ff82b0;text-shadow:0 0 3px white;animation:xi-pat-heart 1.25s ease-out both}
.pat-hearts i:nth-child(2){left:55%;top:17%;animation-delay:.14s;color:#ffc3dc}
.pat-hearts i:nth-child(3){left:70%;top:27%;animation-delay:.26s}
@keyframes xi-pat-heart{0%{opacity:0;transform:translateY(30%) scale(.4)}28%,61%{opacity:1}100%{opacity:0;transform:translateY(-145%) scale(1.12) rotate(14deg)}}
@media(prefers-reduced-motion:reduce){.dock[data-story] .portrait canvas{animation:none}.pat-hearts{display:none}}
.charm{position:absolute;top:16%;right:2%;pointer-events:none;color:#da5699;text-shadow:0 1px 3px white,0 0 4px white;font:bold 22px Georgia}
.dock[data-reaction] .charm{animation:xi-charm 1s ease-out both}
@keyframes xi-charm{from{opacity:0;transform:translateY(8px)}25%,75%{opacity:1}to{opacity:0;transform:translateY(-18px)}}
.dock.perched .portrait{clip-path:inset(0 0 1% 0 round 0 0 12px 12px)}
@media(prefers-reduced-motion:reduce){.dock[data-reaction] .charm{animation:none}}
.scene-fx{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:2}
.scene-fx i{position:absolute;opacity:0;font-style:normal;animation:xi-petal 1600ms ease-out var(--delay) both;
  color:#fa84ad;font-size:15px;text-shadow:0 0 3px #fff9}
.scene-fx[data-sky=stars] i{animation-name:xi-star;color:#ffcd5b}
.scene-fx[data-sky=sunrise] i{animation-name:xi-star;color:#ffbd50;font-size:clamp(9px,calc(var(--pet)*.11),21px);text-shadow:0 0 4px #fff2ba}
.scene-fx[data-sky=meadow] i{animation-name:xi-petal;color:#a4d981;font-size:clamp(9px,calc(var(--pet)*.11),20px)}
.scene-fx[data-sky=meadow] i:nth-child(odd){color:#fff1a9}
.scene-fx[data-sky=firefly] i{width:5%;aspect-ratio:1;border-radius:50%;background:#fff8bc;box-shadow:0 0 7px 2px #ecc55e99;animation-name:xi-glowfly}
.scene-fx[data-sky=firefly] i:nth-child(odd){background:#d9eeff;box-shadow:0 0 7px 2px #baa6ffa6}
@keyframes xi-glowfly{0%{transform:scale(.4)}25%,68%{opacity:.96}50%{transform:translate(-80%,-185%)}100%{transform:translate(70%,-560%) scale(.5)}}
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
.scene-fx[data-sky=clouds] i{animation-name:xi-vapor;width:13%;height:5%;border-radius:99px;
 background:linear-gradient(#fff,#c8ddff);filter:drop-shadow(0 0 2px #92afff)}
.scene-fx[data-sky=clouds] i:before,.scene-fx[data-sky=clouds] i:after{content:"";position:absolute;left:16%;bottom:30%;
 width:50%;aspect-ratio:1;background:white;border-radius:50%}
.scene-fx[data-sky=clouds] i:after{left:54%;width:30%}
@keyframes xi-vapor{0%{transform:translateY(140%) scale(.35)}22%,54%{opacity:.97}
 48%{transform:translate(32%,-170%) scale(1)}100%{transform:translate(-36%,-670%) scale(.55)}}
.scene-fx[data-sky=dream] i{animation-name:xi-lantern;width:11%;aspect-ratio:1;
 background:radial-gradient(#fffee8 12%,#ffce64 60%,#ff9f4c);
 clip-path:polygon(50% 0,66% 31%,100% 38%,75% 62%,79% 98%,50% 80%,19% 98%,25% 62%,0 38%,34% 31%)}
.scene-fx[data-sky=dream] i:nth-child(even){background:radial-gradient(#fff 10%,#caacff 60%,#a578f7)}
@keyframes xi-lantern{0%{transform:rotate(-24deg) scale(.2)}32%,66%{opacity:1}
 40%{transform:translateY(-100%) rotate(18deg) scale(1.18)}100%{transform:translateY(-320%) rotate(-22deg) scale(.6)}}
.scene-fx[data-sky=foam] i{animation-name:xi-latte;width:10%;aspect-ratio:1;border-radius:50%;
 background:radial-gradient(circle at 36% 28%,white 14%,#fff8ec 24%,#f1b774 66%,#e69a65);
 box-shadow:inset 0 0 0 1px #fff8dd,0 0 4px #c2865c66}
.scene-fx[data-sky=foam] i:nth-child(3n){background:linear-gradient(#ffe3ad,#d88145);border-radius:0;box-shadow:none;
 clip-path:polygon(50% 94%,3% 46%,1% 25%,12% 8%,32% 5%,50% 22%,68% 5%,88% 8%,99% 25%,97% 46%)}
@keyframes xi-latte{0%{transform:scale(.2)}24%,78%{opacity:1}55%{transform:translate(-33%,-196%) scale(1)}
 84%{transform:translate(24%,-290%) scale(1.24)}100%{transform:translate(27%,-310%) scale(.12)}}
.scene-fx[data-sky=fortune] i{animation-name:xi-foil;width:6%;height:9%;border-radius:1px;
 background:linear-gradient(135deg,#f19a13,#fffbad 44%,#f7aa2e 68%,#fff39a)}
.scene-fx[data-sky=fortune] i:nth-child(3n){background:linear-gradient(145deg,#ff8471,#d72727 55%,#fb7569)}
@keyframes xi-foil{0%{transform:translateY(85%) rotate(12deg)}20%,76%{opacity:1}
 34%{transform:translate(68%,-204%) rotate(145deg) scaleX(.5)}
 100%{transform:translate(-82%,315%) rotate(370deg) scaleX(.87)}}
.scene-fx[data-sky=snow] i{animation-name:xi-flurry;color:#f6fdff;line-height:1;font-family:"Segoe UI Symbol",sans-serif;
 font-size:clamp(7px,calc(var(--pet) * .125),26px);text-shadow:0 0 2px #378cc4,0 0 4px #76d4ff}
@keyframes xi-flurry{0%{transform:translate(24%,-90%) rotate(-25deg)}18%,76%{opacity:1}
 45%{transform:translate(-30%,155%) rotate(55deg)}100%{transform:translate(22%,420%) rotate(135deg)}}
.scene-fx[data-sky=orbit] i{animation-name:xi-orbit;width:6%;aspect-ratio:1;border-radius:50%;
 background:radial-gradient(at 32% 24%,#fff,#ffe786 32%,#fa9a40 90%);box-shadow:0 0 5px #feb85f;
 offset-path:ellipse(42% 39% at 50% 50%);offset-rotate:0deg}
.scene-fx[data-sky=orbit] i:nth-child(even){background:radial-gradient(at 32% 24%,#fff,#9ef0ff 30%,#9674f4 92%);box-shadow:0 0 5px #8772e7}
.scene-fx[data-sky=orbit] i:nth-child(3n+1):after{content:"";position:absolute;inset:25% -45%;
 border:1px solid #ffdb8d;border-radius:50%;transform:rotate(-32deg)}
@keyframes xi-orbit{0%{offset-distance:var(--start);transform:scale(.4)}18%,78%{opacity:1}
 55%{transform:scale(1.14)}100%{offset-distance:calc(var(--start) + 32%);transform:scale(.4)}}
.scene-fx[data-sky=drizzle] i{animation:xi-drip 1300ms ease-in var(--delay) both;width:6.5%;aspect-ratio:1;border-radius:85% 7% 70% 55%;
 background:radial-gradient(circle at 33% 52%,#f9ffff 12%,#8aeeff 22%,#389bdd 72%,#8beeff);box-shadow:0 0 2px #3986d677}
@keyframes xi-drip{0%{transform:translate(75%,-100%) rotate(-28deg)}22%,86%{opacity:1}
 80%{transform:translate(-50%,785%) rotate(-28deg)}86%{transform:translate(-53%,805%) scale(1.6,.28)}
 100%{transform:translate(-62%,808%) scale(2.5,.12)}}
.scene-fx[data-sky=blossom] i{animation-name:xi-sakura;width:8%;aspect-ratio:1.22;border-radius:95% 15% 88% 23%;
 background:linear-gradient(35deg,#ff76a1,#ffb7cf 54%,#fff4f6);box-shadow:0 0 2px #fd7c9e;
 clip-path:polygon(0 0,61% 0,69% 23%,86% 0,100% 0,100% 100%,0 100%)}
@keyframes xi-sakura{0%{transform:translate(32%,-65%) rotate(-36deg)}24%,80%{opacity:1}
 44%{transform:translate(-106%,218%) rotate(130deg) scaleY(.61)}
 100%{transform:translate(58%,760%) rotate(320deg)}}
.scene-fx[data-sky=bamboo] i{animation-name:xi-bamboo;width:10%;aspect-ratio:2.6;border-radius:100% 0 100% 0;
 background:linear-gradient(158deg,#c7ee93 15%,#5ab286 44%,#eef7b2 48%,#248b6c 55%,#136a59);
 filter:drop-shadow(0 1px 1px #164c4c42)}
.scene-fx[data-sky=bamboo] i:nth-child(odd){filter:hue-rotate(-26deg)}
@keyframes xi-bamboo{0%{transform:translate(0,-94%) rotate(-40deg)}19%,80%{opacity:1}
 32%{transform:translate(36%,389%) rotate(58deg)}64%{transform:translate(-66%,845%) rotate(-32deg)}
 100%{transform:translate(25%,1480%) rotate(77deg)}}
.scene-fx[data-sky=honey] i{animation-name:xi-daisy;width:10%;aspect-ratio:1;
 background:radial-gradient(circle,#fbd452 13%,#eb9422 26%,transparent 28%),
 radial-gradient(ellipse 19% 30% at 50% 28%,#fff 63%,#ffe8b3 88%,transparent 94%),
 radial-gradient(ellipse 19% 30% at 50% 72%,#fff 63%,#ffe8b3 88%,transparent 94%),
 radial-gradient(ellipse 30% 19% at 28% 50%,#fff 63%,#ffe8b3 88%,transparent 94%),
 radial-gradient(ellipse 30% 19% at 72% 50%,#fff 63%,#ffe8b3 88%,transparent 94%);filter:drop-shadow(0 0 1px #e39120)}
.scene-fx[data-sky=honey] i:nth-child(3n){width:6%;border-radius:70% 9% 60% 48%;
 background:radial-gradient(circle at 38% 45%,#fff8c9 10%,#ffc14b 23%,#df7414 78%)}
@keyframes xi-daisy{0%{transform:translate(0,-32%) rotate(-45deg) scale(.55)}23%,78%{opacity:1}
 56%{transform:translate(-65%,312%) rotate(150deg)}100%{transform:translate(34%,641%) rotate(255deg)}}
.scene-fx[data-sky=pixel] i{animation:xi-pixel 1450ms steps(10) var(--delay) both;width:9%;aspect-ratio:11/9;
 background:linear-gradient(140deg,#ffb7df 16%,#ff4baf 42%,#a92cd2 88%);
 clip-path:polygon(0 11%,9% 11%,9% 0,36% 0,36% 11%,45% 11%,45% 22%,55% 22%,55% 11%,64% 11%,64% 0,91% 0,91% 11%,100% 11%,100% 44%,91% 44%,91% 55%,82% 55%,82% 66%,73% 66%,73% 77%,64% 77%,64% 88%,55% 88%,55% 100%,45% 100%,45% 88%,36% 88%,36% 77%,27% 77%,27% 66%,18% 66%,18% 55%,9% 55%,9% 44%,0 44%)}
.scene-fx[data-sky=pixel] i:before{content:"";position:absolute;inset:16% 68% 68% 17%;background:white}
.scene-fx[data-sky=pixel] i:nth-child(even){background:linear-gradient(140deg,#a9fffe,#20d7fe 50%,#736bef)}
@keyframes xi-pixel{0%{transform:scale(.3)}16%,80%{opacity:1}36%{transform:translate(-44%,-124%) scale(1.13)}
 76%{transform:translate(24%,-325%)}100%{transform:translate(0,-484%) scale(.48)}}
.scene-fx[data-sky=sails] i{animation-name:xi-sail;width:12%;aspect-ratio:1;filter:drop-shadow(0 1px 1px #75394a58)}
.scene-fx[data-sky=sails] i:before,.scene-fx[data-sky=sails] i:after{content:"";position:absolute;inset:0}
.scene-fx[data-sky=sails] i:before{background:linear-gradient(90deg,#fff2cb 47%,transparent 47% 54%,#f3545a 54%);
 clip-path:polygon(48% 2%,88% 66%,13% 66%)}
.scene-fx[data-sky=sails] i:after{background:linear-gradient(#f0b358 78%,#33487f 78%);
 clip-path:polygon(0 69%,100% 69%,78% 96%,22% 96%)}
@keyframes xi-sail{0%{transform:translate(-62%,48%) rotate(-14deg) scale(.5)}22%,76%{opacity:1}
 33%{transform:translate(-10%,-50%) rotate(9deg)}66%{transform:translate(36%,-118%) rotate(-12deg)}
 100%{transform:translate(92%,-240%) rotate(13deg) scale(.72)}}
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
// Both consumers use the host's local, deferred image transport. Only the
// desktop player takes the preloaded image and owns the live animation cache.
function xiLookAsset(ctx,key){return ctx.asset('assets/'+key+'.webp')}
function xiLoadLook(image,url){image.src=url}
function xiDragon(ctx,dock,face,photo,button,onSurface,pal){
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
  let backupTimer=0,backupStarted=false;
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
  const hearts=el('span','pat-hearts','',face);hearts.setAttribute('aria-hidden','true');
  let heartTimer,dayActs=false,daySky=false,slotSeen='',warmOn=true,heat=null,lastBatch=0;
  let gazeOn=false,gazeFrame=0,gazeTimer=0,lastGaze=0,eyes=false;
  function resetEyes(){
    if(gazeFrame)cancelAnimationFrame(gazeFrame);
    clearTimeout(gazeTimer);gazeFrame=0;
    if(!eyes)return;
    eyes=false;
    const img=illustrations.get(outfit);
    if(!disposed&&previous===outfit+'-0'&&validSheet(img))xiPaintIllustration(pen,img,outfit,0);
  }
  function canLook(){
    return gazeOn&&showing&&!disposed&&!document.hidden&&!media?.matches&&!canvas.hidden&&
      mode==='idle'&&!story&&!reaction&&!activeDelivery&&!glowing&&!perched&&demoStart==null&&previous===outfit+'-0';
  }
  function followEyes(e){
    if(!canLook()||e.buttons||e.pointerType==='touch'||gazeFrame||performance.now()-lastGaze<42)return;
    const {clientX:x,clientY:y}=e;
    gazeFrame=requestAnimationFrame(()=>{
      gazeFrame=0;if(!canLook())return;
      const img=illustrations.get(outfit),b=face.getBoundingClientRect();
      if(!validSheet(img)||!b.width)return;
      const dx=x-b.left-b.width*.5,dy=y-b.top-b.height*.48;
      const dist=Math.max(95,Math.hypot(dx,dy));
      const u=dx/dist*(dock.classList.contains('left')?-1:1),v=dy/dist;
      lastGaze=performance.now();
      xiPaintIllustration(pen,img,outfit,0);
      const iris=xiIris[outfit];
      for(let i=0;i<4;i+=2){
        const cx=iris[i],cy=iris[i+1];
        pen.save();
        pen.beginPath();pen.ellipse(cx,cy,8.25,4.5,-.21,0,2*Math.PI);pen.clip();
        const px=cx+u*3.5,py=cy+v*1.7;
        const shade=pen.createRadialGradient(px,py-1,1,px,py,7.5);
        shade.addColorStop(0,'#3e1d7dcc');shade.addColorStop(.65,'#6740a86b');shade.addColorStop(1,'#996bde00');
        pen.fillStyle=shade;pen.fillRect(cx-10,cy-7,20,14);
        pen.fillStyle='#ffffffeb';pen.beginPath();pen.arc(px+1.4,py-1,1.75,0,2*Math.PI);pen.fill();
        pen.restore();
      }
      eyes=true;clearTimeout(gazeTimer);gazeTimer=setTimeout(resetEyes,1800);
    });
  }
  function eyeTracking(flag){
    if(gazeOn===flag)return;
    gazeOn=flag;
    if(flag)document.addEventListener('pointermove',followEyes,{passive:true});
    else{document.removeEventListener('pointermove',followEyes);resetEyes()}
  }
  function dailyOptions(acts,sky,gaze,warm){
    dayActs=acts;daySky=sky;warmOn=warm;
    eyeTracking(gaze);
    if(!warmOn&&heat){heat=null;configure()}
    if(!dayActs&&story?.daily&&!story.manual)stopStory();
  }
  // Display only. Starting or finishing an animation cannot submit a request.
  function warm(row,source='manual'){
    if(disposed||!warmOn||!row)return;
    const now=Date.now();
    if(source==='clock'){
      if(row.state==='running'){
        if(!Number.isFinite(row.at)||now-row.at>180000||now<row.at||row.at<=lastBatch)return;
      }else{
        if(!Number.isFinite(row.finishedAt)){
          if(heat?.source===source&&!heat.done&&row.at===heat.batch){heat=null;configure()}
          return;
        }
        if(row.finishedAt<=lastBatch)return;
        lastBatch=row.finishedAt;
        if(now-lastBatch>20000||lastBatch>now+2000){
          if(heat?.source===source&&!heat.done){heat=null;configure()}
          return;
        }
      }
    }
    if(row.state==='running'){
      if(heat?.source===source&&!heat.done)return;
      if(heat&&!heat.done&&source==='clock')return;
      heat={source,start:now,batch:row.at,until:(source==='clock'?row.at:now)+180000};
    }else{
      if(heat&&!heat.done&&heat.source!==source)return;
      const ok=row.state==='ready'&&(row.completed==null||row.completed>0);
      if(ok){
        const start=heat&&!heat.done?heat.start:now;
        heat={source,start,done:Math.max(now,start+1450),until:Math.max(now,start+1450)+2450};
      }else if(heat?.source===source&&!heat.done)heat=null;
      else return;
    }
    if(heat&&story&&!story.manual)stopStory();
    configure();
  }
  const illustrations=new Map(),pendingSheets=new Set(),waitingSheets=new Map();
  let outfit='classic',story=null,autoStories=false,idleDue=0,rotation=0,route,storyListener,frameListener;
  let loopPreview=false,blendFrame=0;
  let together='',pairDemo='',pairTimer=0,pairListener,calling='';
  const pairedArt=()=>xiPairSheet(outfit,pal?.key?.());
  function idleTitle(){
    if(calling===outfit)return xiPartners[calling].duo;
    const greeting=pal?.active()&&({luna:'托起月牙',raincoat:'和伙伴打招呼'})[outfit];
    return greeting||xiNewLooks[outfit]?.idle||xiDragonTitles.idle;
  }
  pal?.onTrick?.(key=>{
    calling=key;
    if(showing&&!disposed&&!document.hidden&&mode==='idle'&&!story&&!reaction&&!glowing&&!activeDelivery&&!pairDemo&&demoStart==null){
      label.textContent=idleTitle();
      face.setAttribute('aria-label','小白龙 · '+label.textContent+'，展开或收起用量气泡');
      previous=-1;tick();
    }
  });
  function endPairDemo(){
    if(!pairDemo)return;
    clearTimeout(pairTimer);pairDemo='';mode='';pairListener?.('');
    delete dock.dataset.duetPreview;
  }
  // Use one illustration for the two characters only during contact. Keep
  // the separate animal in place until the combined drawing is decoded.
  pal?.onPair?.(kind=>{
    if(kind){
      const sheet=pairedArt(),n=xiDuetLooks.indexOf(outfit)%4;
      if(!sheet||story||glowing||reaction||activeDelivery||!showing||disposed||document.hidden||
          mode!==(kind==='hug'?'complete':'sleep'))return false;
      const image=sheetFor(sheet);
      if(!validSheet(image)||!image.complete)return false;
      clearTimeout(timer);soften();together=kind;dock.dataset.pair=kind;
      xiPaintIllustration(pen,image,sheet,n+(kind==='hug'?4:8));
      previous=-1;canvas.hidden=false;photo.hidden=true;
    }else{
      together='';delete dock.dataset.pair;
      if(!disposed&&mode&&showing&&!document.hidden){soften();tick()}
    }
    return true;
  });
  function playPair(key){
    if(!pal?.active()||!Object.hasOwn(xiDuetNames,key)||!showing||waiting||disposed||document.hidden)return false;
    if(pairDemo===key){endPairDemo();configure();return true}
    if(!pal.hasRoom())return 'space';
    endPairDemo();
    if(key==='lantern')return playStory('lantern');
    if(story)stopStory();
    demoStart=previewStart=null;reaction='';clearScene();
    pairDemo=key;pairListener?.(key);dock.dataset.duetPreview=key;
    const sheet=pairedArt();
    if(sheet&&illustrations.get(sheet)===null)illustrations.delete(sheet);
    mode='';configure();
    pal.sync(route,mode,['complete','interrupted','sleep'].includes(key)?key:'');
    if(key==='pat')pal.cue('beg');
    pairTimer=setTimeout(()=>{endPairDemo();configure()},key==='pat'?1800:3300);
    return true;
  }
  function endBlend(){
    if(blendFrame)cancelAnimationFrame(blendFrame);
    blendFrame=0;canvas.classList.remove('xi-blending');
  }
  function soften(){
    endBlend();
    if(disposed||canvas.hidden||!canvas.isConnected||media?.matches||
       typeof requestAnimationFrame!=='function'||typeof cancelAnimationFrame!=='function')return;
    canvas.classList.add('xi-blending');
    blendFrame=requestAnimationFrame(()=>{blendFrame=requestAnimationFrame(endBlend)});
  }
  function markStory(id,finished=false){
    if(dock.dataset.story===id)return;
    if(id)dock.dataset.story=id;
    else {delete dock.dataset.story;delete dock.dataset.storyFrame;delete dock.dataset.storyPaused}
    pal?.story(id,finished);
    storyListener?.(id,finished);
  }
  function tellFrame(){
    dock.toggleAttribute('data-story-paused',!!story?.paused);
    frameListener?.(story?.index??0,!!story?.paused,!!media?.matches);
  }
  function validSheet(image,key){
    if(!image?.naturalWidth)return false;
    const rows=4*image.naturalHeight/image.naturalWidth;
    return key?rows===xiSheetRows(key):rows===3||rows===5||rows===2||rows===xiLookRows;
  }
  function pumpSheets(){
    if(pendingSheets.size>=2)return;
    for(const [key,url] of waitingSheets){
      waitingSheets.delete(key);
      const cached=illustrations.get(key);
      if(cached?.complete&&validSheet(cached))continue;
      startSheet(key,url);
      if(pendingSheets.size>=2)break;
    }
  }
  function startSheet(key,url){
    const prepared=ctx.takeCostume?.(key);
    const image=validSheet(prepared,key)&&prepared.complete?prepared:document.createElement('img');
    illustrations.set(key,image);pendingSheets.add(key);image.decoding='async';
    let settled=false;
    const finish=ok=>{
      if(settled)return;settled=true;pendingSheets.delete(key);
      if(!ok){
        illustrations.set(key,null);pumpSheets();
        if(disposed)return;
        if(story?.sheet===key){if(outfit===key)fallbackAtlas();stopStory()}
        else if(!story&&key===xiDaySheet(outfit,'lantern')&&(glowing||mode==='sleep'))tick();
        else if(!story&&outfit===key){fallbackAtlas();previous=-1;step=0;tick()}
        return;
      }
      pumpSheets();
      if(disposed||!mode||!showing||document.hidden)return;
      if(key===pairedArt()&&mode==='waiting'&&!story)tick();
      else if((story?.sheet||outfit)===key&&(!story||!story.loaded)){previous=-1;step=0;tick()}
      else if(!story&&key===xiDaySheet(outfit,'lantern')&&(glowing||mode==='sleep'))tick();
    };
    image.onload=()=>finish(validSheet(image,key));
    image.onerror=()=>finish(false);
    if(image!==prepared)xiLoadLook(image,url);
    // The local test harness resolves images synchronously. Real browsers
    // reach this branch only for an already decoded cache entry.
    if(image.complete&&validSheet(image,key))finish(true);
    return image;
  }
  function freeSheetSlot(){
    for(const name of pendingSheets){
      if(name===outfit||name===story?.sheet)continue;
      const image=illustrations.get(name);
      if(image){image.onload=image.onerror=null;illustrations.delete(name)}
      pendingSheets.delete(name);return true;
    }
    return false;
  }
  function sheetFor(key){
    if(illustrations.has(key))return illustrations.get(key);
    const url=xiLookAsset(ctx,key);
    if(!url){illustrations.set(key,null);return null}
    // Keep the current costume and the most recent acts. Release old decoded
    // atlases after a wardrobe tour, even when the settings panel stays open.
    const decoded=[...illustrations].filter(([,img])=>validSheet(img));
    for(const [name,img] of decoded){
      if(decoded.length<4)break;
      if(!img||name===outfit||name===story?.sheet)continue;
      img.onload=img.onerror=null;
      illustrations.delete(name);
    }
    if(pendingSheets.size>=2)freeSheetSlot();
    if(pendingSheets.size>=2){
      const placeholder={complete:false,src:''};
      illustrations.set(key,placeholder);waitingSheets.set(key,url);return placeholder;
    }
    return startSheet(key,url);
  }
  function stopStory(finished=false){
    clearTimeout(timer);
    const bedtime=finished&&story?.id==='dreamtime'&&!story.manual;
    // Idle interludes share the quiet interval with the costume's own act.
    if(!story?.daily||story.manual)idleDue=Date.now()+28000;
    if(!finished||story?.sheet!==outfit)clearScene();
    if(story&&canvas&&!canvas.hidden)soften();
    story=null;markStory(undefined,finished);tellFrame();
    previous=-1;mode='';step=0;configure();
    if(bedtime&&mode==='sleep'&&pal?.active()){
      const sheet=pairedArt();if(sheet)sheetFor(sheet);
      pal.tuck();
    }
  }
  function playStory(id,manual=true,seekTo){
    if(disposed||!showing||document.hidden||waiting||!Object.hasOwn(xiActs,id))return false;
    endPairDemo();
    const seeking=Number.isInteger(seekTo);
    if(manual&&story?.id===id&&!seeking){stopStory();return true}
    const [title,standard,first,times,order]=xiActs[id];
    const custom=xiDaySheet(outfit,id),sheet=custom||standard;
    const base=custom?xiDayRows[id]-(custom.startsWith('rest-')?12:0):first,cels=custom?null:order;
    if(manual&&illustrations.get(sheet)===null)illustrations.delete(sheet);
    if(!sheetFor(sheet))return false;
    clearScene();delete dock.dataset.storyFrame;
    if(seeking)endBlend();else soften();
    demoStart=previewStart=null;reaction='';
    story={id,title,sheet,base,times,cels,daily:standard==='days',manual,started:Date.now(),from:state.mode(Date.now(),waiting),
      index:seeking?seekTo:media?.matches?3:0,paused:seeking,loaded:false,edited:seeking};
    previous=-1;mode='';configure();return true;
  }
  // The preview and the live pose share one clock. A held frame has no
  // running timer. A loop stays inside its story so it cannot outlive it.
  function seekStory(id,index){
    if(!Number.isInteger(index)||index<0||index>3||disposed||waiting||!showing||document.hidden)return false;
    if(!story||story.id!==id)return playStory(id,true,index);
    clearScene();endBlend();
    Object.assign(story,{manual:true,paused:true,edited:true,index,remaining:0});
    tick();return true;
  }
  function togglePlayback(id){
    if(!story)return playStory(id);
    if(media?.matches){stopStory();return true}
    story.manual=true;
    if(!story.paused){
      story.paused=true;
      story.remaining=Math.max(1,(story.due||Date.now()+story.times[story.index])-Date.now());
      clearScene();endBlend();
    }else story.paused=false;
    tick();return true;
  }
  function advanceStory(current){
    if(disposed||!showing||document.hidden||story!==current||current.paused)return;
    if(current.index<3)current.index++;
    else if(current.manual&&loopPreview&&!media?.matches){
      clearScene();
      current.index=0;current.edited=false;current.started=Date.now();
      token++;drawn.clear();soften();
    }else {stopStory(true);return}
    current.due=0;tick();
  }
  function automatic(flag){
    if(autoStories!==!!flag)idleDue=0;
    autoStories=!!flag;
    if(!flag&&story&&!story.manual)stopStory();
  }
  function considerStory(){
    const now=Date.now();
    if(story||pairDemo||!showing||!['idle','sleep'].includes(mode)||delivery||reaction||activeDelivery||heat||demoStart!=null||previewStart!=null||
       document.hidden||!autoStories||media?.matches||perched)return;
    if(dayActs){
      const quiet=state.quiet(now);
      // Anchor the first costume act even if the first visible tick is a stretch.
      if(!idleDue&&quiet<12000&&!night&&mode==='idle')idleDue=now+14000-quiet;
      const cue=quiet>=(xiDaySheet(outfit,'dreamtime')?90000:92000)?'dreamtime':quiet>=76000&&quiet<86000?'yawn':
        quiet>=35000&&quiet<41000?'desk':quiet>=7000&&quiet<12000?'stretch':'';
      if(quiet<7000)slotSeen='';
      if(cue&&cue!==slotSeen){
        slotSeen=cue;
        if((!night||cue==='dreamtime'||cue==='yawn')&&playStory(cue,false))return;
      }
    }
    if(night||mode!=='idle')return;
    if(!idleDue)idleDue=now+14000;
    if(now<idleDue)return;
    idleDue=now+28000;
    const key=outfit==='classic'?['classic','letter','heart','bubbles'][rotation++%4]:outfit;
    if(pal?.active())return;
    if(key)playStory(key,false);
  }
  function paintExtra(key,slot){
    const img=sheetFor(key);
    if(!validSheet(img,key)||!img.complete)return false;
    const marker=key+'-'+slot;
    if(previous!==marker){
      // The lowered tassel extends 13 px below the usual shoe baseline.
      // Keep the extra room inside the sprite without moving the hit area.
      canvas.style.translate=key==='daily-sakura'&&slot===8?'0 5.16%':'';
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
  function clearScene(){
    clearTimeout(fxTimer);fx.replaceChildren();fxUntil=0;
  }
  function scenery(value){
    if(value===scene)return;
    scene=value;clearScene();
  }
  function burst(manual=false,override=''){
    if(!showing||disposed||media?.matches||document.hidden||scene==='off'||!manual&&Date.now()<fxUntil)return;
    const timed=xiDaylight(new Date().getHours());
    const sky=override|| (scene==='daylight'?timed:scene==='auto'?
      (daySky&&(!story||story.daily)?timed:xiNewLooks[story?.sheet]?.sky||xiNewLooks[outfit]?.sky||'stars'):scene);
    fx.dataset.sky=sky;fx.replaceChildren();
    fxUntil=Date.now()+2000;
    const rising=xiRisingSkies.has(sky);
    const sides=rising||['roses','osmanthus','fortune','snow','orbit','drizzle','blossom','bamboo','honey'].includes(sky);
    for(let i=0;i<(sides?6:9);i++){
      const spark=el('i','',xiSceneGlyph(sky,i),fx);
      if(sky==='orbit'){
        // Transforming the whole element also shrinks its motion path.
        spark.style.setProperty('--start',i*100/6+'%');
        spark.style.width=[7,5,4,6,5,4][i]+'%';
      }
      else{
        spark.style.left=(sides?[8,80,16,73,5,85][i]:i*37%88+3)+'%';
        spark.style.top=((rising?46:sky==='stars'||sky==='fortune'?32:0)+i*13%31)+'%';
        if(sides)spark.style.scale=String([1,.82,.65,.67,.92,.74][i]);
      }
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
  let activeDelivery='',previewStart=null,glowing='';
  const previews=['check','ready','transfer','lost','retry','failed','success'];
  function previewUpdate(){
    endPairDemo();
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
  function fallbackAtlas(){
    if(seasonRow>=0)atlas();
    if(row>=0&&!ward){
      const url=ctx.asset('assets/wardrobe.webp');
      if(url){ward=document.createElement('img');ward.decoding='async';
        ward.onload=()=>{previous=-1;if(mode)tick()};ward.src=url}
    }
  }
  function dress(key,dark,holiday){
    if(!Object.hasOwn(xiNewLooks,key))key='classic';
    if(dock.dataset.outfit===key&&night===dark&&party===holiday)return;
    if(outfit!==key){endPairDemo();pal?.redress?.();clearScene();reaction='';if(canvas&&!canvas.hidden)soften()}
    outfit=key;dock.dataset.outfit=key;idleDue=0;
    dock.style.setProperty('--xi-breathe',(xiNewLooks[key]?.breath||3.4)+'s');
    seasonRow=xiSeasonal.findIndex(([id])=>id===key);
    row=xiWardrobe.findIndex(([id])=>id===key);night=dark;party=holiday;
    if(story)stopStory();
    if(illustrations.get(key)===null)illustrations.delete(key);
    for(const act of ['dreamtime','desk']){
      const day=xiDaySheet(key,act);
      if(day&&illustrations.get(day)===null)illustrations.delete(day);
    }
    if(!sheetFor(key))fallbackAtlas();
    previous=-1;mode='';configure();
  }
  function react(key){
    if(!reactions[key]||pairDemo||waiting||glowing||demoStart!=null||Date.now()<reactionEnd&&key===reaction)return;
    if(story&&!story.manual&&key==='pat')stopStory();
    if(story)return;
    if(key==='pat'){
      state.wake(Date.now());slotSeen='';
      if(!media?.matches){
        clearTimeout(heartTimer);hearts.replaceChildren();
        for(let i=0;i<3;i++)el('i','','♥',hearts);
        heartTimer=setTimeout(()=>hearts.replaceChildren(),1600);
      }
    }
    if(['pat','poke','carry'].includes(key))burst();
    if(outfit==='classic')playAtlas();
    previous=-1;reaction=key;reactionEnd=Date.now()+1250;mode='';configure();
  }
  function hideCanvas(){
    canvas.hidden=true;photo.hidden=false;previous=-1;
  }
  function witness(cel,manualAct=false){
    const kind=manualAct||demoStart!=null?'preview':'live',pose=manualAct?'story':mode,key=kind+'-'+pose;
    if(activeDelivery||glowing||pairDemo||reports.has(key)||drawn.has(cel))return;
    drawn.add(cel);
    const min=media?.matches?1:manualAct?4:xiNewLooks[outfit]&&['idle','sleep'].includes(mode)?1:2;
    if(drawn.size<min||typeof requestAnimationFrame!=='function')return;
    const version=token;
    requestAnimationFrame(()=>requestAnimationFrame(()=>{
      if(disposed||token!==version||document.hidden||!showing||!canvas.isConnected||canvas.hidden||reports.has(key))return;
      const b=canvas.getBoundingClientRect();
      if(b.width<8||b.height<8||b.top<0||b.left<0||b.right>innerWidth+1||b.bottom>innerHeight+1||
        (canvas.checkVisibility&&!canvas.checkVisibility({opacityProperty:true,visibilityProperty:true})))return;
      reports.add(key);
      ctx.backend.call('motion',{kind,pose,frames:drawn.size,reduced:!!media?.matches,
        ...(manualAct?{particles:fx.children.length}:{}),
        width:Math.round(b.width),height:Math.round(b.height)}).catch(()=>reports.delete(key));
    }));
  }
  function paint(cel){
    if(!backupStarted)load();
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
      canvas.style.translate='';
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
    if(together&&!story&&!glowing&&!reaction&&mode===(together==='hug'?'complete':'sleep'))return;
    const event=xiDelivery[activeDelivery];
    if(story){
      const current=story,index=current.index;
      if(!current.loaded&&Date.now()-current.started>6500){stopStory();return}
      if(!paintExtra(story.sheet,story.cels?.[index]??story.base+index)){
        tellFrame();
        timer=setTimeout(tick,120);return;
      }
      current.loaded=true;
      dock.dataset.storyFrame=String(index);
      tellFrame();
      if(current.paused)return;
      if(index===3&&!media?.matches)burst(true,current.id==='lantern'?'fortune':'');
      if(current.manual&&!current.edited)witness(index,true);
      const ms=media?.matches?2200:current.remaining||current.times[index];
      current.due=Date.now()+ms;current.remaining=0;
      timer=setTimeout(()=>advanceStory(current),ms);
      return;
    }
    if(glowing&&heat){
      const elapsed=Date.now()-heat.start;
      const cel=glowing==='done'?11:media?.matches?9:elapsed<450?8:elapsed<950?9:10;
      const sheet=xiDaySheet(outfit,'lantern')||'days';
      if(paintExtra(sheet,cel)){
        if(!media?.matches&&cel<10)timer=setTimeout(tick,Math.max(20,(cel===8?450:950)-elapsed));
        return;
      }
      if(illustrations.get(sheet)&&!canvas.hidden){timer=setTimeout(tick,110);return}
    }
    const playClassic=outfit==='classic'&&!event&&play?.complete&&play.naturalWidth&&
      (reaction&&!['happy','spark'].includes(reaction)||!reaction&&perched&&['sleep','working','idle','waiting'].includes(mode));
    if(!playClassic&&Object.hasOwn(xiNewLooks,outfit)&&!event?.[2]){
      const pose=activeDelivery==='transfer'?'working':activeDelivery==='success'?'complete':mode;
      const frames=xiCostumeFrames[pose]||xiCostumeFrames.idle;
      const [slot,duration]=frames[media?.matches?0:step%frames.length];
      if(pose==='waiting'&&!activeDelivery){
        const sheet=pairedArt();
        if(sheet&&paintExtra(sheet,xiDuetLooks.indexOf(outfit)%4))return;
      }
      if(calling===outfit&&pose==='idle'&&!reaction&&!activeDelivery&&!pairDemo&&
         paintExtra(outfit,xiPartners[calling].cel))return;
      if(pal?.active()&&pose==='working')pal.type(slot);
      const reactionSlot={pat:9,poke:pal?.active()?9:3,carry:8,spark:pal?.active()?8:3,happy:8,worried:10}[reaction];
      // Stay on the final cloud pose after dozing off. Do not paint the old
      // animal-in-arms cel while the new sheet is decoding or unavailable.
      const cloud=pose==='sleep'&&!reaction&&!activeDelivery&&xiDaySheet(outfit,'dreamtime');
      if(cloud){
        const starting=dayActs&&autoStories&&!night&&!perched&&!media?.matches&&
          demoStart==null&&slotSeen!=='dreamtime'&&state.quiet(Date.now())>=90000;
        if(paintExtra(cloud,starting?4:7))return;
        if(illustrations.get(cloud)&&!canvas.hidden)return;
      }
      // The ordinary idle cells for these two outfits already hold the animal.
      // After it has left her arms, use the matching moon / greeting pose.
      const solo=pal?.active()&&(pose==='idle'||cloud)?(outfit==='luna'?1:outfit==='raincoat'?9:cloud&&outfit==='rose'?0:slot):slot;
      if(paintExtra(outfit,pairDemo==='pat'?9:reactionSlot??solo)){
        if(!media?.matches&&frames.length>1&&!reaction){
          step=(step+1)%frames.length;timer=setTimeout(tick,duration);
        }
        return;
      }
      // Keep the last visible frame during a local costume fetch. A failed
      // fetch clears the entry and immediately repaints the fallback below.
      const loading=illustrations.get(outfit);
      if(loading&&(!loading.complete||!loading.src)){
        if(!canvas.hidden)return;
        // The small portrait already covers first paint. Let the actual
        // outfit win before spending two more decodes on fallback artwork.
        if(!backupStarted){
          if(!backupTimer)backupTimer=setTimeout(()=>{
            backupTimer=0;
            if(!disposed&&showing&&canvas.hidden&&!document.hidden){load();tick()}
          },250);
          return;
        }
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
       !story.manual&&((next!=='idle'&&!(story.daily&&next==='sleep'))||delivery||night&&!story.daily||perched||media?.matches))){stopStory();return}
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
    if(pairDemo)next=pairDemo==='pat'?'idle':pairDemo;
    const effect=sample||(!pairDemo&&demoStart==null&&!story&&!reaction&&['idle','sleep'].includes(next)?delivery:'');
    if(heat&&now>=heat.until)heat=null;
    const glow=heat&&!pairDemo&&!waiting&&!story&&demoStart==null&&!effect&&!['complete','interrupted'].includes(next)?
      (heat.done&&now>=heat.done?'done':'light'):'';
    if(next===mode&&effect===activeDelivery&&glowing===glow)return;
    resetEyes();
    if(glowing!==glow){
      glowing=glow;soften();
      if(glow)dock.dataset.lantern=glow;else delete dock.dataset.lantern;
      if(glow==='done')burst(true,'fortune');
    }
    if(effect!==activeDelivery)previous=-1;
    activeDelivery=effect;
    if(effect)dock.dataset.delivery=effect;else delete dock.dataset.delivery;
    dock.toggleAttribute('data-demo-update',!!sample);
    mode=next;step=0;token++;drawn.clear();
    dock.dataset.pose=next;
    if(pal?.active()){
      const sheet=pairedArt();
      if(sheet&&['complete','waiting','sleep'].includes(mode)&&!story)sheetFor(sheet);
      pal.sync(route,mode);
      pal.cue(glow==='light'||story?.id==='lantern'?'lamp':reaction==='pat'||pairDemo==='pat'?'beg':'');
    }
    const previewing=demoStart!=null;
    dock.toggleAttribute('data-preview',previewing);
    preview.textContent=previewing?'■':'▶';
    preview.setAttribute('aria-pressed',String(previewing));
    if(reaction)dock.dataset.reaction=reaction;else delete dock.dataset.reaction;
    charm.textContent=glowing?'':xiDelivery[effect]?.[1]||reactions[reaction]?.[1]||({birthday:'🎂',xmas:'❄',spring:'福'})[party]||(row>=0&&mode==='sleep'?'Zz':'');
    if(story){markStory(story.id);tellFrame()}
    const poseTitle=mode==='idle'?idleTitle():xiDragonTitles[mode];
    label.textContent=glowing?(glowing==='done'?'预热成功':'提灯预热'):story?story.title:sample?'预览 · '+xiDelivery[sample][0]:xiDelivery[effect]?.[0]||reactions[reaction]?.[0]||(previewing?'预览 · ':'')+poseTitle;
    if(pairDemo)label.textContent='试播 · '+xiDuetNames[pairDemo];
    face.setAttribute('aria-label','小白龙 · '+label.textContent+'，展开或收起用量气泡');
    tick();
  }
  function pause(){
    endPairDemo();
    resetEyes();clearTimeout(heartTimer);hearts.replaceChildren();
    clearTimeout(timer);clearScene();endBlend();token++;mode='';demoStart=previewStart=null;
    story=null;idleDue=0;markStory();tellFrame();
  }
  function beginPreview(){
    endPairDemo();
    if(story)stopStory();
    previewStart=null;
    demoStart=demoStart==null?Date.now():null;mode='';configure();
  }
  preview.onclick=beginPreview;
  function wake(){state.wake(Date.now());slotSeen='';if(story?.daily&&!story.manual)stopStory();else configure()}
  function visibility(){pal?.show(!document.hidden&&showing);if(document.hidden)pause();else configure()}
  function reduce(){
    resetEyes();clearScene();endBlend();
    if(story&&!story.paused){stopStory();return}
    tellFrame();mode='';configure();
  }
  face.addEventListener('pointerenter',wake);
  document.addEventListener('visibilitychange',visibility);
  media?.addEventListener?.('change',reduce);
  function load(){
    backupStarted=true;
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
      if(pairDemo&&(request||route!==id||transition))endPairDemo();
      if(story&&(route!==id||transition||request))stopStory();
      if(route!==id){idleDue=0;slotSeen=''}
      route=id;configure();considerStory();
      if(!pairDemo&&demoStart==null)pal?.sync(id,mode||state.mode(Date.now(),waiting),transition);
      return transition;
    },
    show(flag){
      if(showing===flag)return;
      showing=flag;
      pal?.show(flag);
      if(!flag){pause();return}
      configure();
    },
    onStory(fn){storyListener=fn},
    playPair,onPairDemo(fn){pairListener=fn},
    partner(value){
      if(!pal)return;
      const key=xiPalKey(value===true?outfit:value);
      if(key===pal.key())return;
      endPairDemo();pal.enable(key);
      if(!story){
        resetEyes();previous=-1;mode='';configure();
      }
    },
    onFrame(fn){frameListener=fn;tellFrame()},
    loop(flag){loopPreview=!!flag},
    seekStory,togglePlayback,
    stopPreview(){if(pairDemo){endPairDemo();configure()}if(story?.manual)stopStory()},
    dress,react,perch,previewUpdate,updateAction,scenery,playScene,playStory,automatic,burst,dailyOptions,warm,surface:()=>canvas.hidden?photo:canvas,
    dispose(){
      disposed=true;eyeTracking(false);clearTimeout(backupTimer);storyListener=frameListener=null;pause();if(seasons)seasons.onload=null;if(ward)ward.onload=null;if(play)play.onload=null;
      for(const img of illustrations.values())if(img)img.onload=img.onerror=null;
      illustrations.clear();
      waitingSheets.clear();pendingSheets.clear();
      for(const img of sheets)if(img)img.onload=img.onerror=null;
      document.removeEventListener('visibilitychange',visibility);
      face.removeEventListener('pointerenter',wake);
      media?.removeEventListener?.('change',reduce);
    }
  };
}
