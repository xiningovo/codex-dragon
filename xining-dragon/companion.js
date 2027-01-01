// Page companion. Shares the calendar summary and the selected chat's lifecycle markers.
const xiCompanionCSS=`
:host{position:fixed;inset:0;display:block;pointer-events:none!important;
 font:12px/1.3 "Segoe UI","Microsoft YaHei UI",sans-serif;color:#382e58;font-variant-numeric:tabular-nums}
:host([hidden]),[hidden]{display:none!important}
*{box-sizing:border-box}
.dock{position:absolute;bottom:5px;right:12px;width:var(--pet,110px);height:var(--pet,110px);pointer-events:none;user-select:none}
button{appearance:none;font:inherit;text-align:inherit;cursor:pointer;color:inherit;padding:0;border:none;background:none;
 pointer-events:auto;-webkit-app-region:no-drag;outline-offset:3px}
button:focus-visible{outline:2px solid #a491f0}
.look-pal{position:absolute;z-index:1;transform-origin:50% 56%;border-radius:46%;touch-action:manipulation;
 user-select:none;filter:drop-shadow(0 2px 2px #122d4944) drop-shadow(0 0 4px #44efef24)}
.look-pal[data-partner=cat]{--glow:#ec658e}
.look-pal[data-partner=bunny]{--glow:#ffca6a}
.look-pal[data-partner=duck]{--glow:#5ed6fc}
.look-pal canvas{display:block;width:100%;height:100%;pointer-events:none}
.look-pal:is([data-flying],.fox-pass){pointer-events:none}
.look-pal[data-paired]{visibility:hidden;pointer-events:none}
.look-pal:hover{filter:drop-shadow(0 1px 3px #18587955) drop-shadow(0 0 5px var(--glow,#61fff8a6))}
.portrait{position:absolute;inset:0;display:flex;align-items:end;justify-content:center;cursor:grab;touch-action:none;border-radius:43%}
.portrait:active{cursor:grabbing}
img{display:block;width:100%;height:100%;object-fit:contain;object-position:center bottom;pointer-events:none;
 filter:drop-shadow(0 2px 3px #170e3844);transform-origin:bottom center;transition:transform .2s ease}
.left img{scale:-1 1}
.portrait:hover img{transform:translateY(-2px) rotate(-3deg)}
.portrait:active img{transform:scale(.95,.9)}
.bubble{position:absolute;bottom:calc(100% + 14px);right:0;width:150px;padding:7px 9px 6px;pointer-events:auto;border-radius:21px;
 background:linear-gradient(145deg,#fff 15%,#f4f0ff 88%);border:1.5px solid #c0b4ed;
 box-shadow:0 4px 16px #130f3929,0 0 0 1px #261b4829;text-align:center}
.left .bubble{right:auto;left:0}
.bubble:after,.bubble:before{content:"";position:absolute;background:#f6f2ff;border:1px solid #b5a5ea;border-radius:50%;pointer-events:none}
.bubble:before{bottom:-9px;left:57%;width:10px;height:7px;transform:rotate(-14deg)}
.bubble:after{bottom:-16px;left:52%;width:5px;height:4px}
.left .bubble:before{left:34%}.left .bubble:after{left:43%}
.bubble button:hover,.quota-detail button:hover{background:#8970c91a}
.bubble button{border-radius:8px;outline-offset:0}
.refresh{position:absolute;top:4px;right:6px;width:22px;height:22px;font-size:15px;line-height:20px;color:#7153b7}
.refresh:active{transform:rotate(60deg)}
.heading{display:flex;align-items:center;gap:5px;justify-content:center;font-size:11px;color:#69559d;font-weight:650}
.heading:before{content:"";display:block;height:6px;width:6px;border-radius:50%;background:#9374da;box-shadow:0 0 0 2px #e5defa}
[data-wait] .heading:before{background:#d69539;box-shadow:0 0 0 2px #faecd5}
.numbers{display:grid;grid-template-columns:1fr 1fr;margin:6px -4px 5px}
.value{padding:2px 4px 4px;font-size:10.5px;color:#776c91}
.value+.value{border-left:1px solid #dfd9ef}
strong{display:block;font-size:17px;letter-spacing:-.4px;font-weight:740;line-height:1.15;color:#59438e;margin-bottom:2px}
strong[data-small]{font-size:13px;line-height:19.5px}
strong[data-low]{color:#ae5227}
.allow-track{display:block;height:4px;border-radius:9px;background:#ded8ef;margin:4px 5px 0;overflow:hidden}
.allow-track i{display:block;height:100%;border-radius:9px;background:#8867d3}
[data-level=low] i{background:#d48a22}
[data-level=urgent] i{background:#d34f67}
[data-level=urgent] strong{color:#b03150}
.bubble.account-center{width:min(258px,calc(100vw - 24px));border-radius:20px;padding:10px 11px 6px;
 background:linear-gradient(162deg,#fff 3%,#fcfbff 49%,#f3efff);border:1px solid #bfb0eb;
 box-shadow:0 6px 25px #2112492b,0 0 0 1px #512d8917;color:#493970;line-height:1.3}
.account-center>.heading,.account-center>.numbers{display:none}
.account-center .refresh{top:8px;right:10px;font-size:17px;width:24px;height:24px}
.account-heading,.account-title,.account-meter{display:flex;align-items:center}
.account-heading{font-size:13px;font-weight:700;gap:5px;line-height:21px;padding:0 29px 6px 2px;color:#503981}
.account-heading:before{content:"✦";font-size:16px;color:#9568df}
.account-heading span{font-weight:500;font-size:11px;color:#776999;margin-left:auto}
.account-heading .account-asof{font-weight:400;font-size:10px;color:#8374a0;margin-left:3px}
.account-list{min-height:0;overflow:auto;overscroll-behavior:contain;scrollbar-width:thin;scrollbar-color:#d9ccee transparent;
 max-height:max(42px,calc(var(--account-room,520px) - 122px));text-align:left}
.account-center[data-notice] .account-list{max-height:max(40px,calc(var(--account-room,520px) - 162px))}
.account-row{border-top:1px solid #e8e1f6;padding:4px 2px 5px}
.account-title{width:100%;gap:6px;line-height:22px;text-align:left;padding:0 2px;font-weight:650;font-size:12px}
.account-title b{white-space:nowrap;text-overflow:ellipsis;overflow:hidden;min-width:0}
.account-title:before,.account-title:after,.account-title span{flex:none}
.account-title:before{content:"";width:6px;height:6px;border-radius:50%;background:#aa94d5;box-shadow:0 0 0 2px #ede6fa;margin:0 2px}
.account-title:after{content:"";width:5px;height:5px;margin:0 3px;border:solid #a091be;border-width:0 1.3px 1.3px 0;
 transform:rotate(-45deg)}
.account-title[aria-expanded=true]:after{transform:rotate(45deg) translate(-1px,-1px)}
.account-title span{margin-left:auto;font-weight:550;font-size:10.5px;padding:0 6px;line-height:17px;background:#efe9fb;color:#7358a1;border-radius:6px}
.account-row[data-tone=live] .account-title:before{background:#8760db;box-shadow:0 0 0 2px #e6dafa}
.account-row[data-tone=live] .account-title span{color:#6533bd;background:#eadfff}
.account-row[data-tone=ok] .account-title:before{background:#40ad91;box-shadow:0 0 0 2px #daf4ec}
.account-row[data-tone=ok] .account-title span{color:#237660;background:#e0f4ee}
.account-center .account-row[data-color] .account-title:before{background:var(--mark);box-shadow:0 0 0 2px color-mix(in srgb,var(--mark) 18%,white)}
.account-row[data-color] .account-title b{color:var(--mark)}
.account-row[data-tone=warn] .account-title span,.account-message[data-error=true]{color:#a34743;background:#ffede8}
.account-meter{font-size:10.5px;height:19px;gap:6px;width:100%;line-height:18px;color:#74638f;padding:0 2px}
.account-meter .period{width:33px;text-align:left;white-space:nowrap}
.account-meter .allow-track{height:5px;flex:1;margin:0;background:#e6e0f4}
.account-meter .allow-track i{background:linear-gradient(90deg,#9e79f1,#8057d8)}
.account-meter[data-level=low] i{background:#de932c}
.account-meter[data-level=urgent] i{background:#d65173}
.account-meter b{text-align:right;width:37px;color:#503980;font-size:11.5px}
.account-meter[data-level=urgent] b{color:#ad2449}
.account-meter time{width:48px;text-align:right;white-space:nowrap;color:#7c6f97}
.account-actions{display:grid;grid-template-columns:1fr 1.08fr 1.16fr .68fr;gap:4px;padding-top:7px;border-top:1px solid #e6def7}
.account-actions button{height:28px;white-space:nowrap;background:#ede7fa;color:#69479d;font-size:11.5px;font-weight:600;text-align:center}
.account-actions .account-smart{background:linear-gradient(120deg,#9068dc,#7248c5);color:white;box-shadow:0 2px 4px #7043bc22}
.account-actions .account-smart:hover{background:#6f44c1}
.account-actions .account-manual{background:#fff;color:#6840ad;box-shadow:inset 0 0 0 1px #bba4ed}
.account-actions .account-manual:enabled:hover{background:#e9defe}
.account-actions .account-manual[data-cooling]{font-size:10.5px;opacity:1;color:#6e6088;background:#f1eef7;box-shadow:none}
.account-center button:disabled{opacity:.58;cursor:default}
.account-center .today{display:block;width:100%;margin-top:4px;font-size:11px;line-height:20px}
.account-message{margin-top:4px;padding:4px 5px;border-radius:7px;background:#f0eafb;color:#61498d;line-height:15px;font-size:11px;text-wrap:balance;
 max-height:39px;overflow:auto;overscroll-behavior:contain}
.account-message:empty{display:none}
.account-center[data-small-room] .account-row{padding-block:2px}
.account-center[data-small-room] .account-title{line-height:19px}
.account-center[data-small-room] .account-meter{height:16px}
.account-center[data-small-room] .account-actions{padding-top:5px}
.account-center[data-small-room] .today{line-height:17px;padding-top:3px}
.account-center[data-small-room] .account-list{max-height:max(42px,calc(var(--account-room,520px) - 109px))}
.account-center[data-small-room][data-notice] .account-list{max-height:max(42px,calc(var(--account-room,520px) - 144px))}
@media (max-width:249px){.account-heading .account-asof{display:none}}
@media (max-width:267px){.bubble.account-center{padding-inline:7px}.account-meter{gap:3px}.account-actions button{font-size:10px}.account-title{gap:3px}
.account-heading span{font-size:10px}.account-meter time{width:43px}}
.quota-detail .quota-block{padding:7px 8px;margin-top:6px;border-radius:9px;background:#ece7fa66}
.quota-detail .quota-block[data-selected]{background:#eae2ff;box-shadow:inset 0 0 0 1px #cebef6}
.quota-detail .quota-block b{color:#60419b}
.quota-detail .quota-block small{display:block;color:#6c6080;font-size:10.5px;line-height:15px}
.quota-detail .clock{margin:4px 0 2px;font-size:12px;font-weight:600}
.quota-detail button{border-radius:6px;padding:1px 7px;font-size:16px;color:#665184}
.quota-detail .missing-help{margin:7px 0 0;color:#65459b;line-height:17px}
.today{width:100%;text-align:center;padding:5px 0 2px;border-top:1px solid #dfd9ef;font-size:11px;color:#6c5b8e;white-space:nowrap}
.today b{font-size:12px;font-weight:680;color:#574788}
.size{position:absolute;right:-3px;top:1px;border-radius:9px;width:21px;height:21px;font-size:14px;
 text-align:center;color:#f2ecff;background:#63548a;opacity:0;pointer-events:none;box-shadow:0 1px 4px #08172844}
.left .size{right:auto;left:-3px}
.dock:hover .size,.dock:focus-within .size{opacity:1;pointer-events:auto}
.dragging button:not(.portrait){visibility:hidden}
@media(prefers-reduced-motion:reduce){img{transition:none}.portrait:hover img,.portrait:active img{transform:none}}
`;
function xiQuotaRows(limits,now){
  // Do not label a different period as a 5-hour or 7-day allowance.
  return [300,10080].map(minutes=>{
    const r=limits?.find(x=>x?.[1]===minutes);
    if(!r||!Number.isFinite(r[2])||!Number.isFinite(Date.parse(r[0])))return null;
    const reset=Number.isFinite(r[3])&&r[3]>0?r[3]*1000:null;
    const stale=reset?reset<=now:now-Date.parse(r[0])>=minutes*60000;
    const n=Math.max(0,Math.min(100,100-r[2]));
    return {left:stale?null:Number(n.toFixed(1)),precise:stale?null:Number(n.toFixed(4)),reset,at:Date.parse(r[0])};
  });
}
// The quota list is editable. Warmup always uses the separately pinned routes.
// Local file changes trigger a read. Only a trusted click can start a model request.
function xiAccountCenter(ctx,bubble,reload,daily,controls,assist,layout,refresh,localRows,openDetail){
  const root=el('div','account-root','',bubble);
  bubble.insertBefore(root,daily);root.hidden=true;
  const heading=el('div','account-heading','账号中心',root);
  const asof=el('span','account-asof','',heading);
  const count=el('span','account-count','4 个账号',heading);
  const list=el('div','account-list','',root);
  const message=el('div','account-message','',root);message.setAttribute('role','status');
  const actions=el('div','account-actions','',root);
  function button(parent,cls,text,fn){
    const b=el('button',cls,text,parent);b.type='button';b.onclick=fn;return b;
  }
  const check=button(actions,'account-check','全部检查',e=>requestRefresh(e));
  check.title='核对四条本机路由，重读额度快照，不发送模型请求';
  const smart=button(actions,'account-smart','智能预热',e=>send(e,'smart'));
  smart.title='仅预热已结束 5 小时周期的账号，可能消耗少量额度';
  const manual=button(actions,'account-manual','手动预热',e=>send(e,'manual'));
  const history=button(actions,'account-history','历史',()=>controls.warmHistory());
  history.setAttribute('aria-label','打开预热历史');
  const toggle=new Map(),cells=new Map();
  let disposed=false,reading=false,writing='',watching=false,revision='',probeAt=0,
      tickAt=0,health='',clearTimer=0,refreshAgain=false,compact=false,reported='',disconnected=0,localPeriod=0;
  let nextRun=0,nearRunUntil=0,auditSequence=0;
  const rpc=(action,timeout=15000)=>ctx.backend.call('startupUpdate',{action},{timeout});
  const set=(node,text)=>{if(node.textContent!==text)node.textContent=text};
  const profiles=controls.profiles;
  let routes=[];
  const title=a=>typeof a.slot!=='number'?(a.current?'当前账号':(a.quota?.cc?'托管账号 ':'独立账号 ')+(a.index||'')):
    profiles.get(a.slot)?.name?profiles.name(a.slot):a.current?'主账号 · '+String(a.slot).padStart(2,'0'):'账号'+['一','二','三','四'][a.slot-1];
  const directory=xiAccountDirectory(ctx,{root,heading,count,asof,bubble,reload,button,set,title,
    update:()=>{arrange();paint(Date.now());auditSequence++;layout()},
    blocked:()=>reading||!!writing||disposed,busy,note,recheck:()=>inspect(),layout});
  const ordered=()=>{
    const shown=directory.merge(routes);
    return [...profiles.order(shown.filter(a=>typeof a.slot==='number')),...shown.filter(a=>typeof a.slot!=='number')];
  };
  function arrange(){
    const accounts=ordered(),keys=new Set(accounts.map(a=>a.slot));
    for(const [key,cell] of cells){
      if(!keys.has(key)){cell.row.remove();cells.delete(key);toggle.delete(key)}
    }
    list.querySelector('.account-empty')?.remove();
    for(const [index,a] of accounts.entries()){
      if(!cells.has(a.slot))cells.set(a.slot,make(a));
      const cell=cells.get(a.slot);cell.account=a;profiles.mark(cell.row,a.slot);
      if(list.children[index]!==cell.row)list.insertBefore(cell.row,list.children[index]||null);
    }
    if(!accounts.length){
      const empty=el('div','account-empty','尚未显示任何账号',list);
      button(empty,'ad-open','添加或恢复账号',()=>directory.show(true));
    }
    if(!root.hidden)bubble.setAttribute('aria-label','账号中心 · '+accounts.length+' 个账号');
  }
  profiles.changed=()=>{
    if(disposed)return;
    arrange();paint(Date.now());
  };
  function showMessage(value,error=false){
    if(message.textContent===value&&message.dataset.error===String(error))return;
    set(message,value);message.dataset.error=String(error);
    bubble.toggleAttribute('data-notice',!!value);
  }
  function note(value,error=false){
    clearTimeout(clearTimer);showMessage(value,error);
    clearTimer=setTimeout(()=>{
      clearTimer=0;
      if(!disposed&&!directory.active())manualState(Date.now());
    },9500);
  }
  function manualState(now){
    // A fresh snapshot can lag the reset. Only the per-account submit cooldown
    // applies here. The backend checks it again before sending any request.
    const ends=routes.map(c=>c.until).filter(end=>end>now);
    const cooling=ends.length===4,active=writing==='manual';
    const seconds=cooling?Math.ceil((Math.min(...ends)-now)/1000):0;
    const wait=cooling?[Math.floor(seconds/60),seconds%60].map(n=>String(n).padStart(2,'0')).join(':'):'';
    const disabled=reading||!!writing||!!directory.active()||health!=='ready'||cooling;
    if(manual.disabled!==disabled)manual.disabled=disabled;
    manual.toggleAttribute('data-cooling',cooling&&!active);
    set(manual,active?'预热中…':cooling?'冷却 '+wait:'手动预热');
    const help=cooling?'手动预热 · 最早还需等待 '+wait:
      '忽略 5 小时周期，预热 '+(4-ends.length)+' 个账号。'+(ends.length?'跳过冷却中的账号。':'')+
      '会消耗少量额度，不能提前重置额度。每个账号冷却 10 分钟。';
    if(manual.title!==help){
      manual.title=help;
      manual.setAttribute('aria-label',cooling?help:'手动预热');
    }
    if(!clearTimer&&!directory.active()){
      const near=!cooling&&health==='ready'&&nextRun>now&&nextRun-now<600000;
      const time=near?new Date(nextRun).toLocaleTimeString('zh-CN',{hour:'2-digit',minute:'2-digit',hourCycle:'h23'}):'';
      showMessage(near?'现在预热，'+time+' 定时预热可能因冷却跳过':'');
    }
  }
  function busy(){
    const pending=reading||!!writing||!!directory.active();
    reload.disabled=check.disabled=pending;
    smart.disabled=pending||health!=='ready';
    set(smart,writing==='smart'?'预热中…':'智能预热');
    manualState(Date.now());
    const live=directory.enabled(),query=directory.active()==='refresh';
    set(check,query?'刷新中…':reading?'核对中…':live?'刷新额度':'全部检查');
    check.title=live?'刷新列表中所有账号的额度。沿用 CC Switch 登录，不会预热或重置额度':'核对本机路由，重读额度快照';
    reload.setAttribute('aria-busy',String(query));check.setAttribute('aria-busy',String(query));
    if(live){reload.title=check.title;reload.setAttribute('aria-label','刷新账号额度')}
    directory.sync();
  }
  function requestRefresh(e){
    if(!e?.isTrusted||document.hidden||document.hasFocus?.()===false||reading||writing||directory.active())return;
    if(!directory.enabled())return inspect(true);
    if(directory.managing())return;
    refresh();
    return directory.run(e,'refresh');
  }
  function make(a){
    const row=el('div','account-row','',list);row.dataset.slot=String(a.slot);
    const head=button(row,'account-title','',()=>{toggle.set(a.slot,details.hidden);paint(Date.now())});
    const name=el('b','','',head),badge=el('span','','',head);
    const address=el('div','account-address','',row);address.hidden=true;
    const details=el('div','account-lines','',row);
    const lines=['5 小时','每周'].map((label,i)=>{
      const item=button(details,'account-meter','',()=>openDetail(a.slot,i,item));
      el('span','period',label,item);
      const bar=el('i','','',el('span','allow-track','',item));
      return {item,bar,text:el('b','','',item),time:el('time','','',item),label};
    });
    return {row,head,name,badge,address,details,lines,account:a};
  }
  function readings(slot,now){
    const a=cells.get(slot)?.account;
    if(!a)return [null,null];
    const rows=xiQuotaRows((a.windows||[]).filter(w=>Number.isFinite(w.at)).map(w=>
      [new Date(w.at).toISOString(),w.minutes,w.used,w.reset/1000]),now);
    if(a.online&&a.quota?.source==='cc')rows.forEach((r,i)=>{
      if(!r)return;
      const record=a.windows.find(w=>w.minutes===(i?10080:300));
      r.cc=true;r.approx=record?.approx;r.underMinute=record?.underMinute;
    });
    // Never copy one conversation's totals across accounts. Prefer a newer
    // local reading only on the selected route with the same reset window.
    if(a.current&&a.windows?.every(w=>w.local)){
      const latest=localRows(now);
      rows.forEach((r,i)=>{
        const live=latest[i];
        if(r?.reset&&live?.left!=null&&live.left<=r.left&&live.at>r.at&&live.reset&&
           Math.abs(live.reset-r.reset)<=2500)rows[i]=live;
      });
    }
    return rows;
  }
  function leftTime(r,now){
    if(r?.left==null||!r.reset)return r?.left!=null?'未提供':r?'待更新':'—';
    const seconds=Math.ceil((r.reset-now)/1000);
    if(r.approx)return xiCcCountdown(r,now);
    if(seconds>=86400)return Math.floor(seconds/86400)+'天'+Math.floor(seconds/3600)%24+'时';
    const mins=Math.floor(seconds/60);
    return seconds<60?seconds+'秒':[Math.floor(mins/60),mins%60].map(n=>String(n).padStart(2,'0')).join(':');
  }
  function paint(now){
    if(disposed||root.hidden)return;
    tickAt=now+1000;
    manualState(now);
    let index=0;
    for(const row of list.children){
      if(!row.dataset.slot)continue;
      const {head,badge,name,address,details,lines,account:a}=cells.get(Number(row.dataset.slot))||cells.get(row.dataset.slot);
      const rows=readings(a.slot,now),period=rows[0],latest=a.last?.state;
      const active=period?.left!=null&&period.reset>now;
      const missing=!a.quota&&health!=='ready'&&health!=='busy';
      const alert=!!a.quota?.issue||a.online&&a.quota?.restricted||rows.some(r=>r?.left===0)||
        !a.online&&['limited','rejected','invalid','transport','interrupted','unsent','offline'].includes(latest);
      const expanded=toggle.get(a.slot)??(!compact||index<2);index++;
      details.hidden=!expanded;head.setAttribute('aria-expanded',String(expanded));
      set(name,title(a));
      address.hidden=!a.quota;
      set(address,a.quota?directory.address(a.quota):'');
      address.title=address.textContent;
      row.dataset.tone=missing||alert?'warn':a.current?'live':a.quota&&!a.quota.linked&&!a.quota.cc?'muted':active||a.online?'ok':'';
      const tag=missing?'连接异常':latest==='pending'?'预热中':rows.some(r=>r?.left===0)?'额度用完':
        alert?'查看异常':a.current?'使用中':active?'已预热':period?'待预热':'暂无快照';
      set(badge,latest==='pending'?'预热中':directory.describe(a,rows,now)||tag);
      const meta=[title(a),a.quota?address.textContent:a.label,a.current?'当前账号':'',
        a.quota?.cc?'由 CC Switch 托管，无需重复登录':'',xiQuotaErrors[a.quota?.issue],
        a.quota&&!a.current&&!a.quota.linked&&!a.quota.cc?'在「管理」中登录后可刷新':'',
        typeof a.slot==='number'&&xiWarmReasons[latest]].filter(Boolean).join(' · ');
      if(head.title!==meta)head.title=meta;
      lines.forEach(({item,bar,text,time,label},i)=>{
        const r=rows[i],n=r?.left;
        set(text,n==null?'—':n+'%');set(time,leftTime(r,now));
        item.dataset.level=n==null?'missing':n<=10?'urgent':n<=20?'low':'normal';
        bar.style.width=(n??0)+'%';
        const tip=title(a)+' · '+label+(n==null?' · 等待新快照':'剩余 '+r.precise+'%')+
          (r?.reset?' · '+(r.approx?'预计重置 '+xiCcReset(r):'重置 '+new Date(r.reset).toLocaleString('zh-CN')):'')+
          (r?.at?(r.cc?' · CC Switch 查询 ':' · 快照 ')+new Date(r.at).toLocaleString('zh-CN'):'');
        if(item.title!==tip){item.title=tip;item.setAttribute('aria-label',tip)}
      });
    }
    receipt();
  }
  function receipt(){
    if(document.hidden||bubble.hidden||!bubble.isConnected||root.hidden||!cells.size||directory.managing()||!ctx.backend?.call)return;
    const box=bubble.getBoundingClientRect();
    if(!box.width||!box.height||box.left<0||box.right>innerWidth+1||box.top<0||box.bottom>innerHeight+1)return;
    const snapshotRows=list.querySelectorAll('.account-meter:not([data-level=missing])').length;
    const hasToday=/\d/.test(daily.textContent);
    const visibleAccounts=[...list.children].filter(row=>{
      const area=list.getBoundingClientRect(),rect=row.querySelector('.account-title').getBoundingClientRect();
      return rect.top>=area.top-1&&rect.bottom<=area.bottom+1;
    }).length;
    const data={view:'account-center',width:Math.round(box.width),height:Math.round(box.height),snapshotRows,hasToday,visibleAccounts};
    const signature=JSON.stringify(data);
    if(!visibleAccounts||signature===reported)return;
    reported=signature;
    Promise.resolve(ctx.backend.call('rendered',data)).catch(()=>{if(reported===signature)reported=''});
  }
  function visible(enabled){
    if(enabled===!root.hidden)return;
    root.hidden=!enabled;bubble.classList.toggle('account-center',enabled);
    if(enabled){bubble.title='';bubble.setAttribute('aria-label','账号中心 · '+cells.size+' 个账号')}
    reload.title=enabled?'检查全部账号并刷新本机快照':'刷新本机快照与今日用量';
    reload.setAttribute('aria-label',reload.title);layout();
  }
  async function inspect(manual=false){
    if(disposed||writing||directory.active())return;
    if(reading){refreshAgain=true;return}
    reading=true;busy();
    if(manual)refresh();
    try{
      const p=await ctx.backend.call('startupUpdate',{action:'warmPlanRead',center:true},{timeout:18000});
      if(disposed)return;
      if(p?.center&&(p.center.state!=='ready'||p.stack&&p.audit?.profile&&p.center.profile!==p.audit.profile)){
        if(!root.hidden)note(xiQuotaErrors[p.center.state]||xiQuotaErrors.changed,true);
        throw Error();
      }
      if(p?.state!=='ready'&&p?.center?.state!=='ready')throw Error();
      directory.adopt(p.center,p.stack?p.audit?.profile:null);
      if(!p.stack&&!directory.enabled()){visible(false);return}
      nextRun=p.enabled&&Number.isFinite(p.next)&&p.next>Date.now()?p.next:0;
      if(p.last)controls.ui?.warmCue?.(p.last,'clock');
      const audit=p.stack?p.audit:null;
      health=audit?.state||'error';
      const accounts=audit?.accounts||[];
      if(!Array.isArray(accounts)||accounts.length!==4&&!directory.enabled())throw Error();
      routes=accounts;
      const snapshots=accounts.flatMap(a=>a.windows||[]).map(w=>w.at).filter(Number.isFinite);
      const last=snapshots.length?new Date(Math.max(...snapshots)):null;
      set(asof,last?'快照 '+last.toLocaleTimeString('zh-CN',{hour:'2-digit',minute:'2-digit',hourCycle:'h23'}):'');
      asof.title=last?'最近额度快照 '+last.toLocaleString('zh-CN')+'，各档时间可点击查看':'等待首次预热';
      profiles.use(audit);arrange();auditSequence++;
      visible(true);paint(Date.now());
      if(p.last?.finishedAt)assist.warmResult(p.last);
      if(manual)note(health==='ready'?'4 条路由就绪 · 已重读本机额度快照':xiWarmReasons[health]||'连接异常，请检查 CC Switch',health!=='ready');
      if(health==='busy'||p.last?.state==='running'){revision='';probeAt=Date.now()+3000}
      else if(health==='disconnected'){
        revision='';probeAt=Date.now()+[5000,15000,60000][Math.min(disconnected++,2)];
      }else disconnected=0;
    }catch{
      if(!disposed){health='error';revision='';probeAt=Date.now()+15000;if(manual)note('检查失败，请稍后重试。',true)}
    }finally{
      reading=false;
      if(!disposed){busy();if(refreshAgain){refreshAgain=false;inspect()}}
    }
  }
  async function send(e,mode){
    if(!e.isTrusted||writing||reading||directory.active()||disposed||health!=='ready'||document.hidden||document.hasFocus?.()===false)return;
    const direct=mode==='manual';
    if(direct&&manual.disabled)return;
    writing=mode;busy();note(direct?'正在手动预热，忽略当前周期…':'正在核对周期和冷却状态…');
    controls.ui?.warmCue?.({state:'running'},mode);
    let r;
    try{r=await rpc(direct?'warmup':'warmSmart',125000)}catch{}
    writing='';if(disposed)return;
    controls.ui?.warmCue?.(r||{state:'error'},mode);
    note(xiWarmSummary(r)||xiWarmReasons[r?.state]||'结果未确认，请查看历史。',!['ready','skipped'].includes(r?.state));
    busy();await inspect();
  }
  function tick(now){
    if(disposed||document.hidden||!ctx.canRestartCodex||!ctx.backend?.call)return;
    if(now>=tickAt&&!bubble.hidden&&!root.hidden)paint(now);
    if(nextRun&&now>=nextRun){
      nearRunUntil=nextRun+18000;probeAt=0;nextRun=0;
    }
    if(now<probeAt||watching||writing||reading||directory.active())return;
    probeAt=now+(now<nearRunUntil?950:10000);watching=true;
    Promise.resolve().then(()=>rpc('warmWatch')).then(r=>{
      if(disposed)return;
      if(r?.state==='disabled'){
        probeAt=Date.now()+60000;
        if(r.accounts&&revision!=='standalone'){revision='standalone';return inspect()}
        if(!r.accounts){visible(false);revision=''}
        return;
      }
      if(r?.state==='ready'&&r.revision&&revision!==r.revision){revision=r.revision;return inspect()}
    }).catch(()=>{}).finally(()=>{watching=false});
  }
  return {enabled:()=>!root.hidden,tick,paint,inspect,readings,requestRefresh,
    count:()=>cells.size,width:()=>directory.enabled()?282:258,
    revision:()=>auditSequence,
    summary(now){
      if(root.hidden)return [];
      return ordered().map(a=>({
        label:title(a),windows:readings(a.slot,now).map(r=>({left:r?.left,time:leftTime(r,now)}))
      }));
    },
    localChanged(){
      if(root.hidden||health!=='ready'||disposed)return;
      const now=Date.now(),short=localRows(now)[0];
      if(!short?.reset||short.reset<=now||Math.abs(short.reset-localPeriod)<3000)return;
      localPeriod=short.reset;
      const current=[...cells.values()].find(c=>c.account.current)?.account;
      const saved=current?.windows?.find(w=>w.minutes===300);
      if(saved&&saved.reset<=now&&short.at>saved.at){revision='';probeAt=0}
    },
    label:slot=>cells.has(slot)?title(cells.get(slot).account):'账号 '+slot,
    fit(space){const small=space<421;bubble.toggleAttribute('data-small-room',small);
      if(compact!==small){compact=small;paint(Date.now())}},
    wake(){probeAt=0;tickAt=0},dispose(){disposed=true;directory.dispose();clearTimeout(clearTimer)}};
}
function xiCompanion(ctx,container,refresh){
  const key='companion-layout-v1';
  const clamp=(x,a,b)=>Math.min(Math.max(x,a),Math.max(a,b));
  let prefs;
  try{prefs=ctx.storage?.get(key)}catch{}
  const normalized=prefs=>({side:prefs?.side==='left'?'left':'right',
    y:Number.isFinite(prefs?.y)?clamp(prefs.y,0,1):1,
    size:Number.isInteger(prefs?.size)?clamp(prefs.size,56,240):110,collapsed:prefs?.collapsed===true});
  const options=normalized(prefs);
  const save=()=>{try{ctx.storage?.set(key,{...options});prefs={...options}}catch{}};
  function inherit(prior){
    if(prefs||!prior||drag||disposed)return;
    Object.assign(options,normalized(prior));
    save();layout();
    if(prefs)ctx.backend?.call('rendered',{view:'layout',width:options.size,height:options.size}).catch(()=>{});
  }
  const host=el('div','xi-companion','',container);
  host.setAttribute('data-codex-plus-ext','xining-dragon');
  host.style.setProperty('pointer-events','none','important');host.hidden=true;
  const root=host.attachShadow({mode:'open'});
  el('style','',xiCompanionCSS+xiAccountDirectoryCss+xiDragonCss+xiControlsCss+xiAssistCss+xiPresetCss+xiRimCss+xiShortcutCss+xiStickerCss+xiTaskTreeCss+xiTaskProgressCss+xiTaskMonitorCss+xiDesktopCss+xiInboxCss+xiBoardCss+xiEtaCss+xiStepCss+xiConversationCss+xiHandoffCss+xiWorkbenchCss+xiProjectSyncCss+xiCheckpointCss+xiOverviewCss+xiTodayCss+xiTodayPeekCss,root);
  const dock=el('div','dock','',root);
  const button=(name,label)=>{
    const b=el('button',name,'',dock);b.type='button';b.setAttribute('aria-label',label);return b;
  };
  const face=button('portrait','小白龙，展开或收起用量气泡');
  face.title='小白龙 · 单击收起或展开 · 拖到两侧吸附 · 右键复位';
  const photo=el('img','','',face);
  photo.alt='';photo.draggable=false;photo.decoding='async';
  const bubble=el('div','bubble','',dock);
  bubble.setAttribute('role','group');
  el('div','heading','Codex 剩余额度',bubble);
  const reload=el('button','refresh','↻',bubble);
  reload.type='button';reload.title='刷新本机快照与今日用量';reload.setAttribute('aria-label',reload.title);
  const numbers=el('div','numbers','',bubble);
  const labels=['5 小时','每周'];
  const amounts=labels.map((label,index)=>{
    const cell=el('button','value','',numbers);
    cell.type='button';cell.onclick=()=>showQuota(index);
    const amount=el('strong','','—',cell);
    el('span','',label,cell);
    el('i','','',el('span','allow-track','',cell));
    return amount;
  });
  const daily=el('button','today','',bubble);
  daily.type='button';daily.setAttribute('aria-haspopup','dialog');
  el('span','','今日 ',daily);
  const today=el('b','','—',daily);
  el('span','',' Token  ›',daily);
  const size=button('size','小白龙设置、用量和更新日志');
  size.textContent='⚙︎';size.title='小白龙设置、检查更新和更新日志';
  const pal=xiPartner(ctx,root,dock,later);
  const rim=xiLandscape(ctx,root,dock,later);
  const motion=xiDragon(ctx,dock,face,photo,button,check,pal);
  const quota=el('section','quota-detail','',dock);
  quota.hidden=true;quota.setAttribute('aria-label','额度详情');
  const heading=el('div','widgetrow','',quota);
  const quotaTitle=el('h4','','✦  额度详情',heading);
  const hide=el('button','','×',heading);
  hide.type='button';hide.setAttribute('aria-label','关闭额度详情');
  const blocks=labels.map(label=>{
    const block=el('div','quota-block','',quota);
    const top=el('div','widgetrow','',block);
    el('span','',label,top);
    return {block,left:el('b','','',top),clock:el('div','clock','',block),
      reset:el('small','','',block),at:el('small','','',block)};
  });
  const hint=el('div','missing-help','请启用或更新「用量统计」插件，查看今日明细。',quota);
  let ticker=null,trigger=null,quotaThread,quotaSlot=null;
  function blocked(){
    if(!quota.hidden||bubble.dataset.view==='manage'||bubble.hasAttribute('data-querying'))return true;
    try{return !!ctx.get?.('xiningUsageDetailsV1')?.isOpen?.()}catch{return false}
  }
  const controls=xiControls(ctx,dock,size,options,layout,save,blocked,
    key=>{if(assist.prefs.updates)motion.updateAction?.(key)});
  const area=()=>[anchor?.closest('[data-codex-composer-root]')?.getBoundingClientRect(),anchor?.getBoundingClientRect(),dashboard()];
  const assist=xiAssistant(ctx,dock,motion,controls,layout,blocked,rim,pal,area);
  controls.ui.warmCue=(row,source)=>motion.warm?.(row,source);
  const center=xiAccountCenter(ctx,bubble,reload,daily,controls,assist,later,refresh,
    now=>xiQuotaRows(limits,now),(slot,i,node)=>showQuota(i,slot,node));
  let limits=[],todayTokens=null,date='',received=0,source=null,anchor=null,drag=null,nextCheck=0,
    disposed=false,verified=false,frame=0,showing=false,clickAfterDrag=false,lastRequest=0;
  function stamp(ms){
    return new Date(ms).toLocaleString('zh-CN',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'});
  }
  function render(){
    const now=Date.now(), rows=xiQuotaRows(limits,now);
    const midnight=new Date(now);midnight.setHours(24,0,0,0);
    nextCheck=Math.min(now+91000,midnight.getTime(),...rows.map(r=>r?.reset).filter(n=>n>now));
    assist.quota(rows);
    const details=['Codex 本机额度快照'];
    rows.forEach((r,i)=>{
      const n=r?.left;
      const label=n!=null?n+'%':r?'待更新':'—';
      const node=amounts[i];
      if(node.textContent!==label)node.textContent=label;
      node.toggleAttribute('data-small',label.length>4||label==='待更新');
      node.toggleAttribute('data-low',n!=null&&n<=20);
      const cell=node.parentElement;
      cell.dataset.level=n==null?'missing':n<=10?'urgent':n<=20?'low':'normal';
      cell.querySelector('i').style.width=(n||0)+'%';
      cell.title=labels[i]+'剩余 '+(r?.precise!=null?r.precise+'%':label)+(r?.reset?' · '+stamp(r.reset)+' 重置':'')+(r?' · 快照 '+stamp(r.at):'')+' · 点击查看详情';
      details.push(labels[i]+'剩余 '+label+(r?.reset?' · '+stamp(r.reset)+' 重置':''));
    });
    const latest=rows.find(Boolean);
    if(latest)details.push('额度记录于 '+stamp(latest.at));
    const n=day(new Date(now))===date?todayTokens:null;
    const tokenLabel=n==null?'—':dailyNumber.format(n);
    if(today.textContent!==tokenLabel)today.textContent=tokenLabel;
    const stale=now-received>90000;
    details.push('本机今日 '+exact(n)+' Token'+(n!=null?' · '+stamp(received)+' 汇总':''));
    const wait=stale||rows.some(r=>r?.left==null);
    bubble.toggleAttribute('data-wait',wait);
    daily.title=details.at(-1)+' · 点击查看今日明细';
    details.push('点击额度查看详情，点击 ↻ 刷新');
    if(!quota.hidden)paintQuota(rows,now);
    center.paint(now);
    bubble.title=center.enabled()?'':details.join('\n');
    bubble.setAttribute('aria-label',center.enabled()?'账号中心 · '+center.count()+' 个账号':details.join('，'));
  }
  function update(data){
    if(disposed||!data||data===source)return;
    source=data;
    received=data.at||Date.now();
    date=day(new Date(received));todayTokens=Number.isSafeInteger(data.today)?data.today:null;
    limits=data.limits||[];
    center.localChanged();
    render();check();
  }
  // Layout once per changed anchor or resize. The whole overlay remains click-through.
  let bounds=null,nextProbe=0,editorPlacement=null;
  let nextRimProbe=0,dropTimer=0,scrollTimer=0,waitingForUser=false,detailsOpen=false;
  let settling=0,wasHome=null;
  let composing=false,draggingFile=false;
  const shortcuts=xiShortcuts(ctx,dock,face,bubble,controls,{
    accounts:()=>center.enabled(),
    summary:center.summary,revision:center.revision,
    tasks:assist.taskSummary,completed:assist.completedAt,
    daily:now=>{
      const prior=new Date(now);prior.setDate(prior.getDate()-1);
      let report=source?.report;
      if(!report)try{report=ctx.get?.('xiningUsageDailyV1')?.report?.()}catch{}
      return {today:date===day(new Date(now))?todayTokens:null,report:report?.date===day(prior)?report:null};
    },
    today:()=>{try{return !!ctx.get?.('xiningUsageDetailsV1')?.openToday}catch{return false}},
    openToday:()=>daily.onclick(),
    collapsed:()=>options.collapsed,
    toggleBubble:()=>change({collapsed:!options.collapsed}),
    busy:()=>disposed||!showing||!!drag||composing||draggingFile||waitingForUser||blocked()||assist.visible(),
    obstacles:area
  });
  function writing(e){
    if(e.type==='compositionstart')composing=true;
    if(e.type==='compositionend')composing=false;
    if(composing)shortcuts.hide();
    else{
      shortcuts.typing();
      if(e.type==='compositionend'&&shortcuts.needsLayout())later();
    }
    rim.input();pal.quiet();
  }
  function watchEditor(node,watch){
    if(!node)return;
    const method=watch?'addEventListener':'removeEventListener';
    for(const type of ['input','compositionstart','compositionend'])node[method](type,writing,true);
  }
  function endDrop(){
    draggingFile=false;rim.drag(false);
    if(shortcuts.needsLayout())later();
  }
  function dragOver(e){
    clearTimeout(dropTimer);
    if(e.type==='dragstart'||e.type==='dragover'){
      shortcuts.hide();draggingFile=true;rim.drag(true);
      dropTimer=setTimeout(endDrop,650);
    }else endDrop();
  }
  function scroll(e){
    if(!showing||document.hidden||!rim.enabled()&&!pal.active()||e.target===host||e.target===anchor)return;
    clearTimeout(scrollTimer);scrollTimer=setTimeout(later,110);
  }
  function dashboard(){
    if(anchor?.getAttribute?.('data-composer-placement')!=='home')return null;
    const panels=document.querySelectorAll('.xining-usage[data-codex-plus-ext="xining-usage"]');
    for(const n of panels){
      const b=n.shadowRoot?.querySelector('.frame article')?.getBoundingClientRect?.();
      if(b?.width>0&&b.height>0&&b.bottom>0)return b;
    }
    return null;
  }
  const placement=(r,b)=>[r?.left,r?.top,r?.right,b?.left,b?.right,b?.top,b?.bottom].map(n=>Math.round(n||0)).join('/');
  function layout(){
    if(disposed||drag)return;
    const w=window.innerWidth||globalThis.innerWidth,h=window.innerHeight||globalThis.innerHeight;
    const rect=anchor?.getBoundingClientRect?.();
    if(!rect||rect.width<=0||rect.height<=0||!anchor?.isConnected||w<192||h<155){
      if(!quota.hidden)hideQuota(false);
      controls.ui.closeStudio?.();shortcuts.hide();showing=false;host.hidden=true;motion.show(false);rim.suspend(true);return;
    }
    const left=options.side==='left',margin=12;
    const gap=left?rect.left:w-rect.right;
    if(controls.panel()&&!quota.hidden)hideQuota(false);
    const panel=controls.panel()||(!quota.hidden?'quota':assist.visible()?'alert':'');
    if(panel!=='alert')dock.querySelector('.assist-alert').hidden=true;
    let pet=clamp(options.size,56,Math.min(240,h-74,w-28));
    const rail=panel?0:shortcuts.room();
    // The small portrait needs a clear drag target beside the button column.
    const inset=rail?Math.max(0,Math.round((120-pet)/2)):0;
    let bottom=h-5;
    // Keep the send button accessible even with a narrow chat or an open side panel.
    const reading=panel==='history'||panel==='update';
    const editing=panel==='size'||panel==='history';
    const overview=center.enabled()&&!panel&&!options.collapsed;
    const panelWidth=editing?348:reading?336:panel?220:options.collapsed?0:overview?Math.min(center.width(),w-24):150;
    // Keep the editor's footprint independent of the slider value, including
    // at mouse-up and when switching between a tab and its version history.
    const maxPet=Math.min(240,w-28);
    const fitsBeside=w>=panelWidth+maxPet+2*margin+14;
    let panelBottom=bottom;
    if(gap<(editing&&fitsBeside?panelWidth+maxPet+12:Math.max(pet+inset,panelWidth))+margin+4 && rect.bottom>h-300){
      const top=anchor.closest('[data-codex-composer-root]')?.getBoundingClientRect?.().top;
      panelBottom=Math.max(106,Math.min(bottom,top>50?top-9:rect.top-144));
      if(!editing||gap<maxPet+margin+4)bottom=panelBottom;
    }
    // A growing composer must not move the editor under the pointer. Re-evaluate
    // on the next open, window resize or change of dock side.
    if(!editing)editorPlacement=null;
    else if(editorPlacement?.w===w&&editorPlacement.h===h&&editorPlacement.left===left){
      ({bottom,panelBottom}=editorPlacement);
    }else{
      // Even with a very tall draft, leave the header, tabs and a usable
      // scrolling area in view. In a very short window the editor takes priority.
      const floor=clamp(h-220,clamp(h-71,150,240),540);
      panelBottom=Math.max(panelBottom,floor);
      bottom=Math.max(bottom,Math.min(h-5,floor+66));
      editorPlacement={w,h,left,bottom,panelBottom};
    }
    // Protect all calendar cells. On a narrow home surface, rest above the card.
    const card=dashboard(),sideSpace=card?(left?card.left:w-card.right):w;
    if(!panel&&card&&sideSpace<Math.max(pet+inset,panelWidth)+margin+4&&bottom>card.top){
      bottom=Math.min(bottom,Math.max(60,card.top-8));
    }
    // On a short wide window there is more space beside the pet than above it.
    // Use the same position for every settings tab and its release history.
    const beside=editing&&fitsBeside&&Math.min(bottom-maxPet,panelBottom)<550;
    const reserve=Math.min(bottom-56,Math.max(clamp(Math.floor(bottom*.74),250,462),bottom-maxPet));
    const clearance=beside?32:editing?reserve:
      reading?Math.min(424,Math.max(180,bottom-pet)):panel==='quota'?(hint.hidden?279:315):panel?215:45;
    if(panel)bottom=Math.min(h-5,Math.max(bottom,clearance+56));
    pet=Math.min(pet,Math.max(56,bottom-clearance));
    // Reserve just one shortcut below the host buttons on very small pets.
    // Keep this stable across pointer entry so the button can't move mid-click.
    const footprint=Math.max(pet,Math.min(rail,bottom-clearance));
    const expanded=!panel&&!options.collapsed&&bottom>=footprint+(overview?218:161);
    const max=bottom-footprint,min=Math.min(max,expanded?(overview?244:159):clearance);
    const reach=Math.max(pet+inset,panelWidth);
    const fits=!card||(left?rect.left+10+reach<card.left-4:rect.right-10-reach>card.right+4);
    const edge=assist.prefs.edge&&!panel&&rect.top>pet+(overview?248:175)&&fits;
    bounds={min,max,pet,w,margin,home:anchor.getAttribute?.('data-composer-placement')==='home',hadCard:!!card,placement:placement(rect,card)};
    const y=edge?Math.round(rect.top-footprint+(footprint===pet?3:-4)):Math.round(min+options.y*(max-min));
    dock.style.setProperty('--pet',pet+'px');
    const panelEdge=beside?panelBottom:editing?Math.max(150,Math.min(reserve-10,panelBottom)):y-10;
    dock.classList.toggle('settings-beside',beside);
    dock.style.setProperty('--settings-lift',(y-panelEdge)+'px');
    dock.style.setProperty('--panel-room',Math.max(68,panelEdge-32)+'px');
    dock.style.left=left?(margin+inset)+'px':'auto';
    dock.style.right=left?'auto':(margin+inset)+'px';
    if(edge){
      const x=clamp(left?rect.left+10:rect.right-pet-10,margin+(left?0:reach-pet),w-pet-margin-(left?reach-pet:0));
      dock.style.left=(x+(left?inset:-inset))+'px';dock.style.right='auto';
    }
    dock.style.setProperty('--rail-offset',(left?-inset:inset)+'px');
    dock.classList.toggle('perched',edge);
    motion.perch?.(edge);
    dock.style.top=y+'px';
    dock.style.bottom='auto';
    dock.classList.toggle('left',left);
    bubble.hidden=!expanded;
    if(overview){
      dock.style.setProperty('--account-room',Math.max(0,y-24)+'px');center.fit(y-24);
    }
    face.setAttribute('aria-expanded',String(expanded));
    host.hidden=false;showing=true;motion.show(true);
    detailsOpen=blocked();
    const obstacles=pal.active()||rim.enabled()?xiRimObstacles(dock,rect,card,pal.active()):[];
    pal.place(rect,card,pet,left,obstacles,!panel&&!detailsOpen&&!waitingForUser);
    rim.suspend(false);
    if(rim.enabled())rim.place(rect,obstacles,waitingForUser||detailsOpen||dock.getAttribute('data-pose')==='working');
    nextRimProbe=Date.now()+2000;
    check();
    controls.checkUpdate();
    shortcuts.reflow();
    assist.placeProgress();
  }
  function later(){
    if(disposed||frame||settling)return;
    if(typeof requestAnimationFrame!=='function'){layout();return}
    frame=requestAnimationFrame(()=>{frame=0;layout()});
  }
  let checking=false;
  function check(){
    if(!showing||disposed||verified||checking||document.hidden||bubble.hidden||
       (motion.surface()===photo&&!photo.naturalWidth)||!source?.activityUntil||typeof requestAnimationFrame!=='function')return;
    checking=true;
    requestAnimationFrame(()=>requestAnimationFrame(()=>{
      checking=false;
      if(disposed||!showing||!host.isConnected||document.hidden||bubble.hidden||drag)return;
      const visible=n=>{
        const b=n.getBoundingClientRect();
        return b.width>1&&b.height>1&&b.left>=0&&b.top>=0&&
          b.bottom<=innerHeight+1&&b.right<=innerWidth+1&&
          (!n.checkVisibility||n.checkVisibility({opacityProperty:true,visibilityProperty:true}));
      };
      const surface=motion.surface();
      if(!visible(surface)||!visible(bubble))return;
      const rect=surface.getBoundingClientRect(),b=bubble.getBoundingClientRect();
      const quotaRows=xiQuotaRows(limits,Date.now()).filter(r=>r?.left!=null).length;
      verified=true;
      ctx.backend.call('rendered',{view:'companion',width:Math.round(rect.width),height:Math.round(rect.height),
        bubbleWidth:Math.round(b.width),bubbleHeight:Math.round(b.height),
        quotaRows,hasToday:today.textContent!=='—'}).then(ok=>{if(!ok)verified=false}).catch(()=>{verified=false});
    }));
  }
  const resize=typeof ResizeObserver==='function'?new ResizeObserver(later):null;
  function follow(node){
    if(node)center.tick(Date.now());
    if(node&&Date.now()>=nextCheck)render();
    const home=node?.getAttribute?.('data-composer-placement')==='home';
    if(node&&showing&&wasHome!=null&&wasHome!==home&&(rim.enabled()||pal.active())&&!drag){
      // The dashboard mounts from cache in the first two frames. Probe its
      // final position once, after those frames, even for a reused composer.
      clearTimeout(settling);
      if(frame&&typeof cancelAnimationFrame==='function'){cancelAnimationFrame(frame);frame=0}
      settling=setTimeout(()=>{settling=0;later()},38);
    }
    wasHome=node?home:null;
    if(node===anchor){
      if(showing&&!drag){
        controls.checkUpdate();assist.tick();
        if(settling)return;
        // A reused composer can change route without a resize. Reflow the
        // companion on the next frame, even during the normal probe cooldown.
        const ledge=pal.active()||rim.enabled();
        if(bounds&&bounds.home!==home&&ledge){nextProbe=0;later()}
        else if(Date.now()>=nextProbe&&bounds&&(assist.prefs.edge||ledge||bounds.hadCard||home)){
          nextProbe=Date.now()+140;
          if(placement(anchor.getBoundingClientRect(),dashboard())!==bounds.placement||
             ledge&&(detailsOpen!==blocked()||Date.now()>=nextRimProbe&&document.hasFocus()))later();
        }
      }
      return
    }
    resize?.disconnect();
    watchEditor(anchor,false);
    composing=false;shortcuts.hide();
    anchor=node;
    if(!quota.hidden)hideQuota(false);
    if(!node){controls.ui.closeStudio?.();clearTimeout(settling);settling=0;showing=false;host.hidden=true;motion.show(false);rim.suspend(true);drag=null;dock.classList.remove('dragging');return}
    watchEditor(node,true);
    rim.update(assist.prefs,new Date());
    resize?.observe(node);
    const composer=node.closest('[data-codex-composer-root]');
    if(composer)resize?.observe(composer);
    later();
  }
  function change(patch){
    Object.assign(options,patch);save();layout();
  }
  const reset=()=>{shortcuts.hide();hideQuota(false);assist.unpin();controls.close();change({side:'right',size:110,collapsed:false,y:1})};
  face.oncontextmenu=e=>{e.preventDefault();reset()};
  face.onclick=e=>{
    if(clickAfterDrag&&e.detail){clickAfterDrag=false;return}
    if(!quota.hidden){hideQuota();return}
    if(controls.panel()){controls.close();return}
    if(assist.visible()){assist.dismiss();return}
    if(e.pointerType==='touch'&&shortcuts.tap())return;
    if(e.detail&&assist.prefs.interact)motion.react?.('poke');
    change({collapsed:!options.collapsed});
  };
  face.onkeydown=e=>{
    if(e.key==='Escape'){change({collapsed:true});return}
    if(e.key==='Home'){e.preventDefault();reset();return}
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
      e.preventDefault();change({side:e.key==='ArrowLeft'?'left':'right'});
    }else if(e.key==='ArrowUp'||e.key==='ArrowDown'){
      e.preventDefault();change({y:clamp(options.y+(e.key==='ArrowUp'?-.06:.06),0,1)});
    }
  };
  face.onpointerdown=e=>{
    if(e.button!==0||drag||!bounds)return;
    const box=face.getBoundingClientRect();
    clickAfterDrag=false;
    face.setPointerCapture?.(e.pointerId);
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,left:box.left,top:box.top};
  };
  face.onpointermove=e=>{
    if(!drag&&assist.prefs.interact&&e.buttons===0){
      const r=face.getBoundingClientRect();
      if(e.clientY-r.top<r.height*.4&&Math.abs(e.movementX)>1)motion.react?.('pat');
    }
    if(!drag||e.pointerId!==drag.id)return;
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
    if(!clickAfterDrag&&Math.hypot(dx,dy)<5)return;
    const {min,max,w,pet}=bounds;
    if(!clickAfterDrag&&assist.prefs.interact)motion.react?.('carry');
    if(!clickAfterDrag){shortcuts.hide();pal.suspend();rim.suspend(true)}
    clickAfterDrag=true;
    dock.classList.add('dragging');
    dock.style.right='auto';
    dock.style.left=clamp(drag.left+dx,0,w-pet)+'px';
    dock.style.top=clamp(drag.top+dy,min,max)+'px';
  };
  function finish(e,commit){
    if(!drag||e.pointerId!==drag.id)return;
    const {w,min,max}=bounds;
    const y=clamp((drag.top+e.clientY-drag.y-min)/Math.max(1,max-min),0,1);
    drag=null;dock.classList.remove('dragging');
    if(commit&&clickAfterDrag){assist.unpin();change({side:e.clientX<w/2?'left':'right',y})}
    else layout();
  }
  face.onpointerup=e=>finish(e,true);
  face.onpointercancel=face.onlostpointercapture=e=>finish(e,false);
  function paintQuota(rows,now){
    if(quotaSlot)rows=center.readings(quotaSlot,now);
    rows.forEach((r,i)=>{
      const b=blocks[i];
      b.left.textContent=r?.left!=null?r.left+'%':'—';
      b.at.textContent=r?(r.cc?'CC Switch 查询 ':'快照 ')+stamp(r.at):'暂无本机额度记录';
      b.reset.textContent=r?.reset?r.approx?'预计重置 '+xiCcReset(r):'重置 '+stamp(r.reset):'未记录重置时间';
      if(!r||r.left==null){b.clock.textContent=r?'等待新快照':'暂无快照';return}
      if(!r.reset){b.clock.textContent='暂无倒计时';return}
      if(r.approx){b.clock.textContent='距重置 '+xiCcCountdown(r,now,true);return}
      const s=Math.ceil((r.reset-now)/1000),days=Math.floor(s/86400);
      const time=[Math.floor(s/3600)%24,Math.floor(s/60)%60,s%60].map(x=>String(x).padStart(2,'0')).join(':');
      b.clock.textContent='距重置 '+(days?days+' 天 ':'')+time;
    });
  }
  function stopClock(){clearInterval(ticker);ticker=null}
  function startClock(){
    stopClock();
    if(!quota.hidden&&!document.hidden)ticker=setInterval(()=>{
      if(disposed||quota.hidden||document.hidden||host.hidden||!host.isConnected){stopClock();return}
      const now=Date.now();
      if(now>=nextCheck)render();else paintQuota(xiQuotaRows(limits,now),now);
    },1000);
  }
  function hideQuota(restore=true){
    stopClock();quota.hidden=true;
    if(restore){layout();trigger?.focus?.({preventScroll:true})}
  }
  function showQuota(index,slot=null,origin=null){
    quotaSlot=slot;
    quotaTitle.textContent=slot?'✦  '+center.label(slot)+' 额度详情':'✦  额度详情';
    trigger=origin||(index<0?daily:amounts[index].parentElement);
    hint.hidden=index>=0;
    blocks.forEach(({block},i)=>block.toggleAttribute('data-selected',i===index));
    quota.hidden=false;render();layout();quota.scrollTop=0;startClock();
    hide.focus?.({preventScroll:true});
    if(typeof requestAnimationFrame==='function')requestAnimationFrame(()=>requestAnimationFrame(()=>{
      if(disposed||quota.hidden||document.hidden||!quota.isConnected||host.hidden)return;
      const b=quota.getBoundingClientRect();
      if(b.width&&b.height&&b.left>=0&&b.top>=0&&b.right<=innerWidth+1&&b.bottom<=innerHeight+1)
        ctx.backend?.call('rendered',{view:'quota-detail',width:Math.round(b.width),height:Math.round(b.height)}).catch(()=>{});
    }));
  }
  hide.onclick=()=>hideQuota();
  dock.addEventListener('keydown',e=>{
    if(!quota.hidden&&e.key==='Escape'){e.preventDefault();e.stopPropagation();hideQuota()}
  },true);
  daily.onclick=()=>{
    try{if(ctx.get?.('xiningUsageDetailsV1')?.openToday?.())return}catch{}
    showQuota(-1);
  };
  reload.onclick=e=>{
    if(!e.isTrusted||Date.now()-lastRequest<1200)return;
    if(center.enabled()){lastRequest=Date.now();center.requestRefresh(e);return}
    lastRequest=Date.now();render();refresh();
  };
  // Only the optional gaze effect samples page motion. No coordinates are saved.
  bubble.onmouseenter=render;
  photo.onload=check;
  photo.onerror=()=>{photo.hidden=true;el('span','','✦',face)};
  const url=ctx.asset?.('assets/companion.webp');
  if(url)photo.src=url;else photo.onerror();
  window.addEventListener('resize',later);
  const dragEvents=['dragstart','dragover','drop','dragend'];
  for(const type of dragEvents)window.addEventListener(type,dragOver,true);
  window.addEventListener('scroll',scroll,{capture:true,passive:true});
  const wake=()=>{if(document.hidden){shortcuts.hide();stopClock()}else{center.wake();render();later();startClock()}};
  document.addEventListener('visibilitychange',wake);
  return {host,follow,update,inherit,assist,track(id,data,waiting){
    const newThread=quotaThread!==id;
    if(waiting||newThread)shortcuts.hide();
    if(!waiting&&(newThread||waitingForUser)&&shortcuts.needsLayout())later();
    if(!quota.hidden&&quotaThread!==id){hideQuota(false);layout()}
    quotaThread=id;
    const previous=dock.getAttribute('data-pose');
    const transition=motion.sync(id,data,waiting);
    if(waitingForUser!==!!waiting||previous!==dock.getAttribute('data-pose')){
      waitingForUser=!!waiting;
      if(waitingForUser)pal.quiet();
      if(rim.enabled()||pal.active())later();
    }
    if(transition==='complete')motion.burst?.();
    controls.sync(id,data,transition,transition==='complete'&&assist.silentResult(id,data?.phase?.at));assist.track(id,data,waiting,transition);
  },dispose(){
    disposed=true;shortcuts.dispose();stopClock();center.dispose();resize?.disconnect();rim.dispose();pal.dispose();assist.dispose();motion.dispose();controls.dispose();
    watchEditor(anchor,false);clearTimeout(dropTimer);clearTimeout(scrollTimer);clearTimeout(settling);
    for(const type of dragEvents)window.removeEventListener(type,dragOver,true);
    window.removeEventListener('scroll',scroll,true);
    if(frame&&typeof cancelAnimationFrame==='function')cancelAnimationFrame(frame);
    window.removeEventListener('resize',later);
    document.removeEventListener('visibilitychange',wake);
    photo.onload=photo.onerror=null;
    host.remove();
  }};
}
