// A single 128 x 106 drawing space is shared by the dock, thumbnails and sticker
// exports. The feet stay on y=98. Flight, perching and landings are handled by
// the motion controller so the joints keep their natural proportions.
function xiWingPainter(canvas,key){
  const parrot=key==='captain',bee=key==='honey',pixel=key==='arcade';
  const ink=parrot?'#83233d':bee?'#70391f':pixel?'#36235f':'#385a37';
  const brush=xiPalBrush(canvas,ink);
  if(!brush)return null;
  const {c,group,path,dot,fade}=brush;
  const {sin,cos,PI:pi}=Math,dark='#382434',cream='#fffceb',gold='#ffc044',white='#fff';
  const heart='M-10 -6H-7V-9H-2V-6H2V-9H7V-6H10V1H7V4H4V7H1V10H-1V7H-4V4H-7V1H-10Z';
  const star='M0 -9 Q1 -1 7 0 Q1 1 0 9 Q-1 1 -7 0 Q-1 -1 0 -9Z';
  const shine=(x,y,s,a=0)=>group(x,y,a,s,s,()=>path(star,'#ffe16d',cream,1.6));
  const candy=()=>fade(-10,20,'#ffafdd','#ff509c','#ed2469');
  function life(x,y,zoom,angle=0){
    group(x,y,angle,zoom,zoom,()=>{
      path(heart,candy(),'#fff4ff',1.8);
      path('M-6 -5H-3V-2H-6Z',white,null);
    });
  }
  function daisy(x,y,zoom,a){
    group(x,y,a,zoom,zoom,()=>{
      for(let i=0;i<6;i++)group(0,0,i*pi/3,1,1,()=>dot(0,-6,3.6,6,cream,'#c47a36',.85));
      dot(0,0,5,5,fade(-5,10,'#ffdf53','#ff9816'),'#b6641b',1.15);
      dot(-1.3,-1.5,1.8,1.4,white);
    });
  }
  function eye(x,y,side,m){
    group(x,y,0,side,1,()=>{
      if(!bee)dot(0,0,10,11,cream,parrot?'#efb897':'#93a747',1.6);
      if(m.blink||m.cheer){
        path(m.cheer?'M-6 2 Q0 -6 6 1 L8 -1':'M-6 0 Q0 6 6 0 L8 1',null,dark,2.7);
      }else{
        dot(0,0,6.8,8.4,fade(-9,17,'#291e32','#362237',parrot?'#1d9ec5':bee?'#f18924':'#5cb994'),dark,1.55);
        dot(m.gaze*side,-1,4.5,5.9,'#26182b');
        dot(-side*2,-4.3,2.65,2.45,white);dot(side*2.8,1.6,1.3,1.4,white);
        dot(-.5,5.3,2.7,1.25,parrot?'#a5eaff':bee?'#ffd488':'#c6ffcc');
      }
      dot(3,10,6,3,bee?'#ff7168c7':'#ff8c91c2');
      dot(1,9.3,1.7,1,cream);
    });
  }
  // Each wing rotates around the shoulder. Layer the primary tips underneath
  // the secondary feathers, so the coloured edges still show when folded.
  function wing(x,y,dir,lift,scale){
    const edge=parrot?'#2a4279':'#2e6d56';
    group(x,y,-dir*lift,dir*scale,scale,()=>{
      path('M-4 3 Q-7 19 11 26 Q12 23 11 21 Q24 26 26 22 L22 17 Q31 18 33 14 Q23 9 17 -1 Q6 -12 -4 3Z',
        parrot?fade(0,26,'#1de3ef','#2892ef','#3138af'):fade(0,26,'#abec84','#39be92','#2e8b73'),edge,1.85);
      path('M1 9 Q13 21 22 17 M8 15 L11 21',null,parrot?'#2643aa':'#25735d',1.25);
      path('M-5 3 Q-5 17 8 19 L9 15 Q20 21 20 15 L18 11 Q26 15 25 9 Q18 4 15 -1 Q8 -7 -5 3Z',
        parrot?fade(-3,20,'#ff9219','#ffe67e','#ffaa23'):fade(-2,23,'#c6ec66','#a5d455','#64b54f'),ink,1.45);
      path('M-6 2 C-4 -11 10 -12 17 2 Q21 9 11 7 Q15 14 6 11 Q1 14 -6 2Z',
        parrot?fade(-8,19,'#ff9b66','#ff4c41','#d6293c'):fade(-8,19,'#eff996','#b9d948','#7fba45'),ink,1.45);
      dot(3,-2.5,4.8,1.7,'#fffcd990');
    });
  }
  function bird(m){
    const {beat,open,step,nod,sleep,reach}=m;
    const plume=()=>parrot?fade(-34,57,'#ff9584','#ff413e','#ce163d'):fade(-34,59,'#ecfa86','#b6d749','#6aaf46');
    const beak=()=>fade(-3,22,'#fff584','#ffb526','#e16426');
    group(-16,12,.12-.38*open+.06*beat,1,1,()=>{
      path('M6 -4 Q-17 -3 -35 5 Q-32 13 -16 12 L-28 16 Q-24 23 -8 18 L6 12Z',
        parrot?fade(0,17,'#ffc934','#00b9f4','#3d53c2'):fade(0,16,'#bfd840','#51b981','#18775b'),ink,1.9);
    });
    wing(24,-2,1,.15+open*1.34+reach*.76,.83);
    for(const dir of [-1,1]){
      group(13*dir,32-6*Math.max(0,step*dir)-8*open,dir*.11,1,1,()=>{
        path('M-7 0 C-7 -8 6 -8 9 -2 C16 4 9 7 6 5 C3 8 -1 7 -2 5 Q-9 7 -7 0Z',beak(),ink,1.55);
        path('M-2 5 L-2 2 M6 5 L5 2',null,ink,1.1);
      });
    }
    dot(1,7,33,28,plume(),ink,2.1);
    dot(8,11,23,22,parrot?fade(-8,40,'#ffe590','#ff7943','#f3363d'):fade(-8,40,'#ffda50','#fffac0',cream));
    if(parrot){
      path('M-22 -1 Q6 12 29 1 L24 13 Q1 22 -23 11Z',fade(0,16,'#506bc0','#283669'),'#322749',1.5);
      dot(7,14,7.3,7.3,'#d48322','#712735');dot(7,14,5,5,'#ffed87');
      group(7,14,.45,1,1,()=>path('M0 -5 L2 0 L0 5 L-2 0Z','#ec5841','#aa4525',.8));
    }else{
      path('M-4 9 Q0 15 5 10 M8 13 Q13 18 17 11 M2 19 Q7 24 11 20',null,'#ebb957',1.5);
    }
    group(4,-15+nod,m.tilt,1,1,()=>{
      path('M-33 -2 Q-33 -22 -11 -28 Q-24 -39 -22 -40 Q-10 -41 -3 -34 Q-6 -44 4 -42 Q13 -40 13 -29 Q32 -22 33 -3 L36 5 L32 5 C35 20 19 25 3 25 C-13 26 -32 20 -33 10 L-38 10 Q-33 5 -33 -2Z',plume(),ink,2.05);
      path('M-25 -10 Q-18 -22 -4 -22',null,'#fffbc196',3.6);
      dot(2,10,28,15,parrot?'#fff3d6':'#ffef90');
      if(parrot){
        for(const d of [-1,1]){
          dot(d*16+3,2,14.6,16,'#fffbeb');
          group(3,0,0,d,1,()=>path('M23 -6 L28 -8 M24 -1 L30 -2',null,'#ef9f75',1.4));
        }
        path('M-27 -14 Q-22 -30 4 -31 Q16 -31 24 -21 Q13 -29 1 -21 Q-10 -14 -27 -14Z','#ff7470',null);
      }else{
        path('M-13 -32 Q-4 -28 1 -16 Q5 -24 13 -28',null,'#7eb43bc7',2.1);
        dot(6,-36,3.8,1.6,'#fffcd7bb');
      }
      eye(-12,3,-1,m);eye(19,2,1,m);
      group(5,8,0,1,1,()=>{
        if(parrot){
          path('M-7 0 Q-9 18 6 14 L10 3Z','#432748',ink,1.5);
          path('M-9 2 C-7 -9 8 -9 11 2 Q15 12 4 16 Q6 9 -8 6Z',beak(),'#80302b',1.65);
          path('M2 9 Q10 11 11 4 Q12 12 4 16Z','#382541',null);
          dot(-2,-2,3,1.6,cream);
        }else{
          path(m.cheer?'M-6 0 L0 12 L7 0Z':'M-6 0 L0 7 L7 0Z','#ef7c30','#993926',1.45);
          path('M-7 1 Q-1 -7 8 1 L0 4Z',beak(),'#954129',1.4);
        }
      });
    });
    wing(-23,3,-1,.04+open*1.39-.17*(sleep?1:0)+.05*beat,1);
  }
  function honeybee(m){
    const {beat,open,step,nod,reach}=m;
    group(-14,9,.18+.09*beat,1,1,()=>{
      path('M-24 -4 L-40 2 L-23 10Z',dark,ink);
      dot(0,1,31,21,fade(-20,42,'#fff6a2','#ffbc2c','#ed7d16'),ink,2.15);
      path('M-19 -15 Q-25 -1 -17 18 Q-13 21 -7 21 Q-17 0 -9 -19Z M2 -20 Q-4 -1 7 21 Q14 20 18 18 Q6 3 12 -18Z',
        fade(-19,39,'#874730','#392031','#69322a'),null);
    });
    for(const d of [-1,1]){
      const up=m.sleep?.1:open;
      group(d*17,-2,d*(up*.74-.24),d*(d<0?1:.82),1,()=>{
        const glass=()=>fade(-37,44,'#fff','#d5f6ffea','#88bde4df');
        path('M0 0 C-4 -24 7 -47 20 -40 C32 -34 23 -15 0 0Z',glass(),'#697ba8',1.65);
        path('M2 -3 Q14 -24 19 -31 M11 -17 L10 -28',null,'#8dadd89e',1.3);
        path('M0 1 C10 -17 29 -25 33 -15 C41 3 11 7 0 1Z',glass(),'#657dab',1.65);
        path('M3 1 Q20 -9 27 -11',null,'#93bedb',1.35);
        dot(15,-33,3.8,2.4,white);dot(27,-13,3,2,white);
      });
      dot(9+d*12,29-4*step*d-6*open,6.6,6,dark,ink);
    }
    dot(7,10,24,20,fade(-9,39,'#f09813','#ffdb41','#ff9418'),ink,2);
    path('M-12 16 Q4 24 29 15 L26 23 Q12 32 -10 24Z',dark,null);
    group(7,-12+nod,m.tilt,1,1,()=>{
      for(const d of [-1,1]){
        group(d*9,-19,d*(.18+.14*beat),d,1,()=>{
          path('M0 0 Q1 -13 12 -15',null,dark,3);
          dot(12,-15,5.5,5.5,fade(-21,10,'#a46736',dark),ink);
          dot(11,-17,2,1.6,cream);
        });
      }
      path('M-34 2 C-36 -16 -20 -28 -8 -28 Q-14 -34 -6 -32 Q0 -32 4 -28 Q28 -28 33 -3 C39 15 23 26 2 26 Q-33 26 -34 2Z',
        fade(-29,55,'#fff999','#ffcb2f','#fb8c1e'),ink,2.2);
      dot(2,6,29.7,19,fade(-14,37,'#fff4a7','#ffe265','#ffc644'));
      path('M-8 -23 Q5 -28 16 -20',null,'#fffddd',3);
      eye(-13,4,-1,m);eye(18,3,1,m);
      path(m.cheer?'M-4 8 Q2 11 9 7 Q3 23 -4 8Z':'M-4 9 Q0 13 3 9 Q6 12 9 8',m.cheer?'#ef746c':null,dark,2);
      daisy(-23,-15,1.04,.15*beat);daisy(-30,-1,.63,.35);
    });
    for(const d of [-1,1])group(8+19*d,15,d*(-reach*1.05+.15*beat),d,1,()=>{
      dot(4,0,9,6.7,fade(-7,14,'#9b5925',dark),ink,1.55);dot(7,-2,3,1.4,'#fcc484');
    });
  }
  function sprite(m){
    const {beat,open,step,nod,cheer,reach}=m;
    const rim='#382265',glow='#6b48a6',cyan='#68f9fc';
    const block=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)};
    for(const d of [-1,1]){
      group(d*20,27-5*open-d*6*step,d*.1*step,d,1,()=>{
        path('M-8 -7 H7 V0 H11 V8 H-9Z','#8b63ef',rim,3);
        block(-6,2,15,4,'#28cce7');
      });
      group(d*31,6-12*reach,-d*(open*.67+1.2*reach+.09*beat),d,1,()=>{
        path('M-7 -7 H6 V-3 H12 V2 H17 V12 H12 V17 H1 V11 H-4Z',fade(-8,25,'#cf77fa','#6143b7'),rim,3.2);
        block(5,4,10,6,cyan);block(6,4,4,3,white);
      });
    }
    group(0,-5+nod,m.tilt,1,1,()=>{
      const body='M-24 -29 H-10 V-24 H10 V-29 H24 V-34 H34 V-13 H39 V15 H34 V23 H27 V29 H-27 V23 H-34 V15 H-39 V-13 H-34 V-34 H-24Z';
      path(body,fade(-33,64,'#ae72ff','#5c3699','#372363','#684dd1'),rim,3.2);
      path('M-30 -13 V-29 H-26 V-24 H-21 V-19 H-14 V-13Z M30 -13 V-29 H26 V-24 H21 V-19 H14 V-13Z',
        candy(),glow,1.8);
      block(-33,8,5,9,'#a264f5');block(28,8,5,9,'#a264f5');
      path('M-28 -9 H-23 V-14 H23 V-9 H28 V-5 H33 V13 H28 V18 H22 V22 H-22 V18 H-28 V13 H-33 V-5 H-28Z',
        fade(-14,36,'#362160','#221943','#38286a'),'#9973f9',1.8);
      for(const d of [-1,1]){
        const x=d*16+Math.round(m.gaze),a=x-5;
        if(m.blink)block(a,5,10,4,cyan);
        else if(cheer){
          block(a-2,2,4,5,cyan);block(a+2,-2,6,5,cyan);block(a+8,2,4,5,cyan);
        }else{
          block(a+1,-4,8,15,cyan);block(a+1,7,8,4,'#25bed8');block(a+1,-4,4,5,white);
        }
        block(d*23-4,11,8,4,'#ff63af');
      }
      block(-6,9,3,4,cyan);block(3,9,3,4,cyan);block(-3,13,6,3,cyan);
      life(0,-20,.8+.09*beat);
      block(-20,-20,6,3,'#e3b2ff');block(14,-20,6,3,'#e3b2ff');
    });
  }
  function prize(s,sec){
    group(96,82,0,s,s,()=>{
      if(parrot){
        group(-2,1,-.35-.24*sin(sec*4),1,1,()=>{
          path('M-16 -2 V-14 Q-16 -20 -9 -20 H9 Q16 -20 16 -14 V-2Z','#a04422','#702d2c',2);
          path('M-10 -3 V-19 M10 -3 V-19',null,gold,4);
        });
        for(const i of [-1,0,1])dot(10*i,-6,6,6,'#ffda4c','#b16b18');
        path('M0 -5 L-10 -15 L-5 -20 H5 L10 -15Z',fade(-19,16,'#7effeb','#129bdd'),'#316e88',1.5);
        path('M-18 -4 H18 L16 13 H-16Z',fade(-5,18,'#fe8f37','#a13628'),'#692133');
        path('M-17 0 H17 M-12 -2 V12 M12 -2 V12',null,gold,3.5);
        dot(0,3,5,5,'#fff297','#bd702a');dot(0,3,1.6,2.2,ink);
        shine(7,-21,1);
      }else if(bee){
        path('M-11 -9 Q-22 8 -9 14 H10 Q21 6 11 -9Z',fade(-8,23,'#ffec9c','#ffa813','#ec741e'),ink,1.9);
        path('M-13 -12 H13 Q18 -9 13 -5 H9 Q9 8 4 4 L2 -4 Q-9 1 -13 -4 Q-18 -7 -13 -12Z',
          fade(-12,16,'#ffe854','#ff970c'),'#9f501e',1.5);
        dot(0,-12,13,3.8,'#ffd839',ink,1.5);dot(-4,-12,5,1.6,cream);
        daisy(-4,6,.63,.4);shine(11,-14,.8);
      }else{
        path('M-20 10 Q-14 -8 15 -14 Q10 12 -20 10Z',fade(-14,24,'#dbf576','#3ac27f'),ink);
        path('M-23 13 L10 -9',null,ink,1.6);
      }
    });
  }
  return (mode,sec,action,t=0,walk)=>{
    c.setTransform(2.5,0,0,2.5,0,0);
    c.clearRect(0,0,128,106);c.lineJoin=pixel?'miter':'round';c.lineCap='round';
    const sleep=mode==='sleep',work=mode==='working',wait=mode==='waiting';
    const trick=action===xiPartners[key].action,happy=action==='five'||action==='beg';
    const ready=action==='comfort'||mode==='interrupted';
    const breathe=sin(3.2*sec),beat=sin(sec*(work?11:5)),hop=walk?.hop||0,step=walk?.step||0;
    const rest=walk?.rest||0,u=trick||happy?sin(pi*t):0;
    const gift=trick?Math.min(1,t*3.5,(1-t)*5):rest;
    const flight=action==='join'||action==='five'?1:trick?(key==='bamboo'?1-Math.min(1,t*3,(1-t)*3):.8):walk?hop:0;
    const flap=.5+.5*sin(sec*(bee?27:16));
    const open=sleep?0:bee?.14+.68*flap:Math.min(.97,.04+.04*beat+flight*(.35+.56*flap)+.2*rest);
    const reach=happy||action==='lamp'?.78:work?.32+.21*beat:wait?.58:gift*.73;
    const jump=pixel&&trick?Math.abs(sin(t*pi*3))*u:0;
    const bob=sleep?0:work?beat:bee?2.6*sin(sec*4):pixel?2*breathe:.7*breathe;
    const m={sleep,step,open,beat,reach,nod:work?2*beat:sleep?3:breathe,
      tilt:sleep?-.11:wait?-.12:ready?.14:.04*beat-.09*rest+.06*step-.09*u,
      gaze:(walk?.look||0)*1.4+(wait||trick?1:0),
      blink:sleep||ready||!happy&&!trick&&sec%4.3>4.15,cheer:!sleep&&(happy||gift>.67||mode==='complete')};
    const x=64+(wait?-7:0)+1.5*step-6*gift,y=60+(sleep?4:0)+bob-(bee?3:0)-11*jump;
    const zoom=(wait?.84:.935)-.11*gift;
    group(x,y,(sleep?-.08:0)+.045*step+.08*u*sin(t*4*pi),zoom,zoom*(sleep?.91:1),()=>{
      if(bee)honeybee(m);
      else if(pixel)sprite(m);
      else bird(m);
    });
    if(gift>.01){
      if(!pixel&&(key!=='bamboo'||walk))prize(gift,sec);
      for(let i=0;i<3;i++){
        const v=(i/3+(walk?walk.turn:t)*1.8)%1,s=gift*(.25+.75*sin(v*pi));
        const px=i%2?17+7*sin(v*5):104+5*cos(v*5),py=64-v*48;
        if(pixel)life(px,py,s*(i===2?1:1.18));
        else if(key==='bamboo')group(px,py,.15*sin(sec*6),s,s,()=>{
          path('M-4 5 L-4 -8 Q1 -5 7 -7 L7 3',null,cream,5);
          path('M-4 5 L-4 -8 Q1 -5 7 -7 L7 3',null,'#369772',3);
          dot(-7,6,5,4,'#48b899',cream,1.5);dot(4,4,5,4,'#52af85',cream,1.5);
        });
        else if(bee&&i===1)daisy(px,py,.82*s,t*5);
        else shine(px,py,s,v);
      }
    }
    if(happy||wait)shine(25,19,1+.12*beat);
    if(action==='lamp')shine(16,34,.68);
  };
}
