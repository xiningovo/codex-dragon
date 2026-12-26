// An interval belongs to a step only while that step alone was marked active.
// A count change cannot tell us which intermediate steps ran or for how long.
const xiStepNames={a:'分析',s:'检索',c:'编写修改',t:'测试验证',b:'构建打包',d:'整理文档',r:'发布部署'};
function xiStepMerge(earlier,later){
  if(!earlier?.length||!later?.length)return later||earlier||[];
  const prefix=earlier.filter(([at])=>at<later[0][0]);
  if(prefix.at(-1)?.[1]===later[0][1])later=later.slice(1);
  return [...prefix,...later].slice(-256);
}
function xiStepMeasure(task){
  const {start,end,steps='',planMarks=[],stepKinds=''}=task;
  const span=Math.max(0,end-start);
  const waits=[];
  for(const [a,b] of [...(task.periods||[])].sort((x,y)=>x[0]-y[0])){
    const left=Math.max(a,start),right=Math.min(end,b||end);
    if(!(right>left))continue;
    const last=waits.at(-1);
    if(last&&last[1]>=left)last[1]=Math.max(last[1],right);
    else waits.push([left,right]);
  }
  const known=waits.reduce((sum,[a,b])=>sum+b-a,0);
  // Timestamps collected on either side of the bridge may differ slightly.
  const paused=known&&Math.abs(known-task.paused)<1000?known:Math.min(span,Math.max(known,task.paused||0));
  const active=span-paused;
  const rows=Array.from(steps,(state,i)=>({
    number:i+1,kind:stepKinds[i]||'u',state,ms:0,timed:false,overlap:false
  }));
  const result={span,paused,active,rows,other:active};
  if(!steps||!planMarks.length||task.approx||paused>known||planMarks.at(-1)[1]!==steps)return result;
  // Plan edits can invalidate earlier indices even when the step count is unchanged.
  let from=planMarks.length-1;
  while(from>0){
    const [at,prev]=planMarks[from-1],[nextAt,next]=planMarks[from];
    if(at<start||at>nextAt||prev.length!==steps.length||
       rows.some((_,i)=>prev[i]==='c'&&next[i]!=='c'))break;
    from--;
  }
  for(let n=from;n<planMarks.length;n++){
    const [at,status]=planMarks[n],until=planMarks[n+1]?.[0]??end;
    if(at<start||until>end||until<=at)continue;
    const index=status.indexOf('a');
    if(index<0)continue;
    if(index!==status.lastIndexOf('a')){
      for(const [i,row] of rows.entries())if(status[i]==='a')row.overlap=true;
      continue;
    }
    const row=rows[index];
    const idle=waits.reduce((sum,[a,b])=>sum+Math.max(0,Math.min(b,until)-Math.max(a,at)),0);
    row.ms+=until-at-idle;
    row.timed=true;
  }
  for(const row of rows){
    if(row.overlap)row.timed=false;
    if(!row.timed)continue;
    result.other-=row.ms;
    row.pct=active?Math.round(100*row.ms/active):0;
  }
  return result;
}
// One median per completed turn prevents a long checklist from dominating.
// The caller passes only the history for this conversation.
function xiStepReference(history,start){
  const samples=new Map();
  for(const past of history.filter(t=>t.state==='complete'&&!t.approx&&t.end&&t.end<=start&&t.start<start)
    .sort((a,b)=>b.end-a.end).slice(0,32)){
    const turn=new Map();
    for(const row of xiStepMeasure(past).rows){
      if(row.state!=='c'||!row.timed||row.ms<1000||!xiStepNames[row.kind])continue;
      if(!turn.has(row.kind))turn.set(row.kind,[]);
      turn.get(row.kind).push(row.ms);
    }
    for(const [kind,times] of turn){
      if(!samples.has(kind))samples.set(kind,[]);
      samples.get(kind).push(xiEtaMedian(times));
    }
  }
  const refs=new Map();
  for(const [kind,times] of samples){
    if(times.length>=3)refs.set(kind,{median:xiEtaMedian(times),count:times.length});
  }
  return refs;
}
function xiStepReport(task,refs){
  const data=xiStepMeasure(task);
  for(const row of data.rows){
    const ref=refs.get(row.kind);
    if(!ref||!row.timed||row.ms<ref.median*1.5||row.ms-ref.median<30000)continue;
    row.slow=ref;
  }
  data.ranked=data.rows.slice().sort((a,b)=>Number(b.timed)-Number(a.timed)||
    (a.timed?b.ms-a.ms:0)||a.number-b.number);
  return data;
}
function xiStepSnapshot(reading,saved){
  const {start,end,steps,planMarks,stepKinds,windows,elapsed,state,observed}=reading;
  const periods=[...(saved?.periods||[]),...windows];
  if(saved?.wait&&state==='waiting')periods.push([saved.wait,0]);
  const same=saved?.steps===steps;
  return {start,end,steps,state,approx:observed,periods,
    paused:Math.max(end-start-elapsed,saved?.paused||0),
    planMarks:xiStepMerge(saved?.planMarks,planMarks),
    stepKinds:stepKinds|| (same?saved.stepKinds:'')};
}

const xiStepCss=`
.sa-box{container:step / inline-size;color:#45355f;margin-top:10px;padding:9px 0 7px;
 border-block:1px solid #e9e1f7;font-size:12px;line-height:1.5;font-variant-numeric:tabular-nums;overflow-wrap:anywhere}
.sa-top,.sa-totals,.sa-banner,.sa-name{display:flex;align-items:center;gap:5px}
.sa-top,.sa-totals,.sa-banner{justify-content:space-between;flex-wrap:wrap}
.sa-top strong{font-size:13px;color:#3c2b55;font-weight:650}
.sa-box .sa-rank,.sa-box .sa-more{display:flex;align-items:center;gap:4px;color:#624095;background:#f2ecfc;
 border-radius:7px;font-size:11.5px;line-height:1.3;min-height:26px;padding:4px 8px;touch-action:manipulation;font-weight:600}
.sa-rank:before{content:'↓';font-size:13px}
.sa-rank[aria-pressed=true]:before{content:'↶'}
.sa-box .sa-rank:is(:hover,:focus-visible),.sa-box .sa-more:is(:hover,:focus-visible){background:#e7dafc;color:#522998}
.sa-totals{gap:3px 8px;color:#706184;margin:6px 0;font-size:11px}
.sa-totals b{display:block;color:#433259;font-size:12px;font-weight:650}
.sa-banner{background:#f3eefc;color:#604197;gap:3px 6px;padding:6px 8px;margin-top:9px;
 border-radius:8px;font-weight:600;font-size:11.5px}
.sa-banner b{font-weight:650}
.sa-rows{margin:7px 0 0;padding:0;list-style:none}
.sa-row{display:grid;align-items:center;grid-template-columns:minmax(84px,auto) minmax(14px,1fr) 57px 31px;
 gap:3px 6px;min-height:28px;padding:4px 1px;font-size:11.5px}
.sa-name{font-weight:550;line-height:1.35}
.sa-name i{display:inline-flex;align-items:center;justify-content:center;min-width:17px;height:17px;
 border-radius:5px;background:#eeebf7;color:#624a89;font-style:normal;font-size:10.5px;font-weight:650}
.sa-meter{display:block;height:6px;border-radius:5px;background:#eee8f8}
.sa-meter i{display:block;height:100%;border-radius:inherit;background:#8f6ad5}
.sa-time,.sa-pct{text-align:right;white-space:nowrap}
.sa-time{font-weight:600}
.sa-pct,.sa-unknown,.sa-foot{font-size:11px;color:#756989}
.sa-unknown{grid-column:2/-1;text-align:right}
.sa-row[data-active] .sa-name i{background:#7052bf;color:white}
.sa-row[data-active] .sa-name:after{content:'';width:5px;height:5px;border-radius:50%;background:#7052bf}
.sa-row[data-slow]{background:#fff3e3;color:#914900;border-radius:7px;padding:6px 5px}
.sa-row[data-slow] .sa-name i{background:#f7d5a9;color:#753806}
.sa-row[data-slow] .sa-meter{background:#f5dbbb}
.sa-row[data-slow] .sa-meter i,.sa-row[data-slow] .sa-name:after{background:#db7c17}
.sa-row[data-slow] .sa-pct{color:#914900}
.sa-detail{grid-column:1/-1;font-size:11px}
.sa-foot{margin:5px 0 0;line-height:1.55}
.sa-box .sa-more{justify-content:center;width:100%;margin-top:5px;background:transparent}
@container step (width < 231px){
 .sa-row{grid-template-columns:minmax(0,1fr) auto auto;gap:4px 8px;padding-block:6px}
 .sa-meter{grid-area:2/1/3/-1;height:4px}
 .sa-pct{min-width:27px}
 .sa-totals{font-size:10.5px;gap:3px}
 .sa-totals b{font-size:11px}
}
@media(pointer:coarse){.sa-box .sa-rank,.sa-box .sa-more{min-height:36px}}
`;
function xiStepPanel(parent,mode={}){
  const box=el('section','sa-box','',parent);
  box.hidden=true;box.setAttribute('aria-label','任务耗时分析');
  const head=el('div','sa-top','',box),title=el('strong','','',head);
  const rank=el('button','sa-rank','按耗时排序',head);rank.type='button';
  const totals=el('div','sa-totals','',box);
  const metric=label=>el('b','','',el('span','',label,totals));
  const span=metric('总用时'),active=metric('运行用时'),paused=metric('等待确认');
  const banner=el('div','sa-banner','',box);
  const hero=el('span','','',banner),share=el('b','','',banner);
  const list=el('ol','sa-rows','',box);
  const more=el('button','sa-more','',box);more.type='button';
  const foot=el('div','sa-foot','',box);
  let data,task,seen,refs,last='';
  const duration=ms=>ms>0&&ms<1000?'不足1秒':xiTreeDuration(ms);
  function label(row){
    const name=xiStepNames[row.kind];
    if(!name)return '第 '+row.number+' 步';
    return data.rows.some(r=>r!==row&&r.kind===row.kind)?'第 '+row.number+' 步 '+name:name;
  }
  function render(){
    const sorted=mode.ranked?data.ranked:data.rows;
    const best=data.ranked[0];
    const live=['working','waiting'].includes(task.state);
    title.textContent=task.approx?'观察时段用时':live?'分步耗时':task.state==='complete'?'任务复盘':'停止前耗时';
    const canRank=data.rows.filter(r=>r.timed).length>=2;
    rank.hidden=!canRank;
    rank.textContent=mode.ranked?'恢复步骤顺序':'按耗时排序';
    rank.setAttribute('aria-pressed',String(!!mode.ranked));
    span.textContent=duration(data.span);active.textContent=duration(data.active);paused.textContent=duration(data.paused);
    banner.hidden=!best?.timed||!best.ms;
    if(!banner.hidden){
      hero.textContent=(live?'目前最耗时':'最耗时')+' · '+label(best);
      share.textContent=duration(best.ms)+' · '+best.pct+'%';
    }
    const visible=mode.expanded||sorted.length<=5?sorted:sorted.slice(0,5);
    const current=sorted.find(row=>row.state==='a');
    if(!mode.expanded&&!mode.ranked&&current&&!visible.includes(current))visible[4]=current;
    const sig=JSON.stringify([task.state,task.approx,sorted.length,duration(data.other),mode.expanded,mode.ranked,
      visible.map(r=>[r.number,r.state,r.kind,r.timed?duration(r.ms):'',r.pct,r.slow,r.overlap])]);
    if(last===sig)return;
    last=sig;list.replaceChildren();
    for(const row of visible){
      const item=el('li','sa-row','',list);
      const name=el('span','sa-name','',item);
      const running=live&&row.state==='a';
      item.toggleAttribute('data-active',running);
      item.setAttribute('value',String(row.number));
      el('i','',String(row.number),name);
      el('span','',xiStepNames[row.kind]||(row.state==='c'?'已完成':running?'当前步骤':'计划步骤'),name);
      if(!row.timed){
        const text=row.state==='p'?'未开始':row.overlap?'并行 · 未单独计时':'未单独计时';
        el('span','sa-unknown',text,item);continue;
      }
      const bar=el('span','sa-meter','',item);
      el('i','','',bar).style.width=row.pct+'%';
      el('span','sa-time',duration(row.ms),item);
      const pct=el('span','sa-pct',row.pct+'%',item);
      pct.title='占运行用时的比例';
      if(row.slow){
        item.setAttribute('data-slow','');
        const detail=el('span','sa-detail',(running?task.state==='waiting'?'偏慢，已暂停':'当前步骤偏慢':'耗时偏长')+' · 同类中位数 '+
          duration(row.slow.median)+'（'+row.slow.count+' 轮）',item);
        detail.title='近 7 天同一对话中同类步骤的用时对比';
      }else if(running)el('span','sa-detail',task.state==='waiting'?'等待确认 · 计时暂停':'正在执行',item);
    }
    more.hidden=sorted.length<=5;
    more.textContent=mode.expanded?'收起步骤':'查看全部 '+sorted.length+' 步';
    more.setAttribute('aria-expanded',String(!!mode.expanded));
    foot.textContent=task.approx?'本轮起点不完整，仅显示观察到的用时。':!best?.timed?'缺少可单独计时的步骤记录。':
      data.other>=1000?'另有 '+duration(data.other)+' 未归入单个步骤。':'占比按扣除等待后的运行用时计算。';
  }
  rank.onclick=()=>{mode.ranked=!mode.ranked;render()};
  more.onclick=()=>{mode.expanded=!mode.expanded;render()};
  return {show(id,value,history){
    box.hidden=!value||!value.steps&&!value.paused&&value.state!=='complete';
    if(box.hidden)return;
    task=value;
    const key=id+'/'+task.start;
    if(mode.key!==key||seen!==history||!refs){
      if(mode.key!==key){mode.key=key;mode.ranked=mode.expanded=false}
      refs=xiStepReference(history||[],task.start);
      seen=history;last='';
    }
    data=xiStepReport(task,refs);
    render();
  }};
}
