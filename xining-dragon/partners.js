// The native costume key is a stable companion id for legacy settings and stickers.
// Each costume can now remember a different companion. Only one is mounted.
const xiPartners={
  fox:{id:'fox',name:'小狐狸',option:'foxPal',action:'roll',trick:'翻肚皮',title:'绯铃相伴',tone:'#188897',wash:'#def8f5'},
  rose:{id:'cat',name:'小黑猫',option:'catPal',action:'pounce',trick:'扑花',title:'蔷薇猫影',tone:'#aa3d68',wash:'#ffe3ef'},
  luna:{id:'bunny',name:'小白兔',option:'bunnyPal',action:'chase',trick:'追月',title:'月下玉兔',tone:'#956221',wash:'#fff0cf'},
  raincoat:{id:'duck',name:'小黄鸭',option:'duckPal',action:'splash',trick:'踩水',title:'雨衣小队',tone:'#287b98',wash:'#dff3ff'},
  bamboo:{id:'bird',name:'青羽雀',option:'birdPal',action:'perch',trick:'飞上肩头',duo:'吹笛唤雀',title:'竹影鸣翠',tone:'#337352',wash:'#dcf4df',cel:1},
  honey:{id:'bee',name:'小蜜蜂',option:'beePal',action:'nectar',trick:'绕圈送蜜',duo:'小熊尝蜜',title:'雏菊蜜语',tone:'#93520d',wash:'#fff0c7',cel:1},
  arcade:{id:'pixel',name:'像素精灵',option:'pixelPal',action:'power',trick:'发射爱心',duo:'满心通关',title:'满心通关',tone:'#6b409e',wash:'#eee5ff',cel:3},
  captain:{id:'parrot',name:'彩羽鹦鹉',option:'parrotPal',action:'treasure',trick:'展翅寻宝',duo:'远眺寻宝',title:'绯帆寻宝',tone:'#ab394c',wash:'#ffe3e4',cel:1}
};
const xiPalKey=v=>typeof v==='string'&&Object.hasOwn(xiPartners,v)?v:'';
function xiBuddyFor(prefs,outfit){
  const mixed=xiPalKey(prefs.companions?.[outfit]);
  const native=xiPalKey(outfit);
  return mixed||(native&&prefs[xiPartners[native].option]===true?native:'');
}
function xiPalFields(prefs,outfit,value){
  const key=xiPalKey(value),native=xiPalKey(outfit),fields={};
  if(native)fields[xiPartners[native].option]=key===native;
  const mixed=key!==native?key:'';
  if(mixed!==xiPalKey(prefs.companions?.[outfit])){
    // Copy only valid cross-costume assignments. Native pairs keep their old switches.
    const map={};
    for(const id of Object.keys(xiNewLooks)){
      const pal=xiPalKey(prefs.companions?.[id]);
      if(pal&&pal!==id&&id!==outfit)map[id]=pal;
    }
    if(mixed)map[outfit]=mixed;
    fields.companions=map;
  }
  return fields;
}
const xiStylePal=s=>s.pal===true?xiPalKey(s.partner??s.outfit):'';
function xiPalStyle(outfit,key){
  return key&&key!==outfit?{pal:true,partner:key}:{pal:!!key};
}
function xiPalPainter(canvas,key){
  if(xiPartners[key]?.cel!==undefined)return xiWingPainter(canvas,key);
  if(key==='fox')return xiFoxPainter(canvas);
  const cat=key==='rose',bunny=key==='luna',duck=key==='raincoat';
  const ink=cat?'#231b39':bunny?'#94627c':'#9e551f';
  const brush=xiPalBrush(canvas,ink);
  if(!brush)return null;
  const {c,group,fade,path,dot}=brush;
  const pi=Math.PI,sin=Math.sin,cos=Math.cos;
  const white='#fffefd',gold='#ffd062',dark='#392840',rose='#bc164f';
  const star='M0 -8 Q1 -1 7 0 Q1 1 0 8 Q-1 1 -7 0 Q-1 -1 0 -8Z';
  function sparkle(x,y,s){
    group(x,y,0,s,s,()=>path(star,'#ffe387',white,1.4));
  }
  const fur=(top,h)=>fade(top,h,...(cat?['#655579','#383049','#282137']:
    bunny?['#ffffff','#fff9f8','#e6d7f0']:['#fff9ab','#ffde50','#f7a822']));
  function eye(x,y,dir,closed,happy,look){
    group(x,y,0,dir,1,()=>{
      if(happy||closed){
        path(happy?'M-6 1 Q0 -6 6 0':'M-6 0 Q0 6 6 -1',null,cat?'#ffe7a5':dark,2.7);
        return;
      }
      const tint=cat?'#ffbd4c':bunny?'#c55989':'#41658b';
      dot(0,0,cat?6.8:5.7,7.7,fade(-8,15,dark,tint,cat?'#fff3a2':'#f5bdbe'),cat?'#1d142a':dark,1.7);
      dot(look*dir,-1,cat?2.4:3.8,5.6,dark);
      dot(-2.2*dir,-3.2,2.2,2.3,white);
      dot(2*dir,3.1,1.2,1.2,white);
      if(!duck)path('M3 -6 L8 -8 L6 -4',dark,dark,1);
    });
  }
  function flower(x,y,r,s){
    group(x,y,r,s,s,()=>{
      path('M-5 0 Q-15 -13 -17 -7 Q-15 3 -5 4 M5 0 Q14 -12 17 -5 Q14 5 5 4','#43af94','#214b5f',1.6);
      for(let i=0;i<5;i++)group(0,0,i*2*pi/5,1,1,()=>{
        dot(0,-5.4,6.7,6.1,fade(-11,9,'#ff88ad','#d72a62',rose),'#7c1e48',1.1);
      });
      path('M-6 -1 C-1 -9 7 -5 6 1 C6 6 -3 7 -4 3 C-5 -1 1 -3 2 1',null,'#ffb3cf',1.8);
      dot(1,0,1.5,1.5,gold);
    });
  }
  function moon(x,y,s,r){
    group(x,y,r,s,s,()=>{
      path('M4 -14 C-18 -16 -21 13 -1 15 Q9 17 15 6 Q2 12 -4 2 Q-8 -7 4 -14Z',
        fade(-15,30,'#fffacc','#ffdb58','#f6a53e'),'#b96a35',1.5);
      path('M-5 -10 Q-14 -4 -10 5',null,white,1.8);
      sparkle(6,-4,.78);
    });
  }
  const pulse=(v,a,b)=>v<a||v>b?0:sin(pi*(v-a)/(b-a));
  function ears(i,sag,beat,lift){
    if(cat){
      group(i*20,-11,i*(.04+sag*.38+.06*beat),i,1,()=>{
        path('M-14 -6 Q-9 -17 9 -26 Q14 -30 15 -20 L14 10Z',fur(-26,36),ink,2);
        path('M-5 -8 Q4 -18 11 -20 L10 -3Z','#ec8ea4','#ab6192',1);
        path('M0 -7 L6 -13 L5 -9 L11 -12 L9 -5Z','#ffe0c7',null);
      });
    }else if(bunny){
      group(i*13,-12,i*(.26+sag*.62+lift*.26+.08*beat)+(i===-1?-.17:0),i,1,()=>{
        path('M-8 4 C-17 -37 -5 -48 4 -43 C17 -37 11 -5 7 5Z',fur(-42,43),ink,1.85);
        path('M-4 1 Q-10 -40 2 -37 Q11 -33 4 -1Z',fade(-40,40,'#f195ad','#ffd0d7'),null);
        path('M0 -33 Q-4 -28 -3 -17',null,'#fff2e9',1.8);
      });
    }
  }
  function head(y,angle,closed,happy,sag,beat,lift,look){
    group(4,y,angle,1,1,()=>{
      for(const i of [-1,1])ears(i,sag,beat,lift);
      if(duck){
        path('M-9 -18 Q-20 -36 -5 -28 Q-1 -43 6 -34 L8 -28 Q22 -35 11 -17',gold,ink);
        dot(0,1,32,26.5,fur(-24,51),ink,2);
        path('M-25 -9 Q-21 -19 -8 -20',null,'#fffde0',3.4);
        dot(-12,-16,2,1.8,white);
      }else{
        path('M-32 0 C-33 -26 -9 -24 -6 -23 L-9 -27 Q-3 -28 1 -24 L8 -28 L8 -23 Q31 -23 32 -2 L36 2 L33 3 L36 8 L32 8 C30 26 -26 30 -32 9 L-36 9 L-33 4 L-36 3Z',
          fur(-24,46),ink,1.9);
        if(cat){
          path('M-26 -7 Q-21 -16 -14 -16 M-22 -4 L-18 -7',null,'#a897bb',2.5);
          path('M-4 -19 L0 -12 L4 -19 L0 -17Z','#ffe8a3',null);
          for(const i of [-1,1])group(i*26,9,0,i,1,()=>{
            path('M0 0 L13 -3 M-2 2 L11 4',null,'#dbc2cf',1.5);
          });
          flower(-23,-18,-.35,.79);
        }else{
          moon(-23,-17,.63,-.3);sparkle(-13,-23,.53);
        }
      }
      for(const i of [-1,1]){
        dot(i*21,10,6.2,3.3,cat?'#b65979':'#f99599');
        eye(i*(duck?15:14),2,i,closed,happy,look);
        if(!duck)path(i===1?'M18 10 l1 -2 M22 11 l1 -2':'M-18 10 l1 -2 M-22 11 l1 -2',null,'#ffd2d7',1);
      }
      if(duck){
        path('M-10 9 Q-4 4 0 6 Q4 4 10 9 Q11 17 0 17 Q-12 17 -10 9Z','#ff963d',ink,1.6);
        path('M-8 10 Q-2 13 8 10',null,'#bf4c1a',1.5);
        dot(-3,8,2.5,1,'#ffdf96');
      }else{
        path('M-3 6 Q0 4 3 6 L0 9Z','#fd869d',cat?'#fe9aa9':ink,1.1);
        if(happy)path('M-4 11 Q0 22 4 11Z','#ff91ac',ink,1.1);
        path('M-6 10 Q-2 14 0 9 Q2 14 6 10',null,cat?'#ffe4da':dark,1.6);
      }
    });
  }
  function limb(x,y,a,up,dir){
    group(x,y,a,dir,1,()=>{
      if(duck){
        path('M-6 5 Q-12 -5 4 -17 Q13 -20 8 -8 Q14 -8 8 -2 Q11 2 5 6 Q-1 10 -6 5Z',fur(-18,24),ink,1.6);
        path('M1 -5 L5 -9 M2 0 L6 -3',null,'#fffcd4',2);
      }else{
        dot(0,0,7.5,10.3,fur(-10,21),ink,1.6);
        if(up){
          dot(0,1,4.1,3.6,'#ff93a8');
          for(const a of [-1,0,1])dot(a*3.5,-4.7+Math.abs(a),1.3,1.7,'#ffb0bf');
        }else path('M-3 8 v-3 M2 8 v-3',null,cat?'#ac99b4':'#e1b1c8',1);
      }
    });
  }
  return function draw(mode,sec,action,t,walk){
    c.setTransform(2.5,0,0,2.5,0,0);c.clearRect(0,0,128,106);
    c.lineJoin=c.lineCap='round';
    const work=mode==='working',waiting=mode==='waiting',comfort=action==='comfort'||mode==='interrupted';
    const five=action==='five',trick=action===xiPartners[key].action;
    const stride=walk?.step||0,rest=walk?.rest||0,bound=walk?.hop||0;
    const beat=walk?stride:sin(sec*(work?9:2.6)),breath=sin(sec*2.8);
    const land=action==='join'?pulse(t,.67,.99):0;
    const sleep=!action&&(mode==='sleep'||mode==='idle'&&sec%10>5);
    const sag=sleep?1:comfort?.65:0;
    const jump=!trick?0:cat?pulse(t,.18,.61):bunny?pulse(t,.05,.42)+pulse(t,.49,.93):Math.abs(sin(t*3*pi));
    const beg=action==='beg',lamp=action==='lamp';
    const lift=walk?rest:beg||lamp?.7+.2*sin(sec*9):five?pulse(t,.05,.62):waiting?.88+.08*beat:jump;
    const effort=trick?sin(t*2*pi):0;
    const dx=beg?(cat?5*sin(t*11):duck?3*sin(t*23):0):cat?7*jump-5*effort:bunny?-9*effort:4*effort;
    const water=duck&&trick,hop=(cat?6:bunny?6:9)*jump;
    const scale=1+.012*breath-.07*land-.085*sag-(bunny?.036:.02)*bound;
    dot(63+dx,98,34-8*jump,4,'#291b4244');
    if(water){
      for(const lag of [0,.33,.66]){
        const p=(t-lag)/.34;
        if(p<0||p>1)continue;
        dot(64,96,33+25*p,5+3*p,'#8edbff88','#ddffff',1.2);
        for(const side of [-1,1])for(const j of [0,1,2]){
          const x=64+side*(28+(20+j*5)*p),y=95-4*p*(1-p)*(32+j*11);
          group(x,y,side*(p-.5)*2,1-p*.6,1-p*.6,()=>{
            path('M0 -7 Q10 6 0 6 Q-9 6 0 -7Z','#54ccff','#edffff',1.3);
            dot(-1,1,1.3,2,white);
          });
        }
      }
    }
    group(61+dx+stride*(duck?3:1),98-hop,duck?.085*stride:0,.935,scale*(bunny?.90:.925),()=>{
      if(cat){
        group(-14,-7,.085*beat,1,1,()=>{
          path('M0 0 C-30 4 -37 -7 -33 -23 C-31 -35 -45 -31 -39 -42 Q-32 -50 -25 -36 C-16 -25 -35 -10 -4 -12Z',fur(-42,44),ink,2);
          path('M-36 -41 Q-31 -41 -29 -35',null,'#a996c4',2);
        });
      }else if(bunny)dot(-22,-15,12,11,fur(-27,22),ink);
      else path('M-16 -6 Q-36 -7 -40 -26 Q-33 -23 -27 -25 Q-18 -27 -13 -19',gold,ink);
      for(const dir of [-1,1]){
        const step=walk?bunny?bound:dir*stride:water?dir*sin(t*6*pi):work?dir*beat*.3:0;
        group(3+dir*16+step*4,-4-Math.max(0,step*8),dir*.23+step*.35,dir,1,()=>{
          if(duck)path('M-11 0 Q-9 -7 0 -6 Q14 -8 11 -2 Q18 1 12 4 L-7 5Z','#ff8d3b',ink,1.6);
          else dot(0,0,10,5,fur(-6,12),ink);
        });
      }
      dot(2,-21,duck?25:22,21,fur(-42,42),ink,2);
      dot(4,-17,15,15,fade(-32,30,white,cat?'#d5c6dc':'#fff5dc'));
      if(!duck)path('M-12 -33 L3 -25 L18 -33 L21 -19 L4 -23 L-15 -19Z',cat?rose:gold,ink,1);
      else path('M-24 -30 Q-19 -20 19 -25 L21 -34 L-25 -38 L-33 -20 L-22 -23Z','#39bcc8','#28748c',1.4);
      dot(3,-25,4.3,4.1,fade(-29,8,'#fffec1','#ffb634'),'#9b5839');
      const nod=(work?beat:breath)*.8;
      const faceY=(cat?-54:bunny?-40:-55)+sag*6+nod+(trick&&cat?pulse(t,.6,.96)*7:0);
      head(faceY+(cat?rest*4:0),comfort?-.15:waiting?-.11:.045*beat+.13*effort-.13*rest,
        sleep||comfort||sec%3.9>3.75,five||beg&&!cat||trick&&t>.62||rest>.78&&!cat,sag,beat,
        walk?.hop||(beg?.5+.45*beat:jump),walk?walk.look*1.6:waiting||trick||beg?1.3:0);
      for(const dir of [-1,1]){
        const up=walk?Math.max(0,dir===1?rest:duck?rest*.8:0,bunny?bound*.46:-dir*stride*(duck?.68:.34)):
          dir===1?lift:beg?1.3-lift:trick?jump*.7:0;
        limb((duck?23:12)*dir+3+dir*(duck?9:21)*up,(duck?-16:-10)-up*(duck?15:22)+(work?dir*beat*2:0),
          dir*((duck?.3:.1)+up*.66),up>.28,dir);
      }
    });
    if(trick&&cat){
      const u=Math.min(1,t/.58),s=t<.75?1:1-(t-.75)*4;
      flower(25+69*u+6*sin(3*pi*u),18+50*u,4*t,s);
      if(t>.5)for(let j=0;j<5;j++){
        const u=2*(t-.5),r=pi*(1.12+j*.26);
        dot(89+u*31*cos(r),59+u*31*sin(r)+25*u*u,3.8*(1-u),5*(1-u),'#ff679d');
      }
    }
    if(trick&&bunny){
      const k=sin(pi*t);
      moon(65-49*effort,23+8*cos(4*pi*t),.2+.76*k,-.48+.32*effort);
      sparkle(110-12*k,46,Math.max(.1,k));
    }
    if(waiting||five||land>.4)sparkle(112,36,.88);
    if(five||land>.6)sparkle(104,19,.48);
  };
}
