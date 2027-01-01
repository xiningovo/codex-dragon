// Personal quota accounts are distinct from the four CC Switch warmup routes.
const xiAccountDirectoryCss=`
.bubble.account-center[data-directory]{width:min(282px,calc(100vw - 24px));padding-top:8px}
[data-directory] .account-heading{min-height:30px;padding:0 29px 5px 2px;gap:4px;white-space:nowrap}
[data-directory] .account-heading .account-count{margin:0 auto 0 1px;min-width:18px;border-radius:10px;
  background:#eee8fc;color:#6c4caf;padding:1px 4px;text-align:center;line-height:15px;font-weight:650}
[data-directory] .account-heading button{flex:none;min-height:24px;padding:2px 7px;color:#6849a4;
  font-size:11.5px;font-weight:600;text-align:center}
[data-directory] .account-heading .account-manage{background:#eee7fb}
[data-directory] .account-heading .account-manage:hover{background:#e3d8fa}
[data-directory] .account-heading .account-privacy{display:grid;place-items:center;padding:3px 5px}
.account-privacy svg{display:block;width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:1.65;stroke-linecap:round;stroke-linejoin:round}
.account-privacy[aria-pressed=false] path:last-child{display:none}
[data-directory].account-center .refresh{top:8px;right:9px}
[data-directory] .account-row{padding:4px 2px}
[data-directory] .account-title{gap:5px;line-height:20px}
[data-directory] .account-title b{flex:1;text-align:left}
[data-directory] .account-title span{max-width:65%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
[data-directory] .account-address{display:block;margin:0 2px 2px;color:#675887;font-size:11.5px;line-height:16px;
  overflow-wrap:anywhere;user-select:text;cursor:text;unicode-bidi:plaintext;text-align:left}
[data-directory] .account-row:has(.account-title[aria-expanded=false]) .account-address{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
[data-directory] .account-meter{height:18px}
[data-directory] .account-meter time{width:58px}
[data-directory] .account-row[data-tone=muted] .account-title span{background:#eeeaf7;color:#695d80}
[data-directory] .account-row[data-tone=warn] .account-title:before{background:#c86447;box-shadow:0 0 0 2px #f8e5df}
[data-directory] .account-row[data-tone=live] .account-title b{color:#5b3da5}
[data-directory] .account-actions{padding-top:6px}
[data-directory] .account-message{white-space:pre-line}
[data-directory] .account-actions .account-check{background:#ece5fc;color:#5d4097}
[data-directory] .account-actions .account-check:hover{background:#e4d9fa}
[data-directory][data-independent] .account-actions{grid-template-columns:1fr}
[data-directory][data-independent] .account-actions button:not(.account-check){display:none}
[data-directory][data-view=manage] .account-heading{padding-right:0}
[data-view=manage] :is(.account-list,.account-message,.account-actions,.today,.refresh,.account-scope){display:none!important}
.account-scope{margin:0 0 3px;color:#786b90;font-size:10.5px;line-height:16px;text-align:center}
[data-directory][data-different] .account-list{max-height:max(42px,calc(var(--account-room,520px) - 142px))}
[data-directory][data-different][data-notice] .account-list{max-height:max(42px,calc(var(--account-room,520px) - 182px))}
.account-editor{display:flex;flex-direction:column;max-height:max(110px,calc(var(--account-room,520px) - 48px));text-align:left}
.account-editor-list{min-height:0;overflow:auto;overscroll-behavior:contain;scrollbar-width:thin;scrollbar-color:#d9ccee transparent}
.account-editor button,.account-empty button{min-height:27px;font-weight:600;font-size:11.5px;color:#654199;
  padding:3px 8px;text-align:center;background:#efe9fb;white-space:nowrap}
.account-editor .ad-intro{font-size:11px;line-height:16px;color:#665982;margin:3px 0 7px}
.account-editor .ad-row{border-top:1px solid #e6dff6;padding:7px 1px;display:grid;gap:4px}
.account-editor .ad-row[data-hidden]{color:#746889}
.account-editor .ad-line{display:flex;gap:5px;align-items:center}
.account-editor .ad-title{font-size:11px;line-height:16px;color:#786894;min-width:0;flex:1;overflow-wrap:anywhere}
.account-editor .ad-mail{font-size:12px;color:#453265;font-weight:600;line-height:17px;user-select:text;overflow-wrap:anywhere;unicode-bidi:plaintext}
.account-editor .ad-remove{color:#a64556;background:#fceff1}
.account-editor .ad-remove:hover{background:#f8dfe3}
.account-editor .ad-confirm{color:#9e3743;font-size:11.5px;line-height:17px}
.account-editor .ad-confirm-delete{background:#ae3c53;color:white}
.account-editor .ad-confirm-delete:hover{background:#9e344b}
.account-editor .ad-note{font-size:11px;line-height:16px;background:#eee7fb;padding:5px 7px;color:#5d4089;border-radius:7px;overflow-wrap:anywhere;
  margin:4px 0 0;max-height:48px;overflow:auto}
.account-editor .ad-note:empty{display:none}
.account-editor .ad-note[data-error=true]{color:#9d343f;background:#ffede9}
.account-editor .ad-footer{flex:none;display:flex;gap:6px;padding:6px 0 1px}
.account-editor .ad-footer button{flex:1;min-height:30px}
.account-editor .ad-add,.account-empty .ad-open{background:#704bc2;color:white}
.account-editor .ad-add:hover,.account-empty .ad-open:hover{background:#633fb4}
.account-empty{padding:10px 3px;text-align:center;display:grid;gap:6px;color:#74658c;font-size:11.5px}
[data-directory][data-small-room] .account-row{padding-block:2px}
[data-directory][data-small-room] .account-meter{height:16px}
[data-directory][data-small-room] .account-address{font-size:11px;line-height:15px}
@media(max-width:267px){
  [data-directory] .account-heading{gap:2px;padding-right:24px;font-size:12px}
  [data-directory] .account-heading button{padding-inline:5px}
  [data-directory] .account-heading .account-count{font-size:10px}
  [data-directory].account-center .refresh{right:5px}
  .account-editor button{padding-inline:6px;font-size:11px}
  [data-directory] .account-meter time{width:52px}
}
`;
const xiQuotaErrors={
  client:'未能启动 Codex 客户端，请检查桌面版安装。',browser:'未能打开官方登录页，请检查默认浏览器。',
  expired:'登录已失效，请重新登录。',network:'额度查询失败，请检查网络后重试。',busy:'有账号操作正在进行，请稍后再试。',
  missing:'服务没有返回可用的额度窗口。',storage:'无法访问本机账号数据，请稍后再试。',changed:'账号已变化，请核对列表后重试。',
  cancelled:'已取消登录。',limit:'最多可保存 12 个独立登录。',timeout:'操作超时，请重试。',throttled:'查询过于频繁，请稍后重试。',
  current:'这是当前账号，可直接刷新。请在浏览器中选择其他账号。',duplicate:'该账号已添加，无需重复登录。',
  mismatch:'邮箱或工作区不匹配，请选择对应账号重新登录。',binding:'未能核对 CC Switch 账号绑定。',
  ccClosed:'请打开 CC Switch，可最小化',
  ccPage:'打开 CC Switch 的 Codex 页或授权中心',
  ccChanged:'CC Switch 页面已变，请重试',
  ccUnconfirmed:'CC Switch 未确认更新，请稍后重试',
  ccUnavailable:'请在 CC Switch 检查对应账号',
  ccRuntime:'请给 Python 3.11 安装 comtypes'
};
function xiCcCountdown(r,now,detail=false){
  if(r.underMinute)return '1 分钟内';
  const minutes=Math.ceil((r.reset-now)/(r.approx*60000))*r.approx;
  const hours=Math.floor(minutes/60),mins=minutes%60;
  if(hours>=24)return '约'+Math.floor(hours/24)+'天'+hours%24+'时';
  if(r.approx===60)return '约'+hours+'小时';
  if(detail)return '约'+(hours?hours+'小时':'')+mins+'分';
  return '约'+hours+':'+String(mins).padStart(2,'0');
}
function xiCcReset(r){
  const low=r.underMinute?r.at:r.reset,high=low+60000*r.approx;
  const fmt=t=>new Date(t).toLocaleString('zh-CN',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
  return fmt(low)+' 至 '+fmt(high);
}
function xiAccountDirectory(ctx,{root,heading,count,asof,bubble,reload,button,set,title,update,blocked,busy,note,recheck,layout}){
  let catalog=null,managing=false,confirm='',active='',ticket='',cancelling=false,disposed=false,privateMode=false;
  const preview=new Map();
  try{privateMode=ctx.storage.get('quota-private-v1')===true}catch{}
  const eye=button(heading,'account-privacy','',()=>{
    privateMode=!privateMode;
    try{ctx.storage.set('quota-private-v1',privateMode)}catch{}
    privacy();update();if(managing)draw();
  });
  const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');
  svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');
  for(const d of ['M2 12Q12 -3 22 12Q12 27 2 12Z M15 12a3 3 0 1 1-6 0a3 3 0 1 1 6 0','M4 4L20 20']){
    const p=document.createElementNS(ns,'path');p.setAttribute('d',d);svg.appendChild(p);
  }
  eye.appendChild(svg);
  const manage=button(heading,'account-manage','管理',()=>show(!managing));
  manage.setAttribute('aria-expanded','false');manage.setAttribute('aria-label','管理账号');
  const panel=el('section','account-editor','',root);panel.hidden=true;panel.setAttribute('aria-label','管理账号');
  const entries=el('div','account-editor-list','',panel);
  const feedback=el('div','ad-note','',panel);feedback.setAttribute('role','status');
  const foot=el('div','ad-footer','',panel);
  const add=button(foot,'ad-add','＋ 添加账号',e=>run(e,'login'));
  const abort=button(foot,'ad-cancel-login','取消登录',e=>{
    if(!allowed(e)||!ticket||active!=='login'||cancelling)return;
    cancelling=abort.disabled=true;hint('正在取消登录…');
    call({op:'cancel',ticket}).catch(()=>{cancelling=abort.disabled=false});
  });
  const scope=el('div','account-scope','预热仍使用 CC Switch 绑定的 4 个账号',root);
  root.insertBefore(scope,root.querySelector('.account-actions'));
  scope.hidden=eye.hidden=manage.hidden=abort.hidden=true;
  const allowed=e=>e?.isTrusted&&!disposed&&!document.hidden&&document.hasFocus?.()!==false;
  const call=args=>ctx.backend.call('startupUpdate',{action:'quotaCenter',...args},{timeout:17000});
  const valid=c=>c?.state==='ready'&&/^[a-f0-9]{32}$/.test(c.revision)&&Array.isArray(c.rows)&&c.rows.length<=128
    &&c.rows.every(r=>r&&/^[a-f0-9]{32}$/.test(r.key)&&typeof r.email==='string'&&r.email.length<=254
      &&(r.slot==null||Number.isInteger(r.slot)&&r.slot>=1&&r.slot<=4))&&new Set(c.rows.map(r=>r.key)).size===c.rows.length;
  function privacy(){
    eye.title=privateMode?'显示邮箱':'隐藏邮箱';
    eye.setAttribute('aria-label',eye.title);eye.setAttribute('aria-pressed',String(privateMode));
  }
  function address(row){
    if(!row?.email)return row?.current?'刷新后显示邮箱':'未记录邮箱';
    if(!privateMode)return row.email;
    const [name,domain]=row.email.split('@');
    return name.slice(0,1)+'***@'+(domain||'').slice(0,1)+'***';
  }
  function label(row){
    return row.slot?title(row):row.current?'当前账号':row.cc?'托管账号':'独立账号';
  }
  function hint(t,error=false){set(feedback,t);feedback.dataset.error=String(error)}
  function draw(focusKey){
    const top=entries.scrollTop;
    entries.replaceChildren();
    el('div','ad-intro',catalog.rows.some(r=>r.cc)?'已连接 CC Switch 的账号无需再次登录。移除只影响额度列表，预热计划不变。':
       catalog.profile?'登录后可同步额度。这里只管理额度列表，不会切换账号或更改预热计划。':
       '新账号通过浏览器独立登录，不会切换当前 Codex 账号。',entries);
    let next;
    for(const row of [...catalog.rows].sort((a,b)=>Number(a.hidden)-Number(b.hidden)||Number(b.current)-Number(a.current))){
      const item=el('div','ad-row','',entries);
      item.toggleAttribute('data-hidden',!!row.hidden);
      el('div','ad-mail',address(row),item);
      const line=el('div','ad-line','',item);
      if(confirm===row.key){
        el('span','ad-title ad-confirm',row.base&&!row.linked?'仅移出列表，可恢复':'移除并清除独立登录？',line);
        const no=button(line,'ad-back','取消',()=>{confirm='';draw(row.key)});
        button(line,'ad-confirm-delete','确认移除',e=>run(e,'remove',row.key));
        next=no;
      }else{
        const state=row.hidden?'已移除':row.cc?(row.linked?'CC Switch + 独立登录':'CC Switch'):
          row.current?'直接查询':row.linked?(row.issue==='expired'?'登录失效':'已登录'):'待登录';
        el('span','ad-title',label(row)+' · '+state,line);
        if(!row.hidden&&!row.current&&(!row.cc||row.linked)){
          const sign=button(line,'ad-login',row.linked?'重新登录':'登录',e=>run(e,'login',row.key));
          sign.setAttribute('aria-label',(row.linked?'重新登录':'登录')+' '+address(row));
        }
        const change=row.hidden?button(line,'ad-restore','恢复',e=>run(e,'restore',row.key)):
          button(line,'ad-remove','移除',e=>{if(allowed(e)&&!active){confirm=row.key;hint('');draw(row.key)}});
        change.setAttribute('aria-label',(row.hidden?'恢复 ':'移除 ')+address(row));
        if(focusKey===row.key)next=change;
      }
    }
    entries.scrollTop=top;
    if(next){next.focus({preventScroll:true});next.scrollIntoView?.({block:'nearest'})}
    sync();
  }
  function show(on){
    if(!catalog||active)return;
    managing=on;confirm='';panel.hidden=!on;
    bubble.dataset.view=on?'manage':'list';
    set(manage,on?'完成':'管理');
    manage.setAttribute('aria-label',on?'完成账号管理':'管理账号');
    manage.setAttribute('aria-expanded',String(on));
    if(on){hint('');draw();entries.scrollTop=0}
    else{entries.replaceChildren();manage.focus({preventScroll:true})}
    layout();
  }
  function sync(){
    const waiting=!!active||blocked();
    manage.disabled=waiting;add.disabled=waiting;
    add.hidden=active==='login';abort.hidden=!add.hidden;
    abort.disabled=!ticket||cancelling;
    for(const b of entries.querySelectorAll('button'))b.disabled=waiting;
    bubble.toggleAttribute('data-querying',active==='refresh');
  }
  function adopt(data,profile){
    const next=valid(data)&&(!profile||data.profile===profile)?data:null;
    if(!next&&managing&&!active)show(false);
    const changed=catalog?.revision!==next?.revision;
    catalog=next;
    bubble.toggleAttribute('data-directory',!!catalog);
    bubble.toggleAttribute('data-independent',!!catalog&&!catalog.profile);
    eye.hidden=manage.hidden=!catalog;
    asof.hidden=!!catalog;
    const total=catalog?catalog.rows.filter(r=>!r.hidden).length:4;
    set(count,catalog?String(total):'4 个账号');
    count.title=total+' 个账号';
    scope.hidden=!catalog?.detached&&(!catalog?.profile||!catalog.rows.some(r=>r.hidden||!r.slot));
    set(scope,catalog?.detached?'预热绑定未核实，暂时仅显示额度':'预热仍使用 CC Switch 绑定的 4 个账号');
    bubble.toggleAttribute('data-different',!scope.hidden);
    if(catalog&&managing&&changed){confirm='';draw()}
    privacy();sync();
    if(changed)layout();
  }
  function merge(accounts){
    if(!catalog)return accounts;
    const bySlot=new Map(accounts.map(a=>[a.slot,a]));
    return catalog.rows.filter(r=>!r.hidden).map((saved,i)=>{
      const row=preview.has(saved.key)?{...saved,...preview.get(saved.key),issue:''}:saved;
      const base=bySlot.get(row.slot)||{};
      const cached=base.windows||[];
      const live=(row.windows||[]).map(w=>{
        if(!w.approx||!w.reset)return w;
        // The CC countdown is rounded down. Use a precise local reset only
        // inside the reported interval for this very same account and period.
        const lower=w.underMinute?w.at:w.reset;
        const exact=cached.find(c=>c.minutes===w.minutes&&c.reset>w.at&&c.at<=w.at&&
          c.reset>=lower-3000&&c.reset<lower+w.approx*60000+3000);
        return exact?{...w,reset:exact.reset,approx:0,underMinute:false}:w;
      });
      const recent=Math.max(0,...cached.map(w=>w.at));
      // A successful quota response replaces the whole snapshot. Never
      // borrow a missing window from a different identity or an older cycle.
      const online=live.length>0&&row.checked>=recent;
      return {...base,slot:row.slot||row.key,current:row.current,quota:row,index:i+1,
        windows:online?live:cached,online};
    });
  }
  function describe(a,rows,now){
    const row=a.quota;
    if(!row)return '';
    const stamps=rows.filter(Boolean).map(r=>r.at);
    const at=stamps.length?new Date(Math.max(...stamps)):null;
    const time=at?at.toLocaleTimeString('zh-CN',{hour:'2-digit',minute:'2-digit',hourCycle:'h23'}):'';
    const label=at&&at.toDateString()!==new Date(now).toDateString()?(at.getMonth()+1)+'/'+at.getDate()+' '+time:time;
    if(row.issue){
      const reason=({mismatch:'身份不符',expired:'登录失效',throttled:'稍后重试',missing:'额度不可用',
        ccClosed:'未连接',ccPage:'检查页面',ccChanged:'已变化',ccUnconfirmed:'未确认',ccUnavailable:'查不到额度'})[row.issue]||'刷新失败';
      return reason+(at?' · 快照 '+label:'');
    }
    if(row.restricted&&a.online)return '额度受限';
    if(!row.current&&!row.linked&&!row.cc)return (at?'快照 '+label+' · ':'')+'待登录';
    if(rows.some(r=>r&&r.left==null))return '待刷新';
    if(!at)return row.cc?'CC Switch · 可刷新':'可刷新';
    if(a.online&&row.source==='cc')return 'CC · '+label;
    return (a.online?'已查 ':'快照 ')+label;
  }
  function tell(value,error=false){
    if(managing)hint(value,error);
    else note(value,error);
  }
  async function run(e,op,key=''){
    if(!allowed(e)||active||blocked()||!catalog)return;
    const requested=catalog.revision;
    active=op;ticket='';confirm='';cancelling=false;busy();sync();
    tell(({refresh:'正在刷新账号额度…',login:'正在打开官方登录页…',remove:'正在移除…',restore:'正在恢复…'})[op]);
    let result,again=false;
    try{
      result=await call({op,revision:requested,key});
      const end=Date.now()+(op==='login'?370000:155000);
      while(result?.state==='running'&&result.ticket&&Date.now()<end){
        ticket=result.ticket;
        if(disposed){if(op==='login')call({op:'cancel',ticket}).catch(()=>{});return}
        abort.disabled=cancelling;
        if(cancelling)tell('正在取消登录…');
        else if(result.phase==='browser')tell('请在浏览器中登录要添加的账号，完成后会自动返回此列表。');
        else if(result.phase==='checking')tell('登录成功，正在核对邮箱和额度…');
        else if(result.phase==='reading'&&result.total){
          tell('已查询 '+result.done+'/'+result.total+' 个账号…');
          if(result.revision===requested&&catalog?.revision===requested&&Array.isArray(result.completed)&&result.completed.length>preview.size){
            for(const row of result.completed)preview.set(row.key,row);
            update();
          }
        }
        await new Promise(resolve=>setTimeout(resolve,op==='login'?700:360));
        if(disposed)return;
        result=await call({op:'poll',ticket});
      }
      if(disposed)return;
      if(!valid(result)||catalog?.profile!==result.profile){
        again=result?.state==='changed';
        if(result?.state==='ready')again=true;
        tell(xiQuotaErrors[result?.state]||'操作未完成，请稍后重试。',result?.state!=='cancelled');
      }else{
        preview.clear();adopt(result,catalog?.profile);
        update();
        if(op==='refresh'){
          const bits=[(!result.failed&&result.ccUpdated&&result.ccUpdated===result.updated?'CC Switch ':'')+'已刷新 '+result.updated+' 个'];
          if(result.failed)bits.push(result.failed+' 个失败，保留快照');
          if(result.unlinked)bits.push(result.unlinked+' 个待登录');
          const tip=xiQuotaErrors[result.ccIssue];
          tell(bits.join(' · ')+(tip?'\n'+tip:''),!!result.failed);
        }else{
          draw(result.added||key);
          if(result.pending)tell('已登录，暂时无法查询额度。请稍后点「刷新额度」。',true);
          else tell(op==='login'?'已登录，额度已更新。':op==='restore'?'已恢复到账号中心。':'已从账号中心移除。');
        }
        if(result.cleanupPending)tell('账号列表已更新，旧登录文件仍被占用。下次操作时会重试清理。',true);
      }
    }catch{
      if(!disposed)tell('暂时无法连接账号服务，请稍后重试。',true);
    }finally{
      active='';ticket='';cancelling=false;
      if(!disposed){
        if(preview.size){preview.clear();update()}
        sync();busy();if(again)recheck();
      }
    }
  }
  root.addEventListener('keydown',e=>{
    if(!managing||e.key!=='Escape')return;
    e.preventDefault();e.stopPropagation();
    if(confirm){const key=confirm;confirm='';draw(key)}
    else if(!active)show(false);
  },true);
  return {adopt,merge,describe,address,show,sync,run,enabled:()=>!!catalog,managing:()=>managing,
    active:()=>active,number:()=>catalog?catalog.rows.filter(r=>!r.hidden).length:4,
    dispose(){
      disposed=true;
      if(ticket&&active==='login')call({op:'cancel',ticket}).catch(()=>{});
    }};
}
