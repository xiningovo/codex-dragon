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
.look-pal[data-partner=bird]{--glow:#84e4ae}
.look-pal[data-partner=bee]{--glow:#ffce56}
.look-pal[data-partner=pixel]{--glow:#cf8eff}
.look-pal[data-partner=parrot]{--glow:#ff9783}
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
.quota-detail .quota-email{margin:4px 0 6px;color:#594188;font-size:12px;line-height:17px;font-weight:600;
  text-align:left;unicode-bidi:plaintext;overflow-wrap:anywhere;user-select:text}
.quota-detail .quota-email:empty{display:none}
.quota-detail .widgetrow button{flex:none;min-width:24px;min-height:24px}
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
// Passive local observations never send. Recovery warmups need separate per-account consent.
function xiAccountCenter(ctx,bubble,reload,daily,controls,assist,layout,refresh,localRows,openDetail){
  const root=el('div','account-root','',bubble);
  bubble.insertBefore(root,daily);root.hidden=true;
  const heading=el('div','account-heading','账号中心',root);
  const asof=el('span','account-asof','',heading);
  const count=el('span','account-count','4 个账号',heading);
  const content=el('div','account-content','',root);
  const list=el('div','account-list','',content);
  const message=el('div','account-message','',content);message.setAttribute('role','status');
  const actions=el('div','account-actions','',root);
  function button(parent,cls,text,fn){
    const b=el('button',cls,text,parent);b.type='button';b.onclick=fn;return b;
  }
  // Share the compact bubble's refresh control. Only its position and label change.
  const checkText=document.createElement('span');
  const warm=el('div','account-warm','',actions);
  const manual=button(warm,'account-manual','手动预热',e=>send(e,'manual'));
  const more=button(warm,'account-more','',()=>showMenu(menu.hidden));
  more.title='智能预热和预热历史';
  more.setAttribute('aria-label','更多预热操作');
  more.setAttribute('aria-expanded','false');
  const menu=el('div','account-warm-menu','',warm);
  menu.hidden=true;menu.id='account-warm-menu';
  menu.setAttribute('role','group');menu.setAttribute('aria-label','更多预热操作');
  more.setAttribute('aria-controls',menu.id);
  function choice(cls,icon,label,help,action){
    const b=button(menu,cls,'',e=>{
      if(menu.hidden||!e.isTrusted)return;
      showMenu(false);more.focus({preventScroll:true});action(e);
    });
    xiAccountIcon(b,icon);
    const text=el('span','','',b);
    el('span','',label,text);el('small','',help,text);
    return b;
  }
  const smart=choice('account-smart','smart','智能预热','仅预热周期已结束的账号',e=>send(e,'smart'));
  smart.title='仅预热已结束 5 小时周期的账号，可能消耗少量额度';
  const history=choice('account-history','history','预热历史','查看预热结果和耗时',()=>controls.warmHistory());
  const foot=el('div','account-foot','',root),stamp=el('span','account-stamp','',foot);
  function outside(e){
    const path=e.composedPath();
    if(!path.includes(more)&&!path.includes(menu))showMenu(false);
  }
  function showMenu(open){
    if(open===!menu.hidden)return;
    menu.hidden=!open;
    more.setAttribute('aria-expanded',String(open));
    bubble.toggleAttribute('data-warm-menu',open);
    // The list may be empty or fully collapsed. Keep the header clickable.
    menu.removeAttribute('data-inline');
    if(open&&menu.scrollHeight+6>content.clientHeight)menu.setAttribute('data-inline','');
    if(!disposed)layout();
    for(const type of ['pointerdown','focusin']){
      if(open)document.addEventListener(type,outside,true);
      else document.removeEventListener(type,outside,true);
    }
  }
  warm.addEventListener('keydown',e=>{
    if(e.target===manual)return;
    if(e.key==='Escape'&&!menu.hidden){
      e.preventDefault();e.stopPropagation();showMenu(false);more.focus({preventScroll:true});
    }else if(e.key==='ArrowDown'||e.key==='ArrowUp'){
      e.preventDefault();e.stopPropagation();showMenu(true);
      const last=e.target===smart||e.target===more&&e.key==='ArrowUp';
      (last||smart.disabled?history:smart).focus();
    }
  });
  const toggle=new Map(),cells=new Map();
  let disposed=false,reading=false,writing='',watching=false,revision='',probeAt=0,
      tickAt=0,health='',clearTimer=0,refreshAgain=false,compact=false,reported='',disconnected=0,localPeriod=0;
  let nextRun=0,nearRunUntil=0,auditSequence=0;
  const rpc=(action,timeout=15000)=>ctx.backend.call('startupUpdate',{action},{timeout});
  const set=(node,text)=>{if(node.textContent!==text)node.textContent=text};
  const profiles=controls.profiles;
  let routes=[];
  const alias=slot=>profiles.get(slot)?.name||'';
  const title=a=>a.quota?directory.address(a.quota):alias(a.slot)||a.label||'账号 '+a.slot;
  const directory=xiAccountDirectory(ctx,{root,content,heading,count,asof,bubble,button,set,alias,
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
      el('div','account-empty','暂无账号，请点上方「管理」添加或恢复',list);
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
    if(value&&bubble.hasAttribute('data-tight-stack'))content.scrollTop=0;
  }
  function note(value,error=false,brief=false){
    if(brief)foot.prepend(message);
    else if(message.parentElement===foot)list.after(message);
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
      if(near&&message.parentElement===foot)list.after(message);
      showMessage(near?'现在预热，'+time+' 定时预热可能因冷却跳过':'');
    }
  }
  function busy(){
    const pending=reading||!!writing||!!directory.active();
    const live=directory.enabled(),query=directory.querying();
    reload.disabled=pending||live&&!directory.number();
    smart.disabled=pending||health!=='ready';
    manualState(Date.now());
    set(checkText,query?'刷新中…':reading?'核对中…':live?'刷新额度':'全部检查');
    if(!root.hidden){
      reload.title=live?'查询列表中所有账号的额度。仅已开启恢复后预热的账号会在核实恢复后预热。':'核对本机路由，重读额度快照';
      reload.setAttribute('aria-label',checkText.textContent);
    }
    reload.setAttribute('aria-busy',String(query||reading));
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
    const top=el('div','account-row-top','',row);
    const head=button(top,'account-title','',()=>openDetail(a.slot,-1,head));
    head.setAttribute('aria-haspopup','dialog');
    const identity=el('span','account-identity','',head);
    const name=el('b','account-address','',identity),badge=el('span','account-badge','',identity);
    const credit=el('span','account-credit','',identity);
    const fold=button(top,'account-expand','',()=>{toggle.set(a.slot,details.hidden);paint(Date.now())});
    const details=el('div','account-lines','',row);
    const lines=['5 小时','每周'].map((label,i)=>{
      const item=button(details,'account-meter','',()=>openDetail(a.slot,i,item));
      el('span','period',label,item);
      const bar=el('i','','',el('span','allow-track','',item));
      return {item,bar,text:el('b','','',item),time:el('time','','',item),label};
    });
    return {row,head,name,badge,credit,fold,details,lines,account:a};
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
    const marks=[];
    for(const row of list.children){
      if(!row.dataset.slot)continue;
      const {head,badge,name,credit,fold,details,lines,account:a}=cells.get(Number(row.dataset.slot))||cells.get(row.dataset.slot);
      const rows=readings(a.slot,now),period=rows[0],latest=a.last?.state;
      const active=period?.left!=null&&period.reset>now;
      const missing=!a.quota&&health!=='ready'&&health!=='busy';
      const alert=!!a.quota?.issue||a.online&&a.quota?.restricted||rows.some(r=>r?.left===0)||
        !a.online&&['limited','rejected','invalid','transport','interrupted','unsent','offline'].includes(latest);
      const expanded=toggle.get(a.slot)??(!compact||marks.length<2);
      details.hidden=!expanded;fold.setAttribute('aria-expanded',String(expanded));row.toggleAttribute('data-folded',!expanded);
      const email=title(a),gift=xiResetCreditText(a.quota,now);
      const more=(expanded?'收起':'展开')+' '+email+' 的额度';
      if(fold.title!==more){fold.title=more;fold.setAttribute('aria-label',more)}
      credit.hidden=!gift.badge;set(credit,gift.badge||'');credit.toggleAttribute('data-soon',!!gift.soon);
      credit.title=gift.badge?gift.note:'';
      if(name.textContent!==email){
        // Prefer a line break at the domain boundary to splitting the last few letters.
        const at=email.indexOf('@');
        if(at<0)set(name,email);
        else name.replaceChildren(email.slice(0,at+1),document.createElement('wbr'),email.slice(at+1));
      }
      row.dataset.tone=missing||alert?'warn':a.current?'live':a.quota&&!a.quota.linked&&!a.quota.cc?'muted':active||a.online?'ok':'';
      const tag=missing?'连接异常':latest==='pending'?'预热中':rows.some(r=>r?.left===0)?'额度用完':
        alert?'查看异常':a.current?'使用中':active?'已预热':period?'待预热':'暂无快照';
      const status=latest==='pending'?'预热中':directory.describe(a,rows,now)||tag;
      marks.push({badge,status,current:a.current&&!!a.quota});
      row.toggleAttribute('data-current',!!a.current);
      const meta=[email,a.quota?directory.remark(a.quota):'',a.current?'当前账号':'',status,
        gift.badge?gift.badge+' · '+gift.note:'',a.quota?.cc?'由 CC Switch 托管，无需重复登录':'',xiQuotaErrors[a.quota?.issue],
        a.quota&&!a.current&&!a.quota.linked&&!a.quota.cc?'在「管理」中登录后可刷新':'',
        typeof a.slot==='number'&&xiWarmReasons[latest]].filter(Boolean).join(' · ');
      if(head.title!==meta)head.title=meta;
      const accessible=[email,a.current?'当前账号':'',gift.badge,status,'查看额度和重置详情'].filter(Boolean).join('，');
      if(head.getAttribute('aria-label')!==accessible)head.setAttribute('aria-label',accessible);
      lines.forEach(({item,bar,text,time,label},i)=>{
        const r=rows[i],n=r?.left;
        set(text,n==null?'—':n+'%');set(time,leftTime(r,now));
        item.dataset.level=n==null?'missing':n<=10?'urgent':n<=20?'low':'normal';
        bar.style.width=(n??0)+'%';
        const tip=email+' · '+label+(n==null?' · 等待新快照':'剩余 '+r.precise+'%')+
          (r?.reset?' · '+(r.approx?'预计重置 '+xiCcReset(r):'重置 '+new Date(r.reset).toLocaleString('zh-CN')):'')+
          (r?.at?(r.cc?' · CC Switch 查询 ':' · 快照 ')+new Date(r.at).toLocaleString('zh-CN'):'');
        if(item.title!==tip){item.title=tip;item.setAttribute('aria-label',tip)}
      });
    }
    // A shared timestamp belongs to the list only if every row agrees.
    const common=marks[0]?.status;
    const shared=marks.length>1&&/^(?:CC · |已查 |快照 )\d/.test(common)&&
      !common.includes('待登录')&&marks.every(m=>m.status===common);
    stamp.hidden=!shared;
    set(stamp,shared?common.replace('CC · ','CC Switch · '):'');
    for(const {badge,status,current} of marks){
      const text=[current?'当前':'',shared?'':status].filter(Boolean).join(' · ');
      set(badge,text);badge.hidden=!text;
    }
    receipt();
  }
  function receipt(){
    if(document.hidden||bubble.hidden||!bubble.isConnected||root.hidden||!cells.size||directory.managing()||!ctx.backend?.call)return;
    const box=bubble.getBoundingClientRect();
    if(!box.width||!box.height||box.left<0||box.right>innerWidth+1||box.top<0||box.bottom>innerHeight+1)return;
    const snapshotRows=list.querySelectorAll('.account-meter:not([data-level=missing])').length;
    const hasToday=/\d/.test(daily.textContent);
    const area=list.getBoundingClientRect(),clip=content.getBoundingClientRect();
    const visibleAccounts=[...list.children].filter(row=>{
      const rect=row.querySelector('.account-title').getBoundingClientRect();
      return rect.top>=Math.max(area.top,clip.top)-1&&rect.bottom<=Math.min(area.bottom,clip.bottom)+1;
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
    reload.classList.toggle('account-check',enabled);
    if(enabled){
      bubble.title='';bubble.setAttribute('aria-label','账号中心 · '+cells.size+' 个账号');
      actions.prepend(reload);reload.replaceChildren();xiAccountIcon(reload,'refresh');reload.appendChild(checkText);
      foot.appendChild(daily);
    }else{
      showMenu(false);bubble.insertBefore(reload,root);reload.textContent='↻';bubble.appendChild(daily);
      reload.title='刷新本机快照与今日用量';reload.setAttribute('aria-label',reload.title);
    }
    layout();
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
    if(!root.hidden&&!watching&&directory.due(now))return;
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
  controls.ui.resetReminder=xiQuotaReminders(ctx,()=>root.hidden?[]:[...cells.values()].map(c=>c.account),key=>{
    const cell=[...cells.values()].find(c=>c.account.quota?.key===key);
    if(cell&&!root.hidden)openDetail(cell.account.slot,-1,cell.head);
  });
  return {enabled:()=>!root.hidden,tick,paint,inspect,readings,requestRefresh,
    account:slot=>cells.get(slot)?.account,run:directory.run,bound:directory.bound,
    ready:()=>health==='ready',pending:()=>reading||!!writing||!!directory.active(),
    count:()=>cells.size,width:()=>296,closeMenu:()=>showMenu(false),
    leaveManager:()=>{if(directory.managing())directory.show(false)},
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
    label:slot=>cells.has(slot)?title(cells.get(slot).account):'该账号已移出列表',
    fit(space){const small=space<372;bubble.toggleAttribute('data-small-room',small);
      if(compact!==small){compact=small;paint(Date.now())}},
    wake(){probeAt=0;tickAt=0},dispose(){disposed=true;showMenu(false);directory.dispose();clearTimeout(clearTimer)}};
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
  el('style','',xiCompanionCSS+xiAccountDirectoryCss+xiQuotaResetCss+xiDragonCss+xiControlsCss+xiAssistCss+xiPalChooserCss+xiPresetCss+xiRimCss+xiShortcutCss+xiStickerCss+xiTaskTreeCss+xiTaskProgressCss+xiTaskMonitorCss+xiDesktopCss+xiInboxCss+xiBoardCss+xiEtaCss+xiStepCss+xiConversationCss+xiHandoffCss+xiWorkbenchCss+xiProjectSyncCss+xiCheckpointCss+xiOverviewCss+xiTodayCss+xiTodayPeekCss+xiWindowCss,root);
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
  el('h4','','✦  额度详情',heading);
  const hide=el('button','','×',heading);
  hide.type='button';hide.setAttribute('aria-label','关闭额度详情');
  const quotaBody=el('div','quota-scroll','',quota);
  const quotaEmail=el('div','quota-email','',quotaBody);
  const blocks=labels.map(label=>{
    const block=el('div','quota-block','',quotaBody);
    const top=el('div','widgetrow','',block);
    el('span','',label,top);
    return {block,left:el('b','','',top),clock:el('div','clock','',block),
      reset:el('small','','',block),at:el('small','','',block)};
  });
  const hint=el('div','missing-help','请启用或更新「用量统计」插件，查看今日明细。',quotaBody);
  let ticker=null,trigger=null,quotaThread,quotaSlot=null;
  function blocked(){
    if(!quota.hidden||bubble.dataset.view==='manage'||bubble.hasAttribute('data-querying')||bubble.hasAttribute('data-warm-menu'))return true;
    try{return !!ctx.get?.('xiningUsageDetailsV1')?.isOpen?.()}catch{return false}
  }
  const controls=xiControls(ctx,dock,size,options,layout,save,blocked,
    key=>{if(assist.prefs.updates)motion.updateAction?.(key)});
  const area=()=>[anchor?.closest('[data-codex-composer-root]')?.getBoundingClientRect(),anchor?.getBoundingClientRect(),dashboard()];
  const assist=xiAssistant(ctx,dock,motion,controls,layout,blocked,rim,pal,area);
  controls.ui.warmCue=(row,source)=>motion.warm?.(row,source);
  const center=xiAccountCenter(ctx,bubble,reload,daily,controls,assist,later,refresh,
    now=>xiQuotaRows(limits,now),(slot,i,node)=>showQuota(i,slot,node));
  const resetView=xiQuotaResetDetail(quotaBody,center);
  const quickHeight=dock.querySelector('.preheat-quick')?82:dock.querySelector('.restart-quick')?52:22;
  const coarse=window.matchMedia?.('(pointer: coarse)');
  const handleButton=button('bubble-handle','展开小白龙用量面板');
  handleButton.hidden=true;
  const bubbleDismiss=button('bubble-dismiss','收起用量面板');
  bubbleDismiss.hidden=true;bubbleDismiss.textContent='×';
  let requested=false,temporary=false;
  function showBubble(open,focus=false){
    if(!open)center.leaveManager();
    const restore=!open&&temporary;
    temporary=open&&!options.collapsed&&bubble.hidden;
    requested=open;
    if(!restore&&options.collapsed===open)change({collapsed:!open});
    else layout();
    if(focus){
      const target=open?(bubbleDismiss.hidden?bubble.querySelector('button:not([hidden]):not(:disabled)'):bubbleDismiss):
        handleButton.hidden?face:handleButton;
      target?.focus?.({preventScroll:true});
    }
  }
  handleButton.onclick=()=>showBubble(true,true);
  bubbleDismiss.onclick=()=>showBubble(false,true);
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
    collapsed:()=>bubble.hidden,
    toggleBubble:()=>showBubble(bubble.hidden),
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
    for(const type of ['focusin','focusout'])node[method](type,editorFocus,true);
  }
  function editorFocus(){
    if(bounds?.overEditor)later();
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
  const placement=(r,b)=>[r?.left,r?.top,r?.right,r?.bottom,b?.left,b?.right,b?.top,b?.bottom].map(n=>Math.round(n||0)).join('/');
  function layout(){
    if(disposed||drag)return;
    const w=window.innerWidth||globalThis.innerWidth,h=window.innerHeight||globalThis.innerHeight;
    const vv=window.visualViewport;
    const view=vv?.width&&vv.height?{left:vv.offsetLeft,top:vv.offsetTop,width:Math.min(w,vv.width),height:Math.min(h,vv.height)}:
      {left:0,top:0,width:w,height:h};
    const rect=anchor?.getBoundingClientRect?.();
    if(!rect||rect.width<=0||rect.height<=0||!anchor?.isConnected||view.width<192||view.height<155){
      center.closeMenu();shortcuts.hide();showing=false;host.hidden=true;motion.show(false);rim.suspend(true);return;
    }
    const left=options.side==='left',card=dashboard();
    if(controls.panel()&&!quota.hidden)hideQuota(false);
    const panel=controls.panel()||(!quota.hidden?'quota':assist.visible()?'alert':'');
    if(panel!=='alert')dock.querySelector('.assist-alert').hidden=true;
    const editing=panel==='size'||panel==='history';
    const overview=center.enabled()&&!panel&&!options.collapsed;
    const kind=editing?'settings':panel==='quota'&&resetView.active()?'detail':panel||
      (options.collapsed?'':overview?'account':'basic');
    const composer=anchor.closest('[data-codex-composer-root]')?.getBoundingClientRect?.()||rect;
    const rail=panel?0:shortcuts.room();
    const home=anchor.getAttribute?.('data-composer-placement')==='home';
    const geometry=placement(composer,card);
    const editorId=[view.left,view.top,view.width,view.height,left,geometry,options.y].join('/');
    if(!editing||editorPlacement?.id!==editorId)editorPlacement=null;
    const progress=assist.hasProgress();
    const pos=xiWindowLayout({
      view,composer,calendar:card,left,ratio:options.y,size:options.size,rail,quick:quickHeight,
      edge:assist.prefs.edge&&!panel,kind,explicit:requested||blocked(),
      touch:coarse?.matches,locked:editorPlacement,progress
    });
    const {x,y,pet,inset,min,max,box,perched=false}=pos;
    if(editing&&!editorPlacement)editorPlacement={id:editorId,box,base:pos};
    const overEditor=box?.mode==='sheet'&&box.y+box.room>composer.top&&
      box.x<composer.right&&box.x+box.width>composer.left&&box.y<composer.bottom;
    bounds={min,max,pet,x0:view.left,w:view.width,home,placement:geometry,progress,overEditor};
    const handle=!!box?.handle;
    const expanded=!!box&&!panel&&!handle;
    const sheet=box?.mode==='sheet';
    if((pos.occluded&&!requested&&!panel&&!blocked())||
      (overEditor&&anchor.contains(document.activeElement))){
      // Keep observing the anchor even while the editor uses the entire view.
      showing=true;host.hidden=true;shortcuts.hide();motion.show(false);pal.suspend();rim.suspend(true);
      return;
    }
    dock.style.setProperty('--pet',pet+'px');
    dock.style.setProperty('--rail-offset',(left?-inset:inset)+'px');
    dock.style.left=x+'px';dock.style.right='auto';dock.style.top=y+'px';dock.style.bottom='auto';
    dock.classList.toggle('perched',perched);
    dock.classList.toggle('left',left);
    dock.classList.toggle('settings-beside',editing&&box?.mode==='beside');
    dock.toggleAttribute('data-folded-pet',sheet);
    dock.toggleAttribute('data-stack-progress',!!box?.stacked);
    dock.toggleAttribute('data-short-rail',pos.foot<quickHeight);
    dock.toggleAttribute('data-tiny-pet',!!pos.tiny);
    dock.dataset.placement=box?.mode||'closed';
    dock.dataset.kind=handle?'handle':kind;
    dock.toggleAttribute('data-narrow-panel',!!box&&box.width<320);
    dock.toggleAttribute('data-slim-panel',!!box&&box.width<267);
    dock.toggleAttribute('data-low-panel',!!box&&box.room<290);
    dock.toggleAttribute('data-short-panel',!!box&&box.room<132);
    if(box){
      const style=dock.style;
      style.setProperty('--float-x',box.x-x+'px');
      style.setProperty('--float-y',box.y-y+'px');
      style.setProperty('--float-bottom',y+pet-box.y-box.room+'px');
      style.setProperty('--float-width',box.width+'px');
      style.setProperty('--float-tail',clamp(x+pet*.5-box.x,20,box.width-20)+'px');
      style.setProperty('--panel-room',box.room+'px');
      dock.toggleAttribute('data-float-start',!!box.alignTop);
    }
    motion.perch?.(perched);
    bubble.hidden=!expanded;handleButton.hidden=!handle;
    if(handle){
      const label=overview?'账号中心':'剩余额度';
      if(handleButton.textContent!==label){handleButton.textContent=label;handleButton.setAttribute('aria-label','展开'+label)}
    }
    face.setAttribute('aria-expanded',String(expanded));
    if(!expanded)center.closeMenu();
    if(overview&&expanded){
      dock.style.setProperty('--account-room',box.room+'px');
      center.fit(box.room);
    }
    bubbleDismiss.hidden=!sheet||!expanded;
    if(!bubbleDismiss.hidden){
      const title=overview?bubble.querySelector('.account-heading'):bubble.querySelector('.heading');
      if(bubbleDismiss.parentNode!==title)title.append(bubbleDismiss);
    }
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
  const composerRect=node=>node?.closest('[data-codex-composer-root]')?.getBoundingClientRect?.()||node?.getBoundingClientRect?.();
  // ResizeObserver runs after animation callbacks but before paint. Moving
  // this independent overlay here avoids one stale frame as the editor grows.
  const resize=typeof ResizeObserver==='function'?new ResizeObserver(()=>{
    if(disposed||drag||settling||!anchor)return;
    if(!showing||placement(composerRect(anchor),dashboard())!==bounds?.placement)layout();
  }):null;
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
        if(bounds&&(bounds.home!==home||bounds.progress!==assist.hasProgress())){nextProbe=0;later()}
        else if(Date.now()>=nextProbe&&bounds){
          nextProbe=Date.now()+(home||ledge?140:360);
          if(placement(composerRect(anchor),dashboard())!==bounds.placement||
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
    if(!node){editorPlacement=null;center.closeMenu();controls.ui.closeStudio?.();clearTimeout(settling);settling=0;showing=false;host.hidden=true;motion.show(false);rim.suspend(true);drag=null;dock.classList.remove('dragging');return}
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
  const reset=()=>{requested=false;temporary=false;shortcuts.hide();hideQuota(false);assist.unpin();controls.close();change({side:'right',size:110,collapsed:false,y:1})};
  face.oncontextmenu=e=>{e.preventDefault();reset()};
  face.onclick=e=>{
    if(clickAfterDrag&&e.detail){clickAfterDrag=false;return}
    if(!quota.hidden){hideQuota();return}
    if(controls.panel()){controls.close();return}
    if(assist.visible()){assist.dismiss();return}
    if(e.pointerType==='touch'&&shortcuts.tap())return;
    if(e.detail&&assist.prefs.interact)motion.react?.('poke');
    showBubble(bubble.hidden);
  };
  face.onkeydown=e=>{
    if(e.key==='Escape'){showBubble(false);return}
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
    const {min,max,w,pet,x0}=bounds;
    if(!clickAfterDrag&&assist.prefs.interact)motion.react?.('carry');
    if(!clickAfterDrag){shortcuts.hide();pal.suspend();rim.suspend(true)}
    clickAfterDrag=true;
    dock.classList.add('dragging');
    dock.style.right='auto';
    dock.style.left=clamp(drag.left+dx,x0,x0+w-pet)+'px';
    dock.style.top=clamp(drag.top+dy,min,max)+'px';
  };
  function finish(e,commit){
    if(!drag||e.pointerId!==drag.id)return;
    const {w,min,max,x0}=bounds;
    const y=max<=min?options.y:clamp((drag.top+e.clientY-drag.y-min)/(max-min),0,1);
    drag=null;dock.classList.remove('dragging');
    if(commit&&clickAfterDrag){assist.unpin();change({side:e.clientX<x0+w/2?'left':'right',y})}
    else layout();
  }
  face.onpointerup=e=>finish(e,true);
  face.onpointercancel=face.onlostpointercapture=e=>finish(e,false);
  function paintQuota(rows,now){
    if(quotaSlot){
      if(resetView.draw(now)===false){hideQuota(false);later();return}
      rows=center.readings(quotaSlot,now);
      const label=center.label(quotaSlot);
      if(quotaEmail.textContent!==label)quotaEmail.textContent=label;
    }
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
    stopClock();quota.hidden=true;quotaEmail.textContent='';quotaSlot=null;
    resetView.clear();quota.removeAttribute('data-reset-view');
    if(restore){layout();trigger?.focus?.({preventScroll:true})}
  }
  function showQuota(index,slot=null,origin=null){
    quotaSlot=slot;
    resetView.show(slot);quota.toggleAttribute('data-reset-view',resetView.active());
    trigger=origin||(index<0?daily:amounts[index].parentElement);
    hint.hidden=index>=0||!!slot;
    blocks.forEach(({block},i)=>block.toggleAttribute('data-selected',i===index));
    quota.hidden=false;render();layout();quota.scrollTop=0;quotaBody.scrollTop=0;startClock();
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
    else if(e.key==='Escape'&&!e.isComposing&&!bubble.hidden&&bubble.contains(e.target)&&
       bubble.dataset.view!=='manage'&&!bubble.hasAttribute('data-warm-menu')){
      e.preventDefault();e.stopPropagation();showBubble(false,true);
    }
  },true);
  daily.onclick=()=>{
    try{if(ctx.get?.('xiningUsageDetailsV1')?.openToday?.())return}catch{}
    showQuota(-1);
  };
  reload.onclick=e=>{
    if(!e.isTrusted)return;
    if(center.enabled())return center.requestRefresh(e);
    if(Date.now()-lastRequest<1200)return;
    lastRequest=Date.now();render();refresh();
  };
  // Only the optional gaze effect samples page motion. No coordinates are saved.
  bubble.onmouseenter=render;
  photo.onload=check;
  photo.onerror=()=>{photo.hidden=true;el('span','','✦',face)};
  const url=ctx.asset?.('assets/companion.webp');
  if(url)photo.src=url;else photo.onerror();
  window.addEventListener('resize',later);
  window.visualViewport?.addEventListener('resize',later);
  window.visualViewport?.addEventListener('scroll',later);
  coarse?.addEventListener?.('change',later);
  const dragEvents=['dragstart','dragover','drop','dragend'];
  for(const type of dragEvents)window.addEventListener(type,dragOver,true);
  window.addEventListener('scroll',scroll,{capture:true,passive:true});
  const wake=()=>{if(document.hidden){center.closeMenu();shortcuts.hide();stopClock()}else{center.wake();render();later();startClock()}};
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
    disposed=true;shortcuts.dispose();stopClock();resetView.clear();center.dispose();resize?.disconnect();rim.dispose();pal.dispose();assist.dispose();motion.dispose();controls.dispose();
    watchEditor(anchor,false);clearTimeout(dropTimer);clearTimeout(scrollTimer);clearTimeout(settling);
    for(const type of dragEvents)window.removeEventListener(type,dragOver,true);
    window.removeEventListener('scroll',scroll,true);
    if(frame&&typeof cancelAnimationFrame==='function')cancelAnimationFrame(frame);
    window.removeEventListener('resize',later);
    window.visualViewport?.removeEventListener('resize',later);
    window.visualViewport?.removeEventListener('scroll',later);
    coarse?.removeEventListener?.('change',later);
    document.removeEventListener('visibilitychange',wake);
    photo.onload=photo.onerror=null;
    host.remove();
  }};
}
