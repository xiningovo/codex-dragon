// Only numerical summaries from the local inbox enter the forecast.
function xiEtaMedian(values){
  const a=values.slice().sort((x,y)=>x-y);
  return (a[(a.length-1)>>1]+a[a.length>>1])/2;
}
function xiEtaRange(left,width,now){
  const margin=Math.max(5000,left*width);
  const unit=left>=5400000?3600000:left>=150000?60000:1000;
  const grid=unit===1000?5:unit===3600000 ? .1 : 1;
  const low=Math.max(0,Math.floor((left-margin)/unit/grid)*grid);
  const high=Math.ceil((left+margin)/unit/grid)*grid;
  const lower=Math.round(low*unit),upper=Math.round(high*unit);
  const text=+low.toFixed(1)+'～'+(+high.toFixed(1))+(unit===1000?'秒':unit===60000?'分钟':'小时');
  const from=Math.floor((now+lower)/60000)*60000,to=Math.ceil((now+upper)/60000)*60000;
  const today=new Date(now),tomorrow=new Date(now);
  tomorrow.setDate(today.getDate()+1);
  const prefix=t=>day(new Date(t))===day(today)?'':day(new Date(t))===day(tomorrow)?'明天 ':'后天 ';
  const clock=prefix(from)+xiTreeClock(from).slice(0,5)+'～'+
    (prefix(from)===prefix(to)?'':prefix(to))+xiTreeClock(to).slice(0,5);
  return {text,clock,lower,upper};
}
function xiEtaForecast(r,history,first,now){
  const {elapsed,steps,done}=r;
  if(first?.start===r.start){
    r.firstEstimate=first.estimate;r.firstBase=first.base;
  }
  if(!r.live||r.pending||r.stale||steps&&steps.length===done)return r;
  const similar=history.filter(([at,size,actual,base])=>at<=r.start&&actual>0&&base>0&&
    Math.abs(size-steps.length)<=Math.floor(steps.length/4)).slice(0,20);
  const overdue=r.firstEstimate>0&&elapsed>=r.firstEstimate;
  let base=r.estimate,adjust=true;
  const longer=similar.map(t=>t[2]).filter(t=>t>elapsed);
  if(r.byHistory&&similar.length>=3&&longer.length<3){
    base=0;r.hint='可参考的较长任务不足';
  }
  if((r.byHistory||!(base>elapsed))&&longer.length>=3){
    // Prefer active durations over raw wall times that may include approvals.
    base=xiEtaMedian(longer);adjust=false;
    r.hint='参考同类任务的实际用时';
  }else if(!(base>elapsed)&&r.firstEstimate>elapsed&&r.firstEstimate>r.firstBase&&done){
    base=r.firstEstimate;adjust=false;
    r.hint='沿用首次校准结果';
  }else if(!(base>elapsed)&&overdue&&done&&r.lastActive>r.firstEstimate){
    // Anchor extrapolation to a new event, never to a ticking wall clock.
    base=r.lastActive*steps.length/done;
    r.hint='按最近活动与已完成步骤重估';
  }
  const values=adjust?similar.map(t=>t[2]/t[3]):longer;
  const n=values.length,center=n?xiEtaMedian(values):1;
  const variation=values.map(v=>Math.abs(v/center-1));
  const spread=n?xiEtaMedian(variation):1;
  const reliable=n>=8&&spread<=.15&&(!adjust||center>=.65&&center<=1.6)&&variation.filter(v=>v<=.3).length>=.75*n;
  r.confidence='数据不足';
  r.reference=n?'参考 '+n+' 次相似任务':'暂无相似记录';
  if(!(base>elapsed&&base<=86400000)){
    r.estimate=0;r.leftText='待估算';r.extra='';
    if(overdue)r.extra='已超出首次预计，等待新进展';
    return r;
  }
  const factor=adjust&&n>=3?(Math.min(1.6,Math.max(.65,center))-1)*
    Math.min(.85,n/(n+3))*Math.max(0,1-spread):0;
  const rawLeft=base-elapsed;
  const change=Math.max(-.5*rawLeft,Math.min(.8*rawLeft,base*factor));
  const total=adjust&&r.firstBase===Math.round(base)&&r.firstEstimate>elapsed?
    r.firstEstimate:Math.min(86400000,Math.round(base+change));
  if(total<=elapsed){r.estimate=0;r.leftText='待估算';r.extra='';return r}
  r.baseEstimate=Math.round(base);r.estimate=total;
  if(!r.firstEstimate){r.firstEstimate=total;r.firstBase=r.baseEstimate}
  const high=reliable&&!overdue;
  if(n>=3)r.confidence=high?'较高':'一般';
  const width=n<3 ? .48 : Math.min(.75,Math.max(high ? .18 : overdue ? .4 : .32,spread*1.5));
  r.range=xiEtaRange(total-elapsed,width,now);
  r.leftText='约 '+r.range.text;
  r.extra=overdue?'超出首次预计，已重新估算':Math.abs(change)>=1000?'已按历史用时校准':'预计共 '+xiTreeDuration(total,true);
  return r;
}

const xiEtaCss=`
.eta-stats{background:#f8f5ff;border:1px solid #e6dff5;border-radius:12px;margin:0 0 10px;color:#453360;
 font-size:12px;line-height:1.55;overflow-wrap:anywhere;font-variant-numeric:tabular-nums}
.eta-stats summary{cursor:pointer;display:flex;align-items:center;flex-wrap:wrap;gap:3px 7px;
 padding:8px 10px;font-weight:600;color:#583c8e;list-style:none;border-radius:11px}
.eta-stats summary:hover,.eta-stats summary:focus-visible{background:#efe7fc}
.eta-stats summary:before{content:"";width:5px;height:5px;border-right:1.5px solid;border-bottom:1.5px solid;
 transform:rotate(-45deg);margin-right:2px}
.eta-stats[open] summary:before{transform:rotate(45deg)}
.eta-stats summary span{margin-left:auto;font-size:11px;color:#72559f}
.eta-body{padding:0 10px 10px}
.eta-chips,.tt-forecast{display:flex;flex-wrap:wrap;gap:4px 9px;justify-content:space-between}
.eta-chips{border-top:1px solid #e7dff5;padding-top:8px;font-size:11.5px}
.eta-days{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:2px;margin:9px 0;
 background:white;padding:7px 3px;border-radius:9px;color:#675a7a;text-align:center;font-size:10.5px}
.eta-days i{display:flex;align-items:end;justify-content:center;height:38px;max-width:11px;margin:4px auto;border-radius:4px;background:#efe9fa}
.eta-days b{display:block;background:#8760ca;border-radius:4px;width:100%}
.eta-foot{margin-top:6px;color:#6b5f80;font-size:11px}
.tt-forecast{align-items:center;margin:7px 1px 0;gap:3px 7px;color:#64517f;font-size:11.5px}
.tt-forecast strong{flex-basis:100%;font-size:12px;color:#563890;font-weight:600}
.tt-forecast span:first-of-type{font-weight:600}
.tt-forecast[data-high] span:first-of-type,.tb-confidence[data-high]{color:#197552}
.tt-row>div:last-child{flex:1.37}
.tt-row b{font-size:14px}
@container tree (width < 215px){.tt-row b{font-size:12px}}
@media(pointer:coarse){.eta-stats summary{min-height:40px}}
`;
function xiEtaStats(page){
  const box=el('details','eta-stats','',page);
  page.prepend(box);
  const summary=el('summary','','近 7 天估时表现',box);
  const rate=el('span','','',summary),body=el('div','eta-body','',box);
  let painted='';
  function render(stats){
    const sig=JSON.stringify(stats||null);
    if(sig===painted)return;
    painted=sig;body.replaceChildren();
    const total=stats?.total||0;
    rate.textContent=total?'命中率 '+Math.round(100*stats.hits/total)+'%':stats?'暂无样本':'暂不可用';
    if(total){
      const chips=el('div','eta-chips','',body);
      el('strong','','命中 '+stats.hits+' / '+total+' 次',chips);
      el('span','','误差中位数 '+xiTreeDuration(stats.median),chips);
      const chart=el('div','eta-days','',body);
      for(const d of stats.days){
        const value=d.total?Math.round(100*d.hits/d.total):0;
        const dt=new Date(d.start),label=(dt.getMonth()+1)+'/'+dt.getDate();
        const col=el('div','',d.total?value+'%':'—',chart);
        col.title=label+' · '+(d.total?'命中 '+d.hits+' / '+d.total+' 次':'暂无样本');
        const bar=el('i','','',col);
        el('b','','',bar).style.height=value+'%';
        el('span','',label,col);
      }
      el('div','','低估 '+stats.short+' 次 · 高估 '+stats.long+' 次',body);
    }else el('div','',stats?'有首次预计和完整用时的任务完成后，这里会显示命中率。':'暂时无法读取本机记录，重新展开可重试。',body);
    el('div','eta-foot','按本机近 7 天的已完成任务统计。首次预计与实际用时相差不超过 20% 算命中，实际用时扣除等待确认的时间。',body);
  }
  return {box,render};
}
function xiEtaModel(ctx,ui,tasks,current,refresh){
  const stats=xiEtaStats(ui.pages.tasks),firsts=new Map();
  let model=null,signature='',next=0,busy=false,disposed=false,revision=0;
  function invalidate(){revision++}
  ui.etaChanged=invalidate;
  stats.box.ontoggle=()=>{if(stats.box.open){invalidate();refresh()}};
  async function query(ids,sig,focus){
    busy=true;
    try{
      const result=await ctx.backend.call('background',{ids,inbox:{op:'calibration',focus}},{timeout:5000});
      if(disposed)return;
      model=Array.isArray(result?.stats?.days)&&result.peers&&!result.broken?result:null;
    }catch{model=null}
    finally{
      busy=false;
      if(!disposed){
        signature=sig;next=Date.now()+(model?15000:30000);
        stats.render(model?.stats);
        refresh();
      }
    }
  }
  function tick(now,visible,focus){
    if(disposed||busy||!ctx.backend?.call)return;
    const active=[];
    for(const [id,t] of tasks)if(t.state==='working'||t.state==='waiting')active.push(id);
    if(!active.length&&!visible)return;
    const ids=[...new Set([focus,current(),...active].filter(id=>id&&/^[-\w]{1,100}$/.test(id)))].slice(0,32);
    const sig=[day(new Date(now)),revision,focus,...ids].join('|');
    if(sig!==signature||now>=next&&(!model||visible&&stats.box.open))void query(ids,sig,focus);
  }
  function saved(id,start){
    const item=model?.peers[id]?.active;
    return item&&item.start===start?{...item,at:model.at}:null;
  }
  function apply(id,r,now){
    if(!r?.live)return r;
    if(!r.data)return r.estimate?xiEtaForecast(r,[],null,now):r;
    const prior=saved(id,r.start);
    const first=prior?.estimate?prior:firsts.get(id);
    if(!r.pending&&ui.monitorDetail?.(id,now)?.kind==='stall'){
      r.estimate=0;r.leftText='已暂停';r.extra='';r.hint='有新活动后继续估时';return r;
    }
    // Wait for the initial local lookup before committing a first prediction.
    if(!r.pending&&busy&&!model?.peers[id]&&!first?.estimate){
      r.estimate=0;r.leftText='估算中';r.extra='';return r;
    }
    xiEtaForecast(r,model?.peers[id]?.samples||[],first,now);
    if(r.firstEstimate){
      if(firsts.size>=48&&!firsts.has(id))firsts.delete(firsts.keys().next().value);
      firsts.set(id,{start:r.start,estimate:r.firstEstimate,base:r.firstBase});
    }
    return r;
  }
  return {apply,saved,tick,history:id=>model?.peers[id]?.timings,dispose(){
    disposed=true;stats.box.ontoggle=ui.etaChanged=null;firsts.clear();
  }};
}
