// A narrow, transparent panorama drawn in the existing companion shadow root.
// All measurements use the composer's client rect. Never read the draft.
const xiRimSeasons={auto:'自动',spring:'春樱',summer:'夏荷',autumn:'秋枫',winter:'冬雪'};
const xiRimLights={auto:'自动',dawn:'晨曦',day:'晴昼',dusk:'晚霞',night:'星夜'};
const xiRimLevels={soft:'轻盈',normal:'标准',rich:'丰富'};
function xiRimTheme(prefs,now=new Date()){
  const month=now.getMonth(),hour=now.getHours();
  const season=['winter','spring','summer','autumn'][Math.floor((month+1)%12/3)];
  const light=hour<6||hour>=18?'night':hour<11?'dawn':hour<16?'day':'dusk';
  return {
    season:prefs.rimSeason==='auto'?season:prefs.rimSeason,
    light:prefs.rimLight==='auto'?light:prefs.rimLight,
    density:prefs.rimLevel
  };
}

const xiRimCss=`
.xi-landscape{position:absolute;pointer-events:none!important;user-select:none;contain:strict;transition:opacity .25s}
.rim-card,.rim-walk{margin:0 0 8px;border:1px solid #e2daf2;border-radius:12px;padding:0 9px;background:linear-gradient(122deg,#f7f3ff,#fff)}
.rim-head,.rim-walk-row{display:flex;align-items:center;justify-content:space-between;gap:5px}
.rim-head .pref-row,.rim-walk-row .pref-row{min-height:35px;min-width:0;gap:6px;font-size:12px}
.tools .rim-toggle{display:flex;align-items:center;min-width:0;gap:5px;min-height:31px;font-size:11.5px;font-weight:600;color:var(--accent)}
.rim-toggle:after{content:"";border:solid currentColor;border-width:0 1.6px 1.6px 0;width:5px;height:5px;transform:rotate(45deg);margin:-3px 3px 0 1px}
.rim-toggle[aria-expanded=true]:after{transform:rotate(225deg);margin-top:3px}
.rim-title{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.rim-choices{padding-bottom:9px}
.rim-window{position:relative;display:block;overflow:hidden;height:48px;border-radius:8px;background:linear-gradient(165deg,#b4d4f4,#fff3e3)}
.rim-window[data-light=dawn]{background:linear-gradient(165deg,#a3b3e3,#ffe5d4)}
.rim-window[data-light=night]{background:linear-gradient(145deg,#20274a,#525980)}
.rim-window[data-light=dusk]{background:linear-gradient(165deg,#816696,#ffbc94)}
.rim-window canvas{position:absolute;bottom:0;width:100%;height:100%}
.rim-options{display:flex;align-items:center;gap:4px;font-size:11px;color:var(--quiet);margin:7px 0 0}
.rim-options>span{margin-right:1px;font-weight:600;flex:none}
.tools .rim-options button,.tools .rim-walk-btn{min-height:25px;border:1px solid transparent;border-radius:8px;font-size:11.5px;text-align:center;color:#615478;background:#f0ebfa}
.tools .rim-options button{flex:1;min-width:0;line-height:1.3}
.tools .rim-walk-btn{padding:2px 9px}
.tools :is(.rim-options button,.rim-walk-btn):hover{background:#e6dbfa;color:#5a3f97}
.tools :is(.rim-options button,.rim-walk-btn)[aria-pressed=true]{border-color:#6745aa;background:#7452b8;color:white;font-weight:600}
.tools .rim-tip{display:block;color:#716288;font-size:11px;line-height:1.4;margin:7px 0 0}
.rim-walk{background:#faf8ff}
.tools .rim-walk .rim-tip{margin:-1px 0 6px}
@media(max-width:332px){
 .rim-card,.rim-walk{padding:0 5px}
 .rim-options{gap:2px}.tools .rim-options button{font-size:10.5px}
 .rim-title{max-width:93px}
}
@media(max-width:296px){
 .rim-head,.rim-walk-row{flex-wrap:wrap;gap:0}
 .rim-options{flex-wrap:wrap}.rim-options>span{width:100%}
 .tools .rim-options button{padding:2px 0;font-size:10px;min-width:23px}
}
@media(prefers-reduced-motion:reduce){.xi-landscape{transition:none}}
`;
function xiRimControls(prefs,theater,option,action,changed,pal,motion){
  const card=el('section','rim-card','',theater),head=el('div','rim-head','',card);
  const power=option('landscape','上沿风景',null,head);
  const toggle=action(head,'rim-toggle','',()=>{
    body.hidden=!body.hidden;
    toggle.setAttribute('aria-expanded',String(!body.hidden));draw();
  });
  const title=el('span','rim-title','',toggle);
  const body=el('div','rim-choices','',card);
  body.hidden=true;body.id='xi-rim-choices';toggle.setAttribute('aria-controls',body.id);
  toggle.setAttribute('aria-expanded','false');
  const sky=el('div','rim-window','',body),preview=el('canvas','','',sky);
  preview.setAttribute('aria-hidden','true');
  const chips=[];
  for(const [field,label,choices] of [['rimSeason','季节',xiRimSeasons],['rimLight','光线',xiRimLights],['rimLevel','密度',xiRimLevels]]){
    const row=el('div','rim-options','',body);
    row.setAttribute('role','group');row.setAttribute('aria-label',label);
    el('span','',label,row);
    for(const [key,name] of Object.entries(choices)){
      const b=action(row,'',name,()=>{
        if(prefs[field]===key)return;
        prefs[field]=key;changed();
      });
      b.dataset[field]=key;
      chips.push(()=>b.setAttribute('aria-pressed',String(prefs[field]===key)));
    }
  }
  const help=el('small','rim-tip','',body);
  const labels={space:'上沿空间不足，放宽窗口或缩小角色后再试。',busy:'等伙伴当前的动作或待确认任务结束后再试。',reduced:'系统已开启减少动态效果，散步已暂停。'};
  let roamRow,roam,walk,info,theme,current='',opened=false;
  function draw(){
    if(!opened||!theme||body.hidden||typeof window.Path2D!=='function')return;
    const key=Object.values(theme).join('-');
    if(current===key)return;
    sky.dataset.light=theme.light;
    const drawFrame=xiRimPainter(preview,289,48,theme);
    if(drawFrame){drawFrame(1.9);current=key}
  }
  function message(walking,reason){
    walk.setAttribute('aria-pressed',String(walking));
    walk.textContent=walking?'收队':'走一圈';
    info.textContent=labels[reason]||(walking?'沿输入框上沿散步，回来后会在原处休息。':
      prefs.roam?'空闲时出发，输入或开始任务时返回。':'自动散步已关闭，仍可手动试走。');
  }
  function walkControls(){
    roamRow=el('section','rim-walk','',theater);roamRow.hidden=true;
    const line=el('div','rim-walk-row','',roamRow);
    roam=option('roam','伙伴自动散步',null,line);
    walk=action(line,'rim-walk-btn','走一圈',()=>{
      if(pal?.strolling()){pal.recall();return}
      motion.stopPreview?.();
      const status=pal?.walk()||'busy';
      if(status!==true)message(false,status);
    });
    info=el('small','rim-tip','',roamRow);info.setAttribute('role','status');
    pal?.onWalk(message);
    message(false);
  }
  return {walkControls,open(){opened=true;draw()},
    leave(){opened=false;pal?.recall(true)},
    refresh(now,hasPal){
      theme=xiRimTheme(prefs,now);
      power.checked=prefs.landscape;
      roam.checked=prefs.roam;
      title.textContent=xiRimSeasons[theme.season]+' · '+xiRimLights[theme.light];
      toggle.setAttribute('aria-label','风景设置，'+title.textContent);
      for(const chip of chips)chip();
      help.textContent=!prefs.landscape?'上沿风景已关，开启后应用预览效果。':
        prefs.rimSeason==='auto'||prefs.rimLight==='auto'?'自动跟随本机日期和时间。输入时淡出，空间不足时隐藏。':'已固定季节和光线。输入时淡出，空间不足时隐藏。';
      draw();
      roamRow.hidden=!hasPal;
      pal?.roaming(prefs.roam);
      message(!!pal?.strolling());
    },
    dispose(){pal?.onWalk(null)}
  };
}
function xiRimDefaults(prefs){
  if(typeof prefs.landscape!=='boolean')prefs.landscape=prefs.scene!=='off';
  if(typeof prefs.roam!=='boolean')prefs.roam=true;
  for(const [field,list,fallback] of [['rimSeason',xiRimSeasons,'auto'],['rimLight',xiRimLights,'auto'],['rimLevel',xiRimLevels,'normal']]){
    if(typeof prefs[field]!=='string'||!Object.hasOwn(list,prefs[field]))prefs[field]=fallback;
  }
}
function xiRimPainter(canvas,width,height,{season,light,density},ratio=2){
  // Author at a constant 52 units high. The ledge adapts in length, so the
  // house, water, moon, foreground and bank never stretch independently.
  const H=52,W=H*width/height,mid=W*.5;
  const summer=season==='summer',spring=season==='spring',winter=season==='winter';
  const night=light==='night',dusk=light==='dusk',dawn=light==='dawn';
  const depth={soft:0,normal:1,rich:2}[density];
  const ink={
    dawn:['#ffd5b2','#ffe6be','#c197be','#897ab1','#9b90ca','#ffd5c0','#fff5db'],
    day:['#87dfff','#f8fdff','#8bcfe4','#489cb8','#54bbcb','#b5f0ff','#fff5a5'],
    dusk:['#ff967c','#ffd194','#d78090','#875688','#a16e9b','#ff927d','#ffdf89'],
    night:['#6878dd','#a4cbff','#5d70b5','#394786','#415da1','#80bcff','#ffecab']
  }[light];
  const [sky,air,far,hill,water,ripple,sun]=ink;
  const [deep,base,leaf,tip,dust]={
    spring:['#753d6a','#d85587','#fa8faa','#ffe1ed','#ffb4d3'],
    summer:['#175965','#159579','#58d5a0','#d0ffbf','#fff89e'],
    autumn:['#793251','#d7543e','#fb9141','#ffe499','#ffc455'],
    winter:['#365487','#5988bd','#b6d6ff','#f5fcff','#cfeaff']
  }[season];
  const layer=document.createElement('canvas');
  canvas.width=layer.width=Math.ceil(width*ratio);
  canvas.height=layer.height=Math.ceil(height*ratio);
  const brush=layer.getContext('2d',{alpha:true}),front=canvas.getContext('2d',{alpha:true});
  if(!brush||!front)return null;
  const pi=Math.PI,sin=Math.sin,cos=Math.cos;
  let pen=brush,seed=947;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const scale=ctx=>{ctx.setTransform(layer.width/W,0,0,layer.height/H,0,0);ctx.lineJoin=ctx.lineCap='round'};
  function stroke(fill,line,w){
    if(fill){pen.fillStyle=fill;pen.fill()}
    if(line){pen.lineWidth=w;pen.strokeStyle=line;pen.stroke()}
  }
  function path(d,fill,line,w=1){
    const p=new Path2D(d);
    if(fill){pen.fillStyle=fill;pen.fill(p)}
    if(line){pen.lineWidth=w;pen.strokeStyle=line;pen.stroke(p)}
  }
  function oval(x,y,w,h,color,angle=0){
    pen.beginPath();pen.ellipse(x,y,w,h,angle,0,2*pi);stroke(color);
  }
  function bar(x,y,w,h,color){pen.fillStyle=color;pen.fillRect(x,y,w,h)}
  function group(x,y,s,dir,fn){
    pen.save();pen.translate(x,y);pen.scale(s*dir,s);fn();pen.restore();
  }
  function fade(y,h,...colors){
    const g=pen.createLinearGradient(0,y,0,y+h);
    colors.forEach((c,i)=>g.addColorStop(i/(colors.length-1),c));return g;
  }
  function halo(x,y,w,h,color,opacity){
    pen.save();pen.translate(x,y);pen.scale(w,h);pen.globalAlpha*=opacity;
    const g=pen.createRadialGradient(0,0,0,0,0,1);
    g.addColorStop(0,color);g.addColorStop(1,color+'00');bar(-1,-1,2,2,g);pen.restore();
  }
  function glint(x,y,r,color){
    pen.beginPath();pen.moveTo(x,y-r);pen.quadraticCurveTo(x+.15*r,y-.1*r,x+r*.75,y);
    pen.quadraticCurveTo(x+.1*r,y+.1*r,x,y+r);pen.quadraticCurveTo(x-.1*r,y+.1*r,x-r*.75,y);
    pen.quadraticCurveTo(x-.15*r,y-.1*r,x,y-r);stroke(color);
  }
  scale(brush);
  const orbX=mid+(dawn?-.147:night?.093:dusk?.135:-.075)*W;
  const orbY=night?15:dawn?26:dusk?30:16;
  const haze=depth===2?.40:depth===1?.24:.16;
  for(const x of [W*.21,W*.54,W*.85])halo(x,53,W*.42,47,sky,haze);
  halo(orbX,orbY+6,70,27,air,.21);
  halo(orbX,orbY,22,20,sun,.25);
  if(night){
    group(orbX,orbY,1,1,()=>{
      path('M3 -8 A8.6 8.6 0 1 0 8.6 3.3 C-1 6.5 -4 -4.3 3 -8',fade(-8,17,'#fffdea',sun),'#ffc480',.6);
      glint(6,-3,3.15,'#fffdda');glint(-12,4,1.75,'#fff5a9');
    });
  }else{
    if(!dusk&&!dawn)for(let i=0;i<10;i++)oval(orbX+12*cos(i*.628),orbY+12*sin(i*.628),1.5,.72,sun,i*.628);
    oval(orbX,orbY,8.4,8.4,fade(orbY-9,18,'#fffde1',sun,dusk?'#ff9367':'#ffc577'));
    oval(orbX-3,orbY-4,2.5,1,'#ffffffaf',-.45);
  }
  function bank(y,a,b,color){
    pen.beginPath();pen.moveTo(0,H);
    for(let x=0;x<=W+4;x+=4){
      const d=Math.abs(x-mid)/mid;
      pen.lineTo(x,y-(b+a*sin(x*.035+b)+a*.45*cos(x*.09))*Math.pow(d,.84));
    }
    pen.lineTo(W,H);pen.closePath();stroke(color);
  }
  bank(45,5,13,fade(21,23,far+'33',far+'9f'));
  bank(46,3,9,fade(30,18,hill+'55',hill+'dc'));
  // Water catches the sun in broken horizontal strokes.
  bar(0,44,W,8,fade(44,8,water+'90',ripple+'ce',hill+'85'));
  for(let i=0;i<Math.floor(W/8);i++)bar(rand()*W,44+rand()*7,1+rand()*9,.35+rand()*.67,air+'92');
  for(let i=0;i<14;i++)bar(orbX+rand()*28-19,44+rand()*7,1+rand()*11,.75,sun+'bf');
  function island(dir){
    group(dir===1?0:W,H,1,dir,()=>{
      const end=W*(dir===1?.35:.305);
      pen.beginPath();pen.moveTo(0,0);pen.lineTo(0,-7);
      pen.bezierCurveTo(end*.28,-14,end*.54,-9,end,-1.5);
      pen.lineTo(end,0);pen.closePath();stroke(fade(-11,12,leaf,base,deep));
      for(let i=0;i<end/3;i++){
        const u=rand(),y=-7.5-2*sin(5*u)+4*u;
        oval(u*end,y,rand()*6+2,rand()*2+1,rand()<.5?leaf:tip);
      }
      for(let i=0;i<end/6;i++)oval(rand()*end,-rand()*5,2+rand()*5,.72,rand()<.5?tip:base);
    });
  }
  island(1);island(-1);
  function tree(x,y,s,dir=1){
    group(x,y,s,dir,()=>{
      if(winter){
        bar(-1,-10,2,10,'#5c4e75');
        for(let i=0;i<3;i++){
          const v=i*6;
          group(0,-5-v,1-i*.16,1,()=>{
            path('M-11 1 Q-5 -3 0 -17 Q4 -6 11 1 Q6 3 1 2 Q-3 4 -11 1',deep);
            path('M-10 0 Q-4 -6 0 -17 Q3 -6 10 0 L3 -2 Q0 3 -4 -2Z',fade(-11,12,tip,leaf));
            path('M-8 -2 L0 -16 L7 -3 L1 -6 L-1 -3 L-3 -5Z',tip);
          });
        }
        return;
      }
      path('M-1 1 Q1 -8 -3 -21 L-1 -17 L5 -24 L0 -14 L2 1Z','#724661');
      path('M1 -7 Q-4 -15 -10 -14 M1 -10 L9 -16',null,'#724661',1.5);
      for(const [cx,cy,r] of [[-8,-16,6],[8,-17,7],[-2,-23,8],[1,-15,5.3]]){
        oval(cx,cy+1,r,r*.83,base);
        for(let i=0;i<11;i++){
          const a=rand()*6.28,u=rand()*r;
          oval(cx+u*cos(a),cy+u*.71*sin(a),r*.55,r*.44,i<5?base:leaf);
        }
        for(let i=0;i<8;i++)oval(cx+(rand()-.5)*r*1.6,cy-r*.58-rand()*3,rand()*2.1+.7,1.14,tip);
      }
    });
  }
  function hut(x,y,s){
    group(x,y,s,1,()=>{
      const roof=winter?leaf:summer?'#49818e':spring?'#ac5276':'#b1453b';
      const wall=night?'#775373':'#bb7352',trim=night?'#382d55':'#693943';
      const glow=night||dusk?'#ffde76':'#fff1ae';
      path('M-16 -15 L-16 1 H16 V-12 L7 -24 L-11 -22Z',wall,trim,1.2);
      for(let i=0;i<4;i++)bar(-15,-1-i*3,30,.65,trim);
      bar(-11,-26,5,10,wall);bar(-12,-27,7,2,trim);
      path('M-21 -11 L-13 -22 Q-11 -25 -8 -25 H7 L-2 -11Z',roof,trim,1.4);
      path('M-4 -11 L7 -25 L19 -10 H-4',wall,trim,1.2);
      path('M-20 -12 L-11 -24 H7 L19 -11',null,winter?tip:leaf,winter?4:2.4);
      path('M-5 -10 L7 -25 L20 -10',null,trim,2.6);
      path('M-5 -12 L7 -26 L20 -12',null,winter?tip:'#ffb675',1.6);
      if(winter)for(let i=0;i<6;i++)oval(-19+i*2.8,-12,2.25,1.7,tip);
      for(const a of [-13,-6,11]){
        bar(a-1,-9,5.5,6.8,trim);bar(a,-8,3.6,4.6,glow);bar(a+1.5,-8,.65,4.6,wall);
        halo(a+2,-6,8,7,'#ffc253',night?.46:.2);
      }
      bar(2,-9,6.4,10,trim);bar(3,-8,4.4,4.5,glow);
      oval(7,-15,2.8,2.8,trim);oval(7,-15,1.85,1.85,glow);
      bar(-19,0,38,1.5,deep);
      if(spring||!winter&&!summer)for(const x of [-18,17]){
        bar(x-.45,-11,.9,5,trim);oval(x,-7,2.05,2.7,'#ff8760');bar(x-.4,-8,.8,2,sun);
      }
    });
  }
  const house=Math.min(88,W*.19),zoom=W<300?.74:W<395?.86:1;
  for(const dir of [1,-1]){
    const pos=u=>dir>0?u:W-u;
    tree(pos(18),43,.65,dir);tree(pos(35),43,.95,dir);
    if(W>=350)tree(pos(51),45,.56,dir);
    if(depth>0&&W>420){
      for(let i=0;i<3;i++)tree(pos(111+16*i),44,.38+.22*rand(),dir);
    }
    if(depth===2&&W>540){
      for(let i=0;i<4;i++)tree(pos(W*.24+i*15),46,.30+.14*rand(),dir);
    }
  }
  hut(house,43,zoom);
  function lamp(x,y,s){
    group(x,y,s,1,()=>{
      bar(-1,-18,2,18,'#493857');bar(-3,-2,6,2,'#493857');
      path('M-3 -13 L-4 -21 H4 L3 -13Z','#ffde84','#503557',1.5);
      path('M-6 -20 L0 -26 L6 -20Z',deep,'#503557',.9);
      bar(-.55,-20,1.1,7,'#bf734e');oval(0,-27,1.35,1.35,'#ffc071');
      halo(0,-17,17,19,'#ffbe50',night||dusk?.72:.22);glint(0,-17,2.9,'#fffed3');
    });
  }
  const lantern=W-house+1;
  if(W>265)lamp(lantern,45,.91);
  if(depth&&W>340){
    group(lantern-24,46,.9,1,()=>{
      for(let i=-1;i<=1;i++)bar(9*i-1,-8,2,9,'#745072');
      bar(-13,-7,26,2.6,winter?tip:'#df9d68');bar(-13,-3,26,1.5,'#ac785c');
    });
  }
  function blossom(x,y,size,color){
    for(let j=0;j<5;j++)oval(x+size*1.25*sin(j*1.257),y+size*1.25*cos(j*1.257),size*.73,size,color,-j*1.257);
    oval(x,y,size*.61,size*.61,'#ffbf48');
  }
  for(let i=0;i<(4+depth*3);i++){
    for(const x of [14+rand()*W*.24,W-14-rand()*W*.23]){
      const y=50-rand()*3;
      if(winter){oval(x,y,2+rand()*5,1.6,tip);continue}
      oval(x-1.8,y-1.5,3,1.3,summer?'#58bf74':'#569679',.63);
      oval(x+2,y-1.6,3,1.5,'#abd476',-.62);
      if(i%2===0)blossom(x,y-4,1.65,summer?'#ff9cbb':tip);
    }
  }
  if(summer){
    for(let i=0;i<3;i++){
      const x=mid+(i-1)*16+W*.135;
      oval(x,49,9,1.7,'#2a976d');oval(x+1,48,7,.9,'#83e29b');
      if(i===1){
        for(let j=-2;j<=2;j++)oval(x+2*j,44+.54*Math.abs(j),1.85,4.3,'#ff99b7',j*.52);
        oval(x,46,4,1.6,'#ffd8c4');
      }
    }
  }
  // Feather the two ends into the native rounded composer corners.
  const ends=pen.createLinearGradient(0,0,W,0);
  for(const [at,color] of [[0,'transparent'],[.046,'black'],[.954,'black'],[1,'transparent']])ends.addColorStop(at,color);
  pen.globalCompositeOperation='destination-in';bar(0,0,W,H,ends);
  pen=front;scale(pen);
  const motes=Array.from({length:Math.min(58,Math.round(W/[51,32,20][depth]))},()=>({
    x:rand(),y:rand(),r:.7+rand()*1.35,speed:.043+.058*rand(),phase:rand()*2*pi
  }));
  const stars=Array.from({length:Math.round(W/33)},()=>({x:15+rand()*(W-30),y:5+rand()*26,a:rand()*2*pi}));
  function draw(t){
    // Copy the pre-rendered scenery once. Only the small animated details
    // below depend on the clock; no DOM style reads or text measurements.
    pen.clearRect(0,0,W,H);pen.drawImage(layer,0,0,W,H);
    if(night)for(const p of stars){
      pen.globalAlpha=.68+.28*sin(p.a+t*1.8);
      glint(p.x,p.y,1.25+.83*cos(p.a*2),air);
    }
    if(!night&&depth&&W>360){
      for(let i=0;i<3;i++){
        const u=(t*.014+.21)%1;
        const x=(W-46)*u+26-8*i,y=13+3*i+sin(t*1.25+i*2);
        pen.globalAlpha=Math.min(1,u*5,5-5*u)*.82;
        const flap=sin(t*5+i)*1.5;
        pen.beginPath();pen.moveTo(x-3.7,y-flap);pen.lineTo(x,y+1);pen.lineTo(x+3.7,y-flap);stroke(null,hill,1.12);
      }
    }
    if(winter||night)for(let i=0;i<4;i++){
      const p=(t*.23+i/4)%1;
      pen.globalAlpha=(1-p)*.6;
      oval(house-8.5*zoom+sin(7*p)*2+7*p,43-26*zoom-p*14,1.1+2.3*p,1.3+p*1.7,'#e3e8fc');
    }
    if(W>265&&(night||dusk)){
      pen.globalAlpha=.35+.16*sin(t*2);halo(lantern,29,17,17,'#ffc764',.85);
    }
    for(const p of motes){
      const v=(p.y+t*p.speed)%1,d=sin(v*pi),a=p.phase+v*7;
      const x=14+(W-38)*p.x+d*(8*sin(a)+7*v),y=2+v*45;
      pen.globalAlpha=d*.92;
      if(summer){
        const yy=43-v*30+sin(a)*3;
        halo(x,yy,6,6,dust,.65);oval(x,yy,p.r*.8,p.r*.8,'#fffdd3');
      }else if(winter){
        if(p.r>1.65)glint(x,y,p.r+.65,'#f2fbff');
        else oval(x,y,p.r*.76,p.r*.76,dust);
      }else{
        const r=p.r*(spring?1:1.27);
        oval(x,y,r*1.45,r*.74,dust,a);
        oval(x+.62*cos(a),y+.62*sin(a),r*.76,r*.48,leaf,a);
      }
    }
    for(let i=0;i<5;i++){
      pen.globalAlpha=.42+.35*sin(t*2+i);
      oval(orbX+sin(i*5+t*.55)*11,45+i*1.3,2+1.5*cos(i*2+t),.49,sun);
    }
    pen.globalAlpha=1;
  }
  return draw;
}

// Return disjoint free intervals. Clipping the entire corridor, rather than
// just testing two endpoints, keeps walks away from buttons in the middle.
function xiRimGaps(rect,avoid,top,bottom,pad=6){
  let gaps=[[Math.ceil(Math.max(rect.left+10,10)),Math.floor(Math.min(innerWidth-10,rect.right-10))]];
  for(const b of avoid){
    if(!b||!b.width||b.top>=bottom+pad||b.bottom<=top-pad)continue;
    const l=Math.floor(b.left-pad),r=Math.ceil(b.right+pad);
    gaps=gaps.flatMap(([a,z])=>r<=a||l>=z?[[a,z]]:[
      ...(l>a?[[a,l]]:[]),...(r<z?[[r,z]]:[])
    ]);
    if(!gaps.length)break;
  }
  return gaps.filter(([a,z])=>z>a);
}
function xiRimObstacles(dock,rect,card,partner){
  const blocks=[card,dock.getBoundingClientRect()];
  for(const node of dock.querySelectorAll('.bubble,.bubble-handle,.tools,.quota-detail,.assist-alert,.task-count,.size,.restart-quick,.preheat-quick,.recap')){
    if(!node.hidden&&node.offsetWidth)blocks.push(node.getBoundingClientRect());
  }
  // Only sample hit targets along the narrow strip, never walk the transcript.
  // A transparent overlay is skipped by hit testing. Shadow hosts are covered
  // above by their actual (much smaller) control and dashboard rectangles.
  if(!document.elementsFromPoint||!document.elementFromPoint)return blocks;
  const selector='button,a[href],input,textarea,select,[role=button],[role=tab],[role=menu],[role=dialog],[contenteditable=true],pre,p,li,table,h1,h2,h3,[data-codex-approval-surface]';
  const start=Math.max(0,rect.left),end=Math.min(innerWidth,rect.right);
  const seen=new Set(),tested=new Set([document.body,document.documentElement]);
  for(const gap of partner?[10,30,50,70,91]:[10,30,49]){
    const y=rect.top-gap;
    if(y<=0||y>=innerHeight)continue;
    for(let x=start+10;x<end;x+=20){
      const first=document.elementFromPoint(x,y);
      if(!first||tested.has(first))continue;
      const overlay=first.hasAttribute('data-codex-plus-ext');
      for(const target of overlay?document.elementsFromPoint(x,y):[first]){
        if(tested.has(target)||target.hasAttribute('data-codex-plus-ext'))continue;
        tested.add(target);
        const node=target.closest(selector);
        if(!node||seen.has(node))continue;
        const b=node.getBoundingClientRect();
        if(b.width>0&&b.height>0)blocks.push(b);
        seen.add(node);
      }
    }
  }
  return blocks;
}
function xiRimRect(rect,blocks,level){
  const bottom=Math.floor(rect.top)-1;
  if(rect.width<164||bottom<28||bottom>innerHeight)return null;
  let best=null,score=0;
  const max=level==='soft'?32:level==='rich'?50:42;
  for(const band of [max,Math.round(max*.76),22,15]){
    if(bottom-band<2)continue;
    for(const [a,b] of xiRimGaps(rect,blocks,bottom-band,bottom,4)){
      const w=Math.min(1280,b-a),h=Math.min(band,Math.floor(w/5.3));
      if(w<132||w*h<=score)continue;
      score=w*h;
      best={x:Math.round((a+b-w)/2),y:bottom-h,w,h};
    }
  }
  return best;
}
function xiLandscape(ctx,root,dock,later){
  const media=window.matchMedia?.('(prefers-reduced-motion: reduce)');
  let canvas,paint,geometry,theme,active=false,hidden=false,disposed=false,reported=false;
  let timer=0,preparing=0,quietTimer=0,dim=false,frozen=false,dragging=false,visible=false;
  let sceneTime=1.2,lastTick=0;
  const foreground=()=>!document.hidden&&document.hasFocus?.()!==false;
  const canMove=()=>active&&visible&&!disposed&&!hidden&&!dragging&&!frozen&&!dim&&!media?.matches&&foreground();
  function cancel(){
    clearTimeout(preparing);clearTimeout(timer);timer=preparing=lastTick=0;
  }
  function witness(){
    if(reported||!ctx.backend?.call||typeof requestAnimationFrame!=='function')return;
    reported=true;
    requestAnimationFrame(()=>requestAnimationFrame(()=>{
      if(!visible||disposed||document.hidden||canvas?.hidden||!canvas?.isConnected){reported=false;return}
      const b=canvas.getBoundingClientRect();
      if(b.width<1||b.y<0||b.bottom>innerHeight+1){reported=false;return}
      ctx.backend.call('rendered',{view:'landscape',width:Math.round(b.width),height:Math.round(b.height)}).catch(()=>{});
    }));
  }
  function animate(){
    timer=0;
    if(!canMove()||!paint)return;
    const now=performance.now();
    if(lastTick)sceneTime+=Math.min(.25,(now-lastTick)/1000);
    lastTick=now;paint(sceneTime);
    timer=setTimeout(animate,theme.density==='soft'?145:96);
  }
  function refresh(){
    if(!canvas||!paint||!visible)return;
    canvas.hidden=hidden||dragging||!active||document.hidden;
    canvas.style.opacity=dim?'.24':frozen?'.62':'1';
    const paused=!canMove();
    canvas.toggleAttribute('data-still',paused);
    if(paused){clearTimeout(timer);timer=lastTick=0}
    else if(!timer)animate();
    if(!canvas.hidden)witness();
  }
  function hide(){
    cancel();visible=false;
    if(canvas)canvas.hidden=true;
  }
  function update(prefs,now){
    const next=xiRimTheme(prefs,now),enabled=prefs.landscape===true&&typeof window.Path2D==='function';
    if(active===enabled&&theme&&Object.keys(next).every(k=>next[k]===theme[k]))return;
    theme=next;active=enabled;
    if(!enabled){
      hide();canvas?.remove();paint=canvas=geometry=null;return;
    }
    geometry=null;later();
  }
  function place(rect,blocks,freeze){
    frozen=freeze;
    const next=active&&xiRimRect(rect,blocks,theme.density);
    if(!next||hidden||document.hidden||disposed){hide();return}
    const {x,y,w,h}=next,ratio=Math.min(2,Math.max(1.5,window.devicePixelRatio||1));
    visible=true;
    if(!canvas){
      canvas=document.createElement('canvas');canvas.className='xi-landscape';
      canvas.setAttribute('aria-hidden','true');canvas.hidden=true;root.insertBefore(canvas,dock);
    }
    if(!canvas.isConnected)root.insertBefore(canvas,dock);
    Object.assign(canvas.style,{left:x+'px',top:y+'px',width:w+'px',height:h+'px'});
    const key=[w,h,ratio,theme.season,theme.light,theme.density].join('/');
    if(geometry===key&&paint){refresh();return}
    if(geometry===key&&preparing)return;
    const cold=!canvas.dataset.season;
    cancel();paint=null;geometry=key;
    // Let the first composer frame and the existing pet's canvas finish.
    // Creating another drawing surface synchronously can block first paint.
    preparing=setTimeout(()=>{
      preparing=0;
      if(disposed||hidden||!visible||!active||document.hidden||key!==geometry)return;
      paint=xiRimPainter(canvas,w,h,theme,ratio);
      if(!paint){hide();return}
      Object.assign(canvas.dataset,theme);
      if(!canMove())paint(sceneTime);
      refresh();
    },cold?60:16);
  }
  function input(){
    if(!active||disposed)return;
    if(!dim){dim=true;refresh()}
    clearTimeout(quietTimer);
    quietTimer=setTimeout(()=>{dim=false;refresh()},1850);
  }
  function suspend(value){
    if(hidden===value)return;
    hidden=value;
    if(hidden)hide();
  }
  function visibility(){
    if(document.hidden){hide();return}
    refresh();later();
  }
  function reduce(){
    if(visible&&paint&&media?.matches)paint(sceneTime);
    refresh();
  }
  media?.addEventListener?.('change',reduce);
  document.addEventListener('visibilitychange',visibility);
  window.addEventListener('blur',refresh);window.addEventListener('focus',visibility);
  return {place,update,input,suspend,enabled:()=>active,
    drag(flag){if(dragging!==flag){dragging=flag;refresh()}},
    dispose(){
      disposed=true;hide();clearTimeout(quietTimer);paint=null;canvas?.remove();canvas=null;
      media?.removeEventListener?.('change',reduce);
      document.removeEventListener('visibilitychange',visibility);
      window.removeEventListener('blur',refresh);window.removeEventListener('focus',visibility);
    }
  };
}
