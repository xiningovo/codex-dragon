// The dragon owns its overlay, approvals and selected-thread lifecycle.
// It can reuse a fresh daily total, but never waits for a statistics slot.
window.codexPlus.extension(ctx=>{
  // Kick off both read-only requests without blocking a slot or waiting for the
  // first composer. Only a visible foreground dragon can claim the result.
  if(ctx.backend?.call&&globalThis.performance?.timeOrigin){
    Promise.resolve().then(()=>!ctx.disposed&&ctx.backend.call('startupUpdate',
      {action:'poll',openedAt:performance.timeOrigin,ready:false})).catch(()=>{});
  }
  let widget=null,anchor=null,approvals=0,active=null,phase=null,job=null,dailyJob=null;
  let pollAt=0,summaryAt=0,waitingSince=0,lastSummary=0,queued=false,layoutChecked=false;
  let stabilityRepairCount=0,stabilityRepairAt=0,stabilityMountAt=0;
  function service(){
    try{return ctx.get?.('xiningUsageDailyV1')}catch{return null}
  }
  function adopt(){
    if(!widget||layoutChecked)return;
    try{
      const daily=service();
      if(!daily)return;
      widget.inherit(daily.previousLayout?.());
      layoutChecked=true;
    }catch{}
  }
  function applyDaily(snapshot){
    if(!Number.isSafeInteger(snapshot?.today)||!Array.isArray(snapshot.limits)||!snapshot.at)return false;
    if(snapshot.report&&widget?.assist.prefs.report){
      const r=snapshot.report;
      if(r.completed||r.tok)widget.assist.report({date:r.date,text:[
        '完成 '+r.completed+' 轮 · 活跃 '+Math.round(r.seconds/60)+' 分钟',
        dailyNumber.format(r.tok)+' Token'+(r.prior?' · 较前日 '+((r.tok/r.prior-1)*100).toFixed(1)+'%':''),
        '缓存命中 '+(r.cache==null?'—':(r.cache*100).toFixed(1)+'%'),'常用 '+r.model].join('\n')});
    }
    if(snapshot.at>=lastSummary){widget?.update(snapshot);lastSummary=snapshot.at}
    return true;
  }
  function daily(force=false){
    if(!widget||!anchor||dailyJob||ctx.disposed||document.hidden)return;
    const now=Date.now();
    let shared;
    try{
      const provider=service();
      if(provider){
        shared=provider.read(force);
        if(shared&&now-shared.at<60000&&applyDaily(shared)){
          waitingSince=0;summaryAt=now+(force?700:3000);return;
        }
        if(!waitingSince)waitingSince=now;
        if(now-waitingSince<5000){summaryAt=now+450;return}
      }
    }catch{}
    const current={};
    dailyJob=current;
    ctx.backend.call('snapshot',{id:'',home:true},{timeout:7500}).then(value=>{
      if(ctx.disposed||dailyJob!==current)return;
      if(!applyDaily(value))throw Error('Invalid daily total');
      waitingSince=0;summaryAt=Date.now()+(active?30000:15000);
    }).catch(()=>{summaryAt=Date.now()+4500}).finally(()=>{if(dailyJob===current)dailyJob=null});
  }
  function currentThread(){
    if(!anchor||anchor.getAttribute('data-composer-placement')==='home')return '';
    try{return String(ctx.currentSessionId()||'')}catch{return ''}
  }
  let lastReport='',nextReport=0;
  function yesterday(){
    const now=Date.now(),stamp=day(new Date());
    if(!widget.assist.prefs.report||lastReport===stamp||now<nextReport)return;
    const provider=service();
    if(!provider?.report){nextReport=now+5000;return}
    const report=provider.report();
    if(report){lastReport=stamp;widget.assist.report(report)}
    else nextReport=now+5000;
  }
  function track(){
    const id=currentThread();
    if(active!==id){active=id;job=null;phase=null;pollAt=0}
    widget.track(id,phase,approvals>0);
    if(!id||job||Date.now()<pollAt)return;
    const current={};job=current;
    ctx.backend.call('snapshot',{id,home:false},{timeout:4500}).then(value=>{
      if(ctx.disposed||job!==current||!widget||id!==currentThread()||!anchor?.isConnected||document.hidden)return;
      const finished=phase?.phase?.state==='working'&&value?.phase?.state==='complete';
      phase=value;pollAt=Date.now()+2000;
      widget.track(id,phase,approvals>0);
      if(finished)daily(true);
    }).catch(()=>{if(job===current)pollAt=Date.now()+2000}).finally(()=>{if(job===current)job=null});
  }
  function visible(node){
    return node?.isConnected&&(!node.checkVisibility||node.checkVisibility({visibilityProperty:true,opacityProperty:true}));
  }
  function sync(){
    queued=false;
    if(ctx.disposed||!widget||document.hidden)return;
    adopt();
    const selected=ctx.currentComposer?.();
    if(selected?.isConnected)anchor=selected;
    else if(!visible(anchor))anchor=Array.from(document.querySelectorAll('[data-codex-composer-root]')).find(visible)||null;
    widget.follow(anchor);
    if(!anchor){job=null;return}
    track();yesterday();
    if(Date.now()>=summaryAt)daily();
  }
  function schedule(){
    if(queued||ctx.disposed||!widget||document.hidden)return;
    queued=true;Promise.resolve().then(sync);
  }
  const stabilityStatus=()=>({
    visible:!!widget&&!!widget.host?.isConnected&&!widget.host.hidden,
    at:stabilityMountAt||null,
    repairAt:stabilityRepairAt||null,
    repairs:stabilityRepairCount
  });
  ctx.provide?.('xiningDragonStabilityV1',{
    version:ctx.manifest?.version||'',
    status:stabilityStatus,
    repair(){
      if(ctx.disposed)return Promise.reject(Error('界面已关闭'));
      stabilityRepairCount++;stabilityRepairAt=Date.now();anchor=null;summaryAt=pollAt=0;schedule();
      return Promise.resolve(stabilityStatus());
    }
  });
  ctx.registerSlot({slot:'approval',render:()=>{
    approvals++;schedule();
    return ()=>{approvals=Math.max(0,approvals-1);schedule()};
  }});
  ctx.registerSlot({slot:'overlay',render:({container})=>{
    const pet=xiCompanion(ctx,container,()=>daily(true));
    stabilityMountAt=Date.now();
    lastReport='';widget=pet;anchor=null;lastSummary=summaryAt=pollAt=0;layoutChecked=false;
    schedule();
    return ()=>{
      if(widget===pet){widget=anchor=job=dailyJob=active=phase=null}
      pet.dispose();
    };
  }});
  const wake=()=>{summaryAt=pollAt=0;anchor=null;schedule()};
  ctx.on?.('extension/apply',wake);
  ctx.on?.('extension/dispose',wake);
  ctx.onScan(schedule,{phase:'light'});
  ctx.listen(document,'visibilitychange',wake);
  ctx.listen(window,'focus',wake);
  ctx.listen(window,'pageshow',wake);
  ctx.setInterval(schedule,400);
});
