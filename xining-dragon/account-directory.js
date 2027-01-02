// Personal quota accounts are distinct from the four CC Switch warmup routes.
const xiAccountDirectoryCss=`
.bubble.account-center{
  --rule:#e9e4f5;--ink:#3e315d;--soft:#71658a;
  display:flex;flex-direction:column;width:min(296px,calc(100vw - 24px));max-height:var(--account-room,520px);
  border-radius:18px;padding:9px 12px 7px;background:linear-gradient(164deg,#fff 15%,#fcfbff 68%,#f6f3ff);
  border:1px solid #c8bced;box-shadow:0 7px 24px #25184529,0 0 0 1px #512d890e;
  color:var(--ink);line-height:1.35;isolation:isolate}
.account-center>.heading,.account-center>.numbers{display:none}
.account-root{display:flex;flex-direction:column;min-height:0;text-align:left}
.account-root>*{flex:none}
.account-heading{font-size:13px;font-weight:700;gap:5px;line-height:20px;color:#4c3681;
  display:flex;align-items:center;min-height:32px;padding:0 0 6px 2px;white-space:nowrap}
.account-heading:before{content:"✦";font-size:16px;color:#9060dd}
.account-asof{margin-left:auto;color:var(--soft);font-weight:400;font-size:10.5px}
.account-heading .account-count{margin-right:auto;min-width:19px;background:#efe9fc;color:#6d4bbb;
  border-radius:7px;font-size:11px;line-height:17px;padding:0 5px;text-align:center;font-weight:650}
.account-heading button{flex:none;min-height:26px;padding:3px 9px;color:#6544a9;text-align:center;font-size:12px;font-weight:600}
.account-heading .account-manage{background:#f0eafd}
.account-heading .account-manage:hover{background:#e7ddfe}
.account-heading .account-privacy{display:grid;place-items:center;padding:3px 6px;color:#756296}
.account-center svg{display:block;width:15px;height:15px;flex:none;fill:none;stroke:currentColor;
  stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
.account-privacy svg{width:17px;height:17px}
.account-privacy[aria-pressed=false] path:last-child{display:none}
.account-center button:disabled{opacity:.55;cursor:default}
.account-center button:focus-visible{outline:2px solid #9371dc;outline-offset:-2px}
.account-content,.account-list,.account-editor-list{min-height:0;overflow:auto;overscroll-behavior:contain;scrollbar-width:thin;scrollbar-color:#d7caef transparent}
.account-content{display:flex;flex:1 1 auto;flex-direction:column}
.account-content>*{flex:none}
.account-list{flex:1 1 auto;min-height:32px;scroll-padding-block:5px;border-top:1px solid var(--rule)}
.account-row{padding:6px 1px 7px}
.account-row+.account-row{border-top:1px solid var(--rule)}
.account-title,.account-meter{display:flex;align-items:center;width:100%;gap:6px}
.account-title{font-size:12.5px;line-height:17px;min-height:24px;padding:2px 2px;text-align:left}
.account-row-top{display:flex;align-items:center;gap:2px}
.account-title{min-width:0;flex:1;cursor:pointer}
.account-title:before{flex:none}
.account-expand{display:grid;place-items:center;flex:none;width:22px;min-height:24px;color:#8776aa}
.account-title .account-identity{display:flex;align-items:center;flex-wrap:wrap;flex:1;min-width:0;gap:2px 6px}
.account-row[data-folded] .account-identity{flex-wrap:nowrap}
.account-title:before{content:"";width:6px;height:6px;margin:0 2px;border-radius:50%;background:var(--mark,#b1a1d2)}
.account-row[data-tone=ok] .account-title:before{background:var(--mark,#38aa8d)}
.account-row[data-tone=live] .account-title:before{background:var(--mark,#8259d3);box-shadow:0 0 0 3px #eee6ff}
.account-row[data-tone=warn] .account-title:before{background:#d2774e;box-shadow:0 0 0 2px #ffebdf}
.account-expand:after,.account-more:after{content:"";width:5px;height:5px;margin:0 3px;border:solid currentColor;
  border-width:0 1.5px 1.5px 0;transform:rotate(45deg) translate(-1px,-1px)}
.account-expand[aria-expanded=true]:after,.account-more[aria-expanded=true]:after{transform:rotate(225deg) translate(-1px,-1px)}
.account-title .account-address{flex:1 1 auto;min-width:0;overflow-wrap:anywhere;font-weight:630;text-align:left;
  unicode-bidi:plaintext;color:var(--ink);user-select:text}
.account-row[data-folded] .account-address{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.account-title .account-badge{flex:none;max-width:100%;font-size:10.5px;font-weight:550;line-height:16px;padding:1px 6px;
  border-radius:6px;background:#f1eef8;color:#6d6188;text-align:center;overflow-wrap:anywhere}
.account-row[data-folded] .account-badge{max-width:48%;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
.account-row[data-current] .account-title b{color:#59349d}
.account-row[data-tone=live] .account-badge{color:#6741ad;background:#eee7ff}
.account-row[data-tone=ok] .account-badge{color:#257660;background:#e3f6f1}
.account-row[data-tone=warn] .account-badge,.account-message[data-error=true]{color:#a13c3d;background:#ffefeb}
.account-meter{display:grid;grid-template-columns:34px minmax(16px,1fr) 40px 58px;line-height:18px;min-height:19px;
  padding:0 2px;gap:7px;font-size:11px;color:var(--soft)}
.account-meter .period{text-align:left;white-space:nowrap}
.account-meter .allow-track{height:5px;margin:0;background:#eae5f6}
.account-meter .allow-track i{background:linear-gradient(90deg,#a383ee,#7a52d6)}
.account-meter[data-level=low] i{background:#dc9226}
.account-meter[data-level=urgent] i{background:#d45171}
.account-meter b{font-size:11.5px;font-weight:650;color:#533b88}
.account-meter[data-level=urgent] b{color:#ad2449}
.account-meter b,.account-meter time{text-align:right;white-space:nowrap}
.account-meter time{font-size:10.5px}
.account-message{margin:3px 0;padding:4px 5px;border-radius:8px;background:#f0ebfc;color:#61488d;
  line-height:16px;font-size:11px;text-align:center;white-space:pre-line;overflow-wrap:anywhere;
  max-height:56px;overflow:auto;overscroll-behavior:contain}
.account-message:empty{display:none}
.account-scope{padding:3px 1px;color:var(--soft);font-size:10.5px;line-height:15px;text-align:center}
.account-actions{display:flex;gap:7px;padding-top:8px;border-top:1px solid var(--rule);position:relative}
.account-actions button{display:flex;align-items:center;justify-content:center;gap:5px;
  min-height:31px;font-size:12px;font-weight:600;text-align:center;white-space:nowrap}
.account-actions .account-check{position:static;flex:1;width:auto;height:auto;
  background:#7047c5;color:white;box-shadow:0 1px 3px #4426751c}
.account-actions .account-check:hover:not(:disabled){background:#6138b6}
.account-actions .account-check:active{transform:none}
.account-actions .account-check:focus-visible{outline-color:#d7c8ff}
.account-check[aria-busy=true] svg{animation:xiAccountTurn .9s linear infinite}
@keyframes xiAccountTurn{to{transform:rotate(360deg)}}
@media(prefers-reduced-motion:reduce){.account-check[aria-busy=true] svg{animation:none}}
.account-warm{display:flex;align-items:stretch;flex:1.1;border-radius:9px;background:#eee9fd;color:#604396;box-shadow:inset 0 0 0 1px #ded3f6}
.account-warm .account-manual{flex:1;border-radius:9px 0 0 9px}
.account-warm .account-manual[data-cooling]{font-size:11px;opacity:1;color:#6e6088}
.account-warm .account-more{width:30px;border-radius:0 9px 9px 0;position:relative}
.account-more:before{content:"";position:absolute;left:0;height:15px;border-left:1px solid #d1c3ee}
.account-warm button:is([aria-expanded=true],:hover:not(:disabled)){background:#e3daf9}
.account-warm-menu{position:absolute;bottom:calc(100% + 3px);right:0;z-index:2;width:min(202px,100%);
  padding:4px;overflow:auto;max-height:max(70px,calc(var(--account-room,520px) - 104px));
  border-radius:13px;background:#fff;border:1px solid #d8ccee;box-shadow:0 6px 22px #30135b24}
.account-warm-menu button{justify-content:flex-start;padding:7px 9px;gap:8px;width:100%;color:var(--ink)}
.account-warm-menu button svg{width:17px;height:17px;color:#7950ba}
.account-warm-menu button span{display:grid;gap:2px;text-align:left}
.account-warm-menu button small{font-size:10.5px;font-weight:400;line-height:14px;color:var(--soft);white-space:normal}
.account-foot{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:2px 5px;margin-top:4px;min-height:22px}
.account-foot .account-stamp,.account-foot .account-message{margin:0 auto 0 0;padding:0 0 0 2px;color:#726486;font-size:10.5px;white-space:nowrap}
.account-foot .account-message{background:none;color:#266e5d}
.account-foot .account-message:not(:empty)+.account-stamp{display:none}
.account-center .today{width:auto;min-width:0;padding:3px;border:0;font-size:11px;line-height:17px}
.account-center[data-independent] .account-warm{display:none}
[data-view=manage] :is(.account-content,.account-actions,.account-foot){display:none!important}

.account-editor{display:flex;flex-direction:column;min-height:0;flex:1 1 auto;text-align:left}
.account-editor-list{flex:1 1 auto}
.account-editor button{min-height:27px;font-weight:600;font-size:11.5px;color:#654199;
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
.account-editor .ad-note{flex:none;font-size:11px;line-height:16px;background:#eee7fb;padding:5px 7px;color:#5d4089;border-radius:7px;overflow-wrap:anywhere;
  margin:4px 0 0;max-height:48px;overflow:auto}
.account-editor .ad-note:empty{display:none}
.account-editor .ad-note[data-error=true]{color:#9d343f;background:#ffede9}
.account-editor .ad-footer{flex:none;display:flex;gap:6px;padding:6px 0 1px}
.account-editor .ad-footer button{flex:1;min-height:30px}
.account-editor .ad-add{background:#704bc2;color:white}
.account-editor .ad-add:hover{background:#633fb4}
.account-empty{padding:10px 3px;text-align:center;display:grid;gap:6px;color:#74658c;font-size:11.5px}
.account-center[data-small-room] .account-row{padding-block:3px}
.account-center[data-small-room] .account-meter{min-height:17px;line-height:17px}
.account-center[data-small-room] .account-heading{padding-bottom:3px}
.account-center[data-small-room] .account-actions{padding-top:5px}
.account-center[data-small-room] .account-foot{margin-top:1px}
@media(max-width:315px){
  .bubble.account-center{padding-inline:8px}
  .account-heading{gap:3px;font-size:12px}
  .account-heading button{padding-inline:6px}
  .account-heading .account-asof{display:none}
  .account-meter{grid-template-columns:31px minmax(12px,1fr) 34px 52px;gap:4px}
  .account-title{gap:4px;font-size:12px}
  .account-title .account-badge{padding-inline:4px}
  .account-actions{gap:5px}
  .account-actions button{font-size:11px}
  .account-warm .account-more{width:26px}
  .account-editor button{padding-inline:6px;font-size:11px}
  .account-foot{gap:2px}
  .account-foot .account-stamp,.account-foot .account-message,.account-center .today{font-size:10px;padding-inline:1px}
  .account-center .today b{font-size:11px}
}
@media(max-width:251px){
  .account-actions .account-check svg{display:none}
  .account-actions .account-warm{flex:1.45}
  .account-heading .account-count{font-size:10px;min-width:15px;padding-inline:3px}
  .account-heading .account-privacy{padding-inline:3px}
  .account-foot .account-stamp,.account-foot .account-message{margin:0 auto}
}
@media(pointer:coarse){
  .account-heading button,.account-editor button{min-width:34px;min-height:34px}
  .account-actions button{min-height:38px}
  .account-warm .account-more{width:36px}
  .account-title{min-height:30px}
  .account-expand{width:30px;min-height:32px}
  .account-meter,.account-center[data-small-room] .account-meter{min-height:25px}
  .account-center .today{min-height:30px}
}
/* On very short stacks, scroll the account rows and messages together, keeping the controls reachable. */
.bubble.account-center[data-tight-stack]{padding-block:4px}
.account-center[data-tight-stack] .account-heading{padding-bottom:2px;min-height:24px}
.account-center[data-tight-stack] .account-heading button{min-height:25px}
.account-center[data-tight-stack] .account-list{flex:none;overflow:visible}
.account-center[data-tight-stack] .account-message{order:-1}
.account-center[data-tight-stack] .account-actions{padding-top:4px}
.account-center[data-tight-stack] .account-actions button{min-height:30px}
.account-center[data-tight-stack] .account-foot{margin:0;min-height:20px}
.account-center[data-tight-stack] .today{min-height:20px;padding-block:1px}
.account-center[data-warm-menu] .account-content{min-height:42px}
.account-center[data-warm-menu] .account-empty{visibility:hidden}
.account-center[data-tight-stack] .account-content{min-height:0}
.account-center[data-tight-stack] .account-warm-menu,.account-warm-menu[data-inline]{
  width:100%;display:flex;bottom:100%;padding:3px}
.account-center[data-tight-stack] .account-warm-menu button,.account-warm-menu[data-inline] button{justify-content:center;flex:1;padding:3px 0;gap:4px}
.account-center[data-tight-stack] .account-warm-menu small,.account-warm-menu[data-inline] small{display:none}
@media(pointer:coarse){
  .account-center[data-tight-stack] .account-heading button{min-height:30px}
  .account-center[data-tight-stack] .account-actions button{min-height:32px}
}
`;
const xiQuotaErrors={
  client:'未能启动 Codex 客户端，请检查桌面版安装。',browser:'未能打开官方登录页，请检查默认浏览器。',
  expired:'登录已失效，请重新登录。',network:'额度查询失败，请检查网络后重试。',busy:'有账号操作正在进行，请稍后再试。',
  missing:'服务没有返回可用的额度窗口。',storage:'无法访问本机账号数据，请稍后再试。',changed:'账号已变化，请核对列表后重试。',
  cancelled:'已取消登录。',limit:'最多可保存 12 个独立登录。',timeout:'操作超时，请重试。',throttled:'查询过于频繁，请稍后重试。',
  unlinked:'请先在「管理」里登录此账号。',current:'这是当前账号，可直接刷新。请在浏览器中选择其他账号。',duplicate:'该账号已添加，无需重复登录。',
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
function xiAccountIcon(parent,name){
  const paths={
    privacy:['M2 12Q12 -3 22 12Q12 27 2 12Z M15 12a3 3 0 1 1-6 0a3 3 0 1 1 6 0','M4 4L20 20'],
    refresh:['M20 10a8 8 0 1 0-1 6 M20 4v6h-6'],
    smart:['M10 3Q11 11 19 12Q11 13 10 21Q9 13 1 12Q9 11 10 3Z M19 2v6 M16 5h6'],
    history:['M3 11a9 9 0 1 1 1 6 M3 5v6h6 M12 7v5l3 2']
  };
  const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');
  svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');
  for(const d of paths[name]){
    const p=document.createElementNS(ns,'path');p.setAttribute('d',d);svg.appendChild(p);
  }
  parent.appendChild(svg);
}
function xiAccountDirectory(ctx,{root,content,heading,count,asof,bubble,button,set,alias,update,blocked,busy,note,recheck,layout}){
  let catalog=null,managing=false,confirm='',active='',ticket='',cancelling=false,disposed=false,privateMode=false;
  let nextProbe=0;
  const queries=['refresh','refreshOne','retry','verify'];
  const retry=button(content,'account-retry','重试失败账号',e=>run(e,'retry'));
  retry.hidden=true;
  const preview=new Map();
  try{privateMode=ctx.storage.get('quota-private-v1')===true}catch{}
  const eye=button(heading,'account-privacy','',()=>{
    privateMode=!privateMode;
    try{ctx.storage.set('quota-private-v1',privateMode)}catch{}
    privacy();update();if(managing)draw();
  });
  xiAccountIcon(eye,'privacy');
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
  const scope=el('div','account-scope','预热仍使用 CC Switch 绑定的 4 个账号',content);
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
    if(!row?.email)return row?.current&&!row.checked?'刷新后显示邮箱':'未记录邮箱';
    if(!privateMode)return row.email;
    const [name,domain]=row.email.split('@');
    return name.slice(0,1)+'***@'+(domain||'').slice(0,1)+'***';
  }
  function remark(row){
    const name=row.slot&&alias(row.slot);
    return name&&name!==row.email&&(!privateMode||!name.includes('@'))?name:'';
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
        el('span','ad-title',[row.current?'当前':'',remark(row),state].filter(Boolean).join(' · '),line);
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
    const failed=catalog?.rows.filter(r=>!r.hidden&&r.issue&&(r.cc||r.current||r.linked)).length||0;
    retry.hidden=!failed;retry.disabled=waiting;
    if(failed)set(retry,active==='retry'?'正在重试…':'仅重试失败的 '+failed+' 个账号');
    bubble.toggleAttribute('data-querying',queries.includes(active)||active==='warmOne');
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
    if(catalog&&managing&&changed){confirm='';draw()}
    privacy();sync();
    if(changed)layout();
  }
  function merge(accounts){
    if(!catalog)return accounts;
    const bySlot=new Map(accounts.map(a=>[a.slot,a]));
    return catalog.rows.filter(r=>!r.hidden).map(saved=>{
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
      return {...base,slot:row.slot||row.key,current:row.current,quota:row,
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
  function tell(value,error=false,brief=false){
    if(managing)hint(value,error);
    else note(value,error,brief);
  }
  function due(now){
    if(!catalog||now<nextProbe||active||blocked()||managing||disposed||document.hidden||
       document.hasFocus?.()===false||bubble.hasAttribute('data-warm-menu'))return false;
    nextProbe=now+3000;
    if(!catalog.rows.some(r=>!r.hidden&&r.resetOptions?.verify&&Number.isFinite(r.nextCheck)&&r.nextCheck<=now))return false;
    // The backend independently checks the saved consent, revision and time.
    nextProbe=now+60000;
    run(null,'verify');return true;
  }
  async function run(e,op,key='',options){
    if((op==='verify'?e!==null:!allowed(e))||active||blocked()||!catalog||disposed)return;
    const requested=catalog.revision;
    active=op;ticket='';confirm='';cancelling=false;busy();sync();
    const progress=({refresh:'正在刷新账号额度…',refreshOne:'正在刷新此账号…',retry:'正在重试失败的账号…',
      warmOne:'正在预热此账号…',login:'正在打开官方登录页…',remove:'正在移除…',restore:'正在恢复…'})[op];
    if(progress)tell(progress);
    let result,again=false;
    try{
      result=await call({op,revision:requested,key,...(queries.includes(op)?{resetDetails:true}:{}),
        ...(op==='resetPrefs'?{options}:{})});
      const end=Date.now()+(op==='login'?370000:295000);
      while(result?.state==='running'&&result.ticket&&Date.now()<end){
        ticket=result.ticket;
        if(disposed){if(op==='login')call({op:'cancel',ticket}).catch(()=>{});return}
        abort.disabled=cancelling;
        if(cancelling)tell('正在取消登录…');
        else if(result.phase==='browser')tell('请在浏览器中登录要添加的账号，完成后会自动返回此列表。');
        else if(result.phase==='checking')tell('登录成功，正在核对邮箱和额度…');
        else if(result.phase==='warming')tell(op==='warmOne'?'正在预热此账号…':'已确认额度恢复，正在预热…');
        else if(result.phase==='reading'&&result.total){
          if(op!=='verify')tell('已查询 '+result.done+'/'+result.total+' 个账号…');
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
        if(queries.includes(op)){
          const bits=[(!result.failed&&result.ccUpdated&&result.ccUpdated===result.updated?'CC Switch ':'')+'已刷新 '+result.updated+' 个'];
          if(result.failed)bits.push(result.failed+' 个失败，保留快照');
          if(result.unlinked)bits.push(result.unlinked+' 个待登录');
          const tip=xiQuotaErrors[result.ccIssue];
          if(op!=='verify'||result.failed)tell(bits.join(' · ')+(tip?'\n'+tip:''),!!result.failed,!tip&&bits.length===1);
        }else if(op==='resetPrefs'){
          nextProbe=0;
        }else if(op!=='warmOne'){
          draw(result.added||key);
          if(result.pending)tell('已登录，暂时无法查询额度。请稍后点「刷新额度」。',true);
          else tell(op==='login'?'已登录，额度已更新。':op==='restore'?'已恢复到账号中心。':'已从账号中心移除。');
        }
        if(result.warmResult){
          const warm=result.warmResult;
          tell((op==='warmOne'?'':'恢复后预热 · ')+xiResetWarmResult(warm),!['ready','skipped'].includes(warm.state));
          again=true;
        }
        if(result.cleanupPending)tell('账号列表已更新，旧登录文件仍被占用。下次操作时会重试清理。',true);
      }
      return result;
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
  return {adopt,merge,describe,address,remark,show,sync,run,due,querying:()=>queries.includes(active),
    bound:()=>!!catalog?.profile&&!catalog.detached,enabled:()=>!!catalog,managing:()=>managing,
    active:()=>active,number:()=>catalog?catalog.rows.filter(r=>!r.hidden).length:4,
    dispose(){
      disposed=true;
      if(ticket&&active==='login')call({op:'cancel',ticket}).catch(()=>{});
    }};
}
