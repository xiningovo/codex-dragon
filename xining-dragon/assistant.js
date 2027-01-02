// Preferences live separately from the legacy layout and update receipts.
const xiAssistCss=`
.pref-row,.tasks button{display:flex;align-items:center;justify-content:space-between;gap:10px;min-height:38px;font-size:12.5px}
.pref-row{cursor:pointer}
.pref-row+.pref-row{border-top:1px solid var(--line)}
.pref-row:has(select),.pref-row:has(input[type=text]){min-height:42px}
.pref-label{min-width:0;overflow-wrap:anywhere}
.pref-row input[type=checkbox]{appearance:none;flex:none;display:block;width:32px;height:19px;
 background:#ddd7e9;border-radius:20px;cursor:pointer;margin:0;position:relative}
.pref-row input[type=checkbox]:checked{background:#7757bc}
.pref-row input[type=checkbox]:before{content:"";position:absolute;top:3px;left:3px;width:13px;height:13px;
 border-radius:50%;background:#fff;box-shadow:0 1px 3px #2a1d4c33}
.pref-row input[type=checkbox]:checked:before{transform:translateX(13px)}
.pref-row select,.pref-row input[type=text]{border:1px solid #ded5f0;color:#4e3878;border-radius:8px;
 background-color:white;font:inherit;font-size:12px;min-width:0;max-width:52%;width:122px;padding:4px 6px;margin:0;height:28px}
.pref-row select{cursor:pointer}
.pref-row select:hover,.pref-row input[type=text]:hover{border-color:#aa92da}
.settings-page small{display:block;color:#75658d;font-size:11px;line-height:1.5}
.settings-page .pref-detail{margin-top:2px}
.settings-page .setting-caption{color:#6b4b9d;margin:6px 0;font-size:12px}
.settings-page .pref-row+.setting-caption{margin-top:10px}
[data-page=alerts] .pref-row{min-height:34px}
[data-page=alerts] .pref-row:has(select),[data-page=alerts] .pref-row:has(input[type=text]){min-height:37px}
[data-page=alerts] .pref-row:has(.pref-detail){padding:4px 0 7px}
.greeting:not(:empty){margin-top:5px}
.atelier{padding:0 0 8px;border-bottom:1px solid var(--line)}
.atelier .pref-label{font-size:13px;font-weight:650}
.story-grid{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));gap:6px}
.look-grid{--spacing:6px;display:flex;flex-wrap:wrap;justify-content:center;gap:var(--spacing)}
.look-entry{position:relative;min-width:0;flex:0 0 calc((100% - 3 * var(--spacing))/4)}
.look-entry [data-look]{width:100%}
.look-entry button.look-star{position:absolute;z-index:1;left:1px;top:1px;width:21px;height:21px;padding:0;
 border:0;border-radius:50%;color:#8974ad;background:#fff9;line-height:21px;font-size:15px}
.look-entry button.look-star[aria-pressed=true]{background:#fff4d6;color:#ba6419;box-shadow:none}
.look-entry button.look-star[aria-pressed=true]:after{content:none}
.wardrobe-tools{display:flex;gap:7px;align-items:center;flex-wrap:wrap;margin:1px 0 8px}
.wardrobe-tools button,.day-acts button{padding:5px 9px;color:#63418f;background:#f3eefc;border-radius:9px;font-size:11.5px;line-height:1.45}
.wardrobe-tools button[aria-pressed=true],.day-acts button[aria-pressed=true]{background:var(--accent);color:white}
.wardrobe-tools button:hover,.day-acts button:hover{box-shadow:0 0 0 1px #ad97da}
.wardrobe-tools .shuffle{margin-left:auto}
.change-plan{border-top:1px solid var(--line)}
.change-plan .pref-row{min-height:34px}
.look-slot{display:grid;grid-template-columns:minmax(86px,1fr) minmax(100px,1.4fr);gap:8px;margin-bottom:6px}
.look-slot :is(input,select){box-sizing:border-box;font:12px "Segoe UI","Microsoft YaHei UI",sans-serif;color:#563d7e;
 border:1px solid #dbcfec;background:white;color-scheme:light;height:29px;min-width:0;width:100%;padding:3px 5px;border-radius:8px;cursor:pointer}
.day-acts{display:flex;flex-wrap:wrap;gap:4px;margin:7px 0}
.day-acts button{flex:1;min-width:max-content;padding:5px 7px}
.day-acts button:last-child{color:#8b4f20;background:#fff0d8}
.day-acts button:last-child[aria-pressed=true]{color:white;background:#a65b1d}
.duet-buttons{display:grid;grid-template-columns:repeat(auto-fit,minmax(65px,1fr));gap:4px;margin:5px 0}
.duet-buttons button{font-size:11.5px;text-align:center;min-height:29px;background:#f1eafa;color:#624486;border-radius:8px}
.duet-buttons button:hover{box-shadow:inset 0 0 0 1px #a892d5}
.duet-buttons button[aria-pressed=true]{color:#fff;background:var(--accent)}
.duet-preview{margin:5px 0 10px;padding:7px;border-radius:11px;background:#faf8ff;border:1px solid var(--line)}
.duet-preview b{font-size:12px;color:#53367b}
.duet-preview small{display:block;font-size:10.5px;color:#74628b;line-height:1.5}
.look-grid button,.story-grid button,.try-actions button{position:relative;min-width:0;border:1px solid #e7def6;
 border-radius:12px;text-align:center;background:#f7f4fe;color:#563f82;font-size:11.5px;line-height:1.4}
.look-grid button{padding:2px 1px 4px;font-size:11px;font-weight:550;border-radius:10px}
.settings-page :is([data-look=classic],[data-act=classic]){background:linear-gradient(150deg,#fff,#edeafa);border-color:#dad2f1;color:#5a448a}
.settings-page :is([data-look=sleepwear],[data-act=sleepwear]){background:linear-gradient(150deg,#fcfaff,#e8defe);border-color:#dfcdf9;color:#603e9e}
.settings-page :is([data-look=maid],[data-act=maid]){background:linear-gradient(150deg,#fffdf9,#f8e7d8);border-color:#ecd7c4;color:#785335}
.settings-page :is([data-look=spring],[data-act=spring]){background:linear-gradient(150deg,#fffbf5,#ffe1d9);border-color:#f5cbba;color:#a62e27}
.settings-page :is([data-look=xmas],[data-act=xmas]){background:linear-gradient(150deg,#f9fffe,#daf1ea);border-color:#bcded6;color:#236352}
.settings-page :is([data-look=starlight],[data-act=starlight]){background:linear-gradient(150deg,#fafbff,#dce4ff);border-color:#c4cff5;color:#394a92}
.settings-page :is([data-look=raincoat],[data-act=raincoat]){background:linear-gradient(150deg,#fffffb,#fff3d7);border-color:#f3e5be;color:#7b5e2f}
.settings-page :is([data-look=sakura],[data-act=sakura]){background:linear-gradient(150deg,#fff9fd,#ffe7f1);border-color:#f5d8e6;color:#974571}
.settings-page :is([data-look=bamboo],[data-act=bamboo]){background:linear-gradient(150deg,#fcfff8,#dbf2e4);border-color:#bde6d5;color:#28604e}
.settings-page :is([data-look=honey],[data-act=honey]){background:linear-gradient(150deg,#fffdf5,#ffe6b7);border-color:#f6dbab;color:#874d19}
.settings-page :is([data-look=arcade],[data-act=arcade]){background:linear-gradient(150deg,#e0faff,#efddff 75%,#ffd8fa);border-color:#d5cdfb;color:#5d3b93}
.settings-page :is([data-look=captain],[data-act=captain]){background:linear-gradient(150deg,#fff1ea,#f9dce2 65%,#dce5fa);border-color:#efc5ce;color:#88304b}
.settings-page :is([data-look=fox],[data-act=fox]){background:linear-gradient(150deg,#fffafa,#ffe6df);border-color:#ffd4ca;color:#a4332e}
.settings-page :is([data-look=rose],[data-act=rose]){background:linear-gradient(150deg,#fff6fd,#f0dce9);border-color:#ebc4d8;color:#792047}
.settings-page :is([data-look=tide],[data-act=tide]){background:linear-gradient(150deg,#f5fffe,#d9f6f8);border-color:#bce7ea;color:#186b7b}
.settings-page :is([data-look=luna],[data-act=luna]){background:linear-gradient(150deg,#fffdf5,#ffefcf);border-color:#fbdfad;color:#89501b}
.look-grid button:hover,.story-grid button:hover,.try-actions button:enabled:hover{border-color:#ae94ea;box-shadow:0 2px 8px #3e2c6714}
.look-grid button[aria-pressed=true]{border-color:var(--accent);box-shadow:0 0 0 1px var(--accent)}
.look-grid button[aria-pressed=true]:after{content:"✓";position:absolute;top:4px;right:4px;border-radius:50%;font:700 10px/15px "Segoe UI",sans-serif;width:15px;color:white;background:var(--accent)}
.mini-look{display:block;margin:0 auto 1px;width:min(49px,100%);aspect-ratio:1;overflow:hidden;pointer-events:none}
.mini-look img{display:block;width:var(--wide);height:var(--tall);max-width:none;max-height:none;
 transform:translate(var(--column),var(--row));object-fit:fill;filter:none;scale:none}
.look-note:not(:empty){margin-top:6px}
.look-note:empty,.greeting:empty{display:none}
.look-toggles{display:grid;grid-template-columns:1fr 1fr;gap:15px}
.look-toggles .pref-row{gap:4px;border:0;font-size:12px;min-height:37px}
.settings-page[data-page=look]{padding-bottom:7px}
.settings-page[data-page=look] .size-choices .choice{padding:3px 1px;font-size:11px}
.settings-page[data-page=look] .atelier .pref-row{min-height:38px}
.theater{border-bottom:1px solid var(--line);padding-bottom:8px}
.theater .pref-label{font-weight:650}
.theater .fox-choice{padding:6px 9px;margin-bottom:7px;border:1px solid #d3e9ee;border-radius:11px;
 gap:7px;background:linear-gradient(105deg,#edfcfb,#faf9ff);color:#21576c}
.fox-choice .pref-label{flex:1;min-width:0}
.fox-choice .pref-detail{display:block;color:#52677b;line-height:1.35;font-weight:400;font-size:11px}
.fox-choice canvas{width:39px;height:32px;flex:none;pointer-events:none}
.fox-choice input[type=checkbox]:checked{background:var(--pet-ink,#188897)}
.theater .fox-choice{color:var(--pet-ink);background:linear-gradient(105deg,var(--pet-wash),#fcfbff);border-color:var(--pet-wash)}
@media(max-width:340px){.fox-choice canvas{display:none}}
.play-options{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin-bottom:6px}
.play-options .pref-row{min-height:31px;padding:0 8px;border:1px solid #e8e0f5;border-radius:9px;background:#fbf9ff;font-size:11.5px}
.play-options .pref-label{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.story-player{border:1px solid #e3d8f4;border-radius:11px;background:linear-gradient(135deg,#f4efff,#fdfcff);padding:7px 8px;color:#5d467e}
.story-head{display:flex;align-items:baseline;gap:8px;min-width:0;line-height:1.25}
.story-meta{min-width:0;color:#5a3c8a;font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.story-costume{min-width:0;color:#846da1;font-size:10.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.frame-controls{display:grid;grid-template-columns:25px minmax(0,1fr) 34px 24px;align-items:center;gap:7px;margin-top:5px}
.frame-controls button{border:0;background:transparent;color:#6d4aac;cursor:pointer;padding:0;min-width:0}
.frame-play,.frame-stop{height:24px;border-radius:50%;display:grid;place-items:center}
.frame-controls .frame-play{background:#7855b8;color:#fff;box-shadow:0 2px 5px #5a3c8a2a}
.frame-controls .frame-play:hover{background:#5f3d9f}
.frame-play:before{content:"";width:0;height:0;border-top:6px solid transparent;border-bottom:6px solid transparent;border-left:8px solid currentColor;margin-left:2px}
.frame-play[data-state=pause]:before{width:8px;height:10px;border:0;border-left:3px solid currentColor;border-right:3px solid currentColor;margin-left:0}
.frame-play[data-state=end]:before{width:9px;height:9px;border:1px solid currentColor;border-radius:2px;margin-left:0}
.frame-stop{border:1px solid #d8c9ee!important;color:#8d73aa!important}
.frame-stop:before{content:"";width:7px;height:7px;border-radius:2px;background:currentColor}
.frame-stop:disabled{opacity:.35;cursor:default}
.frame-track{position:relative;min-width:0;height:24px;display:flex;align-items:center}
.frame-range{--played:0%;appearance:none;width:100%;height:20px;margin:0;background:transparent;cursor:pointer}
.frame-range::-webkit-slider-runnable-track{height:4px;border-radius:5px;background:linear-gradient(90deg,#8d6ac4 0 var(--played),#ddd3ed var(--played) 100%)}
.frame-range::-moz-range-track{height:4px;border-radius:5px;background:#ddd3ed}
.frame-range::-moz-range-progress{height:4px;border-radius:5px;background:#8d6ac4}
.frame-range::-webkit-slider-thumb{appearance:none;width:13px;height:13px;margin-top:-4.5px;border:2px solid #fff;border-radius:50%;background:#7653b3;box-shadow:0 1px 3px #4d337b55}
.frame-range::-moz-range-thumb{width:10px;height:10px;border:2px solid #fff;border-radius:50%;background:#7653b3;box-shadow:0 1px 3px #4d337b55}
.frame-count{color:#7d6697;font-size:10px;text-align:center;white-space:nowrap}
.story-grid{margin:6px 0 6px}
.story-grid button{grid-column:span 4;padding:5px 1px;font-size:11.5px;min-height:34px;border-radius:9px}
.story-grid button.costume-act{grid-column:span 3}
.story-grid button[aria-current=true]{box-shadow:inset 0 0 0 1px currentColor;font-weight:650}
.story-grid .act-name,.story-grid .act-scene{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.story-grid .act-scene{margin-top:2px;color:currentColor;opacity:.68;font-size:9.5px;font-weight:500}
.story-grid button[aria-pressed=true] .act-scene{opacity:.9;color:white}
.story-note{display:block;min-height:15px;color:#816e99;font-size:10px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.try-actions{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:5px}
.try-actions button{padding:7px 2px;font-size:12px;font-weight:600;border-radius:9px}
.tasks button{font-size:12px;gap:10px;min-height:38px;border-bottom:1px solid var(--line);padding:6px 3px;width:100%}
.tasks button:hover{background:#f4efff}
.tasks span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.tasks b{font-size:11px;color:#715da0;font-weight:600;background:var(--tint);padding:2px 7px;border-radius:7px;flex:none}
.tasks [data-state=working] b{background:#e4f4ff;color:#285f8a}
.tasks [data-state=waiting] b{background:#fff1d8;color:#905415}
.tasks [data-state=complete] b{background:#ddf4e9;color:#2f6e51}
[data-page=tasks] small{margin:10px 0 0}
[data-page=tasks].empty small{padding:15px 3px 30px;text-align:center;font-size:12px}
[data-page=tasks].empty small:before{display:block;content:"";width:55px;height:55px;border-radius:50%;margin:5px auto 14px;
 background:radial-gradient(circle at 70% 30%,#f8f5ff 37%,transparent 38%),radial-gradient(circle at 49% 51%,#b6a2e7 44%,#f8f5ff 45%)}
@media(prefers-reduced-motion:no-preference){
 .pref-row input[type=checkbox]:before{transition:transform .15s}
 .pref-row input[type=checkbox],.settings-nav button{transition:background-color .12s}
 .look-grid button:hover .mini-look{transform:translateY(-2px)}
 .mini-look{transition:transform .15s}
}
@media(forced-colors:active){
 .pref-row input[type=checkbox],.size-settings input[type=range]{appearance:auto}
 .pref-row input[type=checkbox]:before{display:none}
 .settings-nav button[aria-selected=true]{outline:1px solid Highlight}
}
@media(max-width:340px),(max-height:620px){
 .settings-head{padding:8px 10px;gap:5px}
 .settings-head h3{font-size:13px}
 .settings-done{padding:4px 8px}
 .settings-nav{margin:0 8px 3px;gap:1px}
 .settings-page{padding:6px 10px 12px}
 .look-grid{--spacing:4px}
 .story-grid{gap:4px}
 .look-grid button,.story-grid button{font-size:10.5px}
 .play-options{gap:5px}
 .play-options .pref-row{padding:0 5px;font-size:10.5px}
 .frame-controls{grid-template-columns:23px minmax(0,1fr) 30px 22px;gap:5px}
 .pref-row{font-size:12px;gap:5px}
 .pref-row,.pref-row:has(select),.pref-row:has(input[type=text]){min-height:34px}
 .mini-look{width:min(43px,100%)}
 .size-settings{padding:0 0 6px}
 .size-settings input[type=range]{margin:1px 0 3px}
 .size-choices .choice{padding:3px}
}
@media(max-width:340px){
 .settings-avatar{display:none}
 .look-toggles{display:block}
 .size-settings .widgetrow{display:flex;grid-area:1/1/2/4}
 .size-settings .size-choices{grid-area:3/1/4/4}
 .update-heading small{display:none}
 .settings-nav button[data-count]:after{right:1px}
}
@container settings-body (max-width:279px){
 .look-entry{flex-basis:calc((100% - 2 * var(--spacing))/3)}
 .story-grid{grid-template-columns:repeat(6,minmax(0,1fr))}
 .story-grid button,.story-grid button.costume-act{grid-column:span 2}
}
@media(max-width:260px){
 .settings-version{display:none}
 .settings-nav button,.size-choices button{font-size:11px}
 .look-entry{flex-basis:calc((100% - var(--spacing))/2)}
 .story-grid button,.story-grid button.costume-act{grid-column:span 3}
 .story-grid button:last-child{grid-column:span 6}
 .pref-row select,.pref-row input[type=text]{padding:3px 2px}
 .play-options{grid-template-columns:1fr}
 .play-options .pref-row{min-height:28px}
}
@container settings-body (max-height:365px){
 .look-grid{--spacing:4px}
 .mini-look{width:min(41px,100%)}
 .look-grid button{padding:1px 1px 2px}
 .settings-page[data-page=look]{padding-top:4px}
 .atelier{padding-bottom:5px}
}
@media(max-height:279px){
 .settings-avatar{display:none}
 .settings-head{padding:4px 8px}
 .settings-head h3{font-size:12px}
 .settings-done{padding:2px 7px}
 .settings-nav{margin-bottom:1px;padding:2px}
 .settings-nav button{height:23px}
 .mini-look{width:min(34px,100%)}
 .release-nav{padding:4px 7px}
}
.settings-page .story-grid button[aria-pressed=true]{background:#7053ae;border-color:#7053ae;color:white}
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
function xiDressPeriod(plan,when){
 const now=when.getHours()*60+when.getMinutes();
 const ordered=plan.map(([time,key])=>({time,key,at:Number(time.slice(0,2))*60+Number(time.slice(3))})).sort((a,b)=>a.at-b.at);
 const active=ordered.filter(s=>s.at<=now).at(-1);
 const slot=active||ordered.at(-1);
 const date=new Date(+when);
 if(!active)date.setDate(date.getDate()-1);
 return {...slot,id:day(date)+'/'+slot.time,next:(ordered.find(s=>s.at>now)||ordered[0]).time};
}
function xiAssistant(ctx,dock,motion,controls,layout,blocked=()=>false,rim,pal,area){
 const {pages,show,flag}=controls.ui;
 const memory=new Map();
 const load=(k,f)=>{try{return ctx.storage?.get(k)??memory.get(k)??f}catch{return memory.get(k)??f}};
 const save=(k,v)=>{memory.set(k,v);try{ctx.storage?.set(k,v)}catch{}};
 const prefs={progressMode:'full',monitor:true,quietMinutes:'3',low:true,quotaResets:true,tasks:true,warmResult:true,interact:true,outfit:'classic',cycle:false,voice:false,
   idleMoves:true,gaze:true,daySky:true,warmMotion:true,dressClock:false,foxPal:false,catPal:false,bunnyPal:false,duckPal:false,
   scene:'auto',updates:true,stories:true,loop:false,rest:'0',festival:true,birthday:'',edge:false,report:false,...load('assistant-v1',{})};
 xiRimDefaults(prefs);
 // Resolve retired costumes on read. The next ordinary edit persists the new
 // id, keeping a rollback possible without changing any unrelated preference.
 const chosen=xiRetiredLooks.get(prefs.outfit)??prefs.outfit;
 prefs.outfit=xiLookBook.some(([id])=>id===chosen)?chosen:'classic';
 const looksAll=xiLookBook.map(([key])=>key);
 prefs.favorites=looksAll.filter(k=>Array.isArray(prefs.favorites)&&prefs.favorites.includes(k));
 const plan=prefs.outfitPlan;
 if(!Array.isArray(plan)||plan.length!==3||!plan.every(r=>Array.isArray(r)&&r.length===2&&
   typeof r[0]==='string'&&/^([01]\d|2[0-3]):[0-5]\d$/.test(r[0])&&(looksAll.includes(r[1])||r[1]==='shuffle'))||
   new Set(plan.map(r=>r[0])).size!==3)prefs.outfitPlan=[['07:00','classic'],['12:00','shuffle'],['22:00','sleepwear']];
 let limits=[],visibleId='',start=Date.now(),lastTick=0,lastSpeak=0,probeAt=0,probing=false,active=null,disposed=false,dirty=true;
 let activeStory='',currentCostume=prefs.outfit,held=false,reduced=false;
 const tasks=new Map(),requests=new Map(),queue=[],stops=[];
 // Keep the last measured low snapshot while the bubble waits for the new period.
 const lowBeforeReset=[null,null];
 const events=pages.tasks;
 const head=el('h4','setting-caption','任务动态',events);
 controls.ui.taskTarget=head;
 if(!['full','compact','off'].includes(prefs.progressMode))prefs.progressMode='full';
 const progress=xiTaskProgress(dock,controls,prefs,area,blocked);
 const tree=xiTaskTree(ctx,controls.ui,head,tasks,()=>visibleId,id=>labelFor(id),progress,prefs);
 const progressMode=option('progressMode','实时任务进度条',[['full','完整模式'],['compact','精简模式'],['off','隐藏']],events);
 progressMode.parentElement.classList.add('tp-pref');
 events.querySelector('.tt-jump').after(progressMode.parentElement);
 xiMonitorSettings(prefs,option,progressMode.parentElement);
 const monitor=xiTaskMonitor(ctx,prefs,tasks,()=>visibleId,id=>labelFor(id),tree,(id,t,failed)=>{
   if(tasks.get(id)!==t)return;
   if(failed){
     t.failed=true;dirty=true;tree.transition(id,'interrupted',t.at,false,true);inbox.transition(id,t);
   }else if(t.notify&&id!==visibleId){
     enqueue('tasks','其他对话有新进展',labelFor(id)+' · 已停止',id,null,'interrupted');
   }
 });
 controls.ui.monitorDetail=monitor.detail;
 const desktopStatus=xiDesktopSettings(prefs,option,events.querySelector('.tm-prefs'),changed);
 const desktop=xiDesktopWatch(ctx,prefs,tasks,tree,monitor,()=>visibleId,(id,action)=>{
   if(action==='open'){
     if(id===visibleId){if(controls.panel())controls.close();return}
     if(go(id))return;
   }
   if(controls.panel())controls.close();
   openTree(id);
 },desktopStatus);
 function openTree(id){
   if(active)dismiss();
   controls.ui.inboxLeave?.();
   tree.selectTask(id);
   controls.shortcut('tasks');
 }
 const list=el('div','tasks','',events),tip=el('small','','',events);
 const badge=el('button','size task-count','',dock);
 badge.type='button';badge.hidden=true;badge.title='查看其他对话的任务';
 const inbox=xiTaskInbox(ctx,controls,prefs,badge,tasks,()=>visibleId,id=>labelFor(id),go,tree,()=>{dirty=true});
 const board=xiTaskBoard(controls,tasks,()=>visibleId,id=>labelFor(id),go,tree,monitor,inbox,dismiss);
 const handoff=xiHandoff(ctx,controls,()=>visibleId);
 const directory=xiConversationNav(ctx,controls,()=>visibleId,taskNode);
 const workbench=xiProjectWorkbench(ctx,controls,()=>visibleId,handoff,taskNode);
 const dailyCenter=xiTodayCenter({ctx,controls,dock,blocked,area});
 progress.bind((id,live)=>live?board.open(id):openTree(id),tree.refresh,board.rank);
 badge.onclick=()=>{
   if(inbox.unread()){if(active)dismiss();inbox.open();return}
   board.open();
 };
 const box=el('section','recap assist-alert','',dock);box.hidden=true;box.setAttribute('role','status');
 const row=el('div','widgetrow','',box),title=el('h4','','',row);
 const close=el('button','dismiss','×',row);close.type='button';close.setAttribute('aria-label','收起本条提醒');
 const body=el('div','alert-body','',box);
 const jump=el('button','jump','前往对话',box);jump.type='button';
 const card=xiMonitorCard(box,()=>{if(active?.issue)openTree(active.id)},()=>{
   if(active?.issue){monitor.snooze(active,Date.now());dismiss()}
 });
 function dismiss(){if(!active)return;active=null;card(null);box.hidden=true;delete dock.dataset.alert;layout()}
 close.onclick=dismiss;
 jump.onclick=()=>{
   if(active?.reset){const open=active.reset;dismiss();open();return}
   if(active?.daily){
     const tab=active.daily;dismiss();controls.shortcut('tasks');dailyCenter.open(tab);return;
   }
   if(go(active?.id))dismiss();else jump.textContent='请先在侧栏展开对应项目';
 };
 function changed(){
   save('assistant-v1',{...prefs});dirty=true;desktop.request();
   if(active&&!prefs[active.option])dismiss();
   if(!prefs.low)lowBeforeReset.fill(null);
   queue.splice(0,queue.length,...queue.filter(q=>prefs[q.option]));
   applyTime();draw();layout();
 }
 function option(k,label,choices,parent=pages.alerts){
   const r=el('label','pref-row','',parent);
   el('span','pref-label',label,r);
   const input=el(choices?'select':'input','','',r);
   if(choices)for(const [value,name] of choices){
     const opt=el('option','',name,input);opt.value=value;opt.selected=prefs[k]===value;
   }else{input.type='checkbox';input.checked=prefs[k];input.setAttribute('role','switch')}
   input.dataset.option=k;
   input.onchange=()=>{prefs[k]=choices?input.value:input.checked;
     if(k==='rest')start=Date.now();
     if(k==='monitor'||k==='quietMinutes'){monitor.reset();if(active?.issue)dismiss();tree.refresh()}
     if(k==='outfit')return wear(input.value);
     if(['dressClock','cycle','festival'].includes(k))prefs.manualSpan='';
     changed();if(k==='voice'&&prefs.voice)say('hello')};
   return input;
 }
 const atelier=el('section','atelier','',pages.look);
 const outfit=option('outfit','服装 · '+xiLookBook.length+' 套',xiLookBook,atelier);
 const studio=xiStickerStudio(ctx,dock.getRootNode(),motion,()=>currentCostume,layout);
 controls.ui.openStudio=studio.open;controls.ui.closeStudio=studio.close;
 const launch=action(atelier,'sticker-launch','',()=>studio.open());
 launch.setAttribute('aria-haspopup','dialog');
 el('span','sticker-logo','',launch).append(xiStickerIcon('sticker'));
 el('b','','表情包工坊',launch);
 el('span','','PNG · GIF',launch);
 launch.append(xiStickerIcon('right'));
 const tools=el('div','wardrobe-tools','',atelier);
 let onlyFav=false,showShelf=false;
 function action(parent,cls,label,fn){
   const b=el('button',cls,label,parent);b.type='button';b.onclick=fn;return b;
 }
 function period(now){
   if(prefs.dressClock)return xiDressPeriod(prefs.outfitPlan,now).id;
   const h=now.getHours();
   return day(now)+(prefs.cycle?(h>=22?'/late':h<7?'/early':'/day'):'');
 }
 function wear(key){
   prefs.manualSpan=period(new Date());
   prefs.outfit=outfit.value=key;changed();
 }
 const pool=()=>prefs.favorites.length?prefs.favorites:looksAll;
 const randomLook=()=>{
   const candidates=pool().filter(k=>k!==currentCostume);
   return candidates.length?candidates[Math.floor(Math.random()*candidates.length)]:pool()[0];
 };
 function wardrobe(tab){
   onlyFav=tab==='fav';showShelf=tab==='styles';
   shelf.show(showShelf);refreshLooks();
 }
 const allTab=action(tools,'all-looks','全部',()=>wardrobe('all'));
 const favTab=action(tools,'fav-looks','收藏',()=>wardrobe('fav'));
 const styleTab=action(tools,'style-open','穿搭预设',()=>wardrobe(showShelf?'all':'styles'));
 controls.ui.openStyles=()=>{wardrobe('styles');return styleTab};
 controls.ui.shuffle=()=>wear(randomLook());
 const shuffle=action(tools,'shuffle','随机换装',controls.ui.shuffle);
 controls.ui.season=()=>{
   const seasons=['spring','summer','autumn','winter'];
   const live=xiRimTheme(prefs).season;
   if(prefs.landscape)prefs.rimSeason=seasons[(seasons.indexOf(live)+1)%seasons.length];
   prefs.landscape=true;
   changed();
 };
 const looks=el('div','look-grid','',atelier);
 looks.setAttribute('role','group');looks.setAttribute('aria-label','服装预览');
 const cards=xiLookBook.map(([key,name,sheet,cols,rows,index])=>{
   const entry=el('div','look-entry','',looks);
   const b=el('button','','',entry);b.type='button';b.dataset.look=key;
   b.setAttribute('aria-label','换上'+name);b.title=[name,xiNewLooks[key].act,xiNewLooks[key].scene].join(' · ');
   const icon=el('span','mini-look','',b);
   icon.setAttribute('aria-hidden','true');
   icon.style.setProperty('--wide',cols*100+'%');icon.style.setProperty('--tall',rows*100+'%');
   icon.style.setProperty('--column',-100*(index%cols)/cols+'%');
   icon.style.setProperty('--row',-100*Math.floor(index/cols)/rows+'%');
   el('span','look-name',name,b);
   b.onclick=()=>wear(key);
   const star=action(entry,'look-star','☆',()=>{
     prefs.favorites=prefs.favorites.includes(key)?prefs.favorites.filter(v=>v!==key):[...prefs.favorites,key];
     changed();
   });
   star.dataset.favorite=key;
   return {b,icon,key,sheet,entry,star,name};
 });
 const emptyFav=el('small','fav-hint','还没有收藏，点服装左上角的星标即可收藏。',atelier);
 function refreshLooks(){
   looks.hidden=showShelf;
   styleTab.setAttribute('aria-pressed',String(showShelf));
   allTab.setAttribute('aria-pressed',String(!onlyFav&&!showShelf));favTab.setAttribute('aria-pressed',String(onlyFav));
   favTab.textContent='收藏 '+prefs.favorites.length;
   emptyFav.hidden=!onlyFav||!!prefs.favorites.length;
   shuffle.textContent=prefs.favorites.length?'随机穿收藏':'随机换装';
   shuffle.title=prefs.favorites.length?'从收藏中随机穿一套':'从全部服装中随机穿一套';
   for(const {b,key,entry,star,name} of cards){
     const yes=prefs.favorites.includes(key);
     b.setAttribute('aria-pressed',String(key===currentCostume));
     entry.hidden=onlyFav&&!yes;
     star.textContent=yes?'★':'☆';star.setAttribute('aria-pressed',String(yes));
     star.title=(yes?'取消收藏':'收藏')+name;star.setAttribute('aria-label',star.title);
   }
 }
 const lookNote=el('small','look-note','',atelier);
 function loadIcons(needed){
   if(disposed)return;
   const sources=new Map();
   for(const {icon,sheet,key} of cards){
     if(needed&&!needed.has(key))continue;
     if(icon.firstChild||!ctx.asset)continue;
     if(!sources.has(sheet))sources.set(sheet,ctx.asset('assets/'+sheet+'.webp'));
     const url=sources.get(sheet);if(!url)continue;
     const img=el('img','','',icon);img.alt='';img.decoding='async';
     img.onerror=()=>img.remove();
     img.onload=()=>{if(!disposed&&!pages.look.closest('[hidden]')&&cards.every(x=>x.icon.firstChild?.naturalWidth)){
       if(showShelf)shelf.portrait();
       controls.ui.onShow?.();
     }};
     img.src=url;
   }
 }
 controls.ui.onLook=()=>{
   if(disposed)return;
   if(showShelf)shelf.show(true);
   loadIcons();
 };
 const toggles=el('div','look-toggles','',pages.look);
 const cycle=option('cycle','昼夜换装与问候',null,toggles);
 cycle.title='22 点到次日 7 点自动换睡衣，按时段问候';
 option('edge','趴在输入框边缘',null,toggles);
 const changePlan=el('section','change-plan','',pages.look);
 option('dressClock','定时换装',null,changePlan);
 const slots=el('div','look-slots','',changePlan);
 const clockHelp=el('small','','',changePlan);
 clockHelp.setAttribute('role','status');
 for(const [i,r] of prefs.outfitPlan.entries()){
   const row=el('div','look-slot','',slots);
   const t=el('input','','',row);t.type='time';t.value=r[0];t.setAttribute('aria-label','换装时间 '+(i+1));
   const s=el('select','','',row);s.setAttribute('aria-label','定时服装 '+(i+1));
   for(const [id,label] of [['shuffle','随机 · 优先收藏'],...xiLookBook]){
     const opt=el('option','',label,s);opt.value=id;opt.selected=id===r[1];
   }
   t.onchange=s.onchange=()=>{
     if(!/^([01]\d|2[0-3]):[0-5]\d$/.test(t.value)||prefs.outfitPlan.some((p,j)=>i!==j&&t.value===p[0])){
       t.value=r[0];clockHelp.textContent='换装时间需完整且互不重复，已恢复原时间。';return;
     }
     r[0]=t.value;r[1]=s.value;prefs.manualSpan='';changed();
   };
 }
 const theater=el('section','theater','',pages.actions);
 const switches=el('div','play-options','',theater);
 option('stories','空闲时自动表演',null,switches);
 const loop=option('loop','循环试播',null,switches);
 loop.setAttribute('aria-label','动作循环预览');
 const rimPanel=xiRimControls(prefs,theater,option,action,changed,pal,motion);
 controls.ui.onActions=rimPanel.open;
 const partners=Object.entries(xiPartners).map(([key,p])=>{
   const title=p.name+'留下来',toggle=option(p.option,title,null,theater);
   toggle.setAttribute('aria-label',title);
   const row=toggle.parentElement;
   row.classList.add('fox-choice');row.hidden=true;
   row.style.setProperty('--pet-ink',p.tone);row.style.setProperty('--pet-wash',p.wash);
   el('small','pref-detail','蹲在输入框上沿，点它'+p.trick+'。',row.firstElementChild);
   let icon;
   return costume=>{
     row.hidden=costume!==key;
     if(row.hidden)return;
     toggle.checked=prefs[p.option]===true;
     if(toggle.checked&&!icon){
       icon=document.createElement('canvas');icon.setAttribute('aria-hidden','true');
       xiPalPainter(icon,key)?.('idle',0,'',0);row.prepend(icon);
     }
     if(icon)icon.hidden=!toggle.checked;
   };
 });
 const partnerHint=el('small','daily-hint','在「外观 → 穿搭预设」可选小狐狸、小黑猫、小白兔或小黄鸭。',theater);
 controls.ui.partnerTarget=()=>theater.querySelector('.fox-choice:not([hidden])')||partnerHint;
 rimPanel.walkControls();
 const pairBox=el('section','duet-preview','',theater);
 pairBox.hidden=true;
 el('b','','伙伴协同 · 试播',pairBox);
 const pairButtons=el('div','duet-buttons','',pairBox);
 const pairHint=el('small','','只演示动作，不启动任务或账号预热。',pairBox);
 function selectPair(name){
   for(const b of pairButtons.children)b.setAttribute('aria-pressed',String(name===b.dataset.duet));
   pairHint.textContent=name?'正在试播「'+xiDuetNames[name]+'」，再点一次停止。':'只演示动作，不启动任务或账号预热。';
 }
 for(const [key,title] of Object.entries(xiDuetNames)){
   const b=action(pairButtons,'',title,()=>{
     const ok=motion.playPair?.(key);
     if(ok==='space')pairHint.textContent='伙伴暂时放不下，请放宽窗口或缩小角色。';
     else if(!ok)pairHint.textContent='请先处理待确认任务，再试播。';
   });
   b.dataset.duet=key;b.setAttribute('aria-pressed','false');
 }
 motion.onPairDemo?.(selectPair);
 const player=el('section','story-player','',theater);
 player.setAttribute('aria-label','小剧场试播');
 const headline=el('div','story-head','',player);
 const storyMeta=el('b','story-meta','',headline);
 const costumeTag=el('span','story-costume','',headline);
 const controlsRow=el('div','frame-controls','',player);
 const play=el('button','frame-play','',controlsRow);play.type='button';
 const timeline=el('div','frame-track','',controlsRow);
 const range=el('input','frame-range','',timeline);
 range.type='range';range.min='1';range.max='4';range.step='1';range.value='1';
 range.setAttribute('aria-label','动作帧');range.title='拖动或用方向键逐帧查看';
 const frameCount=el('span','frame-count','1 / 4',controlsRow);
 frameCount.setAttribute('aria-hidden','true');
 const stop=el('button','frame-stop','',controlsRow);stop.type='button';
 stop.setAttribute('aria-label','停止试播');stop.title='停止试播，恢复当前穿搭';
 const storyNote=el('small','story-note','',player);
 storyNote.setAttribute('role','status');
 const dayActs=el('div','day-acts','',theater);
 dayActs.setAttribute('role','group');dayActs.setAttribute('aria-label','待机与预热动作试播');
 const dayHint=el('small','daily-hint','',theater);
 const shows=el('div','story-grid','',theater);
 const acts=new Map();
 function unavailable(){storyNote.textContent='暂时无法播放，请先处理待确认任务。'}
 for(const [key,[label]] of Object.entries(xiActs)){
   const b=el('button',xiNewLooks[key]?'costume-act':'','',xiDayActs[key]?dayActs:shows);b.type='button';b.dataset.act=key;
   el('span','act-name',label,b);
   acts.set(key,b);b.setAttribute('aria-pressed','false');
   const look=xiNewLooks[key];
   if(look){
     b.dataset.scene=look.scene;
     el('small','act-scene',look.scene,b);
   }
   b.setAttribute('aria-label',(look?look.name+' · '+look.scene+' · ':'')+'预览'+label);
   b.title=(look?look.name+' · '+look.scene+' · ':'')+'预览'+label+'，再点一次停止';
   b.onclick=()=>{if(!motion.playStory?.(key))unavailable()};
 }
 const scenes=[['sunrise','晨曦微光'],['meadow','午后花野'],['firefly','夜萤流光'],...Object.values(xiNewLooks).map(look=>[look.sky,look.scene]),
   ['stars','流星'],['rain','阵雨'],['petals','落樱'],['breeze','纸翼'],['sugar','糖霜'],['leaves','绿叶']];
 const sceneNames=new Map(scenes);
 function updatePlayer(index=Number(range.value)-1){
   const key=activeStory||currentCostume,look=xiNewLooks[currentCostume]||{name:'默认穿搭',scene:'星光'};
   const label=xiActs[key]?.[0]||'小白龙待机',autoScene=(xiNewLooks[key]||look).scene;
   const sky=sceneNames.get(xiDaylight(new Date().getHours()));
   const scene=prefs.scene==='off'?'关闭':key==='lantern'?'金箔迎春':
      prefs.scene==='daylight'||prefs.scene==='auto'&&prefs.daySky&&xiDayActs[key]?sky:sceneNames.get(prefs.scene)||autoScene;
   const frame=index+1,playing=!!activeStory&&!held;
   const action=reduced?(playing?'结束预览':'查看静态姿势'):playing?'暂停试播':held?'继续试播':'开始试播';
   storyMeta.textContent=label;
   costumeTag.textContent=xiDayActs[key]&&!xiDaySheet(currentCostume,key)?'白龙小剧场':'穿搭 · '+look.name;
   const dailyText='五个日常动作都跟随穿搭。提灯试播不会发起预热。';
   if(dayHint.textContent!==dailyText)dayHint.textContent=dailyText;
   const hint=reduced?'静态预览':held?'已暂停':playing?'播放中':'拖动进度逐帧查看';
   const note='场景 · '+scene+'　'+hint;
   if(storyNote.textContent!==note)storyNote.textContent=note;
   play.title=action;play.setAttribute('aria-label',action);
   play.dataset.state=playing?(reduced?'end':'pause'):'play';
   stop.disabled=!activeStory;
   range.value=String(frame);
   range.setAttribute('aria-valuetext',label+'，第 '+frame+' 帧，共 4 帧');
   range.style.setProperty('--played',index*100/3+'%');
   frameCount.textContent=frame+' / 4';
   loop.disabled=reduced;
   loop.title=reduced?'系统已启用减少动态效果，暂停循环试播':'只循环手动试播的动作，离开互动页即结束';
 }
 play.onclick=()=>{
   if(!motion.togglePlayback?.(activeStory||currentCostume))unavailable();
 };
 stop.onclick=()=>{if(activeStory)motion.playStory?.(activeStory)};
 range.oninput=()=>{
   if(!motion.seekStory?.(activeStory||currentCostume,Number(range.value)-1)){
     updatePlayer(0);unavailable();
   }
 };
 controls.ui.leaveActions=()=>{motion.stopPreview?.();rimPanel.leave()};
 updatePlayer();
 motion.onStory?.(id=>{
   if(activeStory==='lantern'||id==='lantern')selectPair(id==='lantern'?id:'');
   activeStory=id||'';
   for(const [key,node] of acts)node.setAttribute('aria-pressed',String(key===id));
 });
 motion.onFrame?.((index,paused,staticMode)=>{
   held=paused;reduced=staticMode;
   updatePlayer(index);
 });
 el('h4','setting-caption','用量与任务',pages.alerts);
 const low=option('low','低额度提醒');
 el('small','pref-detail','剩余 20%、10%、5% 时提醒',low.parentElement.firstElementChild);
 option('quotaResets','额度周期与赠送重置提醒');
 option('tasks','其他对话的任务提醒');
 option('warmResult','定时预热结果提醒');
 option('report','每日首次显示昨日简报');
 el('h4','setting-caption','日常陪伴',pages.alerts);
 option('rest','休息提醒',[['0','关闭'],['30','30 分钟'],['45','45 分钟'],['60','60 分钟'],['90','90 分钟']]);
 option('voice','本机中文语音');
 option('interact','摸头、戳脸与拖拽',null,pages.actions);
 option('gaze','空闲时视线跟随鼠标',null,pages.actions);
 option('idleMoves','待机时伸展、打盹',null,pages.actions);
 option('warmMotion','预热提灯与庆祝',null,pages.actions);
 option('daySky','日常互动跟随时段',null,pages.actions);
 const skyHint=el('small','day-sky-hint','',pages.actions);
 const sceneSelect=option('scene','互动场景',[['auto','跟随服装'],['daylight','跟随时段'],...scenes,['off','关闭']],pages.actions);
 function currentStyle(withRim=false){
   const buddy=xiPartners[currentCostume];
   return {outfit:currentCostume,pal:!!buddy&&prefs[buddy.option]===true,
     scene:prefs.scene,size:controls.ui.readSize(),...(withRim?xiStyleRim(prefs):{})};
 }
 function setStyle({fields,size}){
   Object.assign(prefs,fields);
   outfit.value=prefs.outfit;
   sceneSelect.value=prefs.scene;
   if(size!==undefined)controls.ui.applyStyleSize(size);
   changed();
 }
 function useStyle(s){
   const buddy=xiPartners[s.outfit],size=controls.ui.readSize();
   const fields={outfit:s.outfit,scene:s.scene,manualSpan:period(new Date()),...xiStyleRim(s)};
   if(buddy)fields[buddy.option]=s.pal;
   // Only undo fields this application actually changed. In particular a
   // clothing-only preset must never roll back later edits to the scenery.
   const previous={fields:{}};
   for(const k of Object.keys(fields))if(prefs[k]!==fields[k])previous.fields[k]=prefs[k];
   if(size!==s.size)previous.size=size;
   if(size===s.size&&!Object.keys(previous.fields).length)return null;
   setStyle({fields,size:size!==s.size?s.size:undefined});
   return previous;
 }
 const shelf=xiStyleShelf({parent:atelier,action,load,save,cards,scenes,readCurrent:currentStyle,apply:useStyle,undo:setStyle});
 stops.push(()=>shelf.show(false));
 controls.ui.previewStyles=parent=>shelf.thumbnails(parent,loadIcons);
 controls.ui.cancelStyleReplace=shelf.cancelReplace;
 stops.push(()=>{controls.ui.cancelStyleReplace=null});
 controls.ui.leaveLook=()=>{if(showShelf)shelf.show(false)};
 option('updates','更新互动动画',null,pages.actions);
 const previews=el('div','try-actions','',pages.actions);
 const sceneDemo=el('button','scene-preview','试试场景',previews);
 sceneDemo.type='button';sceneDemo.onclick=()=>motion.playScene?.();
 const demo=el('button','update-preview','预览更新动作',previews);
 demo.type='button';demo.title='仅预览动作，不会联网或更新。再次点击结束';
 demo.onclick=()=>motion.previewUpdate?.();
 option('festival','节日与生日彩蛋');
 const birth=el('input','','',el('label','pref-row','生日（月-日）',pages.alerts));
 birth.type='text';birth.placeholder='例如 06-18';birth.maxLength=5;birth.value=prefs.birthday;
 birth.onchange=()=>{const v=birth.value.trim(),d=new Date('2000-'+v+'T12:00:00');
   prefs.birthday=birth.value=/^\d\d-\d\d$/.test(v)&&Number.isFinite(+d)&&day(d).slice(5)===v?v:'';changed()};
 const greeting=el('small','greeting','',pages.alerts);
 function applyTime(){
   const now=new Date(),md=day(now).slice(5),hour=now.getHours(),night=hour>=22||hour<7;
   let spring=false;
   try{spring=new Intl.DateTimeFormat('zh-CN-u-ca-chinese',{month:'numeric',day:'numeric'}).formatToParts(now)
     .filter(p=>['month','day'].includes(p.type)).map(p=>p.value).join('-')==='1-1'}catch{}
   // Some bundled ICU versions put Chinese New Year 2027 one day late.
   // https://www.labour.gov.hk/chs/news/latest_holidays2027.htm
   if(now.getFullYear()===2027)spring=md==='02-06';
   const party=prefs.festival&&(md===prefs.birthday?'birthday':spring?'spring':['12-24','12-25'].includes(md)?'xmas':'');
   const manual=prefs.manualSpan===period(now);
   const slot=prefs.dressClock?xiDressPeriod(prefs.outfitPlan,now):null;
   const festival=['spring','xmas'].includes(party);
   const costume=manual?prefs.outfit:slot?(slot.key==='shuffle'?scheduledLook(slot):slot.key):
     festival?party:prefs.cycle&&night?'sleepwear':prefs.outfit;
   currentCostume=costume;
   const line=({birthday:'生日快乐！今天的第一颗星星送给你。',spring:'新年快乐，龙运满满！',xmas:'圣诞快乐，送你一片小雪花。'})[party]||
     (prefs.cycle?(night?'夜深啦，别忘了休息。':hour<12?'早安，今天也一起加油！':hour<18?'下午好，喝杯茶吧。':'晚上好，辛苦啦！'):'');
   greeting.textContent=line;
   refreshLooks();
   slots.hidden=!slot;
   clockHelp.textContent=slot?'每天按本机时间换装 · 下次 '+slot.next+'。手选穿搭保留到下一时段。':'开启后可指定每天三个换装时间，优先于节日和昼夜换装。';
   skyHint.textContent='当前 · '+sceneNames.get(xiDaylight(hour))+'　06:00 晨曦 / 11:00 花野 / 18:00 夜萤';
   skyHint.hidden=prefs.scene!=='daylight'&&!(prefs.scene==='auto'&&prefs.daySky);
   for(const [key,node] of acts)node.setAttribute('aria-current',String(key===costume));
   updatePlayer();
   lookNote.textContent=costume===prefs.outfit?'':'正在穿 '+xiNewLooks[costume].name+' · '+(slot?'定时':festival?'节日':'夜间')+'换装';
   motion.automatic?.(prefs.stories);
   motion.dailyOptions?.(prefs.idleMoves,prefs.daySky,prefs.gaze,prefs.warmMotion);
   motion.loop?.(prefs.loop);
   motion.dress?.(costume,night&&prefs.cycle&&!manual&&!slot,party);
   const buddy=xiPartners[costume];
   motion.partner?.(!!buddy&&prefs[buddy.option]===true);
   pairBox.hidden=!buddy||prefs[buddy.option]!==true;
   rim?.update(prefs,now);
   rimPanel.refresh(now,!pairBox.hidden);
   if(showShelf)shelf.refresh(now);
   partnerHint.hidden=!!buddy;
   for(const update of partners)update(costume);
   motion.scenery?.(prefs.scene);
   sceneDemo.disabled=prefs.scene==='off';
   if(!prefs.updates)motion.updateAction?.('');
   if(line)enqueue(party?'festival':'cycle',party?'小白龙的祝福':'小白龙',line,null,day(now)+(party||Math.floor(hour/6)));
 }
 function scheduledLook(slot){
   const key='outfit-draw-v1',prev=load(key,null);
   if(prev?.id===slot.id&&pool().includes(prev.key))return prev.key;
   const pick=randomLook();save(key,{id:slot.id,key:pick});return pick;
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
       if(['complete','interrupted'].includes(after.state)&&after.at>=t.at-1000)observe(id,after.state,true,after.failed===true,after.at);
     }
   }catch{}finally{probing=false}
 }
 const front=()=>!document.hidden&&(!document.hasFocus||document.hasFocus());
 function tick(){
   if(disposed)return;
   const now=Date.now();
   if(now>=nextTime||nextTime-now>60000){nextTime=now-now%60000+60000;applyTime()}
   if(dirty)draw();
   inbox.tick(now);tree.update();dailyCenter.tick(now);
   if(!front()||desktop.waking()){start=now;return}
   if(lastTick&&now-lastTick>60000)start=now;
   lastTick=now;reconcile(now);monitor.tick(now);board.tick(now);
   if(+prefs.rest&&now-start>=prefs.rest*60000){
     start=now;enqueue('rest','休息一下吧','已连续使用 '+prefs.rest+' 分钟，起来走走、看看远处吧。',null,null,'rest');
   }
   if(blocked()){box.hidden=true;return}
   if(active){
     if(controls.panel()){box.hidden=true;return}
     if(now>=active.end||(!active.daily&&!active.issue&&!active.reset&&active.id===visibleId)){dismiss();return}
     if(active.issue){
       const data=monitor.card(active,now);
       if(!data){dismiss();return}
       if(active.second!==Math.floor(now/1000)){active.second=Math.floor(now/1000);card(data)}
     }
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
   while((item=monitor.next(now)||queue.shift()||dailyCenter.remind(now)||(prefs.quotaResets&&controls.ui.resetReminder?.(now)))){
     if(item.once&&load('last-'+item.option,'')===item.once||!item.daily&&!item.issue&&!item.reset&&item.id===visibleId)continue;
     if(item.id&&desktop.covered(item.id,item.issue?.kind||item.voice))continue;
     if(item.once)save('last-'+item.option,item.once);
     if(item.alerts){
       item.alerts=xiAllowance(limits,load('low-alerts',{}),now);
       if(!item.alerts.length)continue;
       item.text=item.alerts.map(a=>(a.i?'每周':'5 小时')+'剩余 '+a.left+'%').join('\n');
       const seen=load('low-alerts',{});
       for(const a of item.alerts)seen[a.i]={level:a.level,reset:a.reset};
       save('low-alerts',seen);motion.react?.('worried');
     }
     active={...item,end:now+(item.issue?.kind==='back'?4500:item.issue?14000:item.option==='report'?18000:9500)};
     title.textContent=item.label;body.hidden=!!item.issue;body.textContent=item.text||'';
     jump.hidden=!!item.issue||!item.id&&!item.daily&&!item.reset;jump.textContent=item.reset?'查看额度':item.daily?'查看任务':'前往对话';
     card(item.issue?monitor.card(item,now):null);
     dock.dataset.alert=item.option;box.hidden=false;
     if(item.voice==='recovered')motion.react?.('happy');
     if(item.voice)say(item.voice);
     if(item.option==='warmResult'&&typeof requestAnimationFrame==='function'){
       requestAnimationFrame(()=>requestAnimationFrame(()=>{
         if(disposed||active?.key!==item.key||document.hidden||box.hidden||!box.isConnected)return;
         const rect=box.getBoundingClientRect();
         if(rect.width&&rect.height&&rect.top>=0&&rect.left>=0&&rect.right<=innerWidth+1&&rect.bottom<=innerHeight+1)
           ctx.backend?.call('rendered',{view:'warm-result',width:Math.round(rect.width),height:Math.round(rect.height)}).catch(()=>{});
       }));
     }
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
     const b=el('button','','',list);b.type='button';b.dataset.state=t.state;
     el('span','',id===visibleId?'当前对话':labelFor(id),b);
     b.toggleAttribute('data-failed',!!t.failed);
     el('b','',t.failed?'执行失败':names[t.state],b);
     b.onclick=()=>{if(id===visibleId){controls.close();return}
       if(!go(id))tip.textContent='请先在侧栏展开对应项目。'};
   }
   badge.hidden=!count||!prefs.tasks;
   badge.textContent=(waiting?'! ':'')+count;
   flag('tasks',prefs.tasks?count:0,waiting?waiting+' 个任务待确认':count+' 个后台任务');
   inbox.paintBadge();
   events.classList.toggle('empty',!rows.length);
   head.textContent='任务动态'+(count?' · 后台 '+count+(waiting?' · 待确认 '+waiting:''):'');
   tip.textContent=rows.length?'仅列出本次打开后观察到的对话':'暂无任务动态';
 }
 let completedAt=0;
 function observe(id,state,notify=true,failed=false,ended=0){
   if(!id||!/^[\w-]{1,100}$/.test(id)||!names[state])return;
   const old=tasks.get(id);
   if(old?.state===state){
     if(failed&&!old.failed){old.failed=true;dirty=true;tree.transition(id,state,old.at,false,true);inbox.transition(id,old)}
     return;
   }
   const at=Date.now(),finished=state==='complete'&&(old?.state==='working'||old?.state==='waiting');
   if(finished)completedAt=at;
   tree.transition(id,state,at,false,failed);
   const observed=old?.state==='working'||old?.state==='waiting';
   const since=observed?old.since:at;
   dirty=true;tasks.delete(id);tasks.set(id,{state,at,finished,failed,observed,notify,since,ended});
   inbox.transition(id,tasks.get(id),old);
   if(tasks.size>32)tasks.delete(tasks.keys().next().value);
   if(desktop.background())desktop.request();
   for(let i=queue.length-1;i>=0;i--)if(queue[i].id===id)queue.splice(i,1);
   if(active?.id===id)dismiss();
   if(notify&&id!==visibleId&&state!=='working'&&!(prefs.monitor&&['waiting','interrupted'].includes(state))){
     enqueue('tasks',state==='waiting'?'有任务需要确认':'其他对话有新进展',labelFor(id)+' · '+names[state],id,null,state);
   }
 }
 const on=(k,fn)=>{const stop=ctx.on?.('codex/'+k,p=>{if(!disposed)fn(p)});if(typeof stop==='function')stops.push(stop)};
 const target=p=>String(p?.threadId||p?.thread_id||'');
 on('turn/started',p=>{
   const id=target(p);
   if(p?.turn?.id&&tasks.get(id)?.state==='working'){tasks.get(id).since=Date.now();monitor.reset(id);tree.transition(id,'working',Date.now(),true)}
   observe(id,'working');
 });
 on('turn/plan/updated',p=>tree.plan(target(p),p));
 on('thread/tokenUsage/updated',p=>{
   const id=target(p),item=tasks.get(id);
   if(!item)observe(id,'working',false);
   else if(item.state==='working')item.at=Date.now();
 });
 on('turn/completed',p=>{const id=target(p);
   for(const [k,v] of requests)if(v===id)requests.delete(k);
   const status=p?.turn?.status;
   observe(id,['failed','interrupted','cancelled'].includes(status)?'interrupted':'complete',true,status==='failed')});
 for(const k of ['item/tool/requestUserInput','item/commandExecution/requestApproval','item/fileChange/requestApproval','item/permissions/requestApproval','mcpServer/elicitation/request'])
   on(k,p=>{const id=target(p);if(id){if(p.requestId!=null)requests.set(p.requestId,id);observe(id,'waiting')}});
 for(const k of ['serverRequest/resolved','item/tool/userInputAnswered','item/approval/responded'])
   on(k,p=>{const id=target(p)||requests.get(p?.requestId);requests.delete(p?.requestId);
     if(tasks.get(id)?.state==='waiting'&&![...requests.values()].includes(id))observe(id,'working')});
 return {tick,prefs,placeProgress:progress.position,
   silentResult(id,at){return desktop.background()||desktop.waking()||desktop.covered(id,'complete',at)},visible:()=>!!active&&!controls.panel(),dismiss,
   completedAt:(current=false)=>{
     const task=tasks.get(visibleId);
     return current?(task?.finished?task.at:0):completedAt;
   },
   taskSummary(){
     const active=[...tasks].reverse().filter(([,t])=>t.state==='working'||t.state==='waiting');
     active.sort((a,b)=>Number(b[1].state==='waiting')-Number(a[1].state==='waiting'));
     return {total:active.length,waiting:active.filter(([,t])=>t.state==='waiting').length,
       rows:active.slice(0,4).map(([id,t])=>({label:id===visibleId?'当前对话':labelFor(id),state:t.state}))};
   },
   unpin(){if(prefs.edge){prefs.edge=false;pages.look.querySelector('[data-option="edge"]').checked=false;save('assistant-v1',{...prefs})}},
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
   warmResult(row){
     const age=Date.now()-row?.finishedAt;
     if(!Number.isSafeInteger(row?.finishedAt)||age<0||age>86400000||row.state==='running')return;
     const issues=Array.isArray(row.issues)?row.issues.filter(pair=>Array.isArray(pair)&&
       [1,2,3,4].includes(pair[0])&&Object.hasOwn(xiWarmReasons,pair[1])):[];
     const text=issues.length&&row.total?'已预热 '+row.completed+'/'+row.total+'\n'+
       issues.map(([slot,key])=>controls.profiles.name(slot)+' · '+xiWarmReasons[key]).join('\n'):
       xiWarmSummary(row)||xiWarmReasons[row.state]||'结果未确认，请查看预热历史';
     const title=(row.smart?'智能定时预热':'定时预热')+(row.state==='ready'?'完成':row.state==='skipped'?'检查完成':'有异常');
     enqueue('warmResult',title,text,null,String(row.finishedAt));
   },
   report(data){if(data?.text)enqueue('report','昨日简报 · '+data.date,data.text,null,data.date)},
   track(id,data,waiting,transition){
     if(id!==visibleId){visibleId=id;dirty=true;directory.changed(id);handoff.changed(id);workbench.changed(id)}
     const phase=data?.phase;
     // A task_started record can still be the latest log event while input is pending.
     const outstanding=id&&[...requests.values()].includes(id);
     if(waiting||outstanding)observe(id,'waiting',false);
     else if(phase?.state==='working'||transition||tasks.get(id)?.state==='working'||tasks.get(id)?.state==='waiting'){
       const t=tasks.get(id);
       if(phase&&(!t||phase.at>=t.at-1500||t.state==='waiting'))observe(id,phase.state,false,phase.failed===true);
     }
     if(transition){
       for(const [k,v] of requests)if(v===id)requests.delete(k);
       if(phase)observe(id,phase.state,false,phase.failed===true,phase.at);
       if(!desktop.waking()&&!desktop.covered(id,phase?.failed?'fail':transition,phase?.at))say(transition);
     }
   },
   dispose(){disposed=true;dailyCenter.dispose();workbench.dispose();handoff.dispose();directory.dispose();board.dispose();inbox.dispose();desktop.dispose();monitor.dispose();controls.ui.monitorDetail=null;tree.dispose();studio.dispose();controls.ui.openStudio=controls.ui.closeStudio=null;controls.ui.leaveLook=controls.ui.onLook=controls.ui.leaveActions=controls.ui.onActions=null;rimPanel.dispose();motion.onStory?.(null);motion.onFrame?.(null);for(const fn of stops)fn()}
 };
}
