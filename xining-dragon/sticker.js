// Sticker Studio is mounted only while editing. The preview is also the PNG
// surface. Checkerboard, controls and the rest of the app never enter it.
const xiStickerCss=`
.sticker-launch{display:flex;align-items:center;gap:8px;width:100%;margin:4px 0 12px;
 background:linear-gradient(110deg,#f3edff,#fff2f4);border:1px solid #e5d9fa;border-radius:12px;
 color:#553483;padding:8px 10px;font-size:13px}
.sticker-launch:hover{border-color:#ac8adc}
.sticker-launch span:nth-last-child(2){margin-left:auto;color:#745e8b;font-size:11px}
.sticker-logo{background:#7650bb;color:white;display:grid;place-items:center;border-radius:10px;width:31px;height:31px;flex:none}
.sticker-dialog{color-scheme:light;position:fixed;inset:0;margin:auto;width:min(820px,100vw - 32px);
 max-height:calc(100dvh - 32px);max-width:none;overflow:auto;padding:0;border:0;pointer-events:auto;
 border-radius:23px;background:#fff;color:#332840;box-shadow:0 22px 88px #160f3c66;
 font:14px/1.5 "Segoe UI","Microsoft YaHei UI",sans-serif;overscroll-behavior:contain;-webkit-app-region:no-drag;
 --purple:#6b46b2;--dim:#71647e;--edge:#e7e0ee;--pale:#f4effc;--pad:24px}
.sticker-dialog[open]{display:flex;flex-direction:column}
.sticker-dialog::backdrop{background:rgba(23,15,39,.5);backdrop-filter:blur(4px);pointer-events:auto}
.sticker-dialog :is(header,footer,.st-count,.st-line,.st-tools,.st-field,.st-acts,.st-choice){display:flex;align-items:center;gap:8px}
.sticker-dialog header,.sticker-dialog footer{flex:none;padding:16px var(--pad);gap:12px}
.sticker-dialog header{border-bottom:1px solid var(--edge)}
.sticker-dialog header .sticker-logo{width:36px;height:36px;border-radius:12px;background:linear-gradient(140deg,#9368d9,#6a45b4)}
.sticker-dialog h2{font-size:18px;line-height:1.4;margin:0;letter-spacing:.02em}
.sticker-dialog small,.st-note{color:var(--dim);font-size:12px}
.sticker-dialog button,.sticker-dialog :is(input,select){min-width:0;min-height:36px;border-radius:10px;
 color:inherit;border:1px solid #dfd6e9;background:white;padding:6px 10px;font:inherit}
.sticker-dialog button{display:inline-flex;justify-content:center;align-items:center;gap:6px;
 font-size:13px;font-weight:600;white-space:nowrap;user-select:none;touch-action:manipulation}
.sticker-dialog svg,.sticker-launch svg{flex:none}
.sticker-dialog :is(button:enabled:hover,button[aria-pressed=true]){color:var(--purple);background:var(--pale);border-color:#c6afea}
.sticker-dialog button[aria-pressed=true]{box-shadow:inset 0 0 0 1px #9976d5}
.sticker-dialog button:disabled{opacity:.5;cursor:default}
.sticker-dialog :is(input,select):focus-visible{outline:2px solid #a889dc;outline-offset:1px}
.sticker-dialog .st-close{margin-left:auto;border:0;background:#f6f3f9;border-radius:50%;width:34px;min-height:34px;padding:0}
.st-body{display:grid;grid-template-columns:47% 1fr;min-height:0;overflow:auto;scrollbar-width:thin;overscroll-behavior:contain}
.st-stage{background:linear-gradient(155deg,#f6f2fb,#f9f7fd);padding:var(--pad);min-width:0}
.st-stage>div{max-width:340px;margin:auto;position:sticky;top:0}
.st-art{position:relative;border-radius:16px;overflow:hidden;box-shadow:0 0 0 1px #e4dcee;
 background:conic-gradient(#f0eef4 25%,white 0 50%,#f0eef4 0 75%,white 0) 0 0/24px 24px}
.st-art canvas{display:block;width:100%;aspect-ratio:1;touch-action:none}
.st-art[data-bubble] canvas{cursor:grab}
.st-art[data-bubble] canvas:active{cursor:grabbing}
.st-tools{margin:14px 0 10px}
.st-tools input[type=range]{flex:1;accent-color:var(--purple);padding:0;height:25px;min-height:25px;margin:0;cursor:pointer}
.st-count{font-size:12px;color:#57476b;font-variant-numeric:tabular-nums;white-space:nowrap}
.sticker-dialog .st-play{border-color:transparent;color:white;background:var(--purple);padding:6px;width:36px;border-radius:50%}
.sticker-dialog .st-play:hover:enabled{color:white;background:#52318b}
.sticker-dialog .st-snap{font-size:12px;padding-inline:8px}
.st-note{margin:0;text-align:center}
.st-fields{min-width:0;padding:20px var(--pad);display:grid;gap:14px;align-content:center}
.st-fields>div{min-width:0;display:grid;gap:8px}
.st-fields>div+div{border-top:1px solid #eee8f3;padding-top:12px}
.st-line{justify-content:space-between}
.st-line b{font-size:14px}
.st-line small{font-variant-numeric:tabular-nums}
.sticker-dialog .st-templates{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:6px}
.st-templates button{padding-inline:2px;font-size:13px}
.st-pair{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
.st-field{color:#544860;min-width:0;font-size:13px;white-space:nowrap}
.st-line .st-field{flex:1}
.st-field select,.st-field input{flex:1;width:0}
.sticker-dialog select{cursor:pointer;padding-inline:7px;font-size:13px}
.sticker-dialog input[type=color]{padding:4px;flex:none;width:38px;height:36px;cursor:pointer}
.sticker-dialog input[type=color]::-webkit-color-swatch-wrapper{padding:1px}
.sticker-dialog input[type=color]::-webkit-color-swatch{border:1px solid #29114b20;border-radius:6px}
.sticker-dialog .st-text{width:100%;font-weight:550}
.st-choices{display:flex;gap:6px}
.st-choices button{flex:1;padding:5px 2px;gap:4px}
.st-choices button:before{content:"";width:13px;height:13px;border:1px solid #33284022;border-radius:50%;background:var(--swatch)}
.st-bg-row{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:5px}
.st-bg-row button{padding:5px 1px;font-size:12px}
.sticker-dialog footer{border-top:1px solid var(--edge);justify-content:space-between;gap:8px}
.sticker-dialog .st-status{color:var(--dim);font-size:12px;overflow-wrap:anywhere}
.sticker-dialog .st-status[data-error]{color:#aa254c}
.st-acts{flex:none}
.st-acts button{padding:9px 16px;font-size:14px}
.sticker-dialog .st-save{background:var(--purple);color:white;border-color:var(--purple)}
.sticker-dialog .st-save:enabled:hover{background:#553497;color:white}
@media(max-width:790px){
 .sticker-dialog{--pad:16px}
 .st-body{grid-template-columns:minmax(235px,1fr) minmax(360px,1.15fr)}
 .st-choices button:before{display:none}
 .st-tools{gap:6px}
 .st-snap svg{display:none}
}
@media(max-width:659px){
 .sticker-dialog{width:calc(100vw - 16px);max-height:calc(100dvh - 16px);--pad:14px;border-radius:18px}
 .sticker-dialog header,.sticker-dialog footer{padding:10px var(--pad);gap:8px}
 .sticker-dialog header small{display:none}
 .sticker-dialog h2{font-size:16px}
 .st-body{display:block}
 .st-stage{padding-block:12px}
 .st-stage>div{max-width:352px}
 .st-art{width:clamp(160px,32dvh,260px);max-width:100%;margin:auto}
 .st-tools{margin:10px 0 4px}
 .st-fields{gap:12px;padding-block:14px}
 .sticker-dialog footer{flex-wrap:wrap}
 .st-acts{flex:1}
 .st-acts button{flex:1;padding:8px 6px}
 .sticker-dialog .st-status{width:100%}
 .sticker-dialog .st-status:empty{display:none}
 .sticker-dialog .st-text{font-size:16px}
}
@media(max-width:659px) and (min-height:598px){
 .st-body{display:flex;flex-direction:column;overflow:hidden}
 .st-stage{flex:none}
 .st-art{width:clamp(148px,25dvh,244px)}
 .st-fields{min-height:0;overflow:auto;align-content:start;overscroll-behavior:contain;scrollbar-width:thin;scroll-padding:12px}
}
@media(max-width:375px){
 .st-pair{gap:6px}
 .st-field{gap:4px}
 .st-line{gap:5px}
 .sticker-dialog select{padding-inline:2px}
 .st-bg-row{grid-template-columns:repeat(3,minmax(0,1fr))}
 .st-templates button{font-size:12px}
 .sticker-dialog{--pad:10px}
}
@media(max-width:319px){
 .st-pair{grid-template-columns:1fr}
 .st-line .st-field{flex:1 1 85px}
 .st-line{flex-wrap:wrap}
 .sticker-dialog .st-templates{grid-template-columns:repeat(3,1fr)}
 .st-acts button svg{display:none}
}
@media(pointer:coarse){.sticker-dialog :is(button,input,select){min-height:40px}}
@media(max-height:560px){
 .sticker-dialog{max-height:calc(100dvh - 10px)}
 .sticker-dialog header,.sticker-dialog footer{padding-block:6px}
 .st-stage>div{position:static}
 .sticker-dialog header small{display:none}
}
@media(min-width:540px) and (max-height:560px) and (min-height:300px){
 .st-body{display:grid;grid-template-columns:minmax(213px,42fr) minmax(303px,58fr);overflow:hidden}
 .st-stage{padding:8px 10px;overflow:auto;scrollbar-width:thin}
 .st-stage>div{max-width:340px}
 .st-fields{min-height:0;overflow:auto;align-content:start;overscroll-behavior:contain;scrollbar-width:thin;padding:10px}
 .st-fields .st-field{gap:4px}
 .st-fields select{padding-inline:2px}
 .st-art{width:clamp(110px,100dvh - 191px,285px);max-width:100%;margin:auto}
 .st-tools{gap:6px;margin:6px 0 0}
 .st-tools .st-snap{font-size:12px;padding:4px 6px}
 .st-snap svg,.st-note{display:none}
 .sticker-dialog footer{flex-wrap:nowrap}
 .sticker-dialog .st-status{width:auto;line-height:1.2}
 .sticker-dialog .st-acts{flex:none}
 .sticker-dialog .st-acts button{padding:6px 11px}
}
@media(max-height:245px){.sticker-dialog[open]{display:block}.st-body{overflow:visible}}
`;
const xiStickerPaths={
  sticker:'M20.5 13a9 9 0 1 0-7.5 7.5L20.5 13Zm0 0H17a4 4 0 0 0-4 4v3.5M8.5 9v1M14 9v1M8 13a4 4 0 0 0 3 1.5',
  left:'m14 6-6 6 6 6',right:'m10 6 6 6-6 6',close:'m6 6 12 12M18 6 6 18',
  play:'m6 4 13 8L6 20Z',pause:'M8 5v14M16 5v14',
  copy:'M9 9h11v12H9zM15 6V3H4v12h2',
  save:'M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4',
  camera:'M3 7h4l2-3h6l2 3h4v13H3ZM16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0'
};
function xiStickerIcon(key){
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('width',key==='sticker'?21:17);
  svg.setAttribute('height',svg.getAttribute('width'));svg.setAttribute('aria-hidden','true');
  const path=document.createElementNS(svg.namespaceURI,'path');
  for(const [attr,v] of Object.entries({d:xiStickerPaths[key],stroke:'currentColor','stroke-width':1.9,
    fill:key==='play'?'currentColor':'none','stroke-linejoin':'round','stroke-linecap':'round'}))path.setAttribute(attr,v);
  svg.append(path);return svg;
}

const xiStickerTemplates=[
  ['rest','摸鱼中','desk','sleepy','再睡五分钟','#564383'],
  ['ok','收到啦','thumb','star','包在我身上','#59368d'],
  ['late','加班中','sad','tears','怎么还没下班','#345d95'],
  ['happy','开心','jump','confetti','今天也很棒','#ab3665'],
  ['mad','生气','angry','mad','哼！不理你了','#ad3646']
];
const xiStickerScenes={
 spring:['春樱','#ffbfda','#ffeff1','#fff8fa','dawn'],
 summer:['夏荷','#77decb','#c2f2fb','#eeffee','day'],
 autumn:['秋枫','#fc9b5d','#ffccae','#fff5ce','dusk'],
 winter:['冬雪','#98bcff','#859de1','#dfedff','night']
};
function xiStickerBackdrop(season){
  const art=document.createElement('canvas');art.width=art.height=512;
  const c=art.getContext('2d'),[,leaf,top,bottom,light]=xiStickerScenes[season];
  const sky=c.createLinearGradient(0,0,0,465);sky.addColorStop(0,top);sky.addColorStop(1,bottom);
  c.fillStyle=sky;c.fillRect(0,0,512,512);
  const strip=document.createElement('canvas');
  const paint=xiRimPainter(strip,512,158,{season,light,density:'rich'},1);
  if(paint){paint(2.4);c.drawImage(strip,0,354)}
  // Scattered petals, maple leaves, sparkles or snow in the sky above the ledge.
  for(let i=0;i<44;i++){
    const x=(37+i*97)%512,y=(14+i*149)%418,r=2+i*13%7;
    c.save();c.translate(x,y);c.rotate(i*1.7);
    c.fillStyle=i%3===1?'white':leaf;c.globalAlpha=.48+i%4*.1;
    c.beginPath();
    if(season==='winter')c.arc(0,0,r*.68,0,Math.PI*2);
    else if(season==='spring'){c.moveTo(0,r);c.bezierCurveTo(-r*1.5,0,-r,-r*1.8,0,-r);c.bezierCurveTo(r,-r*1.7,r,0,0,r)}
    else if(season==='autumn'){
      c.scale(r/10,r/10);c.fill(new Path2D('M0 -13 L3 -4 9 -8 7 -2 13 -2 6 4 8 8 1 6 0 12 -1 6 -8 8 -6 4 -13 -2 -7 -2 -9 -8 -3 -4Z'));
    }else c.ellipse(0,0,r*.55,r*1.3,0,0,Math.PI*2);
    c.fill();c.restore();
  }
  return art;
}
function xiStickerMood(c,mood,rect,frame,look,pose){
  const {x,y,size}=rect;
  c.save();c.translate(x,y);c.scale(size/252,size/252);c.lineJoin=c.lineCap='round';
  function shape(d,x,y,scale,fill,line='white',w=2,angle=0){
    c.save();c.translate(x,y);c.rotate(angle);c.scale(scale,scale);
    const p=new Path2D(d);c.lineWidth=w;c.strokeStyle=line;c.stroke(p);c.fillStyle=fill;c.fill(p);c.restore();
  }
  const star='M0 -12Q2 -2 10 0Q2 2 0 12Q-2 2 -10 0Q-2 -2 0 -12Z';
  if(mood==='confetti'||mood==='star'){
    for(const [sx,sy,r] of [[28,76,1],[46,50,.53],[216,52,.78],[225,170,.68],[22,174,.6]]){
      shape(star,sx,sy,r,'#ffce48','#fffefa',3);
    }
    if(mood==='confetti')for(let i=0;i<16;i++){
      const px=i%2?219+i*7%29:5+i*9%29,py=17+i*61%168;
      shape('M-2 -5h4v10h-4z',px,py,1,['#ff7d92','#69ccd3','#ffbc2f','#a785ff'][i%4],'white',1.4,i+.35);
    }
  }else if(mood==='mad'){
    const p='M-12 -5Q-6 -5 -6 -12M6 -12Q6 -5 12 -5M12 5Q6 5 6 12M-6 12Q-6 5 -12 5';
    for(const [color,w] of [['white',8],['#ed4b58',4.5]]){
      c.save();c.translate(208,58);c.rotate(.25);c.lineWidth=w;c.strokeStyle=color;c.stroke(new Path2D(p));c.restore();
    }
  }else if(mood==='heart'){
    for(const [a,b,d,r] of [[40,66,1.3,-.22],[20,91,.68,-.37],[217,71,.92,.24]])
      shape('M0 11C-22 -3 -7 -17 0 -7C8 -18 21 -3 0 11Z',a,b,d,'#fc719e','white',2,r);
  }else if(mood==='tears'){
    const tear='M0 -8C-2 -4 -6 0 -6 3A6 6 0 0 0 6 3Q6 0 0 -8Z';
    const [lx,ly,rx,ry]=xiIris[look];
    const drops=pose==='sad'&&!frame?[[lx-6,ly+14,.68],[rx+6,ry+14,.72]]:[[31,65,1.2],[17,86,.77]];
    for(const [a,b,v] of drops){
      shape(tear,a,b,v,'#6cbffa','white',2);
      shape('M0 -2Q2 0 0 2Q-2 0 0 -2',a-1.8,b+1.6,v,'white','white',.7);
    }
  }else if(mood==='sleepy'){
    for(const [a,b,r] of [[34,85,.7],[23,63,1],[46,35,1.25]]){
      c.save();c.translate(a,b);c.rotate(-.21);c.font='900 '+r*23+'px sans-serif';
      c.textAlign='center';c.lineWidth=4;c.strokeStyle='white';c.fillStyle='#8261b9';c.strokeText('Z',0,0);c.fillText('Z',0,0);c.restore();
    }
  }
  c.restore();
}
function xiStickerLetters(text){
  return typeof Intl.Segmenter==='function'?
    [...new Intl.Segmenter('zh',{granularity:'grapheme'}).segment(text)].map(s=>s.segment):Array.from(text);
}
function xiStickerCaption(c,text,font,color,bottom,point){
  text=text.trim();if(!text)return null;
  const family={bold:'"Microsoft YaHei UI",sans-serif',ink:'"KaiTi","STKaiti","FangSong",serif',book:'"SimSun","Songti SC",serif'}[font];
  const units=xiStickerLetters(text);
  let lines=[text],size=44,width;
  c.save();c.textAlign='center';c.textBaseline='middle';
  for(;size>=16;size-=2){
    c.font='bold '+size+'px '+family;
    if(size===34&&c.measureText(text).width>438){
      const mid=Math.ceil(units.length/2);lines=[units.slice(0,mid).join(''),units.slice(mid).join('')];
    }
    width=Math.max(...lines.map(t=>c.measureText(t).width));
    if(width<=438)break;
  }
  const w=Math.min(482,Math.max(116,Math.ceil(width)+42)),h=lines.length*(size+6)+22;
  const x=Math.min(497-w,Math.max(15,(point?.x??256)-w/2));
  const y=Math.min(497-h,Math.max(15,point?point.y-h/2:bottom?494-h:18));
  const ty=bottom?y:y+h,dir=bottom?-1:1;
  const tx=Math.max(x+38,Math.min(x+w-38,246));
  c.fillStyle='#fffefa';c.strokeStyle=color;c.lineWidth=4;c.lineJoin='round';
  const bubble=new Path2D();bubble.roundRect(x,y,w,h,Math.min(31,h*.4));
  const tip=new Path2D();tip.moveTo(tx-14,ty-dir*2);tip.lineTo(tx+6,ty+dir*13);tip.lineTo(tx+12,ty-dir*2);
  c.shadowColor='#39205232';c.shadowBlur=7;c.shadowOffsetY=4;
  c.stroke(bubble);c.shadowColor='transparent';c.stroke(tip);c.fill(bubble);c.fill(tip);
  c.fillStyle=color;
  lines.forEach((line,i)=>c.fillText(line,x+w/2,y+h/2+(i-(lines.length-1)/2)*(size+6)+2,w-32));
  c.restore();return {x,y,w,h};
}

function xiStickerStudio(ctx,root,motion,readLook,layout){
  let session=null,disposed=false;
  function open(restore){
    if(disposed||session)return;
    const dialog=el('dialog','sticker-dialog','',root);
    dialog.setAttribute('aria-label','表情包工坊');
    let dead=false,playing=false,timer,loading=null,frame=0,clip=[],sheet=null,loaded='',snap=null;
    let previousAct='',scene=null,sky='',pet=null,petPaint=null,petName='',point=null,bounds=null,drag=null;
    let writing=false,revision=0,back='clear',preset='ok';
    const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
    const close=()=>{
      if(dead)return;
      dead=true;clearTimeout(timer);cancelLoad();
      session=null;dialog.onclose=null;
      if(dialog.open)dialog.close();
      dialog.remove();
      if(!disposed){if(typeof restore==='function')restore();layout()}
    };
    session={close};
    dialog.oncancel=e=>{e.preventDefault();close()};
    dialog.onclose=close;
    dialog.onkeydown=e=>{
      e.stopPropagation();
      if(e.key==='Escape'&&!e.isComposing){e.preventDefault();close()}
    };
    function btn(parent,cls,text,fn,icon){
      const b=el('button',cls,text,parent);b.type='button';b.onclick=fn;
      if(icon)b.prepend(xiStickerIcon(icon));
      return b;
    }
    function select(parent,id,title,items,onchange){
      const row=el('label','st-field',title,parent),s=el('select','st-'+id,'',row);
      for(const [key,name] of items)el('option','',name,s).value=key;
      s.setAttribute('aria-label',title);s.onchange=onchange;return s;
    }
    function tint(parent,id,title,value){
      const picker=el('input','st-'+id,'',parent);
      picker.type='color';picker.value=value;picker.title=title;picker.setAttribute('aria-label',title);
      picker.oninput=edit;return picker;
    }
    function group(name){
      const g=el('div','','',fields),line=el('div','st-line','',g);
      el('b','',name,line);return g;
    }
    const head=el('header','','',dialog);
    el('span','sticker-logo','',head).append(xiStickerIcon('sticker'));
    const title=el('div','','',head);
    el('h2','','表情包工坊',title);
    el('small','','独立预览，保留桌宠当前穿搭',title);
    const exit=btn(head,'st-close','',close,'close');exit.setAttribute('aria-label','关闭表情包工坊');
    const body=el('div','st-body','',dialog);
    const stage=el('div','','',el('div','st-stage','',body));
    const art=el('div','st-art','',stage);
    const canvas=el('canvas','','',art);canvas.width=canvas.height=512;
    canvas.setAttribute('role','img');canvas.setAttribute('aria-label','表情包预览');
    const c=canvas.getContext('2d',{alpha:true});
    const tools=el('div','st-tools','',stage);
    const play=btn(tools,'st-play','',()=>{if(playing)stop();else{playing=true;player();tick()}});
    const seek=el('input','st-seek','',tools);seek.type='range';seek.min=1;seek.step=1;
    seek.setAttribute('aria-label','选择动作帧');
    seek.oninput=()=>{stop();frame=Number(seek.value)-1;paint()};
    const count=el('span','st-count','',tools);
    const shoot=btn(tools,'st-snap','拍下桌宠',capture,'camera');
    shoot.title='只拍当前桌宠的角色画面';
    el('p','st-note','可拖动气泡调整位置',stage);
    const fields=el('div','st-fields','',body);
    const presets=group('趣味模板');
    const templates=el('div','st-templates','',presets);
    for(const [key,name] of xiStickerTemplates){
      const b=btn(templates,'',name,()=>choose(key));b.dataset.template=key;
    }
    const actors=group('角色搭配');
    const pair=()=>el('div','st-pair','',actors);
    const r1=pair(),r2=pair();
    const outfit=select(r1,'look','服装',xiLookBook,()=>{
      if(action.value==='snapshot')action.value='look';
      loadFrame();
    });
    outfit.value=readLook();if(!outfit.value)outfit.value='classic';
    const action=select(r1,'act','动作',[
      ['look','服装专属'],['thumb','举手点赞'],['jump','跳跃欢呼'],['sad','委屈'],['angry','双手叉腰'],
      ['work','敲键盘'],['ask','疑惑'],['sleep','打盹'],
      ...Object.entries(xiDayActs).map(([key,[name]])=>[key,name]),['snapshot','桌宠定格']
    ],()=>{if(action.value==='snapshot'){capture();return}preset='';loadFrame()});
    const mood=select(r2,'mood','表情',[['plain','原画'],['star','闪亮'],['heart','爱心'],['tears','泪汪汪'],
      ['confetti','开心撒花'],['mad','气鼓鼓'],['sleepy','困呼呼']],()=>{preset='';edit()});
    const pal=select(r2,'pal','伙伴',[['','无'],...Object.entries(xiPartners).map(([k,v])=>[k,v.name])],edit);
    const bubble=group('气泡文字');
    const digits=el('small','','',bubble.firstElementChild);
    const caption=el('input','st-text','',bubble);
    caption.type='text';caption.maxLength=512;caption.autocomplete='off';caption.spellcheck=false;
    caption.placeholder='输入配文，留空隐藏气泡';caption.setAttribute('aria-label','气泡文字');
    caption.oninput=caption.oncompositionend=e=>{
      if(e.isComposing)return;
      const letters=xiStickerLetters(caption.value);
      if(letters.length>24)caption.value=letters.slice(0,24).join('');
      preset='';edit();
    };
    const fontline=el('div','st-line','',bubble);
    const font=select(fontline,'font','字体',[['bold','黑体'],['ink','楷体'],['book','宋体']],edit);
    const pos=select(fontline,'pos','位置',[['top','上方'],['bottom','下方'],['free','自由']],()=>{
      if(pos.value==='free'&&bounds)point={x:bounds.x+bounds.w/2,y:bounds.y+bounds.h/2};
      else point=null;
      edit();
    });
    const ink=tint(fontline,'ink','文字和气泡描边颜色','#563880');
    const bg=group('背景');
    const pure=el('label','st-line','自选纯色',bg.firstElementChild);
    pure.style.cssText='font-size:12px;color:var(--dim)';
    const color=tint(pure,'color','纯色背景颜色','#fce1ee');
    color.oninput=()=>{back='solid';edit()};
    const backgrounds=el('div','st-choices st-bg-row','',bg);
    const tiles=[['clear','透明','conic-gradient(#cac7d6 25%,#fff 0 50%,#cac7d6 0 75%,#fff 0)'],['solid','纯色',color.value],...Object.entries(xiStickerScenes).map(([k,v])=>[k,v[0],v[1]])];
    for(const [key,name,swatch] of tiles){
      const b=btn(backgrounds,'',name,()=>{back=key;edit()});
      b.dataset.bg=key;b.style.setProperty('--swatch',swatch);
    }
    const footer=el('footer','','',dialog);
    const status=el('span','st-status','',footer);status.setAttribute('role','status');
    const acts=el('div','st-acts','',footer);
    const copy=btn(acts,'st-copy','复制图片',()=>output(true),'copy');
    const save=btn(acts,'st-save','导出 PNG',()=>output(false),'save');
    const note=(text,error=false)=>{
      status.textContent=text;status.toggleAttribute('data-error',error);
    };
    const info=()=>note('512 × 512 px · '+(back==='clear'?'透明背景':'PNG 图片'));
    function player(){
      play.replaceChildren(xiStickerIcon(playing?'pause':'play'));
      play.title=playing?'定格':'播放动作';play.setAttribute('aria-label',play.title);
      play.setAttribute('aria-pressed',String(playing));
      play.disabled=seek.disabled=!sheet||clip.length<2;
      seek.max=clip.length;seek.value=frame+1;
      count.textContent=(frame+1)+' / '+clip.length;
    }
    function stop(){clearTimeout(timer);playing=false;player()}
    function tick(){
      if(dead||!playing)return;
      timer=setTimeout(()=>{
        if(dead||!playing)return;
        frame=(frame+1)%clip.length;paint();tick();
      },clip[frame][1]);
    }
    function choose(id){
      const [,,a,m,t,k]=xiStickerTemplates.find(v=>v[0]===id);
      preset=id;action.value=a;mood.value=m;caption.value=t;ink.value=k;
      point=null;pos.value='top';loadFrame();
    }
    function edit(){
      for(const b of templates.children)b.setAttribute('aria-pressed',String(b.dataset.template===preset));
      for(const b of backgrounds.children)b.setAttribute('aria-pressed',String(b.dataset.bg===back));
      backgrounds.children[1].style.setProperty('--swatch',color.value);
      digits.textContent=xiStickerLetters(caption.value).length+' / 24';
      if(sheet){info();paint()}
    }
    function cancelLoad(){
      if(loading)loading.onload=loading.onerror=null;
      loading=null;
    }
    function capture(){
      const image=motion.surface?.();
      if(!image||!(image.naturalWidth||image.width)){
        action.value=previousAct||'look';note('桌宠还在加载，请稍后再拍。',true);return;
      }
      snap=document.createElement('canvas');snap.width=snap.height=512;
      snap.getContext('2d').drawImage(image,0,0,512,512);
      action.value='snapshot';preset='';mood.value='plain';
      outfit.value=readLook()||'classic';
      loadFrame();
    }
    function loadFrame(){
      stop();cancelLoad();revision++;frame=0;
      const look=outfit.value,a=action.value;previousAct=a;
      const day=xiDaySheet(look,a);
      const key=day||(a==='snapshot'?'snapshot':a==='angry'?'sticker-angry':look);
      if(day){
        const offset=xiDayRows[a]-(key.startsWith('rest-')?12:0);
        clip=xiDayActs[a][3].map((ms,i)=>[offset+i,ms]);
      }else clip=({
        look:xiNewLooks[look].times.map((ms,i)=>[i,ms]),
        thumb:[[9,1000],[8,580]],jump:[[8,780],[9,450]],
        sad:[[10,1550],[7,520]],angry:[[xiLookBook.findIndex(([id])=>id===look),1000]],
        work:xiCostumeFrames.working,ask:xiCostumeFrames.waiting,sleep:xiCostumeFrames.sleep,snapshot:[[0,0]]
      })[a];
      if(a==='snapshot'){sheet=snap;loaded=key}
      if(preset==='rest'&&a==='desk')frame=2;
      if(sheet&&loaded===key){edit();return}
      sheet=null;loaded='';bounds=null;
      save.disabled=copy.disabled=true;player();edit();
      c.clearRect(0,0,512,512);note('正在准备画面…');
      const image=loading=document.createElement('img');
      image.decoding='async';
      image.onerror=()=>{
        if(dead||loading!==image)return;
        cancelLoad();note('画面加载失败，请重新选择动作。',true);
      };
      image.onload=()=>{
        if(dead||loading!==image)return;
        if(!image.naturalWidth||4*image.naturalHeight!==xiSheetRows(key)*image.naturalWidth){image.onerror();return}
        cancelLoad();sheet=image;loaded=key;edit();
      };
      try{
        const src=xiLookAsset(ctx,key);
        if(src)xiLoadLook(image,src);else image.onerror();
      }catch{image.onerror?.()}
    }

    function paint(){
      if(dead||!sheet)return;
      revision++;player();
      c.clearRect(0,0,512,512);
      if(back==='solid'){c.fillStyle=color.value;c.fillRect(0,0,512,512)}
      else if(back!=='clear'){
        if(sky!==back){scene=xiStickerBackdrop(back);sky=back}
        c.drawImage(scene,0,0);
      }
      const word=caption.value.trim();
      const bottom=pos.value==='bottom'||pos.value==='free'&&point?.y>256;
      const size=word?(xiStickerLetters(word).length>12?368:386):(pal.value?454:474);
      const a=action.value,buddy=pal.value;
      const jumping=a==='jump'&&frame===0;
      const x=Math.round((512-size)/2)+(buddy?21:0);
      const y=(word?(bottom?12:500-size):(512-size)/2)-(jumping&&!bottom?9:0);
      const cell=clip[frame][0];
      c.save();
      if(jumping){
        c.fillStyle='#614a8b26';c.beginPath();c.ellipse(256,y+size+5,96,7,0,0,2*Math.PI);c.fill();
      }
      c.imageSmoothingQuality='high';
      if(loaded==='snapshot')c.drawImage(sheet,x,y,size,size);
      else{
        const w=sheet.naturalWidth/4;
        c.drawImage(sheet,cell%4*w+1,Math.floor(cell/4)*w+1,w-2,w-2,x,y,size,size);
      }
      c.restore();
      xiStickerMood(c,mood.value,{x,y,size},frame,outfit.value,a);
      if(buddy){
        if(buddy!==petName){
          petName=buddy;pet=document.createElement('canvas');petPaint=xiPalPainter(pet,buddy);
        }
        const mode=a==='sad'?'interrupted':a==='desk'||a==='sleep'||a==='dreamtime'?'sleep':
          a==='work'?'working':a==='angry'||a==='ask'?'waiting':'idle';
        petPaint(mode,1+frame*.17,['jump','thumb'].includes(a)?'five':'',.43+frame*.09);
        c.drawImage(pet,5,Math.min(381,y+size-119),154,128);
      }
      bounds=xiStickerCaption(c,word,font.value,ink.value,bottom,point);
      art.toggleAttribute('data-bubble',!!bounds);
      canvas.setAttribute('aria-label','表情包预览 · '+action.selectedOptions[0].text+(word?' · '+word:''));
      copy.disabled=save.disabled=writing;
    }
    function local(e){
      const b=canvas.getBoundingClientRect();
      return {x:512*(e.clientX-b.left)/b.width,y:512*(e.clientY-b.top)/b.height};
    }
    canvas.onpointerdown=e=>{
      if(!bounds||e.button!==0||drag)return;
      const {x,y}=local(e),b=bounds;
      if(x<b.x||y<b.y||x>b.x+b.w||y>b.y+b.h)return;
      drag={id:e.pointerId,dx:b.x+b.w/2-x,dy:b.y+b.h/2-y};
      canvas.setPointerCapture(e.pointerId);
    };
    canvas.onpointermove=e=>{
      if(e.pointerId!==drag?.id)return;
      const {x,y}=local(e);
      point={x:clamp(x+drag.dx,0,512),y:clamp(y+drag.dy,0,512)};
      pos.value='free';edit();
    };
    canvas.onpointerup=canvas.onlostpointercapture=canvas.onpointercancel=e=>{if(e.pointerId===drag?.id)drag=null};
    async function output(toClipboard){
      if(dead||!sheet||writing)return;
      stop();writing=copy.disabled=save.disabled=true;
      const at=revision;
      const report=(message,error=false)=>{if(!dead&&revision===at)note(message,error)};
      try{
        // Freeze this exact frame. Begin the clipboard write during the click,
        // including on hosts that require transient user activation.
        const png=new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(Error('PNG')),'image/png'));
        if(toClipboard){
          try{
            if(!navigator.clipboard?.write||!window.ClipboardItem)throw Error('clipboard');
            await navigator.clipboard.write([new ClipboardItem({'image/png':png})]);
            report('图片已复制，可以直接粘贴。');
          }catch{
            await png;report('无法访问剪贴板，请改用「导出 PNG」。',true);
          }
        }else{
          const data=await png;if(dead)return;
          const url=URL.createObjectURL(data);
          const link=el('a','','',dialog);link.download='小白龙-'+Date.now()+'.png';link.href=url;
          try{link.click();report('已请求下载 PNG 图片。')}
          finally{link.remove();setTimeout(()=>URL.revokeObjectURL(url),30000)}
        }
      }catch{report('无法生成图片，请换一个动作再试。',true)}
      finally{writing=false;if(!dead)copy.disabled=save.disabled=!sheet}
    }
    dialog.showModal();choose('ok');
  }
  return {open,close(){session?.close()},dispose(){disposed=true;session?.close()}};
}
