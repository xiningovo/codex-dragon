// The fox is drawn at its display scale from jointed shapes. Allocate the paths
// only when a visible companion is requested, without another sprite download.
function xiPalBrush(canvas,ink){
  const c=canvas.getContext('2d',{alpha:true});
  if(!c)return null;
  canvas.width=320;canvas.height=265;
  const paths=new Map();
  const group=(x,y,angle,sx,sy,paint)=>{
    c.save();c.translate(x,y);c.rotate(angle);c.scale(sx,sy);paint();c.restore();
  };
  const fade=(y,h,...colors)=>{
    const g=c.createLinearGradient(0,y,0,y+h);
    colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));return g;
  };
  function path(d,fill,stroke=ink,width=1.8){
    let p=paths.get(d);
    if(!p){p=new Path2D(d);paths.set(d,p)}
    if(fill){c.fillStyle=fill;c.fill(p)}
    if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.stroke(p)}
  }
  function dot(x,y,w,h,fill,stroke,line=1.6){
    c.beginPath();c.ellipse(x,y,w,h,0,0,2*Math.PI);c.fillStyle=fill;c.fill();
    if(stroke){c.lineWidth=line;c.strokeStyle=stroke;c.stroke()}
  }
  return {c,group,fade,path,dot};
}
function xiFoxPainter(canvas){
  const ink='#23788e',deep='#164469',cream='#f7ffff',aqua='#50dfdf';
  const brush=xiPalBrush(canvas,ink);
  if(!brush)return null;
  const {c,group,fade,path,dot}=brush;
  const tuft='M-28 1 Q-35 -16 -30 -39 Q-26 -45 -6 -20 L-10 -4Z';
  const gleam='M0 -8 Q1 -1 6 0 Q1 1 0 8 Q-1 1 -6 0 Q-1 -1 0 -8Z';
  function paw(x,y,r,pads){
    group(x,y,r,1,1,()=>{
      path('M-7 5 Q-11 -11 0 -11 Q10 -11 7 6 Q0 12 -7 5Z',fade(-10,17,cream,'#b0f3ef'));
      if(pads){
        dot(0,1,4,3,'#ee8196');
        for(const i of [-1,0,1])dot(i*4,-5+Math.abs(i),1.4,1.9,'#fa9aa7');
      }else path('M-3 7 l0 -3 M2 8 l0 -3',null,'#66c4d6',1);
    });
  }
  function tail(x,y,r,flip){
    group(x,y,r,flip*.87,.97,()=>{
      path('M3 0 C-21 14 -53 -2 -43 -28 Q-40 -24 -36 -23 C-43 -31 -34 -50 -22 -54 C-27 -29 -6 -42 -8 -17 Q-4 -18 -3 -23 Q4 -19 3 0Z',
        fade(-53,57,'#f4ffff','#a3fff5','#30c4d4','#1696ba'));
      path('M-41 -27 Q-38 -21 -32 -21 Q-40 -33 -24 -51 C-25 -34 -12 -36 -11 -24 L-20 -29 L-17 -20 L-27 -25 L-25 -17 Q-35 -17 -41 -27Z',cream,null);
      path('M-39 -17 Q-37 -7 -28 -7 M-19 -14 Q-13 -9 -14 -5',null,'#9afff7',2);
      group(-29,-34,.4,.54,.54,()=>path(gleam,'#67eeed',null));
    });
  }
  function face(shut,smile,ears,look,low){
    for(const i of [-1,1])group(-i*18,-14,i*(ears-.06),i,1,()=>{
      group(18,14,0,1,1,()=>{
        path(tuft,fade(-39,42,'#168cac','#52e6dc','#e6fffa'));
        path('M-26 -9 Q-31 -18 -28 -34 Q-19 -28 -13 -15 L-20 -11 L-21 -16Z',fade(-33,24,'#266d99','#a6fffb'),null);
        path('M-26 -21 l5 4 l2 -6 l5 10 l-13 4Z',cream,null);
        path('M-29 -29 l1 -6 l5 5',null,'#ceffff',1.5);
      });
    });
    path('M-30 -4 Q-28 -21 -12 -22 L-16 -26 Q-5 -26 -2 -23 Q2 -29 10 -29 L7 -23 Q28 -22 31 -4 L36 -8 Q36 -1 33 3 L39 3 Q36 12 29 14 L31 16 Q17 27 0 24 Q-18 26 -32 16 L-29 14 Q-38 11 -39 3 L-33 3 Q-37 -3 -36 -8Z',
      fade(-26,52,'#bcfff6','#44dedf','#48c7d5','#9befec'));
    path('M-35 6 L-29 6 Q-25 -13 -9 -3 L0 1 L10 -4 Q27 -12 30 6 L35 6 L27 11 L29 15 Q3 32 -29 15 L-27 11Z',fade(0,25,cream,'#eafffb','#bcf9f2'),null);
    path('M0 -19 Q4 -15 0 -9 Q-5 -15 0 -19 M-8 -15 L-4 -10 L-9 -12 M8 -15 L4 -10 L9 -12',cream,null);
    group(look,low,0,1,1,()=>{
      for(const i of [-1,1])group(i*15,3,0,i,1,()=>{
        dot(6,8,5.8,2.7,'#ffb0ba');
        path('M7 6 l-1 3 M4 6 l-1 3',null,'#fff6ee',1);
        if(shut||smile){
          path(smile?'M-6 2 Q0 -6 6 1':'M-6 0 Q0 6 7 -1',null,deep,2.7);
        }else{
          dot(0,0,4.8,6.7,fade(-6,12,deep,'#125176','#44d9e4'),deep,1.4);
          path('M-4 -4 Q0 -8 6 -6 L8 -8 Q7 -4 4 -3',deep,deep,1);
          dot(-1.5,-2.9,2,2,'white');dot(1.9,3,1.2,1,'#cefff8');
        }
      });
      path('M-3 5 Q0 3 3 5 Q0 10 -3 5Z',deep,deep,1);
      if(smile)path('M-4 10 Q0 22 4 10Z','#f4829b',deep,1.2);
      path('M-6 10 Q-3 13 0 8 Q3 13 6 10',null,deep,1.45);
    });
  }
  return function draw(m,sec,action,t,walk){
    c.setTransform(2.5,0,0,2.5,0,0);c.clearRect(0,0,128,106);
    c.lineJoin=c.lineCap='round';
    const wave=Math.sin,pi=Math.PI,breathe=wave(sec*2.65),waiting=m==='waiting';
    const roll=action==='roll',jump=action==='five',arrive=action==='join';
    const turn=roll?Math.sin(Math.min(1,t/.3,(1-t)/.3)*pi/2):0;
    const clap=jump?Math.max(0,1-Math.abs(t-.44)*3.8):0;
    const flop=arrive&&t>.65?wave((t-.65)*pi/.35):0;
    const nod=arrive?Math.max(0,t-.54)*wave(44*t)*.38:0;
    const sleepy=!action&&['idle','sleep'].includes(m);
    const curl=sleepy?(m==='sleep'?1:Math.min(1,sec/1.35,Math.max(0,(Math.cos(sec*.68)+.93)*2.65))):0;
    const shy=!action&&m==='interrupted',work=!action&&m==='working';
    const shut=sec%4.05>3.9||curl>.58||shy||action==='comfort';
    const beat=work?wave(sec*8.5):0,step=walk?.step||0,reach=walk?.rest||0;
    const height=1-.055*flop+.012*breathe-.032*Math.abs(step);
    if(!jump&&!arrive)dot(64,100,43,4,'#133c644a');
    group(64,101,0,1,height,()=>{
      tail(-15+curl*18+turn*43,-17,-.095+.115*wave(sec*3)+.16*beat+.22*turn+.14*step+.16*reach,.95);
      group(-2+turn*18,-24,turn*1.24,1,1,()=>{
        dot(0,0,25,23,fade(-24,47,aqua,'#11b4cf'),ink,2);
        dot(4,2,16,19,cream);
      });
      if(turn>.1){
        paw(32,-28-turn*12,.5+.22*wave(sec*16),true);
        paw(35,-11,1.25,true);
      }
      group(5-28*turn,-47+curl*15+turn*10+3*shy+beat*1.6,
            -.035+nod-.1*clap-.15*waiting+.06*curl-1.36*turn+.055*step-.13*reach,.99-.14*turn,.99-.14*turn,()=>{
        path('M-19 19 Q0 33 20 18 L19 24 Q0 40 -18 26Z','#cf405a','#9c3654',1.25);
        dot(2,29,5.5,5.6,fade(24,10,'#fffbba','#ffbe42','#de7027'),'#aa5736',1.3);
        dot(.4,27,1.6,1.1,cream);
        path('M0 30 h4 M2 30 v4',null,'#88422d',1.15);
        face(shut,turn>.5||jump||flop>.2||action==='beg'||reach>.79,
          .06+nod+.18*curl+.29*shy+.14*turn-(waiting?.16:0)+.04*breathe+.1*step+.19*reach,
          walk?walk.look*3:waiting?2.6:work?1.8:1,waiting?-1:shy?2:-reach*2);
      });
      if(turn>.2){
        paw(5,-42,-.34,true);paw(6,-11,1.5,true);
      }else{
        paw(-7+4*step,-8+beat*1.2-7*Math.max(0,step),-.14+.18*step,false);
        const lift=action==='lamp'||action==='beg'?.72+.14*wave(sec*10):waiting?.88+.06*wave(sec*5):clap||reach;
        if(walk){
          paw(18-4*step+24*reach,-8-7*Math.max(0,-step)-20*reach,.1-.18*step+.7*reach,reach>.4);
        }else if(lift){
          path('M14 -9 Q27 -4 42 -18 L38 -29 Q27 -18 17 -22Z',aqua,ink);
          paw(39+lift*6,-14-lift*15,.73,true);
        }else paw(18-4*step,-8-beat*1.2-7*Math.max(0,-step),.1-.18*step,false);
      }
      if(curl>.03){
        group(-26,-12,.065*breathe,curl,Math.sqrt(curl),()=>{
          path('M-6 3 Q-15 -16 8 -15 C21 -15 38 -3 62 -14 Q61 -8 58 -5 L64 -7 Q55 17 17 13 Q0 13 -6 3Z',
               fade(-16,28,'#80fbeb','#36c8d8','#1498bd'));
          path('M29 -9 Q45 -6 60 -12 L55 -4 L62 -6 Q55 10 33 11 L38 6 L26 7 L32 2 L22 -4 L34 -3Z',cream,null);
          path('M-3 -5 Q4 -12 14 -8 M12 7 l6 1',null,'#b1fff6',2.2);
        });
      }
      if(clap>.32||flop>.4||waiting){
        group(51,-54,0,1,1,()=>path(gleam,'#ffdc77','#fff5cf',1.1));
        group(42,-66,.25,.46,.46,()=>path(gleam,cream,null));
      }
    });
  };
}

// The same gait drives the body, feet, props and position. Both legs start and
// finish at rest. A rabbit advances during the airborne part of each bound.
const xiPalMotion={
  fox:{pace:5.2,pause:1130,stride:43,height:4.5,desk:630},
  rose:{pace:6.7,pause:1520,stride:54,height:2,desk:770},
  luna:{pace:5,pause:1240,stride:45,height:14,desk:720,bound:true},
  raincoat:{pace:7.5,pause:1260,stride:34,height:2.4,desk:870},
  bamboo:{pace:4.2,pause:1390,stride:77,height:15,desk:610,fly:true},
  honey:{pace:5.6,pause:1580,stride:52,height:12,desk:760,fly:true},
  arcade:{pace:4.8,pause:1180,stride:48,height:13,desk:680,bound:true},
  captain:{pace:4.1,pause:1580,stride:82,height:16,desk:640,fly:true}
};
const xiPalDuration={join:840,roll:1320,pounce:1580,chase:1770,splash:1540,
  perch:2890,nectar:2810,power:2080,treasure:2570,five:2180,comfort:1850,tuck:2720,beg:1390,lamp:1620};
function xiWalkFrame(key,distance,ms){
  const {pace,pause,stride,height,fly,bound}=xiPalMotion[key],length=Math.abs(distance);
  const trip=Math.min(2760,1060+length*pace);
  if(ms>=2*trip+pause)return null;
  const limit=x=>Math.min(1,Math.max(0,x)),smooth=x=>x*x*(3-2*x);
  const back=ms>trip+pause,progress=limit(back?(ms-trip-pause)/trip:ms/trip);
  const turn=limit((ms-trip)/pause),rest=turn>0&&turn<1?Math.sin(Math.PI*turn)**2:0;
  const cycles=Math.max(2,Math.round(length/stride));
  const phase=smooth(progress)*cycles*Math.PI*2;
  const motion=Math.min(1,progress*9,(1-progress)*9);
  const step=Math.sin(phase)*motion;
  const hop=motion*(fly?.72-.28*Math.cos(phase):bound?(1-Math.cos(phase))/2:Math.abs(step));
  const covered=(phase-(bound?Math.sin(phase):0))/(cycles*Math.PI*2);
  const look=(back?1:-1)*motion+rest;
  return {dx:distance*(back?1-covered:covered),lift:hop*height,
    step,hop,look,rest,turn,progress};
}

// Use the existing overlay. The fox is a sibling of the dock, never a child
// of the editor, so its pixels can't change the editor's size or focus.
function xiPartner(ctx,root,dock,relayout){
  const media=window.matchMedia?.('(prefers-reduced-motion: reduce)');
  const reports=new Set();
  const duration=xiPalDuration;
  let on='',disposed=false,hidden=false,story='',mode='idle',route;
  let button,paint,timer=0,spot=null,action='',start=0,since=0,arrive=false,dragEnd=0;
  let accents,duet,merged='',cue='',accent=4,run=0,origin=0,destination=0,started=0;
  let last=null,takeoff=null,trickListener,calling='';
  let stroll=null,afterWalk=null,walkListener=null,automatic=true,free=false,nextWalk=0,round=0;
  const active=()=>!!on&&!disposed;
  const front=()=>!document.hidden&&document.hasFocus?.()!==false;
  function defer(ms=12000){nextWalk=performance.now()+ms}
  function exitWalk(soft=false,reason=''){
    if(!stroll)return;
    stroll=null;
    if(soft&&last&&!media?.matches)afterWalk={...last,at:performance.now()};
    else afterWalk=null;
    defer(16000+3500*(round%3));walkListener?.(false,reason);
  }
  function beginWalk(manual){
    if(media?.matches)return 'reduced';
    if(!active()||hidden||!front()||story||cue||mode==='waiting'||action&&action!=='join'||button?.classList.contains('fox-pass'))return 'busy';
    if(!spot?.distance)return 'space';
    if(action==='join')action='';
    afterWalk=null;round++;
    stroll={distance:spot.distance,manual,at:null};
    walkListener?.(true);
    return true;
  }
  function quiet(){if(!active())return;exitWalk(true);defer()}
  function pair(next){
    if(merged===next)return;
    if(next&&!duet?.(next))return;
    if(!next)duet?.('');
    merged=next;button?.toggleAttribute('data-paired',!!merged);
    if(merged)witness(merged);
  }
  function signal(key){
    if(calling===key)return;
    calling=key;trickListener?.(key);
  }
  function stop(){
    exitWalk();afterWalk=null;signal('');
    clearTimeout(timer);timer=0;action='';pair('');
    origin=destination=run=0;last=takeoff=null;
    if(button)button.hidden=true;
  }
  function reset(){
    stop();arrive=false;spot=null;
  }
  function create(){
    if(button)return !!paint;
    const pet=xiPartners[on];
    button=el('button','look-pal'+(on==='fox'?' fox-pal':''),'',root);button.type='button';button.hidden=true;
    button.dataset.partner=pet.id;
    button.title=pet.name+' · 点一下'+pet.trick;button.setAttribute('aria-label',button.title);
    button.setAttribute('draggable','false');
    button.onmousedown=e=>e.preventDefault();
    button.onmouseenter=button.onfocus=()=>defer();
    button.onclick=e=>{
      e.stopPropagation();
      if(!button.hidden)trick();
    };
    const canvas=el('canvas','','',button);canvas.setAttribute('aria-hidden','true');
    paint=xiPalPainter(canvas,on);
    accents=xiDuetBrush(canvas,on);
    return !!paint;
  }
  function witness(part){
    const current=button,view=current.dataset.partner+'-'+part;
    if(reports.has(view)||!ctx.backend?.call||typeof requestAnimationFrame!=='function')return;
    reports.add(view);
    requestAnimationFrame(()=>requestAnimationFrame(()=>{
      if(!active()||current!==button||document.hidden||!button?.isConnected||button.hidden||(merged||button.dataset.pose)!==part){
        reports.delete(view);return;
      }
      const r=(merged?dock:button).getBoundingClientRect();
      if(r.left<0||r.top<0||r.right>innerWidth||r.bottom>innerHeight){reports.delete(view);return}
      ctx.backend.call('rendered',{view,width:Math.round(r.width),height:Math.round(r.height)}).catch(()=>{});
    }));
  }
  function frame(){
    clearTimeout(timer);timer=0;
    if(!active()||!spot||hidden||story===on||document.hidden||!create()){stop();return}
    const now=performance.now(),still=!!media?.matches;
    if(action&&(now-start>=duration[action]||still)){action='';since=now}
    const {x,y,w,h,handX,handY,homeX,homeY,left,workX,workY}=spot;
    const matching=on===dock.dataset.outfit;
    const special=action===xiPartners[on].action;
    signal(matching&&special&&xiPartners[on].cel!==undefined?on:'');
    const t=action?(now-start)/duration[action]:0;
    const sec=still?2:(now-since)/1000;
    if(stroll&&(still||!front()||!stroll.manual&&(!automatic||!free)))exitWalk(!still&&front());
    // Closing settings returns keyboard focus to the gear. That is unrelated
    // to holding or navigating the animal itself and must not block a walk.
    if(!stroll&&!afterWalk&&automatic&&free&&spot.distance&&now>=nextWalk&&mode==='idle'&&!action&&!story&&!cue&&
       !still&&front()&&!button.matches(':hover,:focus-visible')&&!dock.matches(':hover'))beginWalk(false);
    const walking=!stroll&&mode==='working'&&!story&&!cue&&workX!==x&&!still&&action!=='join';
    if(destination!==+walking){
      origin=run;destination=+walking;started=now;
    }
    const f=still?1:Math.min(1,(now-started)/xiPalMotion[on].desk);
    run=origin+(destination-origin)*f*f*(3-2*f);
    // Move along the lip first, then down the free gutter beside the editor.
    const along=Math.min(1,run/.68),down=Math.max(0,(run-.68)/.32);
    let dx=(workX-x)*along,dy=(workY-y)*down,scale=1;
    if(run!==destination){
      const style=xiPalMotion[on];
      dy-=(style.fly?Math.sin(run*Math.PI):Math.abs(Math.sin(run*Math.PI*(style.bound?2:on==='raincoat'?5:3))))*
        Math.min(y-4,style.bound?17:Math.max(6,style.height));
    }
    let paired='',walk=null;
    if(stroll&&run===0){
      stroll.at??=now;
      walk=xiWalkFrame(on,stroll.distance,now-stroll.at);
      if(!walk){exitWalk();since=now}
      else{dx=walk.dx;dy=-walk.lift}
    }
    if(afterWalk){
      const elapsed=now-afterWalk.at;
      if(elapsed>=400||still)afterWalk=null;
      else{
        const k=(.5+.5*Math.cos(Math.PI*elapsed/400));
        dx+=(afterWalk.x-x-dx)*k;dy+=(afterWalk.y-y-dy)*k;
      }
    }
    const arc=(u,toX,toY,lift)=>{
      dx=(toX-x)*u;
      dy=(toY-y)*u-4*lift*u*(1-u);
      // Start a greeting from the keyboard or the last interrupted movement.
      // The home ledge is only the destination of the return flight.
      if(takeoff&&t<.5){
        dx+=(takeoff.x-x)*(1-u);
        dy+=(takeoff.y-y)*(1-u);
        scale+=(takeoff.scale-1)*(1-u);
      }
    };
    if(action==='join'){
      const u=Math.min(1,t/.72);
      arc(1-u,homeX,homeY,Math.min(73,y-4,homeY-4,w*.9));
      scale=.5+.5*Math.min(1,u*2.4);
    }else if(action==='five'||action==='tuck'){
      const tuck=action==='tuck',u=Math.min(1,t/.26,(1-t)/.23);
      const contact=tuck?1:Math.min(1,Math.max(0,(t-.21)/.12));
      // Only original pairs have a shared illustration. Other companions
      // touch the hand or settle beside the blanket, clear of the face.
      const endX=matching?homeX:spot.shoulderX,endY=homeY+(tuck?h*.25:0);
      arc(u,handX+(endX-handX)*contact,handY+(endY-handY)*contact,
        Math.max(0,Math.min(tuck?20:52,y-4,handY-4,w*.7)));
      if(matching&&t>=.32&&t<.756)paired=tuck?'quilt':'hug';
      scale-=(matching?.16:.31)*u;
    }else if((action==='perch'||action==='nectar')&&mode!=='working'){
      const bird=action==='perch',u=Math.min(1,t/.34,(1-t)/.31);
      const ease=.5-.5*Math.cos(Math.PI*u);
      arc(ease,spot.shoulderX,bird?spot.shoulderY:homeY+h*.25,Math.max(0,Math.min(48,y-4,handY-4,w*.63)));
      if(!bird){
        // Trace a loop on the way to the honey spoon, then hold it still.
        const phase=Math.min(1,t/.46)*2*Math.PI;
        dx+=(left?1:-1)*Math.sin(phase)*w*.34;
        dy-=(1-Math.cos(phase))*h*.24;
      }
      scale-=(bird?.38:.28)*ease;
    }else if(action==='comfort'||action==='beg'||action==='lamp'){
      const lamp=action==='lamp',beg=action==='beg';
      const u=Math.min(1,t/.34,(1-t)/.38),m=.5-.5*Math.cos(u*Math.PI);
      arc(m,lamp?spot.flameX:spot.sideX,lamp?spot.flameY:homeY+h*(beg?0:.26),Math.min(y-3,homeY-3,12));
      if(beg)dy-=m*Math.abs(Math.sin(t*Math.PI*(on==='raincoat'?5:on==='luna'?2:3)))*(on==='luna'?22:10);
      if(lamp)scale-=.18*m;
    }
    pair(paired);
    const pose=walk?'roam':action||(cue==='lamp'?'lamp':mode);
    const moving=!!walk||!!afterWalk||special||run!==destination||['join','five','comfort','beg','lamp','tuck'].includes(action);
    dy=Math.max(1-y,Math.min(innerHeight-h-y-1,dy));
    dx=Math.max(1-x,Math.min(innerWidth-w-x-1,dx));
    last={x:x+dx,y:y+dy,scale};
    button.style.transform='translate3d('+dx.toFixed(2)+'px,'+dy.toFixed(2)+'px,0) scale('+
      (left?-scale:scale)+','+scale+')';
    button.dataset.pose=pose;
    button.toggleAttribute('data-flying',moving);
    if(!merged){
      const poseAction=walk?'roam':action==='tuck'?'':action|| (cue==='lamp'?'lamp':'');
      paint(poseAction?'idle':mode,sec,poseAction,t,walk);
      accents?.(pose,sec,action?t:1,accent,walk);
    }
    button.hidden=false;
    if(!merged)witness(pose);
    if(!still)timer=setTimeout(frame,moving?32:mode==='working'?55:mode==='sleep'?220:110);
  }
  function trick(){
    if(media?.matches)return 'reduced';
    if(!active()||hidden||document.hidden||story||cue||mode==='waiting'||action&&action!=='join'&&action!==xiPartners[on].action)return 'busy';
    if(!spot)return 'space';
    play(xiPartners[on].action);
    return true;
  }
  function play(key){
    if(!spot||!active()||hidden||document.hidden||story===on)return;
    if(media?.matches)return;
    exitWalk();afterWalk=null;defer();takeoff=null;
    if(['five','comfort','tuck','lamp','beg'].includes(key)||mode!=='working'&&['perch','nectar'].includes(key)){
      takeoff=last;origin=destination=run=0;
    }
    action=key;start=performance.now();frame();
  }
  function place(rect,card,pet,left,avoid,allow=true){
    if(!active())return;
    free=allow;
    if(!free&&stroll&&!stroll.manual)quiet();
    let w=Math.round(Math.min(100,Math.max(52,pet*.56)));
    // The home card can leave only a slim ledge beside its calendar. Use
    // this space before hiding a large companion or overlapping a heat cell.
    if(card&&card.bottom>rect.top-w*106/128-10){
      const room=Math.floor(left?card.left-rect.left:rect.right-card.right);
      const side=room-29;
      if(side>=52)w=Math.min(w,side);
      else{
        const below=Math.floor((rect.top-card.bottom-11)*128/106);
        if(below>=52)w=Math.min(w,below);
      }
    }
    const h=Math.round(w*106/128);
    const y=Math.floor(rect.top-h-2),base=avoid[1];
    if(rect.width<Math.max(280,w*3)||innerWidth<420||y<12||rect.top>innerHeight||!base.width){
      reset();return;
    }
    let x;
    const span=Math.min(rect.width*.48,Math.max(300,pet+w+32));
    for(let offset=18;offset<=span;offset+=12){
      const a=Math.round(left?rect.left+offset:rect.right-offset-w);
      if(a<10||a+w>innerWidth-10||avoid.some(b=>b&&b.width>0&&a<b.right+9&&a+w>b.left-9&&y<b.bottom+8&&y+h>b.top-8))continue;
      x=a;break;
    }
    if(x===undefined||!create()){reset();return}
    // The hand in the illustrated completion frame lies at 24% of its width.
    const target=(ratio,part)=>Math.max(0,Math.min(innerWidth-w,base.left+pet*(left?1-ratio:ratio)-w*(left?1-part:part)));
    const sideX=target(.14,.82),deskX=left?base.right+4:base.left-w-4;
    const deskY=Math.round(base.bottom-h-3);
    const room=deskX>=5&&deskX+w<=innerWidth-5&&deskY>=10&&deskY+h<innerHeight&&
      (left?deskX+w<rect.left-10:deskX>rect.right+10)&&
      !avoid.some(b=>b&&b!==base&&b.width>0&&deskX<b.right+5&&deskX+w>b.left-5&&deskY<b.bottom+4&&deskY+h>b.top-4);
    // Keep the entire flight path above the same unbroken ledge.
    const lift=Math.ceil(xiPalMotion[on].height);
    const lane=y>lift+3&&xiRimGaps(rect,avoid,y-lift,y+h,8).find(([a,z])=>a<=x&&x+w<=z);
    const spanToCenter=lane?Math.min(left?lane[1]-w-x:x-lane[0],rect.width*.41,w*3.6,278):0;
    const distance=spanToCenter>=Math.max(58,w*.9)?Math.floor(spanToCenter)*(left?1:-1):0;
    const next={x,y,w,h,left,sideX,distance,workX:room?deskX:x,workY:room?deskY:y,
      flameX:target(.21,.78),flameY:base.top+pet*.63-h*.42,
      handX:target(.24,.86),handY:base.top+pet*.45-h*.67,
      shoulderX:target(.18,.57),shoulderY:base.top+pet*.59-h*.8,
      homeX:target(.36,.54),homeY:base.top+pet*.55-h*.5};
    if(spot&&Object.keys(next).every(k=>next[k]===spot[k])&&!button.hidden&&!arrive)return;
    if(spot&&(spot.left!==left||Math.abs(spot.x-x)>1||spot.w!==w||stroll&&Math.abs(distance)<Math.abs(stroll.distance))){
      exitWalk(false,'space');afterWalk=null;
    }
    spot=next;
    Object.assign(button.style,{left:x+'px',top:y+'px',width:w+'px',height:h+'px'});
    refresh();
  }
  function refresh(){
    if(!spot||!active()||story===on||hidden||document.hidden){stop();return}
    if(arrive){arrive=false;if(!media?.matches){play('join');return}}
    frame();
  }
  function changeMotion(){action='';exitWalk(false,'reduced');afterWalk=null;defer();refresh()}
  function endDrag(){clearTimeout(dragEnd);button?.classList.remove('fox-pass')}
  function dragging(e){
    if(!active()||!button)return;
    if(e.type==='dragstart'||e.type==='dragover'){
      quiet();
      button.classList.add('fox-pass');
      clearTimeout(dragEnd);dragEnd=setTimeout(endDrag,650);
    }else endDrag();
  }
  function listen(enabled){
    if(!enabled)endDrag();
    const fn=enabled?'addEventListener':'removeEventListener';
    media?.[fn]?.('change',changeMotion);
    window[fn]('blur',quiet);
    for(const key of ['dragstart','dragover','drop','dragend'])window[fn](key,dragging,true);
  }
  return {
    active,place,quiet,trick,key:()=>on,
    onTrick(fn){trickListener=fn},
    redress(){
      if(!on)return;
      if(stroll){exitWalk();afterWalk=null;refresh()}
      if(action==='five'||action==='tuck'||action===xiPartners[on].action){
        action='';pair('');signal('');refresh();
      }
    },
    roaming(value){
      if(automatic===value)return;
      automatic=value;
      if(!stroll?.manual)quiet();
    },
    strolling:()=>!!stroll,
    onWalk(fn){walkListener=fn},
    walk(){const ok=beginWalk(true);if(ok===true)frame();return ok},
    recall(manualOnly){if(stroll&&(!manualOnly||stroll.manual))quiet()},
    hasRoom:()=>!!spot,
    onPair(fn){duet=fn},
    type(slot){accent=slot},
    cue(next){
      if(next===cue)return;
      cue=next;
      if(!active())return;
      if(next)play(next);
      else {if(action==='lamp'||action==='beg')action='';refresh()}
    },
    tuck(){if(mode==='sleep'&&!story&&active()&&!cue)play('tuck')},
    enable(value){
      if(disposed||on===value)return;
      if(on)listen(false);
      reset();cue='';button?.remove();button=paint=accents=null;
      on=value;
      if(!on)return;
      listen(true);
      since=performance.now();arrive=true;defer();
      queueMicrotask(()=>{if(active())relayout()});
    },
    show(flag){hidden=!flag;if(!flag){reset()}else if(active())refresh()},
    suspend(){reset()},
    story(id,finished){
      const from=story;story=id||'';
      if(!active())return;
      if(story===on){arrive=false;stop();return}
      if(story)quiet();
      if(story&&(action==='five'||action==='tuck'||action===xiPartners[on].action))action='';
      if(from===on&&finished)arrive=true;
      refresh();
    },
    sync(id,next,transition){
      const switched=route!==id;
      route=id;
      if(!active()){mode=next;return}
      if(switched){action='';arrive=false;cue='';last=takeoff=null;exitWalk();afterWalk=null;defer()}
      if(next===mode&&!transition&&!switched)return;
      if(next!==mode||transition)quiet();
      mode=next;since=performance.now();
      if(next==='waiting'||next==='working'||transition||action==='tuck'||action==='five'||action==='comfort')action='';
      if(!switched&&transition&&next===transition&&spot&&!hidden&&!media?.matches){
        play(transition==='complete'?'five':transition==='sleep'?'tuck':'comfort');
      }else refresh();
    },
    dispose(){disposed=true;duet=trickListener=walkListener=null;reset();if(on)listen(false);button?.remove();button=paint=accents=null}
  };
}
