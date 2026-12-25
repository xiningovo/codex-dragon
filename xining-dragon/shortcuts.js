// Local preferences contain only a switch and a bounded list of known actions.
const xiShortcutCss=xiPeekCss+`
.shortcuts{position:absolute;z-index:5;pointer-events:auto;-webkit-app-region:no-drag;
 background:linear-gradient(140deg,#fff,#f6f3ff);border:1px solid #cabdef;border-radius:14px;padding:5px;
 color:#46346e;box-shadow:0 4px 16px #25175326,inset 0 1px white}
.shortcut-grid{display:grid;grid-template-columns:repeat(var(--columns),62px);gap:3px}
.shortcuts button,.shortcut-config button{font-weight:600;text-align:center;border-radius:8px;
 background:#eee9fc;color:#604599;line-height:1.3}
.shortcuts button{height:32px;white-space:nowrap}
.shortcuts[data-menu] .shortcut-grid button{height:25px}
.shortcuts .shortcut-more{width:52px}
.shortcuts button[data-unavailable]{color:#695f79;background:#f0eef5}
.shortcuts button:is(:hover,:focus-visible),.shortcut-config button:enabled:hover{background:#7154b5;color:white}
.shortcuts .shortcut-reason{width:142px;height:auto;min-height:48px;padding:5px;white-space:normal;font-weight:500}
/* Follow the outer edge, button height and rhythm of the two host actions. */
.dock>:is(.bubble,.restart-quick,.preheat-quick,.size:not(.preview):not(.task-count)){translate:var(--rail-offset,0px) 0}
.dock:has(>.shortcuts:not([hidden]))>:is(.restart-quick,.preheat-quick,.size:not(.preview):not(.task-count)){opacity:1;pointer-events:auto}
.shortcuts[data-stack]{padding:0;border:0;background:none;box-shadow:none;border-radius:0}
.shortcuts[data-stack]::before{content:"";position:absolute;inset:-5px 0 100%}
.shortcuts[data-stack] .shortcut-grid{grid-template-columns:34px;gap:5px}
.shortcuts[data-stack] button{display:block;width:34px;height:25px;border-radius:9px;color:white;
 background:#5d4b83;box-shadow:0 1px 5px #170e3844,inset 0 1px #ffffff30;
 font:600 11.5px/1 "Microsoft YaHei UI",sans-serif;touch-action:manipulation}
.shortcuts[data-stack] button[data-unavailable]{background:#746b82}
.shortcuts[data-stack] button:is(:hover,:focus-visible){background:#7950be}
.shortcut-config{margin:8px 0;padding:5px 9px;border:1px solid var(--line);border-radius:12px;background:white}
.shortcut-config .pref-row{flex:1;min-width:0}
.shortcut-config button{font-size:11.5px;padding:5px 8px}
.shortcut-config button:disabled{opacity:.5;cursor:default}
.shortcut-config .shortcut-custom{margin-left:5px}
.shortcut-config .shortcut-preview{display:flex;gap:3px;flex-wrap:wrap;margin:3px 0 7px}
.shortcut-preview span{border-radius:6px;background:#f5f2fe;color:#54427a;padding:4px 6px;font-size:11px}
.shortcut-options{border-top:1px solid var(--line);padding:7px 0 5px}
.shortcut-item{display:flex;align-items:center;gap:4px;margin:5px 0}
.shortcut-item span{flex:1;font-size:12px;font-weight:600}
.shortcut-item button{min-width:26px}
.shortcut-item button:last-child{color:#994369;background:#fff0f5}
.shortcut-item button:last-child:hover{background:#923764;color:white}
.shortcut-options .shortcut-add{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(104px,100%),1fr));gap:4px;margin:6px 0}
.shortcut-options .shortcut-add button{font-weight:500;padding:6px 2px}
.shortcut-options .shortcut-add button:disabled{background:#f3f2f6;color:#746b81;opacity:1}
.shortcut-options small{display:block;line-height:1.5}
@media (forced-colors:active){.shortcuts button,.shortcut-config button{border:1px solid ButtonText}}
`;

function xiShortcuts(ctx,dock,face,bubble,controls,environment){
  const names={status:'账号状态',history:'预热历史',recent:'最近一轮',styles:'穿搭预设',
    today:'今日用量',tasks:'任务动态',partner:'伙伴互动',log:'更新日志'};
  const short={status:'账号',history:'历史',recent:'本轮',styles:'穿搭',today:'今日',tasks:'任务',partner:'伙伴',log:'日志'};
  const restart=dock.querySelector('.restart-quick'),preheat=dock.querySelector('.preheat-quick');
  const anchor=preheat||restart;
  const keys=Object.keys(names),storeKey='shortcuts-v1',limit=4;
  const missing=key=>{
    if((key==='status'||key==='history')&&!environment.accounts())return '当前未连接账号中心';
    if(key==='today'&&!environment.today())return '请先启用用量统计插件';
    return '';
  };
  const recommended=()=>keys.filter(k=>!missing(k)).slice(0,limit);
  let saved;
  try{saved=ctx.storage?.get(storeKey)}catch{}
  let enabled=saved?.enabled===true;
  let items=Array.isArray(saved?.items)?[...new Set(saved.items.filter(k=>keys.includes(k)))].slice(0,limit):null;
  const order=()=>items||recommended();
  function button(parent,cls,label,fn){
    const node=el('button',cls,label,parent);
    node.type='button';node.onclick=fn;
    return node;
  }
  const page=controls.ui.pages.look;
  const config=el('section','shortcut-config','',page);
  page.insertBefore(config,page.querySelector('.atelier'));
  const header=el('div','widgetrow','',config);
  const row=el('label','pref-row','',header);
  el('span','pref-label','快捷栏',row);
  const toggle=el('input','shortcut-toggle','',row);
  toggle.type='checkbox';toggle.checked=enabled;toggle.setAttribute('role','switch');
  const edit=button(header,'shortcut-custom','自定义',()=>{
    options.hidden=!options.hidden;draw();
  });
  const preview=el('div','shortcut-preview','',config);
  const tips=xiPeekPreferences(ctx,config,()=>{message.textContent='本机保存失败，本次仍可使用。'});
  const options=el('div','shortcut-options','',config);
  options.hidden=true;
  const title=el('div','widgetrow','',options);
  const count=el('b','','',title);
  button(title,'shortcut-default','恢复推荐',()=>save(recommended()));
  const chosen=el('div','shortcut-chosen','',options);
  const hint=el('small','','',options);
  const choices=el('div','shortcut-add','',options);
  const note=el('small','','',options);
  const message=el('small','','',config);message.setAttribute('role','status');
  toggle.onchange=()=>{enabled=toggle.checked;save(order())};
  function save(next){
    items=next;
    message.textContent='';
    try{ctx.storage?.set(storeKey,{enabled,items:[...items]})}
    catch{message.textContent='本机保存失败，本次仍可使用。'}
    hide();draw();
  }
  function draw(){
    const list=order();
    tips.box.hidden=!enabled;
    preview.hidden=options.hidden&&!enabled;
    preview.replaceChildren();
    for(const key of list)el('span','',names[key],preview);
    if(!list.length)preview.textContent='添加按钮后即可使用快捷栏。';
    edit.textContent=options.hidden?'自定义':'收起';
    edit.setAttribute('aria-expanded',String(!options.hidden));
    if(options.hidden)return;
    count.textContent='已选 '+list.length+' / '+limit;
    chosen.replaceChildren();choices.replaceChildren();
    list.forEach((key,i)=>{
      const entry=el('div','shortcut-item','',chosen);
      entry.dataset.item=key;
      el('span','',names[key],entry);
      for(const [step,symbol,verb] of [[-1,'↑','前移'],[1,'↓','后移'],[0,'移除','移除']]){
        const node=button(entry,'',symbol,()=>{
          const next=list.slice();next.splice(i,1);
          if(step)next.splice(i+step,0,key);
          save(next);
          const dest=chosen.children[step?i+step:Math.min(i,next.length-1)];
          (dest?.querySelector('button:enabled')||edit).focus({preventScroll:true});
        });
        node.title=verb+names[key];node.setAttribute('aria-label',node.title);
        node.disabled=i+step<0||i+step>=list.length;
      }
      if(missing(key))el('small','',missing(key),chosen);
    });
    hint.textContent=list.length===limit?'已选满，移除一个即可替换。':'添加常用入口，最多四个。';
    const reasons=new Set();
    for(const key of keys){
      if(list.includes(key))continue;
      const reason=missing(key);
      const add=button(choices,'','＋ '+names[key],()=>{
        if(order().length>=limit||missing(key)||order().includes(key))return;
        save([...order(),key]);chosen.lastElementChild.querySelector('button:enabled').focus({preventScroll:true});
      });
      add.dataset.add=key;add.disabled=!!reason||list.length>=limit;
      if(reason){add.title=reason;reasons.add(reason)}
    }
    note.textContent=[...reasons].join('。');
  }
  controls.ui.onShortcuts=draw;

  const bar=el('div','shortcuts','',dock);
  dock.insertBefore(bar,bubble);
  bar.hidden=true;bar.setAttribute('role','group');bar.setAttribute('aria-label','小白龙快捷栏');
  const more=button(bar,'shortcut-more',anchor?'更多':'更多 ›',()=>{expanded=true;reflow();grid.firstElementChild?.focus({preventScroll:true})});
  more.setAttribute('aria-label','更多快捷方式');
  const grid=el('div','shortcut-grid','',bar);
  const reason=button(bar,'shortcut-reason','',back);
  let expanded=false,compact=false,hovered=false,restoring=false,hideTimer=0,lastKey='',holdHover=false;
  const forbidden=()=>!enabled||document.hidden||environment.busy()||!!controls.panel()||
    !!dock.getRootNode().querySelector('dialog[open]')||!!document.querySelector('dialog[open],[aria-modal="true"]:not([hidden])');
  const peeks=xiShortcutPeeks(bar,grid,controls,environment,tips.prefs,missing,forbidden,hide);
  function hide(){
    // A vertical button can sit over the portrait. Removing it on a route
    // change or Escape causes a synthetic pointerenter at the same coordinates.
    if(!bar.hidden&&hovered)holdHover=true;
    peeks.stop();
    clearTimeout(hideTimer);bar.hidden=true;hovered=false;expanded=false;reason.hidden=true;
  }
  function restore(){
    hide();restoring=true;face.focus({preventScroll:true});restoring=false;
  }
  function back(){
    if(peeks.escape())return;
    if(!reason.hidden){
      reason.hidden=true;reflow();grid.querySelector('[data-shortcut="'+lastKey+'"]')?.focus({preventScroll:true});
    }else if(expanded){
      expanded=false;reflow();more.focus({preventScroll:true});
    }else restore();
  }
  function open(key){
    if(bar.hidden||forbidden()){hide();return}
    const why=missing(key)||(key==='recent'&&!controls.hasRecent()?'本对话暂无已完成的用量记录':'');
    if(why){
      peeks.stop();
      lastKey=key;reason.textContent=why+' · 返回';reason.hidden=false;
      reflow();reason.focus({preventScroll:true});return;
    }
    hide();
    if(key==='today'){restore();environment.openToday()}
    else controls.shortcut(key,restore);
  }
  function show(){
    if(restoring||!bar.hidden||forbidden())return;
    const list=order();
    if(!list.length)return;
    grid.replaceChildren();reason.hidden=true;
    for(const key of list){
      const b=button(grid,'',names[key],()=>open(key));
      b.dataset.shortcut=key;b.dataset.label=names[key];
      b.setAttribute('aria-label',names[key]);
      if(anchor&&(!tips.prefs.hover||key==='log'||key==='partner'))b.title=names[key];
      peeks.bind(b,key);
      const why=missing(key);
      if(why){b.dataset.unavailable='';b.title=why;b.setAttribute('aria-label',names[key]+'，'+why+'，查看说明')}
    }
    bar.hidden=false;reflow();
  }
  // Only measure on reveal or a real layout change. The last host action can
  // grow wider while busy, so align to its outside edge, never its text.
  function reflow(){
    if(bar.hidden)return;
    if(forbidden()){hide();return}
    const rect=dock.getBoundingClientRect(),w=window.innerWidth,h=window.innerHeight;
    const blocks=environment.obstacles().filter(Boolean);
    for(const n of dock.getRootNode().querySelectorAll('.bubble,.size,.restart-quick,.preheat-quick,.look-pal')){
      if(!n.hidden&&n.offsetWidth)blocks.push(n.getBoundingClientRect());
    }
    const left=dock.classList.contains('left'),count=grid.childElementCount;
    function fits(x,y,width,height){
      return x>=5&&x+width<=w-5&&y>=5&&y+height<=h-2&&
        !blocks.some(r=>r.width&&r.height&&x<r.right+2&&x+width>r.left-2&&y<r.bottom+2&&y+height>r.top-2)&&
        !nativeTarget(x,y,width,height);
    }
    function position(x,y){
      bar.style.left=(x-rect.left)+'px';bar.style.top=(y-rect.top)+'px';
    }
    function stack(on){
      bar.toggleAttribute('data-stack',on);
      for(const b of grid.children){
        const text=on?short[b.dataset.shortcut]:b.dataset.label;
        if(b.textContent!==text)b.textContent=text;
      }
    }
    function place(width,height,fallback=false){
      const mid=rect.top+(rect.height-height)/2;
      const sides=[rect.right+6,rect.left-width-6];
      if(!left)sides.reverse();
      const near=left?rect.left:rect.right-width;
      const spots=sides.flatMap(x=>[mid,rect.bottom-height,rect.top].map(y=>[x,y]));
      if(fallback){
        // A large pet may fill the entire gap between the card and composer.
        // Keep its face and the original controls accessible at the edges.
        const edge=left?Math.min(w-width-6,rect.right-width+32):Math.max(6,rect.left-32);
        spots.push([near,rect.top-height-5],[near,rect.bottom+5],
          [edge,width>rect.width/2?rect.bottom-height:mid],[edge,rect.bottom-height],[edge,mid]);
      }
      for(let [x,y] of spots){
        if(x<5||x+width>w-5||height>h-10)continue;
        y=Math.max(5,Math.min(y,h-height-5));
        if(!fits(x,y,width,height))continue;
        position(x,y);
        return true;
      }
      return false;
    }
    function nativeTarget(x,y,width,height){
      if(!document.elementsFromPoint)return false;
      for(let i=6;i<width;i+=14)for(let j=6;j<height;j+=14){
        for(const node of document.elementsFromPoint(x+i,y+j)){
          if(node.closest('button,input,select,textarea,[role="button"],[contenteditable="true"],[data-codex-approval-surface]'))return true;
        }
      }
      return false;
    }
    const fit=(cols,overlap=false)=>{
      if(!place(9+65*cols,9+(overlap?28:35)*Math.ceil(count/cols),overlap))return false;
      grid.style.setProperty('--columns',cols);return true;
    };
    if(!reason.hidden){
      stack(false);
      grid.hidden=more.hidden=true;
      if(!place(154,60,true))hide();
      return;
    }
    const last=anchor?.getBoundingClientRect();
    if(last?.height){
      const x=left?last.left:last.right-34,y=last.bottom+5;
      const all=fits(x,y,34,30*count-5);
      if(all||!expanded&&fits(x,y,34,25)){
        expanded=false;compact=!all;
        stack(true);position(x,y);
        bar.removeAttribute('data-menu');
        more.hidden=all;grid.hidden=!all;
        more.setAttribute('aria-expanded','false');
        peeks.sync();return;
      }
    }
    stack(false);
    const wide=w>320||count<3;
    compact=(!!last?.height&&expanded)||!(wide&&(fit(count)||count>2&&fit(2)));
    if(compact&&expanded){
      const narrow=rect.width>=170&&w-rect.width<148;
      if(!(narrow&&fit(1,true))&&!fit(Math.min(count,2),true)&&!fit(1,true)){hide();return}
    }else if(compact&&!place(64,44,true)){hide();return}
    if(!compact)expanded=false;
    bar.toggleAttribute('data-menu',expanded);
    more.hidden=!compact||expanded;grid.hidden=!more.hidden;
    more.setAttribute('aria-expanded',String(expanded));
    peeks.sync();
  }
  function leave(){
    if(bar.hidden)return;
    clearTimeout(hideTimer);
    hideTimer=setTimeout(()=>{
      const active=dock.getRootNode().activeElement;
      if(!hovered&&!bar.contains(active)&&!(active===face&&face.matches(':focus-visible')))hide();
    },260);
  }
  dock.addEventListener('pointerleave',()=>{holdHover=false});
  for(const zone of [face,bar,restart,preheat,dock.querySelector('.size:not(.preview):not(.task-count)')].filter(Boolean)){
    zone.addEventListener('pointerenter',e=>{
      if(e.pointerType==='touch'||e.buttons)return;
      hovered=true;clearTimeout(hideTimer);
      if(!holdHover)show();
    });
    zone.addEventListener('pointermove',e=>{
      if(!holdHover||e.pointerType==='touch'||e.buttons||!(e.movementX||e.movementY))return;
      holdHover=false;show();
    });
    zone.addEventListener('pointerleave',()=>{hovered=false;leave()});
    zone.addEventListener('focusout',leave);
    zone.addEventListener('keydown',e=>{
      if(e.key==='Escape'&&!e.isComposing&&!bar.hidden){
        e.preventDefault();e.stopImmediatePropagation();back();
      }
    },true);
  }
  face.addEventListener('focus',()=>{if(enabled&&face.matches(':focus-visible'))show()});
  return {hide,reflow,
    room:()=>enabled&&anchor&&items?.length!==0?(preheat?112:82):0,
    dispose(){hide();peeks.dispose();controls.ui.onShortcuts=null}};
}
