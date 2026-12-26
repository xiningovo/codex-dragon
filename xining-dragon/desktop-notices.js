const xiDesktopCss=`
.dn-options{background:#fff;border:1px solid #e5dcf7;border-radius:12px;margin:0 0 12px;padding:1px 10px 7px;font-size:12px}
.dn-options>.pref-row{font-weight:650;color:#574376;min-height:36px}
.dn-options .pref-row{font-size:12px;gap:4px}
.dn-options summary{padding:6px 0;color:#634490;font-weight:600;cursor:pointer;line-height:1.4}
.dn-options details{border-top:1px solid #f0ebf8}
.dn-note{font-size:11px;color:#736681;line-height:1.55;overflow-wrap:anywhere}
.dn-times{display:flex;gap:6px;justify-content:space-between;align-items:center;padding-bottom:7px}
.dn-times label{display:grid;gap:3px;flex:1;min-width:0;color:#6c6080;font-size:11px}
.dn-times input{border-radius:7px;background:#faf8ff;color:#543676;border:1px solid #ded5f0;min-width:0;width:100%;padding:5px;font:inherit;cursor:pointer}
.dn-times input:focus-visible{outline:2px solid #9973d8}
.dn-types{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(122px,100%),1fr));gap:0 14px;background:#f9f7ff;border-radius:9px;padding:4px 9px}
.dn-types .pref-row{border-top:0;min-height:32px}
.dn-status{color:#88521d;font-size:11px;line-height:1.6}
@media(pointer:coarse){.dn-options summary,.dn-types .pref-row,.dn-times input{min-height:38px}}
`;
function xiDesktopSettings(prefs,option,after,changed){
  const defaults={desktop:true,deskComplete:true,deskFail:true,deskStall:true,deskWait:true,
    deskSound:false,deskQuiet:false,deskFrom:'22:00',deskTo:'08:00'};
  for(const [k,v] of Object.entries(defaults)){
    if(typeof v==='boolean'?typeof prefs[k]!=='boolean':!/^([01]\d|2[0-3]):[0-5]\d$/.test(prefs[k]))prefs[k]=v;
  }
  const box=document.createElement('section');box.className='dn-options';after.after(box);
  const master=option('desktop','Windows 桌面通知',null,box);
  const details=el('details','','',box);
  el('summary','','通知类型与免打扰',details);
  const types=el('div','dn-types','',details);
  for(const [k,label] of [['deskComplete','任务完成'],['deskFail','执行失败'],['deskStall','可能停滞'],['deskWait','等待确认']])
    option(k,label,null,types);
  option('deskSound','播放系统通知声音',null,details);
  option('deskQuiet','定时免打扰',null,details);
  const times=el('div','dn-times','',details);
  const note=el('div','dn-note','',box);
  const status=el('div','dn-status','',box);status.hidden=true;
  for(const [key,title] of [['deskFrom','开始时间'],['deskTo','结束时间']]){
    const field=el('input','','',el('label','',title,times));
    field.type='time';field.value=prefs[key];field.setAttribute('aria-label','免打扰'+title);
    field.onchange=()=>{
      if(!field.value){field.value=prefs[key];return}
      prefs[key]=field.value;changed();draw();
    };
  }
  function draw(){
    master.disabled=!prefs.monitor;details.hidden=!prefs.monitor||!prefs.desktop;
    times.hidden=!prefs.deskQuiet;
    note.textContent=!prefs.monitor?'开启任务监控后可用。':!prefs.desktop?'后台系统通知已关闭。':
      prefs.deskQuiet&&prefs.deskFrom===prefs.deskTo?'起止时间相同，全天免打扰。':
      '切走或最小化时使用，只显示状态、用时和步骤数。';
    if(details.hidden)status.hidden=true;
  }
  after.parentElement.addEventListener('change',draw);
  draw();
  return result=>{
    const msg={blocked:'Windows 通知已关闭，可在系统通知设置中检查。',failed:'暂时无法显示 Windows 通知。',unsupported:'此设备暂不支持 Windows 通知。'}[result];
    if(!msg||details.hidden){status.hidden=true;return}
    status.textContent=msg;status.hidden=false;
  };
}
function xiDesktopWatch(ctx,prefs,tasks,tree,monitor,current,show,status){
  // Some embedded views expose only basic DOM functions. Keep foreground
  // reminders usable there even if the desktop listener cannot be attached.
  if(!globalThis.crypto?.getRandomValues||typeof MutationObserver!=='function'||
      typeof AbortController!=='function'||typeof queueMicrotask!=='function'||!document.hasFocus){
    status('unsupported');
    return {request(){},background:()=>false,waking:()=>false,covered:()=>false,dispose(){}};
  }
  const client=Array.from(crypto.getRandomValues(new Uint8Array(18)),b=>b.toString(16).padStart(2,'0')).join('');
  const seen=new Map();
  let approval='',disposed=false,busy=false,again=false,active=false,wasFront=true,waking=0,queued=false;
  const front=()=>!document.hidden&&document.hasFocus();
  const on=()=>prefs.monitor&&prefs.desktop;
  const valid=id=>typeof id==='string'&&/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(id);
  const observer=new MutationObserver(records=>{
    if(front()||!on())return;
    const selector='[data-codex-approval-surface]';
    for(const r of records){
      if(r.type==='attributes'||[...r.addedNodes,...r.removedNodes].some(n=>n.nodeType===1&&(n.matches(selector)||n.querySelector(selector)))){
        request();break;
      }
    }
  });
  function request(){
    if(queued||disposed)return;
    queued=true;queueMicrotask(()=>{queued=false;void sync()});
  }
  function stop(){
    if(!active)return;
    active=false;wasFront=true;approval='';observer.disconnect();seen.clear();
    ctx.backend.call('background',{ids:[],desktop:{client,front:false,stop:true}},{timeout:3000}).catch(()=>{});
  }
  async function sync(){
    if(disposed||!ctx.backend?.call)return;
    if(!on()){stop();return}
    if(busy){again=true;return}
    const now=Date.now(),focused=front(),id=current();
    if(focused!==wasFront){
      observer.disconnect();
      if(!focused)observer.observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:['data-codex-approval-surface']});
      else {waking=now+1600;approval=''}
      wasFront=focused;
    }
    const running=[...tasks].filter(([k,t])=>valid(k)&&(k===id||prefs.tasks)&&['waiting','working'].includes(t.state)).map(([k])=>k);
    const ids=[...new Set([id,...running].filter(valid))].slice(0,32);
    const wait=ids.filter(k=>tasks.get(k)?.state==='waiting');
    if(!focused&&ids.includes(id)){
      const found=[...document.querySelectorAll('[data-codex-approval-surface]')].some(n=>
        !n.closest('[hidden],[inert],[aria-hidden="true"]')&&n.getClientRects().length&&getComputedStyle(n).visibility!=='hidden');
      if(found){
        approval=id;
        if(!wait.includes(id))wait.push(id);
      }else if(approval===id&&wait.includes(id))wait.splice(wait.indexOf(id),1);
    }
    const desktop={client,front:focused,running,wait,
      cues:ids.map(k=>({id:k,paused:tree.paused(k,now),...monitor.cue(k)})),
      complete:prefs.deskComplete,fail:prefs.deskFail,stall:prefs.deskStall,waitEnabled:prefs.deskWait,
      quiet:prefs.deskQuiet,sound:prefs.deskSound,from:prefs.deskFrom,to:prefs.deskTo,minutes:Number(prefs.quietMinutes)};
    active=busy=true;
    try{
      const result=await ctx.backend.call('background',{ids,desktop},{timeout:4000});
      if(disposed||!on()||!result)return;
      status(result.status);
      if(!focused)return;
      for(const v of result.seen||[])if(valid(v.id))seen.set(v.id+'/'+v.kind,v);
      for(const [k,v] of seen)if(now-v.at>3600000)seen.delete(k);
      if(waking){waking=0;tree.refresh()}
      if(valid(result.action?.id)&&['open','tree'].includes(result.action.action)){
        const a=result.action;
        setTimeout(()=>{if(!disposed&&front())show(a.id,a.action)},90);
      }
    }catch{if(!disposed)status('failed')}
    finally{busy=false;if(again){again=false;request()}}
  }
  function change(){
    if(front()&&!wasFront)waking=Date.now()+1600;
    request();
  }
  const channel=new AbortController();
  for(const k of ['blur','focus','pageshow'])window.addEventListener(k,change,{signal:channel.signal});
  document.addEventListener('visibilitychange',change,{signal:channel.signal});
  const timer=setInterval(()=>{if(on())request()},7000);
  request();
  return {request,background:()=>!front()&&on(),waking:()=>on()&&Date.now()<waking,
    covered(id,kind,at){
      const row=seen.get(id+'/'+kind);
      if(!on()||!row)return false;
      const t=tasks.get(id);
      if(t?.since>row.at)return false;
      if(kind==='stall'||kind==='wait'){
        const s=monitor.stamp(id);
        return (!s?.start||row.start===s.start)&&(kind==='stall'?row.mark>=s?.last:tasks.get(id)?.at<=row.at+3500);
      }
      const end=at||t?.ended;
      return end?Math.abs(row.mark-end)<2000:!!t?.since&&t.since<=row.at;
    },
    dispose(){disposed=true;clearInterval(timer);channel.abort();observer.disconnect();stop()}
  };
}
