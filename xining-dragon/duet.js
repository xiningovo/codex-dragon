// Shared props for the eight jointed companions. Everything stays inside the
// original 128 x 106 surface, including the non-interactive approval sign.
// Keep column order explicit. A mixed pair must never borrow another costume.
const xiDuetLooks=['fox','rose','luna','raincoat','bamboo','honey','arcade','captain'];
function xiPairSheet(outfit,key){
  if(!key||key!==outfit)return '';
  const index=xiDuetLooks.indexOf(key);
  return index<0?'':index<4?'duet':'duet-friends';
}
const xiDuetNames={working:'并肩敲键',waiting:'举牌提醒',complete:'击掌拥抱',
  interrupted:'送心安慰',sleep:'盖小被子',pat:'争着摸头',lantern:'帮忙点灯'};
function xiDuetBrush(canvas,key){
  const brush=xiPalBrush(canvas,'#543d64');
  if(!brush)return;
  const {path,dot,group,fade}=brush;
  const n=xiDuetLooks.indexOf(key);
  const [edge,tint,pad]=[
    ['#216b80','#3ccfd9','#c3fffa'],['#6a2c53','#d94478','#ffdcea'],
    ['#935e37','#ffb751','#fff1bc'],['#307596','#58bfef','#d7f5ff'],
    ['#346449','#78cc87','#e2ffbe'],['#93511d','#fcb533','#fff2aa'],
    ['#513278','#b076ff','#a6f8ff'],['#86334c','#f55e61','#ffe2a4']
  ][n];
  const star='M0 -7 Q1 -1 6 0 Q1 1 0 7 Q-1 1 -6 0 Q-1 -1 0 -7Z';
  const heart='M0 7 C-18 -4 -6 -13 0 -6 C7 -14 17 -4 0 7Z';
  const gleam=(x,y,s,a=0)=>group(x,y,a,s,s,()=>path(star,'#ffda62','#fffce7',1.2));
  const sin=Math.sin,pi=Math.PI;
  function keyboard(sec,accent){
    // The bright key follows the dragon's typing frames. Tap in alternating
    // pairs, with a little rest on the held blink.
    const beat=sin(sec*[10,7,8,12,8,13,15,9][n]);
    group(64,92,0,1,1,()=>{
      path('M-31 -10 H31 Q35 -10 36 -6 L40 6 Q41 12 35 12 H-35 Q-41 12 -40 6 L-36 -6 Q-35 -10 -31 -10Z',tint,edge);
      path('M-33 -8 H33 L38 6 H-38Z',pad,edge,1);
      for(let row=0;row<2;row++)for(let i=-3;i<=3;i++){
        const x=10*i,y=-5+row*7;
        dot(x,y,4.1,2.4,i===(accent===5?1:-1)&&!row?'#ffae43':'#ffffff',edge,.7);
      }
      for(const dir of [-1,1]){
        const y=-12+beat*dir*3.2;
        dot(15*dir,y,n===3?10:8,5,['#fffcfa','#685679','#fffcfa','#ffe65b','#97cf4b','#653729','#67f5fb','#f04a4c'][n],edge);
        if(n!==3)for(const j of [-1,1])dot(15*dir+2*j,y+2,1,1.7,pad);
      }
      if(beat>.1)gleam(30,-19,.65*beat);
    });
  }
  function blanket(sec){
    group(63,91+sin(sec*2)*.7,0,1,1,()=>{
      path('M-39 4 Q-36 -16 -10 -13 C6 -10 32 -21 39 2 L43 10 Q9 13 -1 11 Q-29 14 -42 10Z',
        fade(-14,24,pad,tint),edge,1.6);
      path('M-36 -4 Q-30 -17 0 -14 Q32 -20 37 -4 Q33 -9 1 -6 Q-24 -10 -36 -4Z','#fffbee',edge,1.1);
      for(const i of [-2,-1,0,1,2])gleam(i*15,3+(i%2)*2,.55,.3*i);
    });
    for(const k of [0,1]){const f=(sec*.44+k*.5)%1;
      group(111+4*sin(5*f),52-32*f,0,1,1,()=>{
        const s=.3+.6*sin(f*pi);dot(0,0,7*s,7*s,'#cde9ffbb','#fff',1);dot(-2*s,-2*s,2*s,1.5*s,'#fff');
      });
    }
  }
  function roadside(sec,walk){
    const {rest:s,turn,hop}=walk;
    if(n===3){
      const u=hop+s*(.7+.3*sin(turn*pi*6));
      if(u>.03){
        for(const dir of [-1,1]){
          group(64+dir*(37+u*14),92-22*u,dir*.42,dir*u,u,()=>{
            path('M0 -10 Q-12 5 -1 6 Q10 6 0 -10Z',tint,pad,1.7);
            dot(-2,1,1.8,2,'white');
            dot(-8,-10,2.6,2.6,pad);
          });
        }
      }
    }else if(s>.01){
      const y=56-36*s+4*sin(turn*pi*4),x=109+3*sin(turn*pi*2);
      group(x,y,sin(turn*6)*.34,Math.sqrt(s),Math.sqrt(s),()=>{
        if(n===0){
          dot(0,0,12,12,'#2ddfc952');
          path('M0 9 C-14 5 -4 -3 -6 -7 L-2 -4 L2 -14 C4 -5 16 2 0 9Z',fade(-10,18,pad,tint,'#2595cf'),pad,1.3);
          gleam(0,3,.69);
        }else if(n===1){
          for(const dir of [-1,1])group(0,0,.09,dir*(.68+.27*sin(sec*23)),1,()=>{
            path('M0 0 Q-19 -20 -12 -2 L-6 1 Q-13 8 -6 8 Q-1 8 0 0Z',fade(-9,17,'#ff98ce',tint),pad,1.4);
            dot(-8,-4,2,2,'#fff8d5');
          });
          dot(0,1,1.7,6,'#ffc65a');
        }else{
          path('M3 -11 C-14 -11 -14 12 1 11 Q9 11 11 4 Q-3 9 3 -11Z',fade(-12,23,pad,tint),pad,1.5);
          gleam(7,-4,.8);
        }
      });
      gleam(108,41+19*turn,.65*s,turn);
    }
  }
  return function accents(pose,sec,t,accent,walk){
    if(walk){if(n<4)roadside(sec,walk);return}
    if(pose==='working')keyboard(sec,accent);
    if(pose==='sleep'||pose==='tuck')blanket(sec);
    if(pose==='waiting'){
      group(106,46+1.6*sin(3*sec),.06*sin(sec*2),1,1,()=>{
        path('M-1 13 L-6 38 L-1 38 L4 12Z','#efbb72','#874c34',1.5);
        path('M-12 -17 H12 Q17 -17 17 -12 V12 Q17 17 12 17 H-12 Q-17 17 -17 12 V-12 Q-17 -17 -12 -17Z',pad,edge,2);
        dot(0,0,13,13,'#fffdf3',tint,1.3);
        path('M-2.6 -9 Q0 -11 2.6 -9 L2 1 Q0 4 -2 1Z',edge,null);
        dot(0,7,2.6,2.6,edge);
      });
    }
    if(pose==='comfort'||pose==='beg'||pose==='five'){
      const beg=pose==='beg',count=beg?n===3?4:3:2;
      for(let i=0;i<count;i++){
        const u=(t*1.25+i/count)%1,s=sin(u*pi),x=i%2?16:111,y=65-u*49;
        if(pose==='five')gleam(x,y,s,.5*u);
        else group(x,y,.35*sin(t*7),s,s,()=>path(heart,beg?'#ff719a':'#ffadbd','white',1.6));
      }
    }
    if(pose==='lamp'){
      const f=Math.min(1,t*2.9),s=.68+.32*f;
      group(103,64-24*f+sin(sec*7)*2,.18*sin(sec*5),s,s,()=>{
        dot(0,0,19,19,'#ffbe4344');
        path('M0 13 C-23 8 -4 -6 -5 -17 Q2 -16 6 -6 L9 -11 C17 6 8 13 0 13Z',
          fade(-15,26,pad,'#fff8a3','#ff942c'),edge);
        gleam(0,3,1.05);
      });
      gleam(114,14+6*sin(sec*5),.64);
    }
  };
}
