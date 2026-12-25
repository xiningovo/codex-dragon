// One deterministic timeline drives the live preview, scrubbing and the GIF.
// Times for the actor come from hand-drawn cels. Effects and companions are
// sampled independently between changes of drawing.
const xiStickerAnimated=[
  ['rest','摸鱼中',['yawn','desk'],'sleepy','再睡五分钟','#564383'],
  ['ok','收到啦',['thumb'],'star','包在我身上','#59368d'],
  ['late','委屈巴巴',['sad'],'tears','怎么还没下班','#345d95'],
  ['happy','好耶',['jump'],'confetti','今天也很棒','#ab3665'],
  ['mad','气鼓鼓',['angry'],'mad','哼！不理你了','#ad3646']
];
function xiStickerPlan(look,actions,animated,speed){
  const out=[];
  let elapsed=0,emitted=0;
  actions.forEach((a,part)=>{
    const day=xiDaySheet(look,a);
    const key=day||(a==='snapshot'?'snapshot':a==='angry'?'sticker-angry':look);
    let cels;
    if(day){
      const offset=xiDayRows[a]-(key.startsWith('rest-')?12:0);
      cels=xiDayActs[a][3].map((ms,i)=>[offset+i,ms]);
    }else cels=({
      look:xiNewLooks[look].times.map((ms,i)=>[i,ms]),
      thumb:[[9,1000],[8,580]],jump:[[8,780],[9,450]],
      sad:[[10,1550],[7,520]],angry:[[xiLookBook.findIndex(([id])=>id===look),1200]],
      work:xiCostumeFrames.working,ask:xiCostumeFrames.waiting,sleep:xiCostumeFrames.sleep,snapshot:[[0,1200]]
    })[a];
    if(animated){
      const custom={
        thumb:[[8,420],[9,1080]],jump:[[9,240],[8,1260]],sad:[[7,320],[10,1480]],
        angry:[[cels[0][0],1600]],sleep:[[11,1800]],desk:[[cels[0][0],200],[cels[0][0]+1,200],
          [cels[0][0]+2,440],[cels[0][0]+3,960]]
      };
      if(custom[a])cels=custom[a];
    }
    const sum=cels.reduce((total,pair)=>total+pair[1],0);
    const duration=animated?Math.min(2000,sum):sum;
    const n=animated?Math.round(duration/90):cels.length;
    let ms=0,step=0,next=cels[0][1];
    for(let j=0;j<n;j++){
      const t=animated?j/n:ms/sum;
      if(animated)while(step<cels.length-1&&t*sum>=next)next+=cels[++step][1];
      else step=j;
      ms+=animated?duration/n:cels[j][1];
      // Quantize cumulative time to GIF hundredths to avoid speed drift.
      const end=Math.round((elapsed+ms)/(animated?speed:1)/10);
      out.push({a,part,key,cell:cels[step][0],step,t,sec:(elapsed+t*duration)/1000,delay:end-emitted});
      emitted=end;
    }
    elapsed+=duration;
  });
  return out;
}
function xiStickerTravel(a,t){
  if(a==='jump'){
    // Two ballistic hops, separated by a short landing hold.
    for(const [start,span,h] of [[.13,.43,46],[.6,.30,21]]){
      const u=(t-start)/span;
      if(u>0&&u<1)return 4*h*u*(1-u);
    }
  }
  if(a==='thumb')return 6*Math.pow(Math.sin(Math.min(1,t/.47)*Math.PI),2);
  return 0;
}
function xiStickerPartner(paint,a,t,sec,mode,cell){
  let action='';
  if(a==='thumb'||a==='jump')action='five';
  else if(a==='sad')action='comfort';
  else if(a==='lantern')action='lamp';
  else if(a==='look'||a==='stretch')action='beg';
  else if(a==='yawn'&&cell%4>=2)mode='sleep';
  paint(mode,sec,action,t);
}
function xiStickerAnimatedMood(c,mood,rect,it,look){
  if(mood==='plain')return;
  const {x,y,size}=rect,{t,a,cell}=it,pi=Math.PI;
  c.save();c.translate(x,y);c.scale(size/252,size/252);c.lineCap=c.lineJoin='round';
  function motif(path,x,y,scale,angle,fill,stroke='white',width=2){
    if(scale<.015)return;
    c.save();c.translate(x,y);c.rotate(angle);c.scale(scale,scale);
    const p=new Path2D(path);c.strokeStyle=stroke;c.lineWidth=width;c.stroke(p);
    if(fill){c.fillStyle=fill;c.fill(p)}
    c.restore();
  }
  const wave=u=>Math.sin(Math.PI*u),tau=pi*2;
  if(mood==='mad'){
    for(const sign of [-1,1]){
      const u=(2*t+(sign===1?.34:0))%1;
      c.globalAlpha=wave(u)**.65;
      const px=126+sign*(85+21*u+5*Math.sin(u*tau));
      motif('M-6 6C-16 2 -14 -6 -7 -7C-6 -17 6 -15 7 -8C16 -9 18 3 8 6Q7 12 1 11Q-6 12 -6 6Z',
        px,106-68*u,.4+u*.73,sign*u,'#fffaf6','#c78389',1.6);
    }
    c.globalAlpha=1;
    const mark='M-12 -5Q-6 -5 -6 -12M6 -12Q6 -5 12 -5M12 5Q6 5 6 12M-6 12Q-6 5 -12 5';
    for(const [stroke,width] of [['white',8],['#ee4459',4.5]])motif(mark,199,53,.95+.18*Math.sin(t*4*pi),.27,null,stroke,width);
  }else if(mood==='tears'){
    if(a!=='sad'||cell===10){
      const [lx,ly,rx,ry]=xiIris[look];
      for(const [i,faceX,faceY] of [[0,lx-6,ly+9],[1,rx+6,ry+9]]){
        const u=a==='sad'?Math.max(0,(t-.18)/.82):t;
        const k=(u*2+i*.25)%1;
        c.globalAlpha=Math.min(1,k*6,(1-k)*5);
        const dx=(a==='sad'?faceX:i?226:25)+Math.sin(pi*k)*(i?2:-2);
        const dy=(a==='sad'?faceY:69)+k*k*42;
        motif('M0 -8C-2 -4 -6 0 -6 3A6 6 0 0 0 6 3Q6 0 0 -8Z',dx,dy,.43+.64*wave(k),0,'#6cc5ff');
        motif('M0 -2Q2 0 0 2Q-2 0 0 -2',dx-1.4,dy+1,.68,0,'white','white',.7);
      }
    }
  }else if(mood==='heart'){
    for(let i=0;i<5;i++){
      const u=(t+i/5)%1;
      c.globalAlpha=Math.min(1,4*u,5*(1-u));
      const side=i%2?-1:1;
      motif('M0 11C-22 -3 -7 -17 0 -7C8 -18 21 -3 0 11Z',
        126+side*(93+10*Math.sin(u*tau+i)),161-u*130,.48+.65*wave(u),side*.25,'#ff6393');
    }
  }else if(mood==='sleepy'){
    for(let i=0;i<3;i++){
      const u=(t+i/3)%1;
      c.save();c.translate(29+10*Math.sin(u*tau),103-u*75);c.rotate(-.25);
      c.globalAlpha=wave(u)**.55;c.textAlign='center';c.lineWidth=4;c.font='900 '+(15+15*u)+'px sans-serif';
      c.strokeStyle='white';c.fillStyle='#8261b9';c.strokeText('Z',0,0);c.fillText('Z',0,0);c.restore();
    }
  }else{
    for(const [i,sx,sy] of [[0,33,70],[1,50,43],[2,215,53],[3,223,168],[4,24,166]]){
      const u=(t*2+i/5)%1;
      motif('M0 -12Q2 -2 10 0Q2 2 0 12Q-2 2 -10 0Q-2 -2 0 -12Z',
        sx,sy,.22+.95*wave(u)**2,u*pi/2,'#ffd34f','#fffefa',2.8);
    }
    if(mood==='confetti')for(let i=0;i<24;i++){
      const u=(t+i/24)%1,sign=i%2?1:-1;
      c.globalAlpha=Math.min(1,8*u,6*(1-u));
      const px=126+sign*(83+25*wave(u)+10*Math.sin(u*8+i));
      motif('M-2 -5h4v10h-4z',px,21+u*174,.65+.45*Math.abs(Math.cos(u*tau+i)),
        i+u*9,['#ff718c','#4bc8d2','#ffb633','#a272f8'][i%4],'white',1.4);
    }
  }
  c.restore();
}
