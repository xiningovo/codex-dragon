// Read-only, transient previews. Only the two display preferences are stored.
const xiPeekCss=`
.shortcut-prefs{display:grid;grid-template-columns:1fr 1fr;gap:8px;border-top:1px solid var(--line)}
.shortcut-prefs .pref-row{min-height:32px;font-size:11.5px;gap:3px;border:0}
.shortcut-prefs .pref-row+.pref-row{border:0}
.shortcut-prefs .pref-row input[type=checkbox]{margin:0}
.shortcut-prefs small{grid-column:1/-1;color:#75678f;font-size:11px;margin:-6px 0 5px}
.shortcut-grid button{position:relative}
.shortcut-grid [data-signal]:after{content:"";position:absolute;width:7px;height:7px;top:0;right:0;
 border-radius:50%;box-shadow:0 0 0 1.5px white;background:#e08b11}
.shortcut-grid [data-signal=error]:after{background:#dd3458}
.shortcut-grid [data-signal=done]:after{background:#109566}
.shortcut-peek{position:absolute;pointer-events:none;z-index:6;width:min(250px,calc(100vw - 16px));
 padding:11px 13px;border-radius:15px;border:1px solid #ccbeeb;background:linear-gradient(155deg,#f9f6ff,#fff 48%);
 box-shadow:0 7px 22px #22144930;line-height:1.5;font-size:12px;color:#3b2f54;text-align:left;font-variant-numeric:tabular-nums}
.shortcut-peek .peek-head,.shortcut-peek .peek-line{display:flex;justify-content:space-between;align-items:center;gap:6px}
.shortcut-peek .peek-head{padding-bottom:6px;border-bottom:1px solid #e7e0f6;margin-bottom:4px;color:#6846a6}
.shortcut-peek .peek-head b{font-size:13px;white-space:nowrap}
.peek-head small{font-weight:600;font-size:11px}
.peek-line{min-height:24px}
.peek-line span,.peek-looks span{display:block;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.peek-line b{flex:none;font-size:11.5px;font-weight:600}
.shortcut-peek [data-tone=low]{color:#a45700}
.shortcut-peek [data-tone=error]{color:#b3284a}
.shortcut-peek [data-tone=done]{color:#11755b}
.peek-muted{color:#706583;font-size:11px;line-height:1.45;margin-top:5px}
.peek-quota{display:grid;grid-template-columns:minmax(0,1fr) repeat(2,31%);align-items:center;
 gap:2px;text-align:right;font-size:11px;padding:3px 0}
.peek-quota+.peek-quota{border-top:1px solid #f1ebfa}
.peek-quota>span:first-child{text-align:left;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.peek-quota b,.peek-quota small{display:block;line-height:1.3}
.peek-quota small{font-size:10.5px;color:#746a85}
.peek-quota.peek-labels{color:#726389;font-size:10.5px}
.peek-quota[data-email]{grid-template-columns:repeat(2,minmax(0,1fr));gap:2px 8px;padding:5px 0}
.peek-quota[data-email]>span:first-child{grid-column:1/-1;font-size:12px;font-weight:600;color:#55417c;
  white-space:normal;overflow-wrap:anywhere;unicode-bidi:plaintext}
.peek-quota[data-email]>span:not(:first-child){display:flex;align-items:baseline;justify-content:space-between;
  gap:2px;flex-wrap:wrap;color:#746a85;font-size:10.5px}
.peek-quota[data-email] b{font-size:11.5px}
.peek-quota[data-email] b:not([data-tone=low]){color:#6549a5}
.peek-looks{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:5px;margin-top:7px;text-align:center}
.peek-looks>div{position:relative;padding:2px 3px 4px;border-radius:9px;background:#f4effc;font-size:11px}
.peek-looks canvas{display:block;width:45px;height:45px;margin:auto}
.peek-looks .style-badge{position:absolute;top:26px;left:calc(50% + 3px);width:26px;height:22px;filter:drop-shadow(0 1px 1px #fff)}
.dock.peek-replaces-bubble .bubble{visibility:hidden}
@media(max-width:240px){.shortcut-prefs{display:block}.shortcut-peek{padding:8px}.peek-quota{font-size:10px}}
`;

function xiPeekPreferences(ctx,config,warn){
  const key='shortcut-tips-v1';
  let saved;
  try{saved=ctx.storage?.get(key)}catch{}
  const prefs={hover:saved?.hover!==false,signals:saved?.signals!==false};
  const box=el('div','shortcut-prefs','',config);box.hidden=true;
  for(const [id,label] of [['hover','悬停速览'],['signals','状态标记']]){
    const row=el('label','pref-row','',box);
    el('span','',label,row);
    const input=el('input','peek-'+id,'',row);
    input.type='checkbox';input.checked=prefs[id];input.setAttribute('role','switch');
    input.onchange=()=>{
      prefs[id]=input.checked;
      try{ctx.storage?.set(key,{...prefs})}catch{warn()}
    };
  }
  el('small','','停留 0.4 秒 · 红色异常，橙色低额度，绿色完成',box);
  return {box,prefs};
}

function xiShortcutPeeks(bar,grid,controls,env,prefs,missing,forbidden,hide){
  const card=el('section','shortcut-peek','',bar);
  card.hidden=true;card.id='xi-shortcut-peek';card.setAttribute('role','tooltip');
  let current=null,over=null,delay=0,tick=0,scheduled=0,lastDraw='',dead=false;
  let history=null,readAt=0,revision=-1,pending=null;
  const supports=['status','history','recent','today','styles','tasks'];
  const active=()=>!dead&&!bar.hidden&&!grid.hidden&&bar.parentElement.hasAttribute('data-rail-open');
  const failed=item=>!['completed','active','cooldown','exhausted','unknown','pending'].includes(item.state);
  const low=r=>r.left!=null&&r.left<=20;
  const justDone=(now,current=false)=>{
    const at=env.completed(current);
    return at>0&&now>=at&&now-at<30000;
  };
  const time=at=>new Date(at).toLocaleString('zh-CN',{month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});

  function mark(btn,tone,label){
    if((btn.dataset.signal||'')===tone)return;
    if(tone){
      btn.dataset.signal=tone;btn.setAttribute('aria-label',btn.dataset.label+'，'+label);
    }else{
      delete btn.dataset.signal;btn.setAttribute('aria-label',btn.dataset.label);
    }
  }
  function signals(now,accounts){
    if(!prefs.signals)return;
    for(const btn of grid.children){
      switch(btn.dataset.shortcut){
        case 'history':mark(btn,env.accounts()&&history?.items?.some(failed)?'error':'','最近一批预热有异常');break;
        case 'status':mark(btn,accounts.some(a=>a.windows.some(low))?'low':'','有账号剩余额度不超过 20%');break;
        case 'tasks':case 'recent':
          mark(btn,justDone(now,btn.dataset.shortcut==='recent')?'done':'','有任务刚刚完成');break;
      }
    }
  }
  function readLatest(){
    if(pending||!active()||!env.accounts()||!controls.ui.firstBatches)return;
    const atRevision=env.revision();
    pending=controls.ui.firstBatches().then(data=>{
      if(dead||atRevision!==env.revision())return;
      const row=data?.rows?.[0];
      history=Array.isArray(row?.items)&&row.items.length?row:
        Array.isArray(data?.rows)&&!data.rows.length?{empty:true}:{error:true};
    },()=>{if(!dead&&atRevision===env.revision())history={error:true}}).finally(()=>{
      pending=null;readAt=Date.now();
      if(active())update();
    });
  }
  function update(){
    if(!active())return;
    if(forbidden()){hide();return}
    const now=Date.now(),key=current?.dataset.shortcut;
    const accounts=(key==='status'||prefs.signals&&grid.querySelector('[data-shortcut=status]'))?env.summary(now):[];
    if(revision!==env.revision()){
      revision=env.revision();history=null;
    }
    if(!history&&!pending&&env.accounts()&&controls.ui.firstBatches&&
        (key==='history'||prefs.signals&&grid.querySelector('[data-shortcut=history]')))readLatest();
    signals(now,accounts);
    if(!key)return;
    const why=missing(key);
    const data=why?null:key==='status'?accounts:key==='history'?history:key==='recent'?controls.recent():
      key==='today'?env.daily(now):key==='tasks'?env.tasks():null;
    const signature=JSON.stringify([key,why,data,key==='tasks'&&justDone(now)]);
    if(signature===lastDraw)return;
    lastDraw=signature;
    card.replaceChildren();card.dataset.peek=key;
    const header=el('div','peek-head','',card);
    el('b','',current.dataset.label,header);
    const caption=el('small','','',header);
    if(why)note(why);
    else if(key==='status')status(data,caption);
    else if(key==='history')batches(data,caption);
    else if(key==='recent')recent(data,caption);
    else if(key==='today')daily(data,caption);
    else if(key==='tasks')tasks(data,caption,now);
    else if(key==='styles'){
      const count=controls.ui.previewStyles(card);
      caption.textContent='我的搭配 · '+count+' / 6';
      if(!count)note('还没有保存搭配。点击进入衣柜，选择「保存当前」。');
    }
    card.hidden=false;current.setAttribute('aria-describedby',card.id);
    position();
  }
  function note(text){el('div','peek-muted',text,card)}
  function pair(label,value,tone=''){
    const row=el('div','peek-line','',card);
    el('span','',label,row);el('b','',value,row).dataset.tone=tone;
  }
  function status(rows,caption){
    caption.textContent='剩余额度 · 距重置';
    const named=rows.some(row=>row.label.includes('@'));
    if(!named){
      const labels=el('div','peek-quota peek-labels','',card);
      for(const label of ['账号','5 小时','每周'])el('span','',label,labels);
    }
    for(const row of rows){
      const line=el('div','peek-quota','',card);
      line.toggleAttribute('data-email',named);
      el('span','',row.label,line);
      for(const [i,r] of row.windows.entries()){
        const col=el('span','',named?(i?'每周':'5 小时'):'',line);
        el('b','',r.left==null?'—':r.left+'%',col).dataset.tone=low(r)?'low':'';
        el('small','',r.time,col);
      }
    }
    if(!rows.length)note('等待账号快照');
  }
  function batches(row,caption){
    if(!row)return note('正在读取本机记录…');
    if(row.error)return note('预热历史暂时无法读取。');
    if(row.empty)return note('近 30 天暂无预热记录。');
    const items=controls.profiles.order(row.items);
    const ok=items.filter(i=>i.state==='completed').length;
    const pending=items.filter(i=>i.state==='pending').length;
    const skipped=items.filter(i=>!failed(i)&&!['completed','pending'].includes(i.state)).length;
    caption.textContent=ok+'/'+items.length+' 成功'+(pending?' · 执行中':skipped?' · '+skipped+' 跳过':'');
    for(const i of items){
      const reason=/^http50[234]$/.test(i.reason)&&failed(i)?'网关错误 '+i.reason.slice(4):xiWarmReasons[i.state]||'未确认';
      pair(controls.profiles.name(i.slot),reason,failed(i)?'error':i.state==='completed'?'done':'');
    }
    note((row.origin==='scheduled'?'定时':row.origin==='recovery'?'恢复后预热':'手动')+(row.smart?' · 智能':'')+' · '+time(row.at));
  }
  function recent(data,caption){
    if(!data)return note('本对话暂无已完成的用量记录。');
    caption.textContent=time(data.at);
    pair('本轮用量',exact(data.tokens)+' Token');
    for(let i=0;i<2;i++){
      const q=data.quota?.[i];
      pair(i?'每周额度下降':'5 小时额度下降',xiQuotaDescription(q)+(q?.[0]==='partial'?'（部分）':''));
    }
    note(data.shared?'含并行用量，额度取自账号快照。':'额度为账号快照差值，可能包含其他会话。');
  }
  function daily({today,report},caption){
    caption.textContent='本机 · Token';
    pair('今天累计',exact(today));
    // Older usage builds supply only their formatted yesterday label. Keep
    // its published precision instead of deriving a precise delta from it.
    const label=report?.text?.match(/(?:^|\n)(\d+(?:\.\d+)?)([KMBT]?) Token\b/);
    const prior=Number.isSafeInteger(report?.tok)?report.tok:null;
    pair('昨天全天',prior!=null?exact(prior):label?label[1]+label[2]:'—');
    if(today==null)return note('今日数据正在更新。');
    if(prior!=null)note(today===prior?'与昨天全天持平。':'比昨天全天'+(today>prior?'多 ':'少 ')+exact(Math.abs(today-prior))+' Token');
    else if(label&&+label[1]>0){
      const estimate=+label[1]*({'':1,K:1e3,M:1e6,B:1e9,T:1e12})[label[2]];
      const pct=Math.round(today*100/estimate);
      note(pct===0&&today>0?'今日累计不到昨天全天的 1%。':'今日累计约为昨天全天的 '+pct.toLocaleString('zh-CN')+'%。');
    }else note('暂无昨日对比数据。');
  }
  function tasks(data,caption,now){
    caption.textContent=(data.total-data.waiting)+' 进行中 · '+data.waiting+' 待确认';
    for(const item of data.rows)pair(item.label,item.state==='waiting'?'待确认':'进行中',item.state==='waiting'?'low':'');
    if(!data.total)note(justDone(now)?'任务刚刚完成。':'当前没有进行中或待确认的任务。');
    if(data.total>data.rows.length)note('另有 '+(data.total-data.rows.length)+' 个任务，点击查看全部。');
  }
  function position(){
    if(card.hidden||!current)return;
    const w=window.innerWidth,h=window.innerHeight,b=bar.getBoundingClientRect(),t=current.getBoundingClientRect();
    const width=card.offsetWidth,height=card.offsetHeight;
    const x0=Math.max(6,Math.min(w-width-6,(t.left+t.right-width)/2));
    const y0=Math.max(6,Math.min(h-height-6,(b.top+b.bottom-height)/2));
    const avoid=env.obstacles().filter(Boolean);
    const dock=bar.parentElement,bubble=dock.querySelector('.bubble').getBoundingClientRect();
    const face=dock.getBoundingClientRect();
    const stack=bar.hasAttribute('data-stack');
    if(stack)for(const n of dock.querySelectorAll('.size,.restart-quick,.preheat-quick')){
      if(!n.hidden&&n.offsetWidth)avoid.push(n.getBoundingClientRect());
    }
    const spots=[];
    for(const x of [x0,bubble.left-width-6,bubble.right+6,b.left,b.right-width]){
      spots.push([x,b.top-height-7],[x,b.bottom+7]);
      for(const r of avoid)if(r.top<b.bottom)spots.push([x,r.top-height-7]);
    }
    // On small windows use the bubble's slot temporarily, above the face
    // and away from the original restart / preheat controls.
    if(bubble.width)spots.push([Math.max(6,Math.min(w-width-6,bubble.left+(bubble.width-width)/2)),Math.min(b.top,face.top)-height-9]);
    spots.push([b.left-width-7,y0],[b.right+7,y0]);
    if(stack){
      const side=dock.classList.contains('left')?face.right+7:face.left-width-7;
      spots.push([side,y0]);
      for(const r of avoid)if(r.top<b.bottom)spots.push([side,r.top-height-7]);
    }
    const overlaps=(r,x,y)=>r.width&&r.height&&x<r.right+2&&x+width>r.left-2&&y<r.bottom+2&&y+height>r.top-2;
    let best=null,score=Infinity;
    for(const [x,y] of spots){
      if(x<5||x+width>w-5||y<5||y+height>h-5||overlaps(b,x,y)||avoid.some(r=>overlaps(r,x,y)))continue;
      const cost=(overlaps(bubble,x,y)?2:0)+(overlaps(face,x,y)?4:0)+Math.abs(x-x0)/w+Math.abs(y+height-b.top)/h;
      if(cost<score){best=[x,y];score=cost}
    }
    dock.classList.toggle('peek-replaces-bubble',!!best&&!!overlaps(bubble,...best));
    if(!best){card.hidden=true;current.removeAttribute('aria-describedby');lastDraw='';return}
    card.style.left=(best[0]-b.left-bar.clientLeft)+'px';card.style.top=(best[1]-b.top-bar.clientTop)+'px';
  }
  function cancel(){
    clearTimeout(delay);over=null;current?.removeAttribute('aria-describedby');current=null;
    if(!card.hidden)bar.parentElement.classList.remove('peek-replaces-bubble');
    lastDraw='';card.hidden=true;
    if(card.firstChild)card.replaceChildren();
  }
  function bind(button,key){
    if(!prefs.hover||!supports.includes(key))return;
    function start(){
      if(over===button||!active())return;
      cancel();over=button;
      delay=setTimeout(()=>{
        if(!active()||over!==button||!button.isConnected)return;
        current=button;update();
      },400);
    }
    function end(){if(over===button)cancel()}
    button.addEventListener('pointerenter',e=>{if(!e.buttons&&e.pointerType!=='touch')start()});
    button.addEventListener('pointerleave',end);
    button.addEventListener('focus',()=>{if(button.matches(':focus-visible'))start()});
    button.addEventListener('blur',end);
  }
  function stop(){
    cancel();clearInterval(tick);tick=0;clearTimeout(scheduled);
  }
  function sync(){
    if(!active()||!prefs.hover&&!prefs.signals){stop();return}
    if(over&&!over.isConnected)cancel();
    if(!tick){
      if(Date.now()-readAt>(history?.error?3000:30000))history=null;
      tick=setInterval(update,1000);
      // Skip an extra ledger read when the pointer is just passing over the pet.
      scheduled=setTimeout(update,150);
    }else position();
  }
  return {bind,sync,stop,escape(){if(!current)return false;cancel();return true},
    dispose(){dead=true;stop();history=null}};
}
