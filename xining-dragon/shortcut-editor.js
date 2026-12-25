// Display preferences are independent of the existing four-slot action list.
const xiEditorCss=`
.shortcut-editor{position:fixed;inset:auto;margin:0;pointer-events:auto;-webkit-app-region:no-drag;
 background:linear-gradient(155deg,#f4efff,#fff 35%);color:#37294f;color-scheme:light;
 border:1px solid #d1c5eb;border-radius:19px;padding:0;box-shadow:0 12px 42px #160c3b40;
 font:13px/1.5 "Segoe UI","Microsoft YaHei UI",sans-serif;overflow:hidden;text-align:left}
.shortcut-editor[open]{display:flex;flex-direction:column}
.shortcut-editor::backdrop{background:#180f2e33;pointer-events:auto}
.shortcut-editor header,.shortcut-editor footer{display:flex;align-items:center;gap:8px;flex:none;padding:12px 16px}
.shortcut-editor header{justify-content:space-between;padding-bottom:8px}
.shortcut-editor h3{font-size:16px;margin:0}
.shortcut-editor footer{border-top:1px solid #ebe6f4;justify-content:flex-end;background:#fcfbff}
.shortcut-editor button,.shortcut-editor input,.shortcut-editor select{min-width:0;color:inherit;font:inherit;
 border:1px solid #d9d0ec;background:white;border-radius:10px;min-height:34px;padding:5px 10px}
.shortcut-editor button{font-weight:600;text-align:center;color:#654594}
.shortcut-editor button:hover{background:#f3effc}
.shortcut-editor .save{background:#6c4ab2;color:white;border-color:transparent;min-width:72px}
.shortcut-editor .save:hover{background:#59339b}
.shortcut-editor .remove{color:#9f3456;margin-right:auto;background:#fff1f5;border-color:transparent}
.shortcut-editor .close{background:transparent;border:0;font-size:20px;line-height:1;width:34px;padding:0}
.shortcut-editor :focus-visible{outline:2px solid #815bc3;outline-offset:2px}
.shortcut-editor .editor-body{min-height:0;overflow:auto;overscroll-behavior:contain;scroll-padding:12px;
 padding:4px 16px 16px;display:flex;flex-direction:column;gap:14px;container:editor / inline-size}
.shortcut-editor .editor-body>*{flex:none}
.shortcut-editor .sample{display:flex;align-items:center;justify-content:space-between;
 gap:8px;padding:12px;background:#f0ebfb;border-radius:13px}
.shortcut-editor .sample span{display:flex;align-items:center;flex-wrap:wrap}
.shortcut-editor .sample i{display:grid;place-items:center;min-height:30px;padding:0 10px;border-radius:9px;
 font:600 12px/30px "Microsoft YaHei UI",sans-serif;color:white;text-shadow:0 1px 2px #170b38aa}
.shortcut-editor .sample button{font-size:12px;padding-inline:8px}
.shortcut-editor label{display:grid;gap:6px;font-weight:600}
.shortcut-editor input,.shortcut-editor select{width:100%;font-weight:400}
.shortcut-editor .fields{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
.shortcut-editor .shared{display:grid;gap:10px;border-top:1px solid #ece6f5;padding-top:12px}
.shortcut-editor .shared>div{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
.shortcut-editor .shared select{padding-inline:6px}
.shortcut-editor .swatches{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:6px;margin-top:6px}
.shortcut-editor .swatches button{padding:0;border:2px solid transparent;border-radius:10px;position:relative}
.shortcut-editor .swatches button:before{content:"";display:block;background:var(--paint);width:21px;height:21px;
 margin:auto;border-radius:50%}
.shortcut-editor .swatches [aria-pressed=true]{border-color:var(--paint)}
.shortcut-editor .swatches [aria-pressed=true]:after{content:"✓";color:white;position:absolute;inset:0;display:grid;place-items:center}
.shortcut-editor small{color:#706385;font-size:12px;font-weight:400}
.shortcut-editor .error{color:#a82f51}
.shortcut-editor .report{margin:0;white-space:pre-line;overflow-wrap:anywhere;font-size:14px;line-height:2}
@container editor (width < 258px){
 .shortcut-editor .fields,.shortcut-editor .shared>div{grid-template-columns:1fr;gap:10px}
 .shortcut-editor .shared label{grid-template-columns:6em minmax(0,1fr);align-items:center}
 .shortcut-editor .swatches{grid-template-columns:repeat(3,minmax(0,1fr))}
 .shortcut-editor .sample{flex-wrap:wrap}
}
@media(pointer:coarse){
 .shortcut-editor :is(input,button,select){min-height:42px}
 .shortcut-editor input{font-size:16px}
}
@media(max-height:460px),(max-width:319px){
 .shortcut-editor header,.shortcut-editor footer{padding:6px 12px}
 .shortcut-editor .editor-body{padding-inline:12px}
}
@media(forced-colors:active){.shortcut-editor .swatches button:before{forced-color-adjust:none}
 .shortcut-editor .swatches [aria-pressed=true]{border-color:Highlight}}
`;

function xiShortcutEditor(ctx,dock,names,short,missing,button){
  const storage='shortcut-appearance-v1';
  const colors={'紫藤':'#5d4b83','蓝莓':'#34558f','松石':'#12645f','玫瑰':'#923e64','琥珀':'#864817','石墨':'#444958'};
  const glyphs={
    status:'M4 20v-2a5 5 0 0 1 5-5h6a5 5 0 0 1 5 5v2M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
    history:'M3 5v5h5M3 10a9 9 0 1 1 2 8M12 7v5l4 2',recent:'M5 3h14v18H5zM8 8h8M8 12h8M8 16h4',
    styles:'M8 4 3 7l-1 5 4 1v8h12v-8l4-1-1-5-5-3a4 4 0 0 1-8 0z',today:'M4 19V9m8 10V4m8 15v-7',
    tasks:'m3 6 2 2 4-4m-6 9 2 2 4-4m-6 9h5m5-14h8m-8 7h8m-8 7h8',
    partner:'M4 4l5 3h6l5-3v11c0 7-16 7-16 0zM9 12v1m6-1v1m-4 3h2',
    log:'M5 3h11l3 3v15H5zM9 10h6m-6 4h6m-6 4h3',
    shuffle:'M3 6h3c5 0 7 12 12 12h3m-3-3 3 3-3 3M3 18h3q2 0 4-3m4-6q2-3 4-3h3m-3-3 3 3-3 3',
    season:'M3 4h18v16H3zM3 17l6-6 4 4 3-3 5 5M17 8h.1',yesterday:'M4 5h16v16H4zM8 3v4m8-4v4M4 10h16m-9 3-3 3 3 3m-3-3h8',
    sticker:xiStickerPaths.sticker,bubble:'M4 4h16v13H9l-5 4zM8 10h8'
  };
  const segment=typeof Intl.Segmenter==='function'?new Intl.Segmenter('zh',{granularity:'grapheme'}):null;
  const length=s=>segment?[...segment.segment(s)].length:Array.from(s).length;
  const clean=s=>typeof s==='string'?s.replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2066-\u2069\ufeff]/g,'').trim():'';
  const valid=s=>s.length<=48&&length(s)<=4;
  const defaults=()=>({mode:'text',gap:5,opacity:100,items:{}});
  const gaps=[3,5,8,10],opacities=[70,80,90,100];
  function normalize(saved){
    const style=defaults();
    if(saved?.mode==='icon')style.mode='icon';
    if(gaps.includes(saved?.gap))style.gap=saved.gap;
    if(opacities.includes(saved?.opacity))style.opacity=saved.opacity;
    for(const key of Object.keys(names)){
      const item=saved?.items?.[key];
      if(!item)continue;
      const label=clean(item.label);
      style.items[key]={label:valid(label)?label:'',color:Object.hasOwn(colors,item.color)?item.color:'紫藤'};
    }
    return style;
  }
  let style=defaults(),sheet=null;
  try{style=normalize(ctx.storage?.get(storage))}catch{}
  function render(node,key,compact,settings=style){
    const item=settings.items[key],color=colors[item?.color]||colors.紫藤;
    const label=item?.label||(compact?short[key]:names[key]);
    // Darken translucent fills on pale surfaces without fading labels or icons.
    const alpha=settings.opacity/100;
    const shade=color.slice(1).match(/../g).map(v=>Math.round(parseInt(v,16)*alpha));
    node.style.backgroundColor='rgba('+shade.join(',')+','+alpha+')';
    if(settings.mode==='icon'){
      if(node.firstElementChild?.dataset.icon===key)return;
      const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
      svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');svg.dataset.icon=key;
      svg.style.cssText='width:17px;height:17px;display:block;margin:auto;pointer-events:none';
      const line=document.createElementNS(svg.namespaceURI,'path');
      for(const [k,v] of Object.entries({d:glyphs[key],stroke:'currentColor',fill:'none','stroke-width':2,'stroke-linecap':'round','stroke-linejoin':'round'}))line.setAttribute(k,v);
      svg.appendChild(line);node.replaceChildren(svg);
    }else if(node.textContent!==label)node.textContent=label;
  }
  function close(focus=true){
    if(!sheet)return;
    const {dialog,position,restore}=sheet;
    sheet=null;
    for(const t of ['resize','scroll'])window.visualViewport?.removeEventListener(t,position);
    window.removeEventListener('resize',position);
    dialog.close();dialog.remove();
    if(focus)restore();
  }
  function create(title,trigger,restore){
    close(false);
    const dialog=el('dialog','shortcut-editor','',dock.getRootNode());
    const head=el('header','','',dialog);
    el('h3','',title,head).id='xi-shortcut-heading';
    dialog.setAttribute('aria-labelledby','xi-shortcut-heading');
    button(head,'close','×',()=>close()).setAttribute('aria-label','关闭');
    const body=el('div','editor-body','',dialog);
    const foot=el('footer','','',dialog);
    function position(){
      const view=window.visualViewport,x=view?.offsetLeft||0,y=view?.offsetTop||0;
      const w=view?.width||innerWidth,h=view?.height||innerHeight;
      const width=Math.min(352,w-24),r=trigger.getBoundingClientRect();
      const left=w<620?(w-width)/2:r.left>width+24?r.left-width-10:r.right+width+24<w?r.right+10:(w-width)/2;
      dialog.style.width=width+'px';dialog.style.maxHeight=h-24+'px';
      dialog.style.left=Math.max(x+12,Math.min(left,x+w-width-12))+'px';
      const height=dialog.offsetHeight;
      const top=w<620?(h-height)/2:r.top+(r.height-height)/2;
      dialog.style.top=Math.max(y+12,Math.min(top,y+h-height-12))+'px';
      const active=dialog.getRootNode().activeElement;
      if(body.contains(active))active.scrollIntoView({block:'nearest'});
    }
    sheet={dialog,position,restore};
    dialog.oncancel=e=>{e.preventDefault();close()};
    dialog.onkeydown=e=>{
      e.stopPropagation();
      if(e.key==='Escape'&&!e.isComposing){e.preventDefault();close()}
    };
    dialog.onclick=e=>{
      const r=dialog.getBoundingClientRect();
      if(e.target===dialog&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))close();
    };
    return {body,foot,position,show(focus){
      focus.autofocus=true;dialog.showModal();position();
      for(const t of ['resize','scroll'])window.visualViewport?.addEventListener(t,position);
      window.addEventListener('resize',position);
    }};
  }
  function report(data,trigger,restore){
    const panel=create('昨日简报',trigger,restore);
    if(data)el('small','',String(data.date),panel.body);
    const text=data?.text||(!data?.tok&&!data?.completed?'暂时没有昨日用量记录。':[
      '完成 '+(data.completed||0)+' 轮 · 活跃 '+Math.round((data.seconds||0)/60)+' 分钟',
      Number(data.tok||0).toLocaleString('zh-CN')+' Token',
      '缓存命中 '+(data.cache==null?'—':(data.cache*100).toFixed(1)+'%'),data.model?'常用 '+data.model:''].join('\n'));
    el('p','report',text,panel.body);
    panel.show(button(panel.foot,'save','知道了',()=>close()));
  }
  function edit(key,list,trigger,restore,commit){
    const panel=create('编辑快捷方式',trigger,restore);
    const {body,foot}=panel;
    const draft={...style,items:{...style.items}};
    const sample=el('div','sample','',body),preview=el('span','','',sample);
    button(sample,'reset','恢复默认',()=>{
      mode.value='text';gap.value=5;opacity.value=100;
      label.value='';color='紫藤';update();
    }).title='重置当前按钮名称、颜色和整栏外观';
    function select(parent,title,cls,choices){
      const group=el('label','',title,parent),input=el('select',cls,'',group);
      for(const [value,name,disabled] of choices){
        const opt=el('option','',name,input);opt.value=value;opt.disabled=!!disabled;
      }
      return input;
    }
    const fields=el('div','fields','',body);
    const action=select(fields,'替换功能','action',Object.entries(names)
      .filter(([k])=>k===key||!list.includes(k)).map(([k,name])=>[k,name,k!==key&&missing(k)]));
    action.value=key;
    const name=el('label','','名称（1～4 字）',fields);
    const label=el('input','name','',name);label.type='text';label.autocomplete='off';
    const error=el('small','error','',name);error.setAttribute('role','alert');
    const palette=el('div','','按钮颜色',body);
    const swatches=el('div','swatches','',palette);
    let color;
    for(const [k,value] of Object.entries(colors)){
      const swatch=button(swatches,'','',()=>{color=k;update()});
      swatch.title=k;swatch.setAttribute('aria-label',k);swatch.style.setProperty('--paint',value);
    }
    const shared=el('div','shared','',body);
    el('b','','整栏外观',shared);
    const row=el('div','','',shared);
    const mode=select(row,'显示','mode',[['text','文字'],['icon','图标']]);
    const gap=select(row,'间距','gap',gaps.map(v=>[v,v+' px']));
    const opacity=select(row,'不透明度','opacity',opacities.map(v=>[v,v+'%']));
    mode.value=style.mode;gap.value=style.gap;opacity.value=style.opacity;
    function update(){
      const k=action.value,text=clean(label.value);
      const ok=valid(text)&&(!label.value||!!text);
      const resize=error.hidden!==ok;
      error.hidden=ok;error.textContent=ok?'':'请填 1～4 个字，留空可恢复默认';
      label.setAttribute('aria-invalid',String(!ok));
      draft.items[k]={color,label:ok?text:''};
      draft.mode=mode.value;draft.gap=+gap.value;draft.opacity=+opacity.value;
      for(const b of swatches.children)b.setAttribute('aria-pressed',String(b.title===color));
      preview.style.gap=gap.value+'px';preview.replaceChildren();
      for(const id of [k,...list.filter(i=>i!==key)].slice(0,2)){
        const chip=el('i','','',preview);chip.title=names[id];
        render(chip,id,true,draft);
      }
      if(resize&&body.closest('dialog').open)panel.position();
      return ok;
    }
    function load(){
      const k=action.value;
      label.placeholder=short[k];label.value=style.items[k]?.label||'';
      color=style.items[k]?.color||'紫藤';update();
    }
    action.onchange=load;label.oninput=mode.onchange=gap.onchange=opacity.onchange=update;
    button(foot,'remove','移除按钮',()=>{close(false);commit(list.filter(k=>k!==key),'')});
    button(foot,'cancel','取消',()=>close());
    const save=button(foot,'save','保存',()=>{
      if(!update()){label.focus();return}
      const k=action.value;
      if(k!==key&&missing(k)){load();error.hidden=false;error.textContent=missing(k);return}
      style={...draft,items:{...style.items,[k]:draft.items[k]}};
      close(false);commit(list.map(i=>i===key?k:i),k);
    });
    label.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();save.click()}};
    load();panel.show(action);
  }
  return {render,edit,report,close,create,normalize,apply:s=>{style=normalize(s)},open:()=>!!sheet,style:()=>style,paint:k=>colors[style.items[k]?.color]||colors.紫藤,
    persist:()=>ctx.storage?.set(storage,style)};
}
