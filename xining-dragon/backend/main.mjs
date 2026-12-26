// Local metrics and read-only startup checks. Installs require a separate request.
import { spawn } from 'node:child_process';
import { createInterface } from 'node:readline';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { homedir } from 'node:os';
import { existsSync, readFileSync, statSync, unlinkSync, writeFileSync } from 'node:fs';
import { randomUUID } from 'node:crypto';
import { mkdir, readFile, writeFile, rename, unlink } from 'node:fs/promises';

const script = fileURLToPath(new URL('./worker.py', import.meta.url));
const manifest=new URL('../codexpp.json',import.meta.url);
const {version}=JSON.parse(readFileSync(manifest,'utf8'));
const installedAt=statSync(manifest).mtimeMs;
const python = join(process.env.LOCALAPPDATA || join(homedir(), 'AppData', 'Local'),
  'Programs', 'Python', 'Python311', 'python.exe');
const updater = fileURLToPath(new URL('./updater.py', import.meta.url));

// Keep slow downloads outside the request timeout. Only the current, checked
// version can be installed. Neither a URL nor a file path comes from the page.
function createUpdater(dataDir) {
  const keys=['dragon','usage'], jobs=new Map(), results=new Map();
  const running=new Set(['preparing','downloading','verifying','installing']);
  function last(key){
    if(!dataDir)return null;
    try{
      const row=JSON.parse(readFileSync(join(dataDir,'updater',key+'.json'),'utf8'));
      if(!Number.isFinite(row.at)||Date.now()-row.at>300000)return null;
      if(running.has(row.state)&&Date.now()-row.at>180000)return {state:'error',message:'更新已中断，请重新检查'};
      if(running.has(row.state)||row.state==='installed'||row.state==='error')return row;
    }catch{}
    return null;
  }
  function status(){
    return Object.fromEntries(keys.map(key=>[key,results.get(key)||last(key)]));
  }
  const fail=message=>({state:'error',message});
  return function request({action,key,target}={}){
    if(action==='status')return status();
    const both=action==='install'&&key==='all';
    if((!keys.includes(key)&&!both)||!['check','install'].includes(action))throw Error('无效的更新请求');
    const selected=both?keys:[key];
    const wanted=k=>both?target?.[k]:target;
    const setAll=row=>{for(const k of selected)results.set(k,row)};
    const snapshot=status();
    if(selected.some(k=>jobs.has(k))||keys.some(k=>running.has(snapshot[k]?.state)))return snapshot;
    // Share a recent success between startup, settings and repeated clicks.
    // Never reuse errors or let a cached result authorize installation.
    if(action==='check'){
      const row=results.get(key),age=Date.now()-row?.checked;
      if(age>=0&&age<30000&&['current','ahead','available'].includes(row?.state))return snapshot;
    }
    const args=['-I','-B','-u',updater,action,key];
    if(action==='install'){
      // The installer re-fetches each release and checks its exact digest even
      // when a user has left the startup card open for a long time.
      for(const k of selected){
        const row=results.get(k);
        if(row?.state!=='available'||row.version!==wanted(k)||!validVersion(wanted(k))||
           !/^[a-f0-9]{64}$/.test(row.digest)){
          setAll(fail('请重新检查更新'));return status();
        }
        args.push(row.version,row.digest);
      }
    }
    if(!existsSync(python)||!existsSync(updater)){
      setAll(fail('缺少 Python 3.11 或更新组件'));return status();
    }
    // Only Python and the local manager run here. Never forward GitHub tokens or CLI configuration.
    const env=Object.fromEntries(['SYSTEMROOT','WINDIR','USERPROFILE','LOCALAPPDATA','APPDATA',
      'TEMP','TMP','PATH','HTTP_PROXY','HTTPS_PROXY','ALL_PROXY','NO_PROXY']
      .filter(k=>process.env[k]).map(k=>[k,process.env[k]]));
    const proc=spawn(python,args,{stdio:['ignore','pipe','ignore'],shell:false,windowsHide:true,env});
    for(const k of selected){
      jobs.set(k,proc);
      results.set(k,{state:action==='check'?'checking':'preparing',version:wanted(k)});
    }
    const finish=()=>{
      for(const k of selected){
        if(jobs.get(k)!==proc)continue;
        jobs.delete(k);
        const row=results.get(k);
        if(row.state==='checking'||running.has(row.state))results.set(k,fail('更新进程中断，请重试'));
      }
    };
    proc.once('error',finish);
    createInterface({input:proc.stdout}).on('line',line=>{
      try{
        const row=JSON.parse(line);
        for(const k of selected){
          if(jobs.get(k)===proc&&row?.state&&(!row.key||row.key===k))results.set(k,{...row,checked:Date.now()});
        }
      }catch{}
    }).once('close',finish);
    return status();
  };
}

// Codex++ records its launch time once per app session, shared across windows.
// No browser state or message data is needed. Fall back to the renderer lifetime.
function launchId(openedAt){
  try{
    const file=join(homedir(),'.codex-session-delete','latest-status.json');
    const {started_at_ms:start,status}=JSON.parse(readFileSync(file,'utf8'));
    if(Number.isSafeInteger(start)&&start>0&&/^running/.test(status))return start;
  }catch{}
  return Math.floor(openedAt);
}

export function createLaunchCheck(dataDir,request,identify=launchId){
  const keys=['dragon','usage'],wait={state:'wait'},quiet={state:'quiet'};
  let boot,origin,started=false,finished=false,lease=null;
  const file=dataDir&&join(dataDir,'online-launch.json');
  const lock=dataDir&&join(dataDir,'online-offer.pending');
  function read(path){
    try{return JSON.parse(readFileSync(path,'utf8'))}catch{return null}
  }
  function complete(result,rows){
    const states=Object.fromEntries(keys.map(k=>[k,rows[k]?.state||'unknown']));
    writeFileSync(file,JSON.stringify({boot,result,states,at:Date.now()}));
    finished=true;
  }
  function unlock(){
    if(lease&&read(lock)?.ticket===lease.ticket)unlinkSync(lock);
    lease=null;
  }
  return function poll({action,openedAt,ready,ticket}={}){
    if(!file||!Number.isFinite(openedAt)||openedAt<=0)return quiet;
    if(action==='shown'||action==='cancel'){
      if(!ticket||ticket!==lease?.ticket||read(lock)?.ticket!==ticket)return quiet;
      if(action==='shown')complete('shown',request({action:'status'}));
      unlock();
      return quiet;
    }
    if(action!=='poll')return quiet;
    if(origin!==openedAt){
      origin=openedAt;
      const id=identify(openedAt);
      if(id!==boot){
        boot=id;started=false;finished=false;lease=null;
      }
    }
    if(finished||read(file)?.boot===boot){finished=true;return quiet}
    const rows=request({action:'status'});
    if(keys.some(k=>['preparing','downloading','verifying','installing'].includes(rows[k]?.state)))return wait;
    if(!started){
      for(const key of keys)request({action:'check',key});
      started=true;
      return wait;
    }
    if(keys.some(k=>rows[k]?.state==='checking'))return wait;
    const offers=keys.flatMap(key=>{
      const row=rows[key];
      if(row?.state!=='available'||!validVersion(row.current)||!validVersion(row.version))return [];
      const {current,version,notes}=row;
      return [{key,current,version,notes}];
    });
    if(!offers.length){complete('quiet',rows);return quiet}
    if(!ready)return {state:'wait',waitingForSpace:true};
    if(existsSync(lock)){
      const held=read(lock);
      if(held?.boot===boot&&Date.now()-held.at<12000)return wait;
      unlinkSync(lock);
    }
    const claim={boot,ticket:randomUUID(),at:Date.now()};
    try{writeFileSync(lock,JSON.stringify(claim),{flag:'wx'})}
    catch(e){if(e.code==='EEXIST')return wait;throw e}
    lease=claim;
    if(read(file)?.boot===boot){unlock();return quiet}
    return {state:'offer',ticket:claim.ticket,offers};
  };
}

function createReader() {
  let worker, idle;
  const queue = [];
  function end(proc) {
    if (worker !== proc) return;
    worker = null;
    clearTimeout(idle);
    for (const entry of queue.splice(0)) {
      clearTimeout(entry.timer);
      entry.reject(new Error('本机用量暂不可用'));
    }
    proc.stdin.end();
  }
  function start() {
    if (!existsSync(python)) throw new Error('需要本机 Python 3.11');
    const proc = spawn(python, ['-I', '-B', '-u', script], {
      stdio: ['pipe','pipe','ignore'], shell: false, windowsHide: true,
      env: Object.fromEntries(['SYSTEMROOT','WINDIR','USERPROFILE','LOCALAPPDATA','TEMP','TMP','CODEX_HOME']
        .filter(k => process.env[k]).map(k => [k,process.env[k]]))
    });
    worker = proc;
    proc.on('error', () => end(proc));
    proc.stdin.on('error', () => end(proc));
    proc.once('close', () => end(proc));
    createInterface({input:proc.stdout}).on('line', line => {
      if (proc !== worker) return;
      const item = queue.shift();
      if (!item) return end(proc);
      clearTimeout(item.timer);
      try {
        const result = JSON.parse(line);
        if (result.error) throw new Error();
        item.resolve(result);
      } catch { item.reject(new Error('本机统计读取失败')); }
      if (!queue.length) idle = setTimeout(() => end(proc), 45000);
    });
    return proc;
  }
  return async function read({id = '', home = false, monitor=null, timeline=false} = {}) {
      if (typeof id !== 'string' || !/^[a-zA-Z0-9_-]{0,100}$/.test(id) || queue.length >= 6)
        throw new Error('无效的用量请求');
      clearTimeout(idle);
      const proc = worker || start();
      return new Promise((resolve,reject) => {
        const timer = setTimeout(() => {end(proc); proc.kill();}, 16000);
        queue.push({resolve,reject,timer});
        proc.stdin.write(JSON.stringify({id,home:!!home && !id,monitor,timeline:timeline===true})+'\n');
      });
  };
}

// Only the installed statistics manifest and its data-only release notes are read.
// A missing or older statistics extension never blocks a dragon update.
const petId='xining-dragon',statsId='xining-usage';
const validVersion=v=>typeof v==='string'&&/^\d+\.\d+\.\d+$/.test(v);
function usageCatalog(){
  try{
    const meta=new URL('../../xining-usage/codexpp.json',import.meta.url);
    const log=new URL('./release-notes.json',meta);
    if(statSync(log).size>1024*1024)return null;
    const current=JSON.parse(readFileSync(meta,'utf8'));
    const data=JSON.parse(readFileSync(log,'utf8'));
    if(current.id!==statsId||!validVersion(current.version)||data.id!==statsId||
       data.version!==current.version||!Array.isArray(data.entries)||data.entries[0]?.version!==current.version||
       !data.entries.every(row=>validVersion(row?.version)&&typeof row.date==='string'&&
           typeof row.title==='string'&&Array.isArray(row.notes)&&row.notes.length&&row.notes.every(n=>typeof n==='string')))return null;
    return {id:statsId,version:data.version,entries:data.entries,installedAt:statSync(meta).mtimeMs};
  }catch{return null}
}
const receipt=(dir,item)=>join(dir,'rendered-update-'+item.id+'-'+item.version+'.json');
function updates(dataDir,{action,release,openedAt,ticket,width,height,seen=[]}={}){
  if(!dataDir||release!==version||!validVersion(version))return {state:'skip'};
  // A single expiring lease keeps simultaneous updates together in one window.
  const lock=join(dataDir,'update-batch.pending');
  if(action==='claim'){
    if(!Number.isFinite(openedAt))return {state:'skip'};
    const usage=usageCatalog();
    const pending=[];
    let deferred=false;
    for(const item of [{id:petId,version,installedAt},usage]){
      if(!item||existsSync(receipt(dataDir,item))||seen.includes(item.id+'@'+item.version))continue;
      if(openedAt<item.installedAt){
        deferred=true;
        writeFileSync(join(dataDir,'update-armed-'+item.id+'.json'),
            JSON.stringify({id:item.id,version:item.version,at:new Date().toISOString()})+'\n');
      }else pending.push({id:item.id,version:item.version});
    }
    if(!pending.length)return {state:deferred?'later':'seen',usage};
    if(existsSync(lock)){
      if(Date.now()-statSync(lock).mtimeMs<12000)return {state:'busy'};
      unlinkSync(lock);
    }
    const key=randomUUID();
    try{writeFileSync(lock,JSON.stringify({ticket:key,pending}),{flag:'wx'})}
    catch(e){if(e.code==='EEXIST')return {state:'busy'};throw e}
    if(pending.some(item=>existsSync(receipt(dataDir,item)))){unlinkSync(lock);return {state:'busy'}}
    return {state:'ready',ticket:key,pending,usage};
  }
  if(!ticket||!existsSync(lock))return {state:'expired'};
  const held=JSON.parse(readFileSync(lock,'utf8'));
  if(held.ticket!==ticket)return {state:'expired'};
  if(action==='cancel'){unlinkSync(lock);return {state:'cancelled'}}
  if(action!=='shown'||![width,height].every(x=>Number.isInteger(x)&&x>0&&x<=32768))return {state:'invalid'};
  for(const item of held.pending){
    if(![petId,statsId].includes(item.id)||!validVersion(item.version))return {state:'invalid'};
    const record={view:'update',id:item.id,version:item.version,at:new Date().toISOString(),width,height};
    if(!existsSync(receipt(dataDir,item)))writeFileSync(receipt(dataDir,item),JSON.stringify(record)+'\n',{flag:'wx'});
  }
  unlinkSync(lock);
  return {state:'seen'};
}

// Fixed phrases only. No conversation text or user input goes to speech.
const speech=Object.freeze({recovered:'额度恢复啦！',hello:'你好呀，我是小白龙。',waiting:'有任务在等你确认哦。',low:'额度快用完啦。',
  complete:'任务完成啦！',interrupted:'任务已经停止。',rest:'休息一下，喝口水吧。'});
let speaking=false;
function speak({key}={}){
  if(!Object.hasOwn(speech,key)||speaking||process.platform!=='win32')return false;
  const script="$ErrorActionPreference='Stop';Add-Type -AssemblyName System.Speech;"+
    "$v=New-Object System.Speech.Synthesis.SpeechSynthesizer;try{"+
    "$v.SelectVoiceByHints([System.Speech.Synthesis.VoiceGender]::Female,[System.Speech.Synthesis.VoiceAge]::Adult,0,[cultureinfo]'zh-CN');"+
    "$v.Volume=65;$v.Rate=1;$v.Speak('"+speech[key]+"')}finally{$v.Dispose()}";
  return new Promise(resolve=>{
    const ps=join(process.env.SYSTEMROOT,'System32','WindowsPowerShell','v1.0','powershell.exe');
    const p=spawn(ps,['-NoProfile','-NonInteractive','-Command',script],{windowsHide:true,stdio:'ignore',shell:false,timeout:7500});
    speaking=true;
    p.on('error',()=>resolve(false));
    p.on('close',code=>{speaking=false;resolve(code===0)});
  });
}
export default function localUsage({dataDir} = {}) {
  const readSummary = createReader(), readBar = createReader(), readTree = createReader();
  const pluginUpdate=createUpdater(dataDir);
  const launchCheck=createLaunchCheck(dataDir,pluginUpdate);
  let summary = null, preheatJob = null, warmupJob = null, warmPlanRead = null;
  function preheat(){
    if(preheatJob)return preheatJob;
    preheatJob=Promise.resolve().then(async()=>{
      if(!summary)summary=readSummary({home:true}).finally(()=>{summary=null});
      const value=await summary;
      return {state:'ready',at:value?.at||Date.now(),cached:Boolean(value)};
    }).catch(()=>({state:'error'})).finally(()=>{preheatJob=null});
    return preheatJob;
  }
  function warmup(slot){
    if(warmupJob)return Promise.resolve({state:'busy'});
    if(slot!==undefined){
      if(!Number.isInteger(slot)||slot<1||slot>4)return Promise.resolve({state:'invalid'});
      warmupJob=Promise.resolve(warmPlan({action:'warmSlot',slot})).finally(()=>{warmupJob=null});
      return warmupJob;
    }
    const local=process.env.LOCALAPPDATA||join(homedir(),'AppData','Local');
    const root=join(local,'XiningWidgets','direct','warmup');
    if(existsSync(join(root,'cc-stack-v1','enabled'))||existsSync(join(root,'cc-managed-v1','enabled'))||existsSync(join(root,'CC-Warmup-All.exe'))||
       (existsSync(join(root,'CC-Warmup.exe'))&&existsSync(new URL('./warm_plan.py',import.meta.url)))){
      warmupJob=Promise.resolve(warmPlan({action:'warmup'})).finally(()=>{warmupJob=null});
      return warmupJob;
    }
    // Older hosts do not package the scheduler. Preserve their manual button.
    const candidates=[
      join(local,'XiningWidgets','direct','warmup','CC-Warmup.exe'),
      join(homedir(),'Documents','Codex','2026-12-20','gpt','outputs','CC-Warmup.exe')
    ];
    const exe=candidates.find(file=>existsSync(file));
    if(!exe)return Promise.resolve({state:'unavailable'});
    const env=Object.fromEntries(['SYSTEMROOT','WINDIR','USERPROFILE','LOCALAPPDATA','CODEX_HOME','APPDATA','TEMP','TMP','PATH','HTTP_PROXY','HTTPS_PROXY','ALL_PROXY','NO_PROXY']
      .filter(key=>process.env[key]).map(key=>[key,process.env[key]]));
    warmupJob=new Promise(resolve=>{
      let settled=false,output='';
      const finish=(row)=>{if(settled)return;settled=true;clearTimeout(timer);resolve(row)};
      const child=spawn(exe,['--no-pause'],{stdio:['ignore','pipe','pipe'],shell:false,windowsHide:true,env});
      const collect=chunk=>{if(output.length<65536)output+=String(chunk).slice(0,65536-output.length)};
      child.stdout?.on('data',collect);child.stderr?.on('data',collect);
      const timer=setTimeout(()=>{try{child.kill()}catch{};finish({state:'timeout'})},120000);
      child.once('error',()=>finish({state:'error'}));
      child.once('close',code=>finish({state:code===0?'ready':code===2?'partial':'error',code:Number.isInteger(code)?code:null}));
    }).finally(()=>{warmupJob=null});
    return warmupJob;
  }
  function warmWatch(){
    const root=join(process.env.LOCALAPPDATA||join(homedir(),'AppData','Local'),'XiningWidgets','direct','warmup');
    const stamp=file=>{try{return statSync(file).mtimeMs}catch{return 0}};
    const marker=stamp(join(root,'cc-stack-v1','enabled'));
    if(!marker)return {state:'disabled'};
    // No Python launch or upstream polling between real local changes.
    return {state:'ready',revision:[marker,stamp(join(root,'schedule.json')),
      stamp(join(root,'cc-stack-v1','history.sqlite3')),stamp(join(homedir(),'.cc-switch','settings.json')),
      stamp(join(homedir(),'.cc-switch','live-state.json'))].join('/')};
  }
  function warmPlan({action,enabled,times,revision,slot,before,smart}){
    const helper=fileURLToPath(new URL('./warm_plan.py',import.meta.url));
    if(!existsSync(helper))return {state:'unsupported'};
    const manual=action==='warmup';
    if(action==='warmHistory'&&before!==undefined&&(!Number.isSafeInteger(before)||before<0))return {state:'invalid'};
    if(action==='warmPlanSave'&&((smart!==undefined&&typeof smart!=='boolean')||typeof enabled!=='boolean'||!Number.isSafeInteger(revision)||revision<0||
        !Array.isArray(times)||times.length<1||times.length>8||new Set(times).size!==times.length||
        !times.every(t=>typeof t==='string'&&/^([01]\d|2[0-3]):[0-5]\d$/.test(t))))return {state:'invalid'};
    return new Promise(resolve=>{
      const child=spawn(python,['-I','-B',helper,manual?'--manual':'--settings'],{
        windowsHide:true,shell:false,timeout:manual||action==='warmSlot'||action==='warmSmart'?123000:12000,stdio:['pipe','pipe','ignore']});
      const fail=()=>resolve({state:'error'});
      let output='';
      child.on('error',fail);
      child.stdin.on('error',fail);
      child.stdout.on('data',chunk=>{if(output.length<32768)output+=chunk});
      child.on('close',code=>{
        if(code!==0)return fail();
        try{resolve(JSON.parse(output))}catch{fail()}
      });
      child.stdin.end(manual?'':JSON.stringify(action==='warmPlanSave'?{action,enabled,times,revision,smart}:{action,slot,before}));
    });
  }
  async function diagnosticExport({report}={}){
    if(!dataDir)return {state:'unavailable'};
    await stabilityWrite;
    const safe={
      history:await stabilityHistory(),
      at:typeof report?.at==='string'?report.at:new Date().toISOString(),
      hostVersion:typeof report?.hostVersion==='string'?report.hostVersion:'',
      dragonVersion:typeof report?.dragonVersion==='string'?report.dragonVersion:version,
      usageVersion:typeof report?.usageVersion==='string'?report.usageVersion:'',
      home:report?.home===true,composer:typeof report?.composer==='boolean'?report.composer:null,
      dragon:report?.dragon&&typeof report.dragon==='object'?{
        visible:report.dragon.visible===true,at:Number.isFinite(report.dragon.at)?report.dragon.at:null,
        repairAt:Number.isFinite(report.dragon.repairAt)?report.dragon.repairAt:null,repairs:Number.isSafeInteger(report.dragon.repairs)?report.dragon.repairs:0
      }:{},
      usage:report?.usage&&typeof report.usage==='object'?{
        home:report.usage.home===true,bar:report.usage.bar===true,at:Number.isFinite(report.usage.at)?report.usage.at:null,
        repairAt:Number.isFinite(report.usage.repairAt)?report.usage.repairAt:null,repairs:Number.isSafeInteger(report.usage.repairs)?report.usage.repairs:0
      }:{},
      host:report?.host&&typeof report.host==='object'?{
        state:['ok','recovered','degraded'].includes(report.host.state)?report.host.state:'unknown',
        at:Number.isFinite(report.host.at)?report.host.at:null,
        repairs:Number.isSafeInteger(report.host.repairs)?report.host.repairs:0,
        reason:['missing','duplicate','manual',''].includes(report.host.reason)?report.host.reason:'',
        missing:Array.isArray(report.host.missing)?report.host.missing.filter(x=>typeof x==='string').slice(0,8):[],
        duplicates:Array.isArray(report.host.duplicates)?report.host.duplicates.filter(x=>typeof x==='string').slice(0,8):[]
      }:{},
      visibleComponents:report?.visibleComponents&&typeof report.visibleComponents==='object'?{
        dragon:report.visibleComponents.dragon===true,bar:report.visibleComponents.bar===true,home:report.visibleComponents.home===true
      }:{}
    };
    const folder=join(dataDir,'diagnostics'),name='xining-diagnostic-'+Date.now()+'.json';
    await mkdir(folder,{recursive:true});
    await writeFile(join(folder,name),JSON.stringify(safe,null,2)+'\n','utf8');
    return {state:'ready',name};
  }
  function cleanStability(event){
    if(!event||typeof event!=='object')return null;
    return {
      at:Number.isFinite(event.at)?event.at:Date.now(),
      state:['ok','recovered','degraded'].includes(event.state)?event.state:'unknown',
      reason:['missing','duplicate','manual',''].includes(event.reason)?event.reason:'',
      duration:Number.isSafeInteger(event.duration)&&event.duration>=0?event.duration:0,
      repairs:Number.isSafeInteger(event.repairs)&&event.repairs>=0?event.repairs:0,
      missing:Array.isArray(event.missing)?event.missing.filter(x=>typeof x==='string').slice(0,8):[],
      duplicates:Array.isArray(event.duplicates)?event.duplicates.filter(x=>typeof x==='string').slice(0,8):[]
    };
  }
  async function stabilityHistory(){
    if(!dataDir)return [];
    try{
      const rows=JSON.parse(await readFile(join(dataDir,'stability-history.json'),'utf8'));
      return Array.isArray(rows)?rows.map(cleanStability).filter(Boolean).slice(-10):[];
    }catch{return []}
  }
  let stabilityWrite=Promise.resolve();
  function stabilityEvent(args){
    const pending=stabilityWrite.then(()=>appendStability(args));
    stabilityWrite=pending.catch(()=>{});
    return pending;
  }
  async function appendStability({event}={}){
    if(!dataDir)return {state:'unavailable'};
    const row=cleanStability(event);if(!row)return {state:'ignored'};
    const rows=[...(await stabilityHistory()),row].slice(-10);
    await mkdir(dataDir,{recursive:true});
    const target=join(dataDir,'stability-history.json'),tmp=target+'.'+randomUUID()+'.tmp';
    try{
      await writeFile(tmp,JSON.stringify(rows,null,2)+'\n',{flag:'wx'});
      await rename(tmp,target);
    }finally{await unlink(tmp).catch(()=>{})}
    return {state:'ready',count:rows.length};
  }
  return {
    pluginUpdate,speak,diagnosticExport,stabilityEvent,stabilityHistory,
    async background({ids,timeline=false}={}){
      if(!Array.isArray(ids)||ids.length>32||ids.some(id=>typeof id!=='string'||!/^[-\w]{1,100}$/.test(id)))throw Error('任务编号不正确');
      if(timeline===true){
        if(ids.length>4)throw Error('单次最多读取四项任务');
        return readTree({monitor:ids,timeline:true});
      }
      return readSummary({monitor:ids});
    },
    async startupUpdate(args){
      if(args?.action==='preheat')return preheat();
      if(args?.action==='warmWatch')return warmWatch();
      if(args?.action==='warmPlanRead'){
        // Share only in-flight reads. A new read after a write always sees fresh data.
        if(!warmPlanRead){
          const job=Promise.resolve(warmPlan({action:'warmPlanRead'})).finally(()=>{
            if(warmPlanRead===job)warmPlanRead=null;
          });
          warmPlanRead=job;
        }
        return warmPlanRead;
      }
      if(['warmup','warmSlot','warmPlanSave','warmSmart'].includes(args?.action)){
        warmPlanRead=null;
        try{
          if(args.action==='warmSmart'){
            if(warmupJob)return {state:'busy'};
            warmupJob=Promise.resolve(warmPlan({action:'warmSmart'})).finally(()=>{warmupJob=null});
            return await warmupJob;
          }
          if(args.action==='warmup')return await warmup();
          if(args.action==='warmSlot')return args.slot===undefined?{state:'invalid'}:await warmup(args.slot);
          return await warmPlan(args);
        }finally{warmPlanRead=null}
      }
      if(['warmStats','warmHistory','warmExport'].includes(args?.action))return warmPlan(args);
      if(!existsSync(updater))return {state:'quiet'};
      if(args?.action==='poll'){
        const rows=Object.values(pluginUpdate({action:'status'}));
        // An extension reload can land before the installer records its result.
        if(rows.some(r=>['preparing','downloading','verifying','installing'].includes(r?.state)))
          return {state:'wait',animation:'transfer'};
        if(rows.some(r=>r?.state==='installed'&&Date.now()-r.at<12000))
          return {...launchCheck(args),animation:'success'};
      }
      const result=launchCheck(args);
      if(args?.action!=='poll')return result;
      const checking=Object.values(pluginUpdate({action:'status'})).some(r=>r?.state==='checking');
      return {...result,animation:checking?'check':''};
    },
    async usageHistory(){return usageCatalog()},
    async updateNotice(args){return updates(dataDir,args)},
    async motion({kind,pose,frames,reduced,width,height,particles}={}){
      const story=kind==='preview'&&pose==='story';
      if (!dataDir||!['live','preview'].includes(kind)||
          (!story&&!['idle','working','waiting','complete','interrupted','sleep'].includes(pose))||
        !Number.isInteger(frames)||frames<1||frames>9||typeof reduced!=='boolean'||
        ![width,height].every(n=>Number.isInteger(n)&&n>0&&n<=2048))return false;
      const record={version,at:new Date().toISOString(),kind,pose,frames,reduced,width,height};
      if(story){
        if(frames!==(reduced?1:4)||![0,6,9].includes(particles)||(reduced&&particles))return false;
        record.particles=particles;
      }
      await writeFile(join(dataDir,'motion-'+kind+'-'+pose+'.json'),JSON.stringify(record)+'\n','utf8');
      return true;
    },
    async rendered({view,width,height,bubbleWidth,bubbleHeight,quotaRows,hasToday,shownVersion,historyId,releases,scrollable,
      tabs,shownTabs,previews,overflowPx,dragFrames,maxShiftPx,snapshotRows,visibleAccounts} = {}) {
      const partner=typeof view==='string'&&/^(?:(?:fox|cat|bunny|duck)-(?:join|idle|working|waiting|sleep|five|comfort|interrupted|complete|hug|tuck|quilt|beg|lamp|roam)|fox-roll|cat-pounce|bunny-chase|duck-splash)$/.test(view);
      if (!dataDir || !partner&&!['layout','companion','landscape','size','history','recent','finish','quota-detail','account-center','warm-result'].includes(view)
          || ![width,height].every(x=>Number.isInteger(x)&&x>0&&x<=32768)) return false;
      const record = {version, at:new Date().toISOString(), view, width, height};
      if(view==='account-center'){
        if(!Number.isInteger(snapshotRows)||snapshotRows<0||snapshotRows>8||
           !Number.isInteger(visibleAccounts)||visibleAccounts<1||visibleAccounts>4||typeof hasToday!=='boolean')return false;
        Object.assign(record,{snapshotRows,visibleAccounts,hasToday});
      }
      if(view==='size'&&[tabs,shownTabs,previews,overflowPx,dragFrames,maxShiftPx].every(n=>Number.isSafeInteger(n)&&n>=0&&n<=100000)
          &&tabs>0&&tabs<=20&&shownTabs<=tabs&&previews<=100)
        Object.assign(record,{tabs,shownTabs,previews,overflowPx,dragFrames,maxShiftPx});
      if(view==='history'){
        if(shownVersion!==(historyId===statsId?usageCatalog()?.version:version)||!Number.isSafeInteger(releases)||releases<1||typeof scrollable!=='boolean')return false;
        Object.assign(record,{historyId,shownVersion,releases,scrollable});
      }
      if(view==='companion'){
        if(![bubbleWidth,bubbleHeight].every(n=>Number.isInteger(n)&&n>0&&n<2048)
           || ![0,1,2].includes(quotaRows)||typeof hasToday!=='boolean')return false;
        Object.assign(record,{bubbleWidth,bubbleHeight,quotaRows,hasToday});
      }
      await writeFile(join(dataDir,'rendered-'+view+'.json'),JSON.stringify(record)+'\n','utf8');
      return true;
    },
    async snapshot(args = {}) {
      if(args.timeline===true&&args.id)return readTree({id:args.id,timeline:true});
      if (!args.home || args.id) return readBar(args);
      // A full history scan and the selected chat never share a busy pipe.
      if (!summary) summary=readSummary({home:true}).finally(()=>{summary=null});
      return summary;
    }
  };
}
