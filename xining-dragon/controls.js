const xiControlsCss=`
.tools,.recap{position:absolute;bottom:calc(100% + 10px);right:0;width:min(220px,calc(100vw - 28px));
 background:linear-gradient(150deg,#fff,#f5f1ff);color:#392f53;border:1px solid #c5b6ef;border-radius:17px;
 padding:11px 13px;box-shadow:0 5px 20px #16093829;pointer-events:auto;text-align:left;font-size:12px;
 -webkit-app-region:no-drag}
.left .tools,.left .recap{right:auto;left:0}
.widgetrow{display:flex;align-items:center;justify-content:space-between;gap:6px}
.widgetrow h4{font-size:12px;margin:0;font-weight:650}
.widgetrow output{font-size:13px;color:#5e449d;font-weight:660;white-space:nowrap}
.tools input{display:block;width:100%;height:16px;cursor:ew-resize;accent-color:#8266cb;margin:10px 0 9px}
.tools .choice,.recap .dismiss{padding:4px 8px;color:#513f80;border-radius:8px;font-size:11px;text-align:center;background:#e9e2fb}
.tools .choice:hover,.recap .dismiss:hover{background:#ded3f8}
.tools .choice:last-child{background:#7255b6;color:white}
.tools .recent{color:#685388;display:block;text-align:center;font-size:11px;width:100%;padding-top:8px;
 border-top:1px solid #e7e0f5;margin-top:8px}
.tools .recent:hover{text-decoration:underline}
.tools,.recap{max-height:var(--panel-room,calc(100vh - 32px));overflow:auto;overscroll-behavior:contain;scrollbar-width:thin}
.tools .version-link{display:flex;width:100%;align-items:center;justify-content:space-between;gap:6px;margin-top:9px;
 padding:8px 0 0;border-top:1px solid #e3dcf3;font-size:11.5px;color:#695788}
.tools .version-link b{background:#eae4fc;color:#593a96;border-radius:9px;padding:3px 7px;font-weight:650}
.tools .version-link b:after{content:" ›";font-weight:750}
.tools .version-link:hover b,.tools .version-link:focus-visible b{background:#7050af;color:#fff}
.tools.reading{width:min(336px,calc(100vw - 28px));padding:0;overflow:hidden;background:#fbfaff}
.release-log{display:flex;flex-direction:column;max-height:min(384px,calc(var(--panel-room,390px) - 2px))}
.release-nav{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;padding:10px 12px;
 border-bottom:1px solid #e5dff4;background:#f3effe}
.release-nav h4{margin:0;font-size:13px}
.release-nav button{color:#5f4494;font-size:11px;border-radius:7px;padding:3px 4px;justify-self:start}
.release-nav button:last-child{justify-self:end;font:17px/1 "Segoe UI",sans-serif;padding:2px 6px}
.release-nav button:hover{background:#e5dbfa}
.release-list{overflow:auto;scrollbar-width:thin;scrollbar-color:#c6b9e2 transparent;overscroll-behavior:contain;
 padding:0 13px 6px;min-height:0;user-select:text;line-height:1.55}
.release-list details{border-bottom:1px solid #e8e3f4}
.release-list details:last-child{border-bottom:none}
.release-list summary{display:flex;align-items:center;gap:8px;padding:10px 1px;cursor:pointer;list-style:none;user-select:none}
.release-list summary::-webkit-details-marker{display:none}
.release-list summary:focus-visible{outline:2px solid #ac95df;outline-offset:-2px;border-radius:6px}
.release-list summary:after{content:"";width:6px;height:6px;flex:none;border:solid #8674ac;border-width:0 1.5px 1.5px 0;
 margin:0 6px 0 1px;transform:rotate(-45deg)}
.release-list details[open] summary:after{transform:rotate(45deg)}
.release-list summary:hover,.release-list details[open] summary{color:#6743a7}
.release-list .entry-body{flex:1;min-width:0;overflow-wrap:anywhere}
.release-list .release-title{display:block;font-size:12.5px;font-weight:650}
.release-list .entry-meta{display:flex;align-items:center;flex-wrap:wrap;gap:5px;margin-bottom:2px;font-size:11px;color:#786d91}
.release-list .entry-meta b{color:#644594;font-size:12px}
.release-list .entry-meta em{font-style:normal;font-size:10px;background:#7353b6;color:#fff;border-radius:6px;padding:0 5px}
.release-list ul{margin:0 0 12px;padding-left:17px;color:#53496b;overflow-wrap:anywhere}
.release-list li+li{margin-top:5px}
.release-list li::marker{color:#9e85db}
.whats-new{display:flex;flex-direction:column;max-height:min(352px,calc(var(--panel-room,358px) - 2px))}
.whats-new .release-nav{grid-template-columns:1fr auto;gap:8px;background:linear-gradient(105deg,#eee7ff,#fbf9ff)}
.whats-new .release-nav h4{color:#513584}
.whats-new .release-list{padding:11px 15px 4px;flex:1 1 auto}
.whats-new .release-list h4{margin:0 0 6px;font-size:13px;line-height:1.4;overflow-wrap:anywhere}
.whats-new .release-list ul{margin:0 0 6px}
.whats-new .module-notes+.module-notes{border-top:1px solid #e4ddf6;margin-top:9px;padding-top:9px}
.module-tag{display:flex;align-items:center;flex-wrap:wrap;gap:6px;margin-bottom:5px;color:#624299;font-size:12px}
.module-tag strong{font-size:12px}
.module-tag span{background:#ece6fc;border-radius:9px;padding:1px 7px;font-weight:650;font-size:11px}
.module-tag button{margin-left:auto;font-size:11px;padding:3px;color:#6845ac}
.module-tag button:hover{text-decoration:underline}
.whats-new footer{display:flex;align-items:center;justify-content:flex-end;gap:6px;padding:8px 13px 10px;
 border-top:1px solid #eae4f9;font-size:11.5px;color:#614596}
.whats-new footer button{padding:5px 8px;border-radius:9px}
.whats-new footer button:hover{background:#eee8fc}
.whats-new footer .accept{background:#7253b4;color:white;padding:6px 14px;font-weight:600}
.whats-new footer .accept:hover{background:#5f409e}
.recap .number{color:#5a3997;font-weight:750;font-size:17px;font-variant-numeric:tabular-nums;margin:4px 0}
.recap .number small{font-size:11px;font-weight:500}
.recap .quota-caption{font-size:10.5px;color:#705b90;margin:6px 0 4px;padding-top:5px;border-top:1px solid #e5dff4}
.recap .widgetrow b{font-size:11.5px;line-height:1.6;color:#594189}
.recap .note{color:#876330;font-size:10.5px;line-height:1.4;margin-top:4px}
.recap .dismiss{padding:0;font-size:14px;width:20px;height:20px}
.dock[data-panel] .size{opacity:1;pointer-events:auto}
.dock[data-panel] .preview{opacity:0;pointer-events:none}
`;
function xiQuotaDescription(row){
  const [status,amount]=row||[];
  if(status==='reset')return '周期已变';
  if(!Number.isFinite(amount))return '暂无快照';
  if(amount===0)return '快照未变';
  return amount.toLocaleString('zh-CN',{maximumFractionDigits:3})+' 个百分点';
}
function xiControls(ctx,dock,size,options,layout,save){
  const pane=el('section','tools','',dock);
  pane.hidden=true;pane.setAttribute('aria-label','小白龙设置');
  const fields=el('div','settings-fields','',pane);
  const title=el('div','widgetrow','',fields);
  el('h4','','小白龙大小',title);
  const value=el('output','','',title);
  const slider=el('input','','',fields);
  slider.type='range';slider.min='56';slider.max='240';slider.step='1';
  slider.setAttribute('aria-label','小白龙大小，像素');
  const choices=el('div','widgetrow','',fields);
  const btn=(parent,cls,text,tap)=>{
    const node=el('button',cls,text,parent);node.type='button';node.onclick=tap;return node;
  };
  const notice=el('section','recap','',dock);
  notice.setAttribute('role','status');notice.setAttribute('aria-live','polite');notice.hidden=true;
  const top=el('div','widgetrow','',notice);
  const caption=el('h4','','本轮完成',top);
  const dismiss=btn(top,'dismiss','×',()=>close());
  dismiss.setAttribute('aria-label','关闭用量提示');
  const number=el('div','number','',notice),tokens=el('span','','',number);
  el('small','',' Token',number);
  const heading=el('div','quota-caption','账户额度下降（快照差值）',notice);
  const quotas=['5 小时','每周'].map(label=>{
    const row=el('div','widgetrow','',notice);
    el('span','',label,row);return el('b','','',row);
  });
  const hint=el('div','note','',notice);
  let timer,last=null,thread,closing=false,reported='',pending=null;
  function close(){
    const bill=pending;
    leaveUpdate();
    clearTimeout(timer);pending=null;leaveHistory(false);
    save();
    pane.hidden=notice.hidden=true;dock.removeAttribute('data-panel');
    size.setAttribute('aria-expanded','false');
    if(!closing)layout();
    if(bill&&!closing)display(bill,false);
  }
  function apply(n,write){
    if(!Number.isFinite(n))return;
    options.size=Math.min(240,Math.max(56,Math.round(n)));
    slider.value=String(options.size);
    value.textContent=options.size+' px';
    if(write)save();
    layout();
  }
  slider.oninput=()=>apply(Number(slider.value),false);
  slider.onchange=()=>apply(Number(slider.value),true);
  for(const [label,n] of [['小',76],['默认',110],['大',180]]){
    const p=btn(choices,'choice',label,()=>apply(n,true));p.title=n+' px';
  }
  btn(choices,'choice','完成',settings);
  const recent=btn(fields,'recent','查看最近一轮用量',()=>display(last,true));
  recent.hidden=true;
  const version=ctx.manifest?.version||xiReleases[0].version;
  const petId='xining-dragon',statsId='xining-usage';
  const own={id:petId,version,entries:xiReleases,label:'小白龙桌宠'};
  let usage=null,selected=own;
  const versionLink=btn(fields,'version-link',own.label,()=>openHistory(own));
  el('b','','v'+version,versionLink);
  versionLink.setAttribute('aria-label','小白龙桌宠 v'+version+'，查看历史更新日志');
  versionLink.setAttribute('aria-expanded','false');
  const statsLink=btn(fields,'version-link usage-version','用量统计',()=>{if(usage)openHistory(usage)});
  statsLink.hidden=true;statsLink.setAttribute('aria-expanded','false');
  const statsBadge=el('b','','',statsLink);
  function setUsage(data){
    if(closing)return;
    usage=data?.id===statsId&&data.entries?.[0]?.version===data.version?{...data,label:'用量统计'}:null;
    statsLink.hidden=!usage;
    if(usage){
      statsBadge.textContent='v'+usage.version;
      statsLink.setAttribute('aria-label','用量统计 v'+usage.version+'，查看更新日志');
    }
  }
  const history=el('section','release-log','',pane);
  history.hidden=true;history.setAttribute('aria-label','更新日志');
  const nav=el('div','release-nav','',history);
  const back=btn(nav,'release-back','‹ 返回设置',()=>leaveHistory(true));
  const historyHeading=el('h4','','更新日志',nav);
  const dismissHistory=btn(nav,'release-close','×',()=>{close();size.focus?.({preventScroll:true})});
  dismissHistory.setAttribute('aria-label','关闭小白龙设置');
  const list=el('div','release-list','',history);
  list.setAttribute('tabindex','0');list.setAttribute('aria-label','各版本更新记录');
  // Keep the automatic card separate from the lazy, full release history.
  let card=null,done=false,busy=false,retryAt=0,ticket='',batch=[];
  const known=()=>{
    try{
      const saved=ctx.storage?.get('update-shown-v2');
      return Array.isArray(saved)?saved:[];
    }catch{return []}
  };
  const inFront=()=>!closing&&!ctx.disposed&&!document.hidden&&dock.isConnected&&
    (!document.hasFocus||document.hasFocus())&&!dock.classList.contains('dragging');
  const send=async(action,params)=>ctx.backend.call('updateNotice',{action,release:version,...params});
  function finishUpdate(clicked=false){
    if(!ticket)return;
    const b=card.getBoundingClientRect();
    const visible=clicked||(inFront()&&b.top>=0&&b.left>=0&&b.bottom<=innerHeight+1&&b.right<=innerWidth+1&&
      (!card.checkVisibility||card.checkVisibility({opacityProperty:true,visibilityProperty:true})));
    if(!visible||b.width<10||b.height<10){
      const key=ticket;ticket='';busy=false;retryAt=Date.now()+500;
      send('cancel',{ticket:key}).catch(()=>{});
      if(!closing&&!clicked)close();
      return;
    }
    done=true;busy=false;
    const args={ticket,width:Math.round(b.width),height:Math.round(b.height)};
    ticket='';
    const shown=batch.map(item=>item.id+'@'+item.version);
    try{ctx.storage?.set('update-shown-v2',[...new Set([...known(),...shown])].slice(-64))}catch{}
    send('shown',args).catch(()=>{if(!closing)send('shown',args).catch(()=>{})});
  }
  function leaveUpdate(){
    if(!card||card.hidden)return;
    if(ticket)finishUpdate(true);
    card.hidden=true;fields.hidden=false;pane.classList.remove('reading');
  }
  function buildUpdate(){
    const root=el('section','whats-new','',pane);
    root.setAttribute('aria-label','本次更新');root.setAttribute('aria-live','polite');
    const head=el('div','release-nav','',root);
    el('h4','',batch.length>1?'✦ 两个插件已更新':'✦ '+batch[0].label+'已更新',head);
    btn(head,'update-close','×',close).setAttribute('aria-label','关闭本次更新');
    const body=el('div','release-list','',root);
    body.setAttribute('tabindex','0');
    for(const item of batch){
      const release=item.entries[0];
      const block=el('div','module-notes','',body);
      block.dataset.plugin=item.id;
      const tag=el('div','module-tag','',block);
      if(batch.length>1)el('strong','',item.label,tag);
      el('span','','v'+item.version,tag);
      btn(tag,'all-releases','查看历史',()=>{leaveUpdate();openHistory(item)})
        .setAttribute('aria-label','查看'+item.label+'更新历史');
      el('h4','',release.title,block);
      const notes=el('ul','','',block);
      for(const text of release.notes)el('li','',text,notes);
    }
    const footer=el('footer','','',root);
    btn(footer,'accept','知道了',close);
    return root;
  }
  // Called from the existing composer lifecycle. Do not interrupt settings,
  // a completion notice, another window, or the session that installed the update.
  function checkUpdate(){
    if(done||busy||!pane.hidden||!notice.hidden||Date.now()<retryAt||!inFront()||
       !ctx.backend?.call||typeof requestAnimationFrame!=='function'||!globalThis.performance?.timeOrigin||
       window.innerHeight<260||window.innerWidth<230)return;
    busy=true;
    const start=Date.now();
    send('claim',{openedAt:performance.timeOrigin,seen:known()}).then(result=>{
      if(result&&'usage' in result)setUsage(result.usage);
      if(result?.state==='seen'||result?.state==='later'){done=true;busy=false;return}
      if(result?.state!=='ready'||!result.ticket){busy=false;retryAt=Date.now()+1500;return}
      batch=(result.pending||[]).map(row=>[own,usage].find(item=>item?.id===row.id&&item.version===row.version));
      if(!batch.length||batch.some(item=>!item)||!inFront()||!pane.hidden||!notice.hidden||Date.now()-start>6000||
         (dock.checkVisibility&&!dock.checkVisibility({visibilityProperty:true,opacityProperty:true}))){
        busy=false;retryAt=Date.now()+500;
        send('cancel',{ticket:result.ticket}).catch(()=>{});return;
      }
      ticket=result.ticket;
      card?.remove();card=buildUpdate();
      fields.hidden=true;pane.hidden=card.hidden=false;pane.classList.add('reading');
      size.setAttribute('aria-expanded','true');dock.setAttribute('data-panel','update');
      layout();
      requestAnimationFrame(()=>requestAnimationFrame(()=>{if(!closing&&ticket===result.ticket)finishUpdate()}));
    }).catch(()=>{busy=false;retryAt=Date.now()+3000});
  }
  function populateHistory(){
    const key=selected.id+'@'+selected.version;
    if(list.dataset.history===key)return;
    list.dataset.history=key;list.replaceChildren();list.scrollTop=0;
    for(const entry of selected.entries){
      const item=el('details','','',list);
      const current=entry.version===selected.version;
      if(current)item.setAttribute('open','');
      if(entry.version)item.dataset.version=entry.version;
      const summary=el('summary','','',item);
      const body=el('span','entry-body','',summary);
      const meta=el('span','entry-meta','',body);
      el('b','','v'+entry.version,meta);
      if(current)el('em','','当前',meta);
      el('time','',entry.date,meta).setAttribute('datetime',entry.date);
      el('span','release-title',entry.title,body);
      const notes=el('ul','','',item);
      for(const line of entry.notes)el('li','',line,notes);
    }
  }
  const activeLink=()=>selected.id===statsId?statsLink:versionLink;
  function openHistory(item){
    selected=item;
    historyHeading.textContent=item.label+'更新日志';
    populateHistory();
    fields.hidden=true;history.hidden=false;pane.classList.add('reading');
    activeLink().setAttribute('aria-expanded','true');
    dock.setAttribute('data-panel','history');layout();
    back.focus?.({preventScroll:true});
    report('history',pane);
  }
  function leaveHistory(restore){
    if(history.hidden)return;
    fields.hidden=false;history.hidden=true;pane.classList.remove('reading');
    activeLink().setAttribute('aria-expanded','false');
    if(restore){
      dock.setAttribute('data-panel','size');layout();
      activeLink().focus?.({preventScroll:true});
    }
  }
  function display(data,manual){
    if(!data)return;
    clearTimeout(timer);
    if(!pane.hidden)save();
    pane.hidden=true;pending=null;
    notice.hidden=false;dock.setAttribute('data-panel','recap');
    size.setAttribute('aria-expanded','false');
    caption.textContent=manual?'最近一轮':'本轮完成';
    caption.title=new Date(data.at).toLocaleString('zh-CN');
    tokens.textContent=exact(data.tokens);
    const warnings=[];
    if(data.shared)warnings.push('有其他活动，含并行用量');
    if(data.quota?.some(r=>r[0]==='partial'))warnings.push('部分周期仅有轮内快照');
    if(data.quota?.some(r=>r[0]==='reset'))warnings.push('跨周期不计算差值');
    hint.textContent=warnings.join(' · ');hint.hidden=!warnings.length;
    heading.title='额度取自账户快照，可能包含其他会话和设备的变化。快照未变不代表没有消耗。';
    quotas.forEach((node,i)=>node.textContent=xiQuotaDescription(data.quota?.[i]));
    layout();
    if(!manual)timer=setTimeout(close,12000);
    report(manual?'recent':'finish',notice);
  }
  function report(kind,box){
    if(typeof requestAnimationFrame!=='function'||(reported===kind&&kind!=='history'))return;
    requestAnimationFrame(()=>requestAnimationFrame(()=>{
      if(closing||document.hidden||!box.isConnected||box.hidden||
         (kind==='history'&&history.hidden)||(kind==='size'&&!history.hidden)||
         (box.checkVisibility&&!box.checkVisibility({opacityProperty:true,visibilityProperty:true})))return;
      const b=box.getBoundingClientRect();
      if(b.width<10||b.height<10||b.top<0||b.bottom>innerHeight+1||b.left<0||b.right>innerWidth+1)return;
      reported=kind;
      const extra=kind==='history'?{historyId:selected.id,shownVersion:selected.version,releases:list.querySelectorAll('details[data-version]').length,
        scrollable:list.scrollHeight>list.clientHeight}:{};
      ctx.backend.call('rendered',{view:kind,width:Math.round(b.width),height:Math.round(b.height),...extra}).catch(()=>{});
    }));
  }
  function settings(){
    if(!pane.hidden){
      close();return;
    }
    clearTimeout(timer);notice.hidden=true;pane.hidden=false;
    size.setAttribute('aria-expanded','true');dock.setAttribute('data-panel','size');
    recent.hidden=!last;
    if(ctx.backend?.call)Promise.resolve().then(()=>ctx.backend.call('usageHistory',{})).then(setUsage).catch(()=>{});
    apply(options.size,false);
    report('size',pane);
  }
  size.setAttribute('aria-expanded','false');
  size.onclick=settings;
  function escape(e){
    if(e.key==='Escape'&&(!pane.hidden||!notice.hidden)){
      e.stopPropagation();e.preventDefault();
      if(!history.hidden)leaveHistory(true);else close();
    }
  }
  dock.addEventListener('keydown',escape,true);
  return {
    panel:()=>card&&!card.hidden?'update':!history.hidden?'history':!pane.hidden?'size':!notice.hidden?'recap':'',
    checkUpdate,
    sync(id,data,transition){
      if(thread!==id){
        thread=id;last=null;recent.hidden=true;pending=null;
        if(!notice.hidden)close();
      }
      if(data?.recap){last=data.recap;recent.hidden=false}
      if(data?.phase?.state==='working'&&!notice.hidden&&caption.textContent==='本轮完成')close();
      if(transition!=='complete')return;
      const bill=data?.recap?.at===data?.phase?.at?data.recap:
        {at:data?.phase?.at,tokens:data?.selected?.[1]??null,quota:[]};
      last=bill;recent.hidden=false;
      if(!pane.hidden){pending=bill;return}
      display(bill,false);
    },
    close,settings,
    dispose(){
      closing=true;clearTimeout(timer);dock.removeEventListener('keydown',escape,true);
      if(ticket)send('cancel',{ticket}).catch(()=>{});
    }
  };
}
