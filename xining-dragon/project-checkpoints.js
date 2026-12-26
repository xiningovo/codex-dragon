const xiCheckpointCss=`
.pw-panel .ps-tabs{grid-template-columns:repeat(4,minmax(0,1fr)) 26px}
.pw-panel .ps-tabs button{padding-inline:1px}
.pw-panel .ps-tabs .ps-checkpoints{white-space:normal}
.pw-panel .pc-head{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;
 gap:2px 5px;font-size:11px;color:var(--cn-dim);margin:2px 0;padding-left:3px}
.pw-panel .pc-head strong{display:inline;font-size:12px;line-height:1.5;color:#534265;font-weight:650}
.pc-stamp{display:flex;flex:1;min-width:0;align-items:baseline;gap:1px 6px;flex-wrap:wrap}
.pc-stamp time{white-space:nowrap}
.pc-stamp span{font-size:10.5px;color:#6a558c;overflow-wrap:anywhere}
.pw-tasks:has(.pc-resume) .ps-step{padding-block:3px}
.pw-panel .pc-history,.pw-panel .pc-back,.pw-panel .pc-origin{font-size:11.5px;min-height:26px;padding:3px 5px;gap:3px}
.pw-panel .pc-resume{display:flex;align-items:center;justify-content:space-between;gap:4px 7px;flex-wrap:wrap;
 margin:1px 0 5px;border-radius:9px;background:#f3effd;padding:5px 6px 5px 9px;color:#4f357c}
.pc-resume .pc-next{flex:1 1 104px;min-width:0;font-weight:600;overflow-wrap:anywhere;line-height:1.5}
.pc-next span{font-weight:500;color:#76539f;margin-right:6px;font-size:11px}
.pw-panel .pc-origin{background:white;flex:none;margin-left:auto;padding-inline:7px}
.pw-panel .pc-option{display:grid;grid-template-columns:minmax(0,1fr) auto;width:100%;text-align:left;
 padding:7px 8px;margin-bottom:3px;gap:3px 8px;border:1px solid #eee8f7;color:#493765;border-radius:10px}
.pw-panel .pc-option[aria-current=true]{border-color:#cdb9ef;background:#f5f0ff}
.pc-option .pc-name{overflow-wrap:anywhere;line-height:1.5}
.pc-option .pc-value{color:#69439f;font-weight:650;align-self:start}
.pc-option[data-done] .pc-value{color:#237657}
.pc-option .pw-small{grid-column:1/-1;line-height:1.4}
.pw-tasks .pc-head .pc-history svg{width:13px}
@container workbench (width < 262px){
 .pw-panel .ps-tabs{grid-template-columns:repeat(4,minmax(0,1fr)) 23px;gap:1px}
 .pw-panel .ps-tabs button{font-size:11px;padding-inline:0}
 .pw-panel .pc-head{gap:1px 3px;padding-left:1px}
 .pc-stamp{column-gap:4px}
 .pc-resume .pc-next{font-size:11.5px}
}
@container workbench (width < 232px){
 .pw-panel .ps-tabs{grid-template-columns:repeat(2,minmax(0,1fr)) 25px}
 .pw-panel .ps-tabs .ps-refresh{grid-column:3;grid-row:1 / 3}
}
@media(pointer:coarse){
 .pw-panel .pc-head button,.pw-panel .pc-origin{min-height:36px}
}
`;

// Derive steps from the same project-scoped log read as the live plan. Only
// remember the observed version for a turn, never a second copy of its text.
function xiCheckpointId(point){return point.thread+'/'+point.start}
function xiCheckpointNext(point){
  return point?.plan.find(t=>t.state==='doing')||point?.plan.find(t=>t.state==='todo');
}
function xiCheckpointRead(raw,parse){
  if(!Array.isArray(raw))return [];
  const list=[],seen=new Set();
  for(const item of raw.slice(0,12)){
    if(!item||typeof item.thread!=='string'||!/^[-a-zA-Z0-9_]{1,100}$/.test(item.thread)||
      !Number.isSafeInteger(item.start)||!Number.isSafeInteger(item.at)||item.start<=0||
      item.at<item.start||item.at>8640000000000000||!Array.isArray(item.plan))continue;
    const id=xiCheckpointId(item);
    if(seen.has(id))continue;
    const plan=parse(item.plan);
    if(!plan.length)continue;
    seen.add(id);
    list.push({thread:item.thread,start:item.start,at:item.at,plan});
  }
  return list.sort((a,b)=>b.start-a.start||b.at-a.at);
}
function xiCheckpointMarks(p){
  return Array.isArray(p.checkpointVersions)?p.checkpointVersions.slice(0,12).filter(m=>
    typeof m?.key==='string'&&/^[-\w]{1,100}\/\d{1,16}$/.test(m.key)&&
    Number.isSafeInteger(m.at)&&typeof m.version==='string'&&/^v?\d[\w.+-]{0,63}$/i.test(m.version)):[];
}
function xiCheckpointObserve(p,report,version){
  const point=report.checkpoints[0];
  if(!point||point.at!==report.planAt||!report.plan.length||typeof version!=='string'||
     !/^v?\d[\w.+-]{0,63}$/i.test(version)||JSON.stringify(point.plan)!==JSON.stringify(report.plan))return p;
  const marks=xiCheckpointMarks(p),key=xiCheckpointId(point);
  // A later release without further plan updates must not rewrite the
  // historical version that was observed when this step was first shown.
  if(marks.some(m=>m.key===key&&m.at>=point.at))return p;
  const mark={key,at:point.at,version};
  return {...p,checkpointVersions:[mark,...marks.filter(m=>m.key!==key)].slice(0,12)};
}
function xiCheckpointVersion(p,point){
  return xiCheckpointMarks(p).find(m=>m.key===xiCheckpointId(point)&&m.at===point.at)?.version||'';
}
function xiCheckpointGoal(p,point,version,fmt){
  const next=xiCheckpointNext(point);
  return ['继续开发「'+p.name+'」', '所选断点 '+fmt(point.at)+(version?' · 记录时 '+version:''),
    next?'核对进度后，从「'+next.name+'」继续。':'所选断点的步骤均已完成。请先核对成果，再确认下一步。',
    p.memo?'项目备忘\n'+p.memo:''].filter(Boolean).join('\n');
}

// The picker and the checkpoint share the workbench's scroll area and footer.
// A chosen task is identified by its thread and start time, never by position.
function xiCheckpointPanel({box,book,points,selected,picking,choose,origin,icon,fmt,vLabel}){
  function control(parent,key,text,fn,glyph){
    const node=el('button','pc-'+key,text,parent);
    node.type='button';node.onclick=fn;
    if(glyph)icon(node,glyph,14);
    return node;
  }
  function observed(point){
    const v=xiCheckpointVersion(book,point);
    return v?'记录时 '+vLabel(v):'';
  }
  if(!points.length){
    el('div','ps-muted','暂无可恢复的断点。此目录有明确计划后，会在这里显示最近的任务。',box);
    return;
  }
  const head=el('div','pc-head','',box);
  if(picking){
    el('strong','','历史断点 · '+points.length,head);
    control(head,'back','返回详情',()=>choose(null,false),'back');
    for(const item of points){
      const next=xiCheckpointNext(item);
      const {done,percent}=xiProjectProgress(item.plan);
      const b=control(box,'option','',()=>choose(item,false));
      b.dataset.checkpoint=xiCheckpointId(item);
      if(selected===item)b.setAttribute('aria-current','true');
      b.toggleAttribute('data-done',!next);
      el('span','pc-name',next?.name||item.plan[0].name,b);
      el('span','pc-value',next?percent+'%':'已完成',b);
      el('span','pw-small',[fmt(item.at),done+'/'+item.plan.length+' 步',observed(item)].filter(Boolean).join(' · '),b);
    }
    return;
  }
  const info=el('div','pc-stamp','',head);
  el('strong','',!selected?'断点不可用':points[0]===selected?'上次开发':'历史进度',info);
  if(selected)el('time','',fmt(selected.at),info);
  const history=control(head,'history','切换断点',()=>choose(null,true),'history');
  history.setAttribute('aria-label','查看历史断点，共 '+points.length+' 条');
  if(!selected){
    el('div','ps-note','所选断点已不在最近的记录中。请选择其他断点。',box);return;
  }
  const resume=el('div','pc-resume','',box);
  const next=xiCheckpointNext(selected);
  const title=el('div','pc-next','',resume);
  if(next)el('span','','下一步',title);
  title.appendChild(document.createTextNode(next?.name||'这轮计划已全部完成'));
  control(resume,'origin','返回原对话',()=>origin(selected));
  if(observed(selected))el('span','',observed(selected),info);
}
