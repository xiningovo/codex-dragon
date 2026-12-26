// All dates are local calendar dates. Advance the calendar, not a fixed
// 24-hour interval: the user may be scheduling across a clock change.
function xiTodayDate(now,offset=0){
  const d=new Date(now);
  d.setHours(12,0,0,0);
  d.setDate(d.getDate()+offset);
  return Number.isFinite(+d)?day(d):'';
}
function xiTodayDue(task){
  if(!/^\d{4}-\d\d-\d\d$/.test(task.date)||!/^([01]\d|2[0-3]):[0-5]\d$/.test(task.time))return 0;
  const d=new Date(task.date+'T'+task.time+':00');
  // Reject rolled-over dates and local clock times which never occurred.
  return day(d)===task.date&&d.toTimeString().slice(0,5)===task.time?+d:0;
}

// Keep the same seven action categories and order as worker.py _step_kind.
// Ambiguous tasks and filenames have no automatic estimate.
const xiTodayActions=[
  ['a',/^(?:分析|梳理|评估|审查|调研|(?:analyse|analyze|review|assess|investigate)\b)/i],
  ['s',/^(?:搜索|检索|查找|查阅|搜集|收集资料|(?:search|find|lookup|look up|gather)\b)/i],
  ['t',/^(?:(?:执行|运行|编写|补充|添加)?(?:单元|集成|回归|自动化)?测试|验证|校验|复测|(?:test|verify|validate|retest|(?:run|write|add) (?:unit |integration |regression )?tests?)\b)/i],
  ['b',/^(?:构建|打包|编译|(?:build|package|bundle|compile)\b)/i],
  ['d',/^(?:(?:编写|撰写|更新|补充|修改|整理|完善|写)?(?:文档|说明书|使用说明|README\b)|(?:document|(?:write|update|edit) (?:the )?(?:docs?|documentation|readme))\b)/i],
  ['r',/^(?:发布|部署|上线|(?:publish|deploy|release)\b)/i],
  ['c',/^(?:编写|修改|实现|修复|重构|开发|调整|优化|编辑|新增|添加|(?:write|edit|change|fix|refactor|implement|develop|modify|optimize|add)\b)/i]
];
function xiTodayKind(name){
  if(typeof name!=='string'||!name||name.length>256)return '';
  let kind='';
  for(const part of name.trim().split(/并且|然后|[与和并及、，,；;＋+&]|\band\b|\s+\/\s+/i)){
    const action=part.trim();
    const hit=xiTodayActions.find(([,pattern])=>{
      const verb=action.match(pattern)?.[0];
      return verb&&!/[.\/\\_]/.test(action.charAt(verb.length));
    });
    if(!hit||kind&&kind!==hit[0])return '';
    kind=hit[0];
  }
  return kind;
}

function xiTodayRefs(history,now){
  if(!Array.isArray(history))return new Map();
  const cutoff=new Date(now);
  cutoff.setHours(0,0,0,0);cutoff.setDate(cutoff.getDate()-6);
  const turns=new Map(),identified=new Set();
  // Inbox entries have thread IDs. A second copy from the time tree may
  // omit that field. Prefer identified entries if a timestamp is shared.
  for(const t of history){
    if(!t||t.state!=='complete'||t.approx||t.wait||
       !Number.isSafeInteger(t.start)||!Number.isSafeInteger(t.end)||t.start<=0||
       t.end<=t.start||t.end<+cutoff||t.end>now||
       !/^[cap]{1,100}$/.test(t.steps)||typeof t.steps!=='string'||
       typeof t.stepKinds!=='string'||t.stepKinds.length!==t.steps.length||!/^[asctbdru]+$/.test(t.stepKinds)||
       !Array.isArray(t.planMarks)||!t.planMarks.length||t.planMarks.length>256||
       !t.planMarks.every((m,i)=>Array.isArray(m)&&Number.isSafeInteger(m[0])&&m[0]>=t.start&&m[0]<=t.end&&
         (!i||m[0]>=t.planMarks[i-1][0])&&typeof m[1]==='string'&&/^[cap]{1,100}$/.test(m[1]))||
       !Number.isSafeInteger(t.paused??0)||(t.paused??0)<0||
       t.periods!=null&&(!Array.isArray(t.periods)||t.periods.length>128||
         !t.periods.every(m=>Array.isArray(m)&&Number.isSafeInteger(m[0])&&Number.isSafeInteger(m[1])&&
           m[0]>=t.start&&m[1]>m[0]&&m[1]<=t.end)))continue;
    const id=typeof t.id==='string'?t.id:'';
    if(id){
      identified.add(t.start);
      turns.delete('/'+t.start);
    }else if(identified.has(t.start))continue;
    turns.set(id+'/'+t.start,t);
  }
  // The tree measures only exclusive active intervals, deducts waits, and
  // takes one median per category per turn, then a median across >=3 turns.
  return xiStepReference([...turns.values()],now);
}
function xiTodayEstimate(task,refs){
  if(Number.isInteger(task.minutes)&&task.minutes>0&&task.minutes<=1440)
    return {ms:task.minutes*60000,count:0,kind:''};
  const kind=xiTodayKind(task.name);
  const ref=kind&&refs?.get(kind);
  if(ref&&ref.count>=3&&ref.median>=1000&&ref.median<=86400000)
    return {ms:Math.round(ref.median),count:ref.count,kind:xiStepNames[kind]};
  return {ms:0,count:0,kind:''};
}
function xiTodaySpent(task,now){
  const spent=Number.isSafeInteger(task.spent)&&task.spent>0?task.spent:0;
  if(task.doneAt||!Number.isSafeInteger(task.started)||task.started<=0||!Number.isSafeInteger(now))return spent;
  return spent+Math.max(0,now-task.started);
}
function xiTodayOrder(a,b){
  const rank=p=>p==='high'?0:p==='normal'?1:2;
  return Number(!!a.doneAt)-Number(!!b.doneAt)||rank(a.priority)-rank(b.priority)||
    a.date.localeCompare(b.date)||(a.time||'24:00').localeCompare(b.time||'24:00')||
    a.created-b.created;
}
function xiTodayView(rows,tab,now,refs){
  const today=xiTodayDate(now),yesterday=xiTodayDate(now,-1);
  const target=tab==='tomorrow'?xiTodayDate(now,1):today;
  const late=rows.filter(t=>{
    if(t.doneAt)return false;
    const due=xiTodayDue(t);
    return t.date<today||due>0&&due<now;
  });
  const carry=rows.filter(t=>!t.doneAt&&t.date===yesterday).sort(xiTodayOrder);
  const items=(tab==='all'?rows.slice():tab==='late'?late:rows.filter(t=>t.date===target)).sort(xiTodayOrder);
  let done=0,actual=0,left=0,unknown=0;
  for(const t of items){
    const spent=xiTodaySpent(t,now);
    actual+=spent;
    if(t.doneAt){done++;continue}
    const {ms}=xiTodayEstimate(t,refs);
    if(ms>spent)left+=ms-spent;
    else unknown++;
  }
  const total=items.length;
  return {items,done,total,percent:total?Math.round(done*100/total):null,pending:total-done,
    actual,left,unknown,next:items.find(t=>!t.doneAt)||null,carry,overdue:late.length};
}
function xiTodayReminder(rows,now){
  let first=null,soonest=Infinity;
  for(const task of rows){
    if(task.doneAt||!task.time)continue;
    const due=xiTodayDue(task);
    if(!due||task.notified===due||due-now>600000||now-due>900000)continue;
    if(due<soonest||due===soonest&&xiTodayOrder(task,first)<0){first=task;soonest=due}
  }
  return first;
}
