// Preferences live separately from the legacy layout and update receipts.
const xiAssistCss=`
.assist{border-top:1px solid #e0d9f2;margin-top:9px;padding-top:7px}
.assist :is(.scene-preview,.update-preview){font-size:11px;background:#eae3fa;color:#65449b;border-radius:7px;padding:4px 7px;margin:0 4px 4px 0}
.assist .scene-preview:disabled{opacity:.45}
.assist summary{font-weight:600;cursor:pointer;color:#614399;padding:3px 0}
.assist label,.tasks button{display:flex;align-items:center;justify-content:space-between;gap:4px;margin:6px 0;font-size:11.5px}
.assist input[type=checkbox]{width:15px;height:15px;margin:0;cursor:pointer}
.assist input[type=text],.assist select{border:1px solid #dacded;background:white;border-radius:6px;color:#533a80;padding:3px;width:103px;font:inherit;cursor:pointer;margin:0;height:25px}
.tasks{max-height:135px;overflow:auto;scrollbar-width:thin}
.tasks button{width:100%;padding:4px 5px;border-radius:6px;margin:2px auto;background:#ebe5fa}
.tasks span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.tasks b{color:#6a4faa;flex:none}
.assist small{display:block;color:#76628c;line-height:1.5}
.assist .atelier{border-block:1px solid #e6def6;padding:3px 0 6px;margin:5px 0 9px}
.atelier .look-grid,.atelier .story-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:4px}
.atelier .look-grid button,.atelier .story-grid button{border-radius:8px;min-width:0;border:1px solid transparent;font-size:11px;
  color:#604c87;background:#ede7fb;line-height:1.35;padding:4px 1px;text-align:center}
.atelier .look-grid button{background:linear-gradient(150deg,#fdfbff,#ebe6fb);border-color:#dfd5f5;padding:4px 0 5px}
.atelier .look-grid button[data-look=pilot]{background:linear-gradient(150deg,#fbffff,#e0f2fc)}
.atelier .look-grid button[data-look=baker]{background:linear-gradient(150deg,#fffafa,#fde4ed)}
.atelier .look-grid button[data-look=garden]{background:linear-gradient(150deg,#fdfff6,#e2f1df)}
.atelier .look-grid button[aria-pressed=true],.atelier button:is(:focus-visible,:hover){border-color:#9065d6;box-shadow:0 0 0 1px #9065d666}
.atelier .mini-look{display:block;margin:0 auto 2px;height:auto;width:min(58px,100%);aspect-ratio:1;overflow:hidden;pointer-events:none}
.atelier .mini-look img{display:block;width:400%;height:300%;max-width:none;max-height:none;scale:none;transform:translateX(-75%);object-fit:fill;filter:none}
.atelier .story-grid button{padding:5px 0}
.atelier .story-note{margin:5px 0}
.atelier .look-note:empty{display:none}
.dock[data-story=letter] [data-act=letter],.dock[data-story=heart] [data-act=heart],.dock[data-story=bubbles] [data-act=bubbles],
.dock[data-story=baker] [data-act=baker],.dock[data-story=pilot] [data-act=pilot],.dock[data-story=garden] [data-act=garden]{background:#7053ae;color:white}
.assist-alert .alert-body{line-height:1.6;white-space:pre-line;padding-top:5px;color:#634d84}
.assist-alert .jump{color:#6345aa;margin-top:4px;text-decoration:underline}
.dock .task-count{left:50%;right:auto;top:-4px;transform:translateX(-50%);width:auto;max-width:100%;min-width:20px;padding:0 5px;font-size:11px;opacity:1;pointer-events:auto}
.dock[data-alert=low] .heading:before{background:#e67547}
`;
function xiAllowance(rows,seen,now){
 const alerts=[];
 rows.forEach((r,i)=>{
   if(!r||r.left==null||r.left>20||!r.reset||r.reset<=now||now-r.at>1800000||r.at>now+3000)return;
   const level=r.left<=5?5:r.left<=10?10:20;
   const saved=seen[i];
   if(saved&&Math.abs(saved.reset-r.reset)<60000&&saved.level<=level)return;
   alerts.push({i,reset:r.reset,level,left:r.left});
 });
 return alerts;
}
function xiAssistant(ctx,dock,motion,controls,layout,blocked=()=>false){
 const fields=dock.querySelector('.settings-fields');
 const memory=new Map();
 const load=(k,f)=>{try{return ctx.storage?.get(k)??memory.get(k)??f}catch{return memory.get(k)??f}};
 const save=(k,v)=>{memory.set(k,v);try{ctx.storage?.set(k,v)}catch{}};
 const prefs={low:true,tasks:true,interact:true,outfit:'classic',cycle:false,voice:false,
   scene:'auto',updates:true,stories:true,rest:'0',festival:true,birthday:'',edge:false,report:false,...load('assistant-v1',{})};
 let limits=[],visibleId='',start=Date.now(),lastTick=0,lastSpeak=0,probeAt=0,probing=false,active=null,disposed=false,dirty=true;
 const tasks=new Map(),requests=new Map(),queue=[],stops=[];
 // Keep the last measured low snapshot while the bubble waits for the new period.
 const lowBeforeReset=[null,null];
 const settings=el('details','assist','',fields);
 el('summary','','陪伴与提醒',settings);
 const events=el('details','assist','',fields);
 const head=el('summary','','任务动态',events);
 const list=el('div','tasks','',events),tip=el('small','','',events);
 const badge=el('button','size task-count','',dock);
 badge.type='button';badge.hidden=true;badge.title='查看其他对话的任务';
 badge.onclick=()=>{if(controls.panel()!=='size'){controls.close();controls.settings()}
   events.open=true;events.scrollIntoView?.({block:'nearest'})};
 const box=el('section','recap assist-alert','',dock);box.hidden=true;box.setAttribute('role','status');
 const row=el('div','widgetrow','',box),title=el('h4','','',row);
 const close=el('button','dismiss','×',row);close.type='button';close.setAttribute('aria-label','收起本条提醒');
 const body=el('div','alert-body','',box);
 const jump=el('button','jump','前往对话',box);jump.type='button';
 function dismiss(){if(!active)return;active=null;box.hidden=true;delete dock.dataset.alert;layout()}
 close.onclick=dismiss;
 jump.onclick=()=>{if(go(active?.id))dismiss();else jump.textContent='请先在侧栏展开对应项目'};
 function changed(){
   save('assistant-v1',{...prefs});dirty=true;
   if(active&&!prefs[active.option])dismiss();
   if(!prefs.low)lowBeforeReset.fill(null);
   queue.splice(0,queue.length,...queue.filter(q=>prefs[q.option]));
   applyTime();draw();layout();
 }
 function option(k,label,choices,parent=settings){
   const r=el('label','',label,parent);
   const input=el(choices?'select':'input','','',r);
   if(choices)for(const [value,name] of choices){
     const opt=el('option','',name,input);opt.value=value;opt.selected=prefs[k]===value;
   }else{input.type='checkbox';input.checked=prefs[k]}
   input.dataset.option=k;
   input.onchange=()=>{prefs[k]=choices?input.value:input.checked;
     if(k==='rest')start=Date.now();
     changed();if(k==='voice'&&prefs.voice)say('hello')};
   return input;
 }
 const atelier=el('section','atelier','',settings);
 const outfit=option('outfit','服装',[['classic','白龙原装'],['sleepwear','星月睡衣'],['maid','茶会女仆'],['spring','新春红袄'],['xmas','圣诞冬装'],
   ['starlight','星河占星师'],['raincoat','小鸭雨衣'],['sakura','樱花和服'],...Object.entries(xiNewLooks).map(([key,x])=>[key,x.name])],atelier);
 const looks=el('div','look-grid','',atelier);
 const cards=Object.entries(xiNewLooks).map(([key,look])=>{
   const b=el('button','','',looks);b.type='button';b.dataset.look=key;
   b.setAttribute('aria-label','换上'+look.name);b.title=look.name+' · '+xiStories[key][0];
   const icon=el('span','mini-look','',b);
   el('span','',look.name,b);
   b.onclick=()=>{outfit.value=key;prefs.outfit=key;changed()};
   return {b,icon,key};
 });
 const lookNote=el('small','look-note','',atelier);
 settings.addEventListener('toggle',()=>{
   if(!settings.open||disposed)return;
   for(const {icon,key} of cards){
     if(icon.firstChild||!ctx.asset)continue;
     const url=ctx.asset('assets/'+key+'.webp');if(!url)continue;
     const img=el('img','','',icon);img.alt='';img.decoding='async';img.src=url;
   }
   layout();
 });
 option('stories','空闲时自动表演',null,atelier);
 const shows=el('div','story-grid','',atelier);
 for(const [key,[label]] of Object.entries(xiStories)){
   const b=el('button','',label,shows);b.type='button';b.dataset.act=key;
   b.title='预览'+label+'，再点一次停止';
   b.onclick=()=>{
     const ok=motion.playStory?.(key);
     storyNote.textContent=ok?'再点一次可结束，播放后恢复当前服装。':'暂时无法播放，请先处理待确认任务。';
   };
 }
 const storyNote=el('small','story-note','点动作即可预览，不会改变已选服装。',atelier);
 option('low','低额度提醒 · 20 / 10 / 5%');
 option('tasks','其他对话的任务提醒');
 option('report','每日首次显示昨日简报');
 option('rest','连续使用休息提醒',[['0','关闭'],['30','30 分钟'],['45','45 分钟'],['60','60 分钟'],['90','90 分钟']]);
 option('voice','本机中文语音');
 option('interact','摸头、戳脸与拖拽互动');
 option('edge','趴在输入框边缘');
 option('scene','互动场景',[['auto','跟随服装'],['stars','流星'],['rain','阵雨'],['petals','落樱'],
   ['breeze','纸翼'],['sugar','糖霜'],['leaves','绿叶'],['off','关闭']]);
 const sceneDemo=el('button','scene-preview','试试场景',settings);
 sceneDemo.type='button';sceneDemo.onclick=()=>motion.playScene?.();
 const demo=el('button','update-preview','预览更新动作',settings);
 demo.type='button';demo.title='仅预览动作，不会联网或更新。再次点击结束';
 demo.onclick=()=>motion.previewUpdate?.();
 option('updates','更新互动动画');
 option('cycle','昼夜自动换装与问候');
 option('festival','节日与生日彩蛋');
 const birth=el('input','','',el('label','','生日（月-日）',settings));
 birth.type='text';birth.placeholder='例如 06-18';birth.maxLength=5;birth.value=prefs.birthday;
 birth.onchange=()=>{const v=birth.value.trim(),d=new Date('2000-'+v+'T12:00:00');
   prefs.birthday=birth.value=/^\d\d-\d\d$/.test(v)&&Number.isFinite(+d)&&day(d).slice(5)===v?v:'';changed()};
 const greeting=el('small','','',settings);
 function applyTime(){
   const now=new Date(),md=day(now).slice(5),hour=now.getHours(),night=hour>=22||hour<7;
   let spring=false;
   try{spring=new Intl.DateTimeFormat('zh-CN-u-ca-chinese',{month:'numeric',day:'numeric'}).formatToParts(now)
     .filter(p=>['month','day'].includes(p.type)).map(p=>p.value).join('-')==='1-1'}catch{}
   // Some bundled ICU versions put Chinese New Year 2027 one day late.
   // https://www.labour.gov.hk/chs/news/latest_holidays2027.htm
   if(now.getFullYear()===2027)spring=md==='02-06';
   const party=prefs.festival&&(md===prefs.birthday?'birthday':spring?'spring':['12-24','12-25'].includes(md)?'xmas':'');
   const costume=['spring','xmas'].includes(party)?party:prefs.cycle&&night?'sleepwear':prefs.outfit;
   const line=({birthday:'生日快乐！今天的第一颗星星送给你。',spring:'新年快乐，龙运满满！',xmas:'圣诞快乐，送你一片小雪花。'})[party]||
     (prefs.cycle?(night?'夜深啦，别忘了休息。':hour<12?'早安，今天也一起加油！':hour<18?'下午好，喝杯茶吧。':'晚上好，辛苦啦！'):'');
   greeting.textContent=line;
   for(const {b,key} of cards)b.setAttribute('aria-pressed',String(key===prefs.outfit));
   lookNote.textContent=costume===prefs.outfit?'':(party==='spring'||party==='xmas'?'节日':'夜间')+'换装中，结束后将恢复所选服装。';
   motion.automatic?.(prefs.stories);
   motion.dress?.(costume,night&&prefs.cycle,party);
   motion.scenery?.(prefs.scene);
   sceneDemo.disabled=prefs.scene==='off';
   if(!prefs.updates)motion.updateAction?.('');
   if(line)enqueue(party?'festival':'cycle',party?'小白龙的祝福':'小白龙',line,null,day(now)+(party||Math.floor(hour/6)));
 }
 let nextTime=0;
 function say(key){
   if(blocked())return;
   if(!prefs.voice||!ctx.backend?.call||!front()||Date.now()-lastSpeak<3800)return;
   lastSpeak=Date.now();
   ctx.backend.call('speak',{key},{timeout:8000}).then(ok=>{if(!ok)greeting.textContent='本机语音暂不可用'}).catch(()=>{});
 }
 function enqueue(option,label,text,id,once,voice,alerts){
   if(disposed||!prefs[option]||(once&&load('last-'+option,'')===once))return;
   const key=[option,id,once,label].join('/');
   if(active?.key===key||queue.some(q=>q.key===key))return;
   queue.push({option,label,text,id,once,voice,key,alerts});
   if(queue.length>12)queue.shift();
 }
 async function reconcile(now){
   if(probing||probeAt>now||!prefs.tasks||!ctx.backend?.call)return;
   probeAt=now+6500;
   const list=[...tasks].filter(([id,v])=>id!==visibleId&&['working','waiting'].includes(v.state));
   if(!list.length)return;
   probing=true;
   try{
     const rows=await ctx.backend.call('background',{ids:list.map(([id])=>id)},{timeout:9000});
     if(disposed||!Array.isArray(rows))return;
     for(const [i,[id,t]] of list.entries()){
       const after=rows[i];
       if(tasks.get(id)!==t||id===visibleId||!after)continue;
       if(after.state==='inactive'){tasks.delete(id);dirty=true;continue}
       if(['complete','interrupted'].includes(after.state)&&after.at>=t.at-1000)observe(id,after.state);
     }
   }catch{}finally{probing=false}
 }
 const front=()=>!document.hidden&&(!document.hasFocus||document.hasFocus());
 function tick(){
   if(disposed)return;
   const now=Date.now();
   if(now>=nextTime){nextTime=now+60000;applyTime()}
   if(dirty)draw();
   if(!front()){start=now;return}
   if(lastTick&&now-lastTick>60000)start=now;
   lastTick=now;reconcile(now);
   if(+prefs.rest&&now-start>=prefs.rest*60000){
     start=now;enqueue('rest','休息一下吧','已连续使用 '+prefs.rest+' 分钟，起来走走、看看远处吧。',null,null,'rest');
   }
   if(blocked()){box.hidden=true;return}
   if(active){
     if(controls.panel()){box.hidden=true;return}
     if(now>=active.end||active.id===visibleId){dismiss();return}
     box.hidden=false;return;
   }
   if(controls.panel()||!dock.isConnected||dock.parentNode?.host?.hidden)return;
   const time=Date.now();
   for(const [id,t] of tasks){
     if(id===visibleId||t.state!=='working'||time-t.at<1800000)continue;
     tasks.delete(id);dirty=true;
   }
   const alerts=prefs.low&&limits.some(r=>r?.left!=null&&r.left<=20)?xiAllowance(limits,load('low-alerts',{}),now):[];
   if(alerts.length)enqueue('low','额度提醒',alerts.map(a=>(a.i?'每周':'5 小时')+'剩余 '+a.left+'%').join('\n'),null,null,'low',alerts);
   let item;
   while((item=queue.shift())){
     if(item.once&&load('last-'+item.option,'')===item.once||item.id===visibleId)continue;
     if(item.once)save('last-'+item.option,item.once);
     if(item.alerts){
       item.alerts=xiAllowance(limits,load('low-alerts',{}),now);
       if(!item.alerts.length)continue;
       item.text=item.alerts.map(a=>(a.i?'每周':'5 小时')+'剩余 '+a.left+'%').join('\n');
       const seen=load('low-alerts',{});
       for(const a of item.alerts)seen[a.i]={level:a.level,reset:a.reset};
       save('low-alerts',seen);motion.react?.('worried');
     }
     active={...item,end:now+(item.option==='report'?18000:9500)};
     title.textContent=item.label;body.textContent=item.text;
     jump.hidden=!item.id;jump.textContent='前往对话';
     dock.dataset.alert=item.option;box.hidden=false;
     if(item.voice==='recovered')motion.react?.('happy');
     if(item.voice)say(item.voice);
     layout();break;
   }
 }
 function taskNode(id){
   const direct=document.querySelector('[data-app-action-sidebar-thread-id="'+id+'"]');
   if(direct)return direct;
   const matching=document.querySelectorAll('[data-app-action-sidebar-thread-id$=":'+id+'"]');
   return matching.length===1?matching[0]:null;
 }
 function go(id){
   if(!id)return false;
   const node=taskNode(id);
   if(node&&!node.closest('[data-codex-plus-ext]')){(node.querySelector('a[href]')||node).click();controls.close();return true}
   return false;
 }
 const names={working:'进行中',waiting:'待确认',complete:'已完成',interrupted:'已停止'};
 const alias=id=>'对话 · '+id.slice(-6);
 const labelFor=id=>{
   const row=taskNode(id);
   const name=row?.querySelector('[data-app-action-sidebar-thread-title]')?.textContent?.trim();
   return name?name.slice(0,40):alias(id);
 };
 function draw(){
   dirty=false;list.replaceChildren();let count=0,waiting=0;
   const rows=[...tasks].reverse();
   for(const [id,t] of rows){
     if(id!==visibleId&&['working','waiting'].includes(t.state)){count++;if(t.state==='waiting')waiting++}
     const b=el('button','','',list);b.type='button';
     el('span','',id===visibleId?'当前对话':labelFor(id),b);
     el('b','',names[t.state],b);
     b.onclick=()=>{if(id===visibleId){controls.close();return}
       if(!go(id))tip.textContent='请先在侧栏展开对应项目。'};
   }
   badge.hidden=!count||!prefs.tasks;
   badge.textContent=(waiting?'! ':'')+count;
   head.textContent='任务动态'+(count?' · 后台 '+count+(waiting?' · 待确认 '+waiting:''):'');
   tip.textContent=rows.length?'仅列出本次打开后观察到的对话':'暂无任务动态';
 }
 function observe(id,state,notify=true){
   if(!id||!/^[\w-]{1,100}$/.test(id)||!names[state])return;
   const old=tasks.get(id);
   if(old?.state===state)return;
   dirty=true;tasks.delete(id);tasks.set(id,{state,at:Date.now()});
   if(tasks.size>32)tasks.delete(tasks.keys().next().value);
   for(let i=queue.length-1;i>=0;i--)if(queue[i].id===id)queue.splice(i,1);
   if(active?.id===id)dismiss();
   if(notify&&id!==visibleId&&state!=='working'){
     enqueue('tasks',state==='waiting'?'有任务需要确认':'其他对话有新进展',labelFor(id)+' · '+names[state],id,null,state);
   }
 }
 const on=(k,fn)=>{const stop=ctx.on?.('codex/'+k,p=>{if(!disposed)fn(p)});if(typeof stop==='function')stops.push(stop)};
 const target=p=>String(p?.threadId||p?.thread_id||'');
 on('turn/started',p=>observe(target(p),'working'));
 on('thread/tokenUsage/updated',p=>{
   const id=target(p),item=tasks.get(id);
   if(!item)observe(id,'working',false);
   else if(item.state==='working')item.at=Date.now();
 });
 on('turn/completed',p=>{const id=target(p);
   for(const [k,v] of requests)if(v===id)requests.delete(k);
   observe(id,['failed','interrupted','cancelled'].includes(p?.turn?.status)?'interrupted':'complete')});
 for(const k of ['item/tool/requestUserInput','item/commandExecution/requestApproval','item/fileChange/requestApproval','item/permissions/requestApproval','mcpServer/elicitation/request'])
   on(k,p=>{const id=target(p);if(id){if(p.requestId!=null)requests.set(p.requestId,id);observe(id,'waiting')}});
 for(const k of ['serverRequest/resolved','item/tool/userInputAnswered','item/approval/responded'])
   on(k,p=>{const id=target(p)||requests.get(p?.requestId);requests.delete(p?.requestId);
     if(tasks.get(id)?.state==='waiting'&&![...requests.values()].includes(id))observe(id,'working')});
 return {tick,prefs,visible:()=>!!active&&!controls.panel(),dismiss,
   unpin(){if(prefs.edge){prefs.edge=false;settings.querySelector('[data-option="edge"]').checked=false;save('assistant-v1',{...prefs})}},
   quota(rows){
     limits=rows;
     if(!prefs.low)return;
     const now=Date.now(),changed=[];
     for(const [i,r] of rows.entries()){
       if(r?.left==null||!r.reset||r.reset<=now||r.at>now+3000||now-r.at>1800000)continue;
       const prev=lowBeforeReset[i];
       if(prev&&r.at<prev.at)continue;
       if(prev&&r.left>20&&r.reset>prev.reset&&r.at>=prev.reset){
         changed.push({i,reset:r.reset,text:(i?'每周':'5 小时')+'剩余 '+r.left+'%'});
       }
       lowBeforeReset[i]=r.left<=20?r:null;
     }
     if(changed.length){
       if(active?.alerts)dismiss();
       enqueue('low','额度已恢复',changed.map(x=>x.text).join('\n'),null,
         'reset-'+changed.map(x=>x.i+'-'+x.reset).join('-'),'recovered');
     }
   },
   report(data){if(data?.text)enqueue('report','昨日简报 · '+data.date,data.text,null,data.date)},
   track(id,data,waiting,transition){
     if(id!==visibleId){visibleId=id;dirty=true}
     const phase=data?.phase;
     // A task_started record can still be the latest log event while input is pending.
     const outstanding=id&&[...requests.values()].includes(id);
     if(waiting||outstanding)observe(id,'waiting',false);
     else if(phase?.state==='working'||transition||tasks.get(id)?.state==='working'||tasks.get(id)?.state==='waiting'){
       const t=tasks.get(id);
       if(phase&&(!t||phase.at>=t.at-1500||t.state==='waiting'))observe(id,phase.state,false);
     }
     if(transition){
       for(const [k,v] of requests)if(v===id)requests.delete(k);
       if(phase)observe(id,phase.state,false);
       say(transition);
     }
   },
   dispose(){disposed=true;for(const fn of stops)fn()}
 };
}
