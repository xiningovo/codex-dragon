const xiQuotaResetCss=`
.dock .quota-detail[data-reset-view]{width:min(296px,calc(100vw - 24px));padding:11px 12px 10px;
  background:linear-gradient(160deg,#fff 12%,#fbf9ff);border:1px solid #cbbfec;border-radius:17px;
  display:flex;flex-direction:column;overflow:hidden;color-scheme:light;line-height:1.4;text-align:left;overflow-wrap:anywhere}
.quota-detail[data-reset-view]>.widgetrow:first-child{align-items:center;min-height:25px;flex:none}
.quota-detail[data-reset-view]>.quota-scroll{overflow:auto;overflow-anchor:none;overscroll-behavior:contain;
  margin-inline:-6px;padding-inline:6px;min-height:0;scrollbar-width:thin;scrollbar-color:#d5c7ee transparent}
.quota-detail[data-reset-view] .quota-email{font-size:13px;color:#523585;line-height:18px;margin:3px 0 8px}
.quota-detail[data-reset-view] .quota-block{padding:7px 9px;margin-top:5px;background:#f4f1fc;border:1px solid #ede7fa}
.quota-detail[data-reset-view] .quota-block[data-selected]{background:#f0eafd;border-color:#d7c8fa;box-shadow:none}
.quota-detail[data-reset-view] .quota-block .widgetrow{display:flex;align-items:center;justify-content:space-between;font-weight:600}
.quota-detail[data-reset-view] .quota-block .widgetrow b{font-size:14px}
.quota-detail[data-reset-view] .clock{margin:1px 0 3px;color:#584581}
.qr-panel{display:grid;gap:7px;margin-top:8px;font-size:11.5px;line-height:16px;color:#594b73;min-width:0}
.qr-panel>*{min-width:0}
.qr-panel.qr-gifts{margin-top:0;margin-bottom:7px}
.qr-panel button,.account-retry{border-radius:8px;background:#eee7fc;color:#624495;font-size:12px;
  min-height:31px;padding:4px 7px;font-weight:600;text-align:center}
.qr-panel button:hover:not(:disabled),.account-retry:hover:not(:disabled){background:#e4d8ff}
.qr-panel .qr-refresh,.qr-panel .qr-save{background:#7047c5;color:white}
.qr-panel button:is(.qr-refresh,.qr-save):hover:not(:disabled){background:#623ab4}
.qr-panel button:disabled{opacity:.58;cursor:default}
.qr-panel button:focus-visible,.qr-panel summary:focus-visible,.qr-panel input:focus-visible{
  outline:2px solid #9164cc;outline-offset:1px}
.qr-ticket{padding:8px 9px;border-radius:11px;color:#386457;background:#edf8f5;border:1px solid #d3ede5}
.qr-ticket[data-tone=soon]{background:#fff5e4;border-color:#f4d9ae;color:#915018}
.qr-ticket[data-tone=muted]{background:#f6f4fb;border-color:#e8e2f3;color:#716486}
.qr-ticket-label{display:flex;align-items:center;justify-content:space-between;gap:4px;flex-wrap:wrap}
.qr-ticket-caption{display:block;flex:1;min-width:0}
.qr-ticket-top b{font-size:13px}
.qr-ticket-note{display:block;margin-top:2px;line-height:16px;font-size:11px;font-weight:450}
.qr-panel details>summary{list-style:none;cursor:pointer;display:flex;align-items:center;justify-content:space-between;
  gap:6px;font-weight:600;font-size:12px;min-height:28px}
.qr-panel summary::-webkit-details-marker{display:none}
.qr-panel details>summary:after{content:"";width:5px;height:5px;margin-right:4px;flex:none;
  border:solid currentColor;border-width:0 1.5px 1.5px 0;transform:rotate(45deg)}
.qr-panel details[open]>summary:after{transform:rotate(225deg)}
.qr-panel .qr-fold{border-top:1px solid #e8e2f4;padding:3px 2px 0}
.qr-panel .qr-fold summary{color:#57437f}
.qr-ticket .qr-ticket-top{min-height:20px}
.qr-ticket-top b{margin-left:auto}
.qr-ticket div.qr-credit-list{display:grid;gap:3px;margin-top:6px;font-size:11px}
.qr-ticket div.qr-credit-list div{font-variant-numeric:tabular-nums}
.qr-actions{display:flex;gap:7px}
.qr-actions button{flex:1}
.qr-result{padding:5px 7px;border-radius:7px;background:#eee9fb;color:#654894;white-space:pre-line}
.qr-result:empty{display:none}
.qr-result:focus{outline:none}
.qr-result[data-error=true]{color:#a34449;background:#ffefed}
.qr-entry{display:grid;gap:1px;padding:6px 0;color:#453264}
.qr-entry+.qr-entry{border-top:1px solid #eee9f7}
.qr-entry small,.qr-help{font-size:11px;color:#756687;line-height:16px}
.qr-entry small{display:flex;justify-content:space-between;gap:5px}
.qr-setting{display:flex;gap:8px;align-items:center;min-height:30px;padding:3px 1px;font-size:12px}
.qr-setting input{accent-color:#714bbf;flex:none;width:15px;height:15px;margin:0}
.qr-setting:has(input:disabled){color:#867d97}
.qr-save{width:100%;margin-top:7px}
.qr-help{margin-bottom:3px}
.qr-cost{margin:-3px 0 0;text-align:center}
.account-retry{min-height:25px;align-self:stretch;margin:3px 0;color:#a33b46;background:#ffefed}
.account-row:not([data-folded]) .account-identity:has(.account-badge:not([hidden])):has(.account-credit:not([hidden])) .account-address{flex-basis:100%}
.account-row:not([data-folded]) .account-title:has(.account-credit:not([hidden])):before{align-self:flex-start;margin-top:6px}
.account-title .account-credit{padding:1px 5px;border-radius:6px;background:#ddf6ee;color:#226b58;
  font-weight:600;font-size:10.5px;line-height:16px;white-space:nowrap}
.account-title .account-credit[data-soon]{color:#985218;background:#ffefd4}
.account-row[data-folded] .account-identity:has(.account-credit:not([hidden])) .account-badge{display:none}
.account-row[data-folded] .account-credit{flex:none;max-width:48%;overflow:hidden;text-overflow:ellipsis}
@media(max-width:290px){
  .dock .quota-detail[data-reset-view]{padding-inline:8px}
  .qr-actions button,.qr-setting{font-size:11.5px}
  .qr-actions{gap:5px}
  .qr-actions button{padding-inline:4px}
}
@media(pointer:coarse){
  .qr-panel button,.account-retry{min-height:36px}
  .qr-panel details>summary,.qr-setting{min-height:34px}
  .quota-detail[data-reset-view] .widgetrow button{min-height:32px;min-width:32px}
}
`;

// Per-account reminders use confirmed snapshots. Only opaque deduplication keys go in page storage.
const xiResetPeriod=mins=>mins===300?'5 小时':'每周';
const xiResetKinds={early:'提前恢复',period:'按期恢复',gain:'额度回升',grant:'赠送次数增加'};
function xiResetDate(t){
  const date=new Date(t),year=date.getFullYear()===new Date().getFullYear()?undefined:'numeric';
  return date.toLocaleString('zh-CN',{year,month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
}
function xiResetExpiry(credits,now){
  const first=credits?.expires?.find(t=>Number.isSafeInteger(t)&&t>0);
  if(first)return {at:first,stamp:xiResetDate(first),past:now>=first};
  if(/^\d{4}-\d{2}-\d{2}$/.test(credits?.day)){
    const at=Date.parse(credits.day+'T00:00:00');
    if(Number.isFinite(at))return {at,stamp:credits.day,day:true,past:now>=Date.parse(credits.day+'T23:59:59.999')};
  }
  return null;
}
function xiResetCreditText(row,now){
  const c=row?.resetCredits;
  if(!Number.isInteger(c?.count)||c.count<0)return {value:'暂不可查',
    note:row?.source==='cc'?'CC Switch 未显示赠送次数':row?.checked?'本次查询未提供赠送次数':'刷新此账号以核对官方记录'};
  const expiry=xiResetExpiry(c,now),old=!!row.issue||expiry?.past;
  let note='';
  if(!c.count)note='上次查询时没有可用的赠送重置';
  else if(expiry?.past)note='已过上次记录的到期时间，请刷新确认';
  else if(expiry)note=(c.count>1?'最早 ':'')+expiry.stamp+' 到期';
  else if(c.noExpiry||c.expires?.length===c.count&&c.expires.every(t=>t===null))note='不会过期';
  else note='未返回到期明细';
  return {value:old?'待核实':c.count+' 次',badge:c.count?(old?'重置待核实':'重置 ×'+c.count):'',
    note:old?'上次 '+c.count+' 次 · '+note:note,soon:!!expiry&&!old&&expiry.at-now<=48*3600000};
}
function xiQuotaReminders(ctx,accounts,open){
  const pref='quota-reminders-v1';
  let local=[],next=0;
  function check(now){
    if(now<next&&next-now<=5000)return;
    next=now+5000;
    let stored;
    try{stored=ctx.storage?.get(pref)}catch{}
    const seen=new Set([...(Array.isArray(stored)?stored:[]),...local].filter(k=>typeof k==='string'&&k.length<100&&!k.includes('@')));
    let best;
    function offer(a,rank,token,label,body){
      const id=a.quota.key+'/'+token;
      if(seen.has(id)||best&&best.rank>=rank)return;
      best={a,rank,id,label,body};
    }
    for(const a of accounts()){
      const q=a.quota;
      if(!q||!q.key||q.hidden||q.resetOptions?.notify===false)continue;
      const credits=q.resetCredits,exp=xiResetExpiry(credits,now);
      if(!q.issue&&credits?.count>0&&exp&&!exp.past&&exp.at-now<=48*3600000){
        offer(a,4,'expiry/'+exp.at,'赠送重置即将到期','上次查询有 '+credits.count+' 次，最早 '+exp.stamp+' 到期。请在官方用量页确认。');
      }
      for(const event of q.resetLog||[]){
        if(!xiResetKinds[event.kind]||now<event.at||now-event.at>3600000||event.at!==q.checked||q.issue)continue;
        const old=event.before,newValue=event.after;
        offer(a,event.kind==='grant'?3:2,'change/'+event.at,xiResetKinds[event.kind],
          event.kind==='grant'?'可用次数从 '+old+' 增至 '+newValue+'。使用前请在官方用量页确认。':
          xiResetPeriod(event.minutes)+'剩余 '+old+'% → '+newValue+'%');
      }
      for(const w of a.windows||[]){
        if(!w.reset||![300,10080].includes(w.minutes))continue;
        const end=w.reset+(w.underMinute?0:(w.approx||0)*60000);
        if(now<end||now-end>3600000||q.checked>=end||q.resetOptions?.verify&&q.nextCheck<=now+5000&&!q.issue)continue;
        offer(a,1,'due/'+w.minutes+'/'+end,'额度周期预计结束',xiResetPeriod(w.minutes)+'额度已到预计重置时间，刷新后确认实际剩余。');
      }
    }
    if(!best)return;
    const {a,id,label,body}=best;
    seen.add(id);local=[...seen].slice(-192);
    try{ctx.storage?.set(pref,local)}catch{}
    // Always mask notification text, even while the full address is visible in the list.
    const email=a.quota.email||'',who=/^.+@.+$/.test(email)?email[0]+'***@'+email.split('@')[1][0]+'***':'当前账号';
    return {option:'quotaResets',label,text:who+' · '+body,key:'quota/'+id,
      reset:()=>open(a.quota.key)};
  }
  return check;
}

function xiQuotaResetDetail(quota,center){
  const panel=el('div','qr-panel','',quota);
  panel.hidden=true;
  const gifts=el('div','qr-panel qr-gifts','',quota);
  quota.querySelector('.quota-email').after(gifts);
  gifts.hidden=true;
  const ticket=el('details','qr-ticket','',gifts);
  const top=el('summary','qr-ticket-top','',ticket);
  const caption=el('span','qr-ticket-caption','',top);
  const label=el('span','qr-ticket-label','官方赠送重置',caption);
  const balance=el('b','qr-balance','',label);
  const note=el('span','qr-ticket-note','',caption);
  const info=el('div','qr-credit-list','',ticket);
  const actions=el('div','qr-actions','',panel);
  const cost=el('div','qr-help qr-cost','预热会消耗少量额度，冷却 10 分钟。',panel);
  const feedback=el('div','qr-result','',panel);
  feedback.setAttribute('role','status');feedback.tabIndex=-1;
  const log=el('details','qr-fold qr-log','',panel),head=el('summary','','重置记录',log);
  const history=el('div','qr-history','',log);
  const config=el('details','qr-fold qr-settings','',panel);
  const configLabel=el('summary','','提醒与自动核实',config);
  const fields={};
  const defaults={notify:true,verify:false,warm:false};
  function option(key,label,help){
    const line=el('label','qr-setting','',config);
    const box=el('input','qr-opt-'+key,'',line);box.type='checkbox';
    fields[key]=box;box.onchange=()=>{dirty=true;set(saveProblem,'');draw(Date.now())};
    el('span','',label,line);
    return el('div','qr-help',help,config);
  }
  option('notify','周期、恢复及到期提醒','赠送次数到期前 48 小时提醒。');
  const checkHelp=option('verify','自动核实这个账号','');
  const warmHelp=option('warm','恢复后预热这个账号','');
  const action=(where,name,label,op)=>{
    const b=el('button','qr-'+name,label,where);
    b.type='button';b.onclick=e=>invoke(e,op);return b;
  };
  const refresh=action(actions,'refresh','刷新此账号','refreshOne');
  const warm=action(actions,'warm','预热此账号','warmOne');
  warm.title='只预热此绑定账号，忽略当前周期，消耗少量额度。每个账号冷却 10 分钟。';
  const save=action(config,'save','保存设置','resetPrefs');
  const saveProblem=el('div','qr-result qr-save-problem','',config);
  saveProblem.dataset.error='true';saveProblem.setAttribute('role','alert');
  for(const node of [ticket,log,config])node.ontoggle=()=>{
    if(!node.open)return;
    requestAnimationFrame(()=>{
      if(panel.hidden||!node.open)return;
      const edge=node.getBoundingClientRect(),area=quota.getBoundingClientRect();
      if(edge.bottom>area.bottom-6)quota.scrollTop+=Math.min(edge.top-area.top-4,edge.bottom-area.bottom+8);
    });
  };
  let key='',slot=null,version='',pending='',dirty=false,nonce=0;
  const set=(node,value)=>{if(node.textContent!==value)node.textContent=value};
  function message(value,error=false){
    set(feedback,value);feedback.dataset.error=String(error);
  }
  function clear(){
    nonce++;key='';version='';slot=null;pending='';dirty=false;panel.hidden=gifts.hidden=true;
    ticket.open=log.open=config.open=false;
    history.replaceChildren();info.replaceChildren();message('');set(saveProblem,'');
    for(const [name,box] of Object.entries(fields))box.checked=defaults[name];
  }
  function show(id){
    clear();
    const a=center.account(id);
    if(!a?.quota)return;
    slot=id;key=a.quota.key;panel.hidden=gifts.hidden=false;draw(Date.now());
  }
  async function invoke(e,op){
    if(!e.isTrusted||!key||pending||center.pending()||document.hidden||document.hasFocus?.()===false)return;
    const a=center.account(slot);
    if(a?.quota?.key!==key)return;
    const options=op==='resetPrefs'?Object.fromEntries(Object.entries(fields).map(([k,b])=>[k,b.checked])):undefined;
    const turn=nonce;
    set(saveProblem,'');pending=op;message(op==='warmOne'?'正在预热此账号…':op==='resetPrefs'?'正在保存…':'正在刷新此账号…');
    // Moving focus before the button is disabled keeps Escape within this panel.
    feedback.focus({preventScroll:true});draw(Date.now());
    const result=await center.run(e,op,key,options);
    if(turn!==nonce||!key)return;
    pending='';
    if(op==='resetPrefs'&&result?.state==='ready'){dirty=false;version=''}
    draw(Date.now());
    if(!key)return;
    if(!result||result.state!=='ready'){
      const error=xiQuotaErrors[result?.state]||'操作未确认，请稍后核对。';
      message(error,true);
      if(op==='resetPrefs'){set(saveProblem,error);saveProblem.scrollIntoView({block:'nearest'})}
      return;
    }
    const row=result.rows.find(r=>r.key===key&&!r.hidden);
    if(!row){message('账号已变化，请返回列表。',true);return}
    if(op==='resetPrefs'){message('已保存此账号的设置。');set(save,'已保存')}
    else if(result.warmResult)message(xiResetWarmResult(result.warmResult),!['ready','skipped'].includes(result.warmResult.state));
    else if(row.issue||result.failed)message(xiQuotaErrors[row.issue]||'查询失败，仍显示上次快照。',true);
    else if(!result.updated)message('请先在管理页登录此账号。',true);
    else message('已刷新此账号。');
  }
  function draw(now){
    if(panel.hidden)return;
    const a=center.account(slot),q=a?.quota;
    if(!key||!q||q.key!==key)return false;
    const c=q.resetCredits;
    const credits=xiResetCreditText(q,now);
    set(balance,credits.value);set(note,credits.note);
    ticket.dataset.tone=credits.soon?'soon':c?.count&&!q.issue?'ok':'muted';
    const bound=!!q.slot&&!!q.email&&!!center.bound();
    const available=q.cc||q.linked||q.current;
    const warmable=bound&&(q.current||q.linked);
    const sig=JSON.stringify([q.checked,q.issue,q.resetLog,c,q.resetOptions,q.current,q.linked,bound]);
    if(version!==sig){
      version=sig;
      info.replaceChildren();
      if(c){
        for(const [i,t] of (c.expires||[]).entries()){
          el('div','',String(i+1)+' · '+(t==null?'不会过期':xiResetDate(t)+' 到期'),info);
        }
        if(c.count>(c.expires?.length||0)&&!c.noExpiry)el('div','',c.source==='cc'?'日期以 CC Switch 显示为准。':'官方没有提供全部到期明细。',info);
        el('div','',(c.source==='cc'?'CC Switch':'官方客户端')+(q.checked?' · '+xiResetDate(q.checked):''),info);
      }
      el('div','','使用赠送重置，请在 Codex 的「设置 → 用量与计费」中确认。小白龙不会代用。',info);
      const items=(q.resetLog||[]).filter(e=>xiResetKinds[e.kind]&&now-e.at<=30*86400000);
      history.replaceChildren();
      set(head,'重置记录'+(items.length?' · '+items.length:''));
      if(!items.length)el('div','qr-help','暂无记录。刷新后将比较相同来源的两次额度。',history);
      for(const e of items){
        const row=el('div','qr-entry','',history);
        const grant=e.kind==='grant',unit=grant?' 次':'%';
        el('b','',(grant?'':xiResetPeriod(e.minutes)+' · ')+xiResetKinds[e.kind],row);
        const caption=el('small','','',row);
        el('span','',e.before+unit+' → '+e.after+unit,caption);
        el('time','',xiResetDate(e.at),caption);
      }
      if(items.length)el('div','qr-help','最近 30 天内的 8 条变化。提前恢复的原因以官方记录为准。',history);
      if(!dirty)for(const [k,box] of Object.entries(fields))box.checked=q.resetOptions?.[k]??defaults[k];
      if(!pending&&q.issue)message(xiQuotaErrors[q.issue]||'刷新失败，已保留之前的数据。',true);
    }
    const locked=!!pending||center.pending();
    const seconds=Math.max(0,Math.ceil(((a.until||0)-now)/1000));
    warm.hidden=cost.hidden=!bound;
    warm.disabled=locked||!center.ready()||seconds>0;
    refresh.disabled=locked||!available;
    set(refresh,pending==='refreshOne'?'刷新中…':'刷新此账号');
    set(warm,pending==='warmOne'?'预热中…':seconds?'冷却 '+Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0'):'预热此账号');
    fields.notify.disabled=locked;
    fields.verify.disabled=locked||!available&&!fields.verify.checked;
    fields.warm.disabled=locked||!warmable&&!fields.warm.checked;
    const change=Object.entries(fields).some(([k,b])=>b.checked!==(q.resetOptions?.[k]??defaults[k]));
    save.disabled=locked||!change;
    set(save,pending==='resetPrefs'?'保存中…':!change&&feedback.textContent==='已保存此账号的设置。'?'已保存':
      fields.warm.checked&&!q.resetOptions?.warm?'确认开启并保存':'保存设置');
    set(configLabel,'提醒与自动核实'+(q.resetOptions?.verify||q.resetOptions?.warm?' · 已开启':''));
    set(checkHelp,!available?'登录后可用。':'小白龙在前台时，每 30 分钟及周期到点后查询一次。'+
      (q.resetOptions?.verify&&q.nextCheck?'下次 '+xiResetDate(q.nextCheck)+'。':''));
    set(warmHelp,!bound?'仅限已核对绑定的预热账号。':!warmable?'需核实当前登录或已有的独立登录。仅凭 CC Switch 读数不会自动预热。':
      '手动刷新或自动核实时，5 小时额度恢复到 100%、周额度可用且官方允许使用才预热。消耗少量额度，不使用赠送次数。');
    return true;
  }
  return {show,draw,clear,active:()=>!!key};
}
function xiResetWarmResult(result){
  if(result?.state==='skipped'&&!result.total)return '恢复记录已过期或设置有变，本次未预热。';
  return xiWarmSummary(result)||xiWarmReasons[result?.state]||'预热结果未确认，请查看历史。';
}
