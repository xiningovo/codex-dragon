const xiShortcutCss=xiPeekCss+xiEditorCss+`
.shortcuts{position:absolute;z-index:5;visibility:hidden;opacity:0;pointer-events:none;-webkit-app-region:no-drag;
 background:linear-gradient(140deg,#fff,#f6f3ff);border:1px solid #cabdef;border-radius:14px;padding:5px;
 color:#46346e;box-shadow:0 4px 16px #25175326,inset 0 1px white}
.shortcut-grid{display:grid;grid-template-columns:repeat(var(--columns),var(--cell,62px));gap:var(--gap,5px)}
.shortcut-grid button{touch-action:none;-webkit-touch-callout:none;user-select:none;color:white!important;text-shadow:0 1px 2px #170b38aa}
.shortcut-grid button:hover{filter:brightness(1.12)}
.shortcut-grid button[data-unavailable]{filter:grayscale(.8)}
.shortcut-grid [data-grab]{outline:2px solid #ffe490;cursor:grabbing;z-index:2}
.shortcut-grid [data-drop]{outline:2px dashed #b38af4;outline-offset:1px;filter:brightness(1.35)}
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
.dock[data-rail-open]>.size:not(.preview):not(.task-count){opacity:1;pointer-events:auto}
.dock>.shortcuts[data-stack][data-groups]{pointer-events:none}
.shortcuts[data-stack]{padding:0;border:0;background:none;box-shadow:none;border-radius:0}
.shortcuts[data-stack]::before{content:"";position:absolute;inset:-5px 0 100%}
.shortcuts[data-stack] .shortcut-grid{grid-template-columns:var(--rail,34px)}
.shortcuts[data-stack] button{display:block;width:var(--rail,34px);height:25px;border-radius:9px;color:white;
 background:#5d4b83;box-shadow:0 1px 5px #170e3844,inset 0 1px #ffffff30;
 font:600 11.5px/1 "Microsoft YaHei UI",sans-serif}
.shortcuts[data-stack] button[data-unavailable]{background:#746b82}
.shortcuts[data-stack] button:is(:hover,:focus-visible){background:#7950be}
.tools{--gutter:14px}
.tools .settings-fields{container:settings-panel / inline-size}
.tools .settings-head{gap:6px;flex-wrap:wrap}
.tools .settings-head :is(.settings-preheat,.settings-restart,.settings-done){padding-inline:8px}
.tools .settings-head,.tools .settings-page{padding-inline:var(--gutter)}
.tools .settings-nav{margin-inline:var(--gutter)}
@container settings-panel (width < 343px){
 .tools .settings-fields>*{--gutter:10px}
 .tools .settings-head{gap:5px}
 .tools .settings-avatar{display:none}
 .tools .settings-head h3{font-size:13px}
}
@container settings-panel (width < 287px){
 .tools .settings-head h3{display:none}
 .tools .settings-head :is(.settings-preheat,.settings-restart,.settings-done){padding-inline:6px;font-size:12px}
}
@media(max-height:620px){.tools{--gutter:10px}}
.shortcut-config{margin:12px 0;padding:6px 12px 10px;border:1px solid #e0d8f2;border-radius:14px;background:white;
 container:shortcut / inline-size}
.shortcut-config .pref-row{flex:1;min-width:0}
.shortcut-config button{font-size:12px;min-height:30px;padding:5px 8px}
.shortcut-config button:disabled{opacity:.5;cursor:default}
.shortcut-config>.widgetrow{gap:12px}
.shortcut-config>.widgetrow .pref-label{font-size:13px;font-weight:650}
.shortcut-config .shortcut-preview{display:flex;gap:6px;flex-wrap:wrap;margin:4px 0 10px}
.shortcut-preview span{border-radius:7px;background:#f5f2fe;color:#54427a;padding:4px 7px;font-size:11.5px}
.shortcut-config .shortcut-prefs{padding-top:4px;gap:6px 12px}
.shortcut-config .shortcut-prefs small{margin:0 0 4px}
.shortcut-options{border-top:1px solid var(--line);padding-top:10px;display:grid;gap:10px}
.shortcut-chosen{display:grid;gap:6px}
.shortcut-chosen:empty,.shortcut-config small:empty{display:none}
.shortcut-item{display:grid;grid-template-columns:minmax(0,1fr) 32px 32px auto;align-items:stretch;gap:5px}
.shortcut-item .item-edit{display:flex;align-items:center;gap:6px;background:#f7f5fc;color:var(--ink);
 text-align:left;overflow-wrap:anywhere;font-weight:600}
.item-edit:before{content:"";width:8px;height:8px;border-radius:50%;background:var(--paint);flex:none}
.item-edit:after{content:"✎";margin-left:auto;font-size:14px;color:var(--accent)}
.item-edit:hover:after{color:white}
.shortcut-item button{min-width:0}
.shortcut-item button:last-child{color:#994369;background:#fff0f5}
.shortcut-item button:last-child:hover{background:#923764;color:white}
.shortcut-options .shortcut-add{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(110px,100%),1fr));gap:6px}
.shortcut-options .shortcut-add button{font-weight:500;padding:6px 2px}
.shortcut-options .shortcut-add button:disabled{background:#f3f2f6;color:#746b81;opacity:1}
.shortcut-options small{display:block;line-height:1.55;color:#6d5e82}
@media(pointer:coarse){
 .shortcut-config button,.shortcut-config .pref-row{min-height:42px}
 .shortcut-item{grid-template-columns:minmax(0,1fr) 42px 42px auto}
 .shortcuts:is([data-stack],[data-menu]) .shortcut-grid button,.shortcuts .shortcut-grid button,.shortcuts .shortcut-more{height:40px}
 .shortcuts[data-stack] .shortcut-more{height:40px}
 .tools .settings-nav button{height:37px}
 .tools .settings-head button{min-height:36px}
}
@container shortcut (width < 256px){
 .shortcut-config .shortcut-prefs{grid-template-columns:1fr;gap:0}
 .shortcut-config .shortcut-prefs small{margin-block:4px 8px}
 .shortcut-item{grid-template-columns:minmax(0,1fr) 36px 36px auto;gap:4px}
 .shortcut-item button{padding-inline:5px}
 .item-edit:after{display:none}
}
@container shortcut (width < 220px){
 .shortcut-item{grid-template-columns:1fr 1fr 1.5fr;gap:4px}
 .shortcut-item .item-edit{grid-column:1/-1}
 .shortcut-chosen{gap:12px}
}
@media (forced-colors:active){.shortcuts button,.shortcut-config button{border:1px solid ButtonText}}
`+xiGroupCss;

function xiShortcuts(ctx,dock,face,bubble,controls,environment){
  const names={status:'账号状态',history:'预热历史',recent:'最近一轮',styles:'穿搭预设',
    today:'今日用量',tasks:'任务动态',partner:'伙伴互动',log:'更新日志',
    shuffle:'随机换装',season:'切换风景',yesterday:'昨日简报',bubble:'账号气泡',sticker:'表情包工坊'};
  const short={status:'账号',history:'历史',recent:'本轮',styles:'穿搭',today:'今日',tasks:'任务',partner:'伙伴',log:'日志',
    shuffle:'换装',season:'风景',yesterday:'昨日',bubble:'气泡',sticker:'表情'};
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
  const editor=xiShortcutEditor(ctx,dock,names,short,missing,button);
  const groups=xiShortcutGroups(ctx,editor,names,button,items,recommended,changeGroup);
  items=groups.current().items;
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
  const caption=el('div','group-name','',config);
  caption.hidden=true;
  const preview=el('div','shortcut-preview','',config);
  const tips=xiPeekPreferences(ctx,config,()=>{message.textContent='本机保存失败，本次仍可使用。'});
  const options=el('div','shortcut-options','',config);
  options.id='xi-shortcut-options';edit.setAttribute('aria-controls',options.id);
  options.hidden=true;
  const groupRow=el('div','group-row','',options);
  const groupSelect=el('select','group-select','',groupRow);
  groupSelect.setAttribute('aria-label','切换快捷分组');
  groupSelect.onchange=()=>groups.select(+groupSelect.value);
  const manage=button(groupRow,'group-manage','管理分组',()=>groups.manage(manage));
  manage.setAttribute('aria-haspopup','dialog');
  const title=el('div','widgetrow','',options);
  const count=el('b','','',title);
  button(title,'shortcut-default','恢复推荐',()=>save(recommended()));
  const chosen=el('div','shortcut-chosen','',options);
  const hint=el('small','','',options);
  const choices=el('div','shortcut-add','',options);
  const note=el('small','','',options);
  const message=el('small','','',config);message.setAttribute('role','status');
  toggle.onchange=()=>{enabled=toggle.checked;save(order())};
  function persist(next,appearance){
    items=next;
    message.textContent='';
    try{
      groups.record(next);
      ctx.storage?.set(storeKey,{enabled,items:[...items]});
      if(appearance)editor.persist();
    }
    catch{message.textContent='本机保存失败，本次仍可使用。'}
  }
  function save(next,appearance=false){
    persist(next,appearance);
    hide();draw();
  }
  function changeGroup(next,rail){
    if(!rail){save(next,true);return}
    const focus=dock.getRootNode().activeElement;
    const index=Array.from(grid.children).indexOf(focus);
    cancelPress();peeks.stop();clearTimeout(hideTimer);
    persist(next,true);draw();
    expanded=true;populate(next);reflow();
    if(bar.hidden)return;
    if(index!==-1)(grid.children[index]||grid.firstElementChild||indicator).focus({preventScroll:true});
    else if(focus===more||!bar.contains(focus)&&coarse())indicator.focus({preventScroll:true});
  }
  function draw(){
    const list=order();
    caption.hidden=!groups.many()||!enabled||!options.hidden;
    caption.textContent=groups.current().name;
    tips.box.hidden=!enabled;
    preview.hidden=!options.hidden||!enabled;
    preview.replaceChildren();
    for(const key of list)el('span','',editor.style().items[key]?.label||names[key],preview);
    if(!list.length)preview.textContent='添加按钮后即可使用快捷栏。';
    edit.textContent=options.hidden?'自定义':'收起';
    edit.setAttribute('aria-expanded',String(!options.hidden));
    if(options.hidden)return;
    groups.choices(groupSelect);
    groupSelect.disabled=!groups.many();
    count.textContent='已选 '+list.length+' / '+limit;
    chosen.replaceChildren();choices.replaceChildren();
    list.forEach((key,i)=>{
      const entry=el('div','shortcut-item','',chosen);
      entry.dataset.item=key;
      const label=editor.style().items[key]?.label||names[key];
      const rename=button(entry,'item-edit',label,()=>customize(key,rename,true));
      rename.title='编辑'+names[key];rename.setAttribute('aria-label',rename.title);
      rename.setAttribute('aria-haspopup','dialog');
      rename.style.setProperty('--paint',editor.paint(key));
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
    hint.textContent=list.length?'点名称编辑按钮，长按可拖动排序。'+(groups.many()?'在快捷栏上滚动或横滑可换组。':'点「管理分组」可新建其他快捷栏。'):'选择下方入口，每组最多添加四个。';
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
    choices.hidden=list.length===limit;
    note.hidden=choices.hidden;
    note.textContent=[...reasons].join('。');
  }
  controls.ui.onShortcuts=draw;

  const bar=el('div','shortcuts','',dock);
  dock.insertBefore(bar,bubble);
  bar.hidden=true;bar.setAttribute('role','group');bar.setAttribute('aria-label','小白龙快捷栏');
  const more=button(bar,'shortcut-more',anchor?'更多':'更多 ›',()=>{expanded=true;reflow();(grid.firstElementChild||indicator).focus({preventScroll:true})});
  more.setAttribute('aria-label','更多快捷方式');
  const grid=el('div','shortcut-grid','',bar);
  const pager=el('div','group-pager','',bar);pager.hidden=true;
  pager.setAttribute('role','group');pager.setAttribute('aria-label','切换快捷分组');
  const previous=button(pager,'group-prev','‹',()=>switchBy(-1));
  previous.setAttribute('aria-label','上一组');
  const indicator=button(pager,'group-index','',()=>{
    if(!canSwitch())return;
    peeks.stop();
    groups.chooser(indicator,()=>{
      reflow();(pager.hidden?more:indicator).focus({preventScroll:true});peeks.sync();
    });
  });
  indicator.setAttribute('aria-haspopup','dialog');indicator.setAttribute('aria-live','polite');
  const following=button(pager,'group-next','›',()=>switchBy(1));
  following.setAttribute('aria-label','下一组');
  const reason=button(bar,'shortcut-reason','',back);
  let expanded=false,compact=false,hovered=false,restoring=false,hideTimer=0,lastKey='',holdHover=false;
  let press=null,tapped=false,live=false;
  const coarse=()=>window.matchMedia?.('(pointer:coarse)')?.matches===true;
  const forbidden=()=>!enabled||document.hidden||environment.busy()||!!controls.panel()||
    !!dock.getRootNode().querySelector('dialog[open]')||!!document.querySelector('dialog[open],[aria-modal="true"]:not([hidden])');
  const peeks=xiShortcutPeeks(bar,grid,controls,environment,tips.prefs,missing,forbidden,hide);
  function canSwitch(){
    return live&&reason.hidden&&groups.many()&&!press&&!editor.open()&&!forbidden();
  }
  function switchBy(by){if(canSwitch())groups.step(by)}
  let lastWheel=-Infinity;
  bar.addEventListener('wheel',e=>{
    if(!canSwitch()||e.ctrlKey||e.metaKey||e.altKey)return;
    const delta=Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY;
    if(!delta)return;
    e.preventDefault();e.stopPropagation();
    const now=performance.now(),ready=now-lastWheel>240;
    lastWheel=now;if(ready)switchBy(Math.sign(delta));
  },{passive:false});
  bar.addEventListener('keydown',e=>{
    if(e.isComposing||e.altKey||e.ctrlKey||e.metaKey||!canSwitch())return;
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
      e.preventDefault();e.stopPropagation();switchBy(e.key==='ArrowLeft'?-1:1);
    }
  });
  const swipe=(dx,dy)=>Math.abs(dx)>=28&&Math.abs(dx)>Math.abs(dy)*1.6;
  let touchStart=null,skipTap=false;
  pager.addEventListener('pointerdown',e=>{
    skipTap=false;
    if(e.pointerType!=='touch'||!e.isPrimary||!canSwitch())return;
    touchStart={id:e.pointerId,x:e.clientX,y:e.clientY};
    e.target.setPointerCapture?.(e.pointerId);
  });
  pager.addEventListener('pointercancel',()=>{touchStart=null});
  pager.addEventListener('pointerup',e=>{
    if(!touchStart||e.pointerId!==touchStart.id)return;
    const dx=e.clientX-touchStart.x,dy=e.clientY-touchStart.y;
    touchStart=null;skipTap=Math.hypot(dx,dy)>8;
    if(swipe(dx,dy))switchBy(dx<0?1:-1);
  });
  pager.addEventListener('click',e=>{
    if(skipTap&&e.detail){e.preventDefault();e.stopImmediatePropagation()}
  },true);
  function focusItem(key){
    if(!key||!order().length){restore();return}
    if(!live)show();else reflow();
    if(!live){restore();return}
    if(!more.hidden){expanded=true;reflow()}
    const target=grid.querySelector('[data-shortcut="'+key+'"]');
    if(!bar.hidden&&target&&!grid.hidden){target.focus({preventScroll:true});peeks.sync()}
    else restore();
  }
  function customize(key,trigger,settings=false){
    if(editor.open()||!settings&&(bar.hidden||forbidden()))return;
    clearTimeout(hideTimer);peeks.stop();cancelPress();
    const list=order();
    function focus(k){
      const next=k||order()[Math.min(list.indexOf(key),order().length-1)];
      if(settings)(chosen.querySelector('[data-item="'+next+'"] .item-edit')||edit).focus();
      else focusItem(next);
    }
    editor.edit(key,list,trigger,()=>focus(key),(next,k)=>{save(next,!!k);focus(k)});
  }
  function cancelPress(){
    if(!press)return;
    const {node,id,timer}=press;press=null;
    clearTimeout(timer);
    node.removeAttribute('data-grab');node.style.transform='';
    for(const n of grid.children)n.removeAttribute('data-drop');
    if(node.hasPointerCapture?.(id))node.releasePointerCapture(id);
  }
  function gestures(node,key){
    let suppressed=false;
    node.addEventListener('click',e=>{
      if(suppressed&&e.detail){e.stopImmediatePropagation();e.preventDefault()}
    },true);
    node.oncontextmenu=e=>{
      e.preventDefault();e.stopPropagation();
      if(e.pointerType!=='touch'&&!press?.touch)customize(key,node);
    };
    node.onkeydown=e=>{
      if(e.key==='ContextMenu'||e.key==='F10'&&e.shiftKey){
        e.preventDefault();e.stopPropagation();customize(key,node);
      }
    };
    node.onpointerdown=e=>{
      if(e.button!==0||!e.isPrimary||press)return;
      suppressed=false;
      clearTimeout(hideTimer);peeks.stop();
      const p=press={node,id:e.pointerId,x:e.clientX,y:e.clientY,touch:e.pointerType==='touch',target:node};
      node.setPointerCapture?.(p.id);
      p.timer=setTimeout(()=>{
        if(press!==p||bar.hidden||forbidden())return;
        suppressed=true;p.held=true;peeks.stop();node.dataset.grab='';
        p.boxes=Array.from(grid.children,n=>[n,n.getBoundingClientRect()]);
      },400);
    };
    node.onpointermove=e=>{
      const p=press;
      if(!p||e.pointerId!==p.id)return;
      const dx=e.clientX-p.x,dy=e.clientY-p.y;
      if(!p.moved&&Math.hypot(dx,dy)<6)return;
      suppressed=p.moved=true;
      if(!p.held){clearTimeout(p.timer);return}
      let target=null;
      for(const [n,r] of p.boxes){
        if(e.clientX>=r.left-4&&e.clientX<=r.right+4&&e.clientY>=r.top-4&&e.clientY<=r.bottom+4)target=n;
      }
      p.target=target;
      for(const [n] of p.boxes)n.toggleAttribute('data-drop',n===target&&n!==node);
      node.style.transform=target?'translate('+dx+'px,'+dy+'px)':'';
    };
    node.onpointerup=e=>{
      const p=press;
      if(!p||e.pointerId!==p.id)return;
      cancelPress();
      if(p.touch&&!p.held&&groups.many()&&swipe(e.clientX-p.x,e.clientY-p.y)){
        suppressed=true;switchBy(e.clientX<p.x?1:-1);return;
      }
      if(p.held&&!p.moved){customize(key,node);return}
      if(p.held&&p.target&&p.target!==node&&!forbidden()){
        const list=order().slice(),index=list.indexOf(p.target.dataset.shortcut);
        list.splice(list.indexOf(key),1);list.splice(index,0,key);
        save(list);focusItem(key);
      }else peeks.sync();
    };
    node.onpointercancel=node.onlostpointercapture=e=>{
      if(e.pointerId===press?.id){cancelPress();peeks.sync()}
    };
  }
  function hide(park=false){
    // A vertical button can sit over the portrait. Removing it on a route
    // change or Escape causes a synthetic pointerenter at the same coordinates.
    if(live&&hovered)holdHover=true;
    const reset=expanded||!reason.hidden;
    live=false;dock.removeAttribute('data-rail-open');
    cancelPress();editor.close(false);peeks.stop();tapped=false;touchStart=null;
    clearTimeout(hideTimer);hovered=false;expanded=false;reason.hidden=true;
    if(!park||coarse()){
      bar.hidden=true;bar.setAttribute('data-muted','');
    }else if(reset)reflow();
  }
  function typing(){
    // A normal keystroke doesn't invalidate the rail's geometry. The resize
    // observer will remeasure it if the composer grows.
    if(!live)return;
    bar.setAttribute('data-muted','');
    hide(true);
  }
  function restore(){
    hide();restoring=true;face.focus({preventScroll:true});restoring=false;
  }
  function back(){
    if(press){cancelPress();peeks.sync();return}
    if(peeks.escape())return;
    if(!reason.hidden){
      reason.hidden=true;reflow();grid.querySelector('[data-shortcut="'+lastKey+'"]')?.focus({preventScroll:true});
    }else if(expanded){
      expanded=false;reflow();more.focus({preventScroll:true});
    }else restore();
  }
  function open(key,trigger){
    if(bar.hidden||forbidden()){hide();return}
    const why=missing(key)||(key==='recent'&&!controls.hasRecent()?'本对话暂无已完成的用量记录':'');
    if(why){
      peeks.stop();
      lastKey=key;reason.textContent=why+' · 返回';reason.hidden=false;
      reflow();reason.focus({preventScroll:true});return;
    }
    if(key==='yesterday'){
      peeks.stop();editor.report(environment.daily(Date.now()).report,trigger,()=>focusItem(key));return;
    }
    hide();
    if(key==='sticker'){controls.ui.openStudio(restore);return}
    if(key==='shuffle'||key==='season'){restore();controls.ui[key]();return}
    if(key==='bubble'){restore();environment.toggleBubble();return}
    if(key==='today'){restore();environment.openToday()}
    else controls.shortcut(key,restore);
  }
  function show(){
    if(restoring||live||editor.open()||!enabled)return;
    if(forbidden()){bar.hidden=true;return}
    // Desktop hover is handled entirely by the same CSS rule as the host
    // buttons. JS only maintains interaction state and starts preview timers.
    if(bar.hidden){
      const list=order();
      if(!list.length&&!groups.many())return;
      populate(list);reflow();
      if(bar.hidden)return;
    }
    live=true;bar.removeAttribute('data-muted');dock.setAttribute('data-rail-open','');
    peeks.sync();
  }
  // Prepare the controls without showing them or starting any preview reads.
  // Rebind only if the list or the hover preference has changed.
  let prepared='';
  function prepare(list){
    const id=list.join(',')+'|'+tips.prefs.hover;
    if(prepared===id)return;
    grid.replaceChildren();
    for(const key of list){
      const b=button(grid,'',names[key],()=>open(key,b));
      b.dataset.shortcut=key;
      b.setAttribute('aria-keyshortcuts','Shift+F10');
      b.setAttribute('aria-description','右键或长按编辑，按住后拖动排序');
      gestures(b,key);peeks.bind(b,key);
    }
    prepared=id;
  }
  let model='';
  function signature(list){
    return [list.join(','),groups.index(),tips.prefs.hover,environment.collapsed(),
      environment.accounts(),environment.today()].join('|');
  }
  function populate(list){
    model=signature(list);
    bar.toggleAttribute('data-groups',groups.many());
    indicator.textContent=(groups.index()+1)+'/'+groups.count();
    indicator.title=groups.current().name+(list.length?'':' · 空白分组')+' · 点击选择，滚轮或左右键切换';
    indicator.setAttribute('aria-label',indicator.title+'，第 '+(groups.index()+1)+' 组，共 '+groups.count()+' 组');
    prepare(list);reason.hidden=true;
    for(const b of grid.children){
      const key=b.dataset.shortcut;
      b.removeAttribute('data-signal');b.removeAttribute('data-unavailable');b.removeAttribute('title');
      const name=key==='bubble'?(environment.collapsed()?'展开账号气泡':'收起账号气泡'):names[key];
      const label=editor.style().items[key]?.label;
      b.dataset.label=label&&label!==name?label+' · '+name:name;
      b.setAttribute('aria-label',b.dataset.label);
      if(label||!tips.prefs.hover||!['status','history','recent','styles','today','tasks'].includes(key))b.title=b.dataset.label;
      const why=missing(key);
      if(why){b.dataset.unavailable='';b.title=why;b.setAttribute('aria-label',names[key]+'，'+why+'，查看说明')}
    }
    bar.hidden=false;
  }
  // Keep a fully laid out but non-interactive rail between visits. Compute
  // collision checks when the companion moves, before the pointer arrives.
  function reflow(){
    if(editor.open())return;
    if(forbidden()){
      if(live)hide();else bar.hidden=true;
      return;
    }
    if(!live&&bar.hidden&&coarse())return;
    const list=order();
    if(!list.length&&!groups.many()){bar.hidden=true;return}
    if(dock.hasAttribute('data-tiny-pet')||dock.hasAttribute('data-folded-pet')){hide();return}
    if(bar.hidden||!live&&model!==signature(list))populate(list);
    if(!live&&!holdHover&&!dock.matches(':hover,:focus-within'))bar.removeAttribute('data-muted');
    const rect=dock.getBoundingClientRect(),w=window.innerWidth,h=window.innerHeight;
    const blocks=environment.obstacles().filter(Boolean);
    for(const n of dock.getRootNode().querySelectorAll('.bubble,.bubble-handle,.size,.restart-quick,.preheat-quick,.look-pal')){
      if(!n.hidden&&n.offsetWidth)blocks.push(n.getBoundingClientRect());
    }
    const left=dock.classList.contains('left'),count=grid.childElementCount;
    const {gap,mode,items:looks}=editor.style(),touch=coarse();
    const height=touch?40:25,minWidth=touch?42:34;
    const multi=groups.many();
    const pagerWidth=multi?(touch?120:88)+Math.max(0,indicator.textContent.length-3)*6:0;
    const pagerHeight=multi?height+(count?5:0):0;
    bar.style.setProperty('--pager-width',pagerWidth+'px');
    bar.style.setProperty('--pager-height',height+'px');
    const width=mode==='icon'?minWidth:Math.max(minWidth,...order().map(k=>looks[k]?.label?Math.min(70,14+14*Array.from(looks[k].label).length):0));
    const cell=Math.max(62,width);
    bar.style.setProperty('--gap',gap+'px');
    bar.style.setProperty('--cell',cell+'px');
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
      for(const b of grid.children)editor.render(b,b.dataset.shortcut,on);
    }
    function place(width,height,fallback=false){
      const mid=rect.top+(rect.height-height)/2;
      const sides=[rect.right+6,rect.left-width-6];
      if(!left)sides.reverse();
      const near=left?rect.left:rect.right-width;
      const spots=sides.flatMap(x=>[mid,rect.bottom-height,rect.top].map(y=>[x,y]));
      if(fallback){
        // Use the space up to the edge of the viewport when a few pixels of
        // the menu need to overlap the portrait. Keep its centre tappable.
        const outer=left?w-width-6:6;
        if(left?outer<rect.right+6&&outer>rect.left+rect.width/2+5:
            outer+width>rect.left-6&&outer+width<rect.left+rect.width/2-5){
          for(const y of [mid,rect.top,rect.bottom-height])spots.push([outer,y]);
        }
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
      if(!count)return place(pagerWidth+12,height+12,overlap);
      const sideRoom=(left?w-rect.right:rect.left)-11;
      const available=Math.floor((sideRoom-12+gap)/cols)-gap;
      const slot=overlap&&available>=56?Math.min(cell,available):cell;
      const boxWidth=12+Math.max(pagerWidth,(slot+gap)*cols-gap);
      const boxHeight=12-gap+((touch?40:overlap?25:32)+gap)*Math.ceil(count/cols)+pagerHeight;
      if(!place(boxWidth,boxHeight,overlap))return false;
      bar.style.setProperty('--cell',slot+'px');
      grid.style.setProperty('--columns',cols);return true;
    };
    if(!reason.hidden){
      stack(false);
      grid.hidden=more.hidden=pager.hidden=true;
      if(!place(154,60,true))hide();
      return;
    }
    const last=anchor?.getBoundingClientRect();
    if(last?.height){
      const x=left?last.left:last.right-width,y=last.bottom+5;
      const listHeight=count?(height+gap)*count-gap:0;
      const pagerX=left?last.left:last.right-pagerWidth;
      const all=(!count||fits(x,y,width,listHeight))&&
        (!multi||fits(pagerX,y+listHeight+(count?5:0),pagerWidth,height));
      const moreX=left?last.left:last.right-minWidth;
      if(all||!expanded&&fits(moreX,y,minWidth,height)){
        expanded=false;compact=!all;
        bar.style.setProperty('--rail',(all?width:minWidth)+'px');
        stack(true);position(all?(multi?pagerX:x):moreX,y);
        bar.removeAttribute('data-menu');
        more.hidden=all;grid.hidden=!all||!count;pager.hidden=!multi||!all;
        more.setAttribute('aria-expanded','false');
        if(live)peeks.sync();return;
      }
    }
    stack(false);
    const wide=w>320||count<3;
    compact=(!!last?.height&&expanded)||!(wide&&(fit(count)||count>2&&fit(2)));
    if(compact&&expanded){
      const narrow=rect.width>=170&&w-rect.width<148;
      if(!(narrow&&fit(1,true))&&!fit(Math.min(count,2),true)&&!fit(1,true)){hide();return}
    }else if(compact&&!place(64,touch?52:44,true)){hide();return}
    if(!compact)expanded=false;
    bar.toggleAttribute('data-menu',expanded);
    more.hidden=!compact||expanded;grid.hidden=!more.hidden||!count;pager.hidden=!multi||!more.hidden;
    more.setAttribute('aria-expanded',String(expanded));
    if(live)peeks.sync();
  }
  function leave(){
    if(!live)return;
    clearTimeout(hideTimer);
    hideTimer=setTimeout(()=>{
      const active=dock.getRootNode().activeElement;
      if(!press&&!editor.open()&&!hovered&&!bar.contains(active)&&!(active===face&&tapped)&&
          !(dock.contains(active)&&active.matches(':focus-visible')))hide(true);
    },260);
  }
  // Match the same dock-wide hover and focus region as restart and preheat,
  // including entry via the account bubble, task badge or preview button.
  dock.addEventListener('pointerover',e=>{
    if(e.pointerType==='touch'||e.buttons)return;
    hovered=true;clearTimeout(hideTimer);
    if(!holdHover)show();
  },true);
  dock.addEventListener('pointermove',e=>{
    if(!holdHover||e.pointerType==='touch'||e.buttons||!(e.movementX||e.movementY))return;
    holdHover=false;show();
  });
  dock.addEventListener('pointerleave',()=>{
    holdHover=false;hovered=false;leave();
    if(!live&&!dock.matches(':focus-within'))bar.removeAttribute('data-muted');
  });
  dock.addEventListener('focusin',e=>{
    if(e.target.matches(':focus-visible'))show();
  });
  dock.addEventListener('focusout',e=>{
    if(!live&&!hovered&&!dock.contains(e.relatedTarget))bar.removeAttribute('data-muted');
    leave();
  });
  dock.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&!e.isComposing&&live){
      // A menu can open before the next rail layout. Leave Escape to the foreground control.
      if(forbidden()){hide();return}
      e.preventDefault();e.stopImmediatePropagation();back();
    }
  },true);
  return {hide,reflow,typing,needsLayout:()=>enabled&&!live&&bar.hidden&&!coarse(),
    tap(){
      if(live){hide();return false}
      show();tapped=live;return tapped;
    },
    room:()=>enabled&&anchor&&(groups.many()||items?.length!==0)?
      Math.max((preheat?112:82)+(coarse()?15:0),groups.many()?(coarse()?158:112):0):0,
    dispose(){hide();peeks.dispose();controls.ui.onShortcuts=null}};
}
