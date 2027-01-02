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
  return async function read({id = '', home = false, monitor=null, timeline=false,query='',cursor=0,favorites,at,turnId,project,cwd} = {},mode='') {
      const directory=mode==='directory',handoff=mode==='handoff';
      if(mode==='project'&&(!['info','log','open','sync'].includes(project)||
        (cwd!==undefined&&(typeof cwd!=='string'||!cwd||cwd.length>520))||
        (!id||project!=='info')&&!cwd))throw Error('无效的项目请求');
      if(handoff&&!id)throw Error('请先打开要交接的对话');
      if(directory&&(!id||typeof query!=='string'||query.length>256||
        !Number.isSafeInteger(cursor)||cursor<0||at!==undefined&&(!Number.isSafeInteger(at)||at<=0)||
        turnId!==undefined&&(typeof turnId!=='string'||!/^[-a-zA-Z0-9_]{1,100}$/.test(turnId))||
        favorites!==undefined&&(!Array.isArray(favorites)||favorites.length>1024||
          !favorites.every(k=>typeof k==='string'&&/^[-a-zA-Z0-9_]{1,100}$/.test(k)))))throw Error('无效的目录请求');
      if (typeof id !== 'string' || !/^[a-zA-Z0-9_-]{0,100}$/.test(id) || queue.length >= 6)
        throw new Error('无效的用量请求');
      clearTimeout(idle);
      const proc = worker || start();
      return new Promise((resolve,reject) => {
        const timer = setTimeout(() => {end(proc); proc.kill();}, 16000);
        queue.push({resolve,reject,timer});
        const input=mode==='project'?{id,project,cwd}:handoff?{id,handoff}:directory?{id,directory,query,cursor,favorites,at,turnId}:{id,home:!!home&&!id,monitor,timeline:timeline===true};
        proc.stdin.write(JSON.stringify(input)+'\n');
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
// Local Windows notification sender. The script is fixed. Each line contains
// a random tag, optionally followed by status-only XML and a host-owned receipt.
// No conversation ID, title, log, executable or path comes from the page.
const noticeScript=String.raw`$ErrorActionPreference='Stop'
$ProgressPreference='SilentlyContinue'
$id='Xining.CodexDragon'
$reg='Software\Classes\AppUserModelId\'+$id
$key=[Microsoft.Win32.Registry]::CurrentUser.CreateSubKey($reg)
try{
 if(-not $key.GetValue('DisplayName')){$key.SetValue('DisplayName','小白龙 · 任务提醒')}
}finally{$key.Dispose()}
$rt=[System.Reflection.Assembly]::Load('System.Runtime, Version=4.0.0.0, Culture=neutral, PublicKeyToken=b03f5f7f11d50a3a').Location
$ev=[System.Reflection.Assembly]::Load('System.Runtime.InteropServices.WindowsRuntime, Version=4.0.0.0, Culture=neutral, PublicKeyToken=b03f5f7f11d50a3a').Location
$refs=@("System.dll",$ev,$rt, "$env:SystemRoot\System32\WinMetadata\Windows.UI.winmd","$env:SystemRoot\System32\WinMetadata\Windows.Data.winmd","$env:SystemRoot\System32\WinMetadata\Windows.Foundation.winmd")
$source=@"
using System;
using System.Diagnostics;
using System.Runtime.InteropServices;
using Windows.UI.Notifications;
using Windows.Data.Xml.Dom;
public class DragonNotice {
 [DllImport("user32.dll")] static extern bool IsIconic(IntPtr window);
 [DllImport("user32.dll")] static extern bool ShowWindowAsync(IntPtr window,int how);
 [DllImport("user32.dll")] static extern bool SetForegroundWindow(IntPtr window);
 static void Restore(int pid,long born) {
  if(pid<=0)return;
  try {
   using(var app=Process.GetProcessById(pid)){
    if(app.ProcessName!="ChatGPT"&&app.ProcessName!="Codex")return;
    if(Math.Abs((app.StartTime.ToUniversalTime()-new DateTime(1970,1,1,0,0,0,DateTimeKind.Utc)).TotalMilliseconds-born)>8000)return;
    var hwnd=app.MainWindowHandle;
    if(hwnd==IntPtr.Zero)return;
    if(IsIconic(hwnd))ShowWindowAsync(hwnd,9);
    SetForegroundWindow(hwnd);
   }
  }catch{}
 }
 static ToastNotification Build(string[] args,string tag){
  var xml=new XmlDocument();
  xml.LoadXml(System.Text.Encoding.UTF8.GetString(Convert.FromBase64String(args[1])));
  int pid=int.Parse(args[2]);long born=long.Parse(args[3]);
  var toast=new ToastNotification(xml);
  toast.Tag=tag;
  toast.Group="dragon-tasks";
  var activated=new Windows.Foundation.TypedEventHandler<ToastNotification,object>((sender,eventArgs)=>{
   var a=eventArgs as ToastActivatedEventArgs;
   Console.WriteLine(tag+"|"+(a!=null&&a.Arguments=="tree"?"tree":"open"));
   Restore(pid,born);
  });
  var failed=new Windows.Foundation.TypedEventHandler<ToastNotification,ToastFailedEventArgs>((sender,e)=>Console.WriteLine(tag+"|failed"));
  typeof(ToastNotification).GetMethod("add_Activated").Invoke(toast,new object[]{activated});
  typeof(ToastNotification).GetMethod("add_Failed").Invoke(toast,new object[]{failed});
  return toast;
 }
 public static void Run(string id){
  var manager=ToastNotificationManager.CreateToastNotifier(id);
  var live=new System.Collections.Generic.Dictionary<string,ToastNotification>();
  Console.WriteLine("ready");
  try{
   string line;
   while((line=Console.ReadLine())!=null){
    var args=line.Split('|');var tag=args[0];
    if(args.Length==1){
     if(live.ContainsKey(tag)){try{manager.Hide(live[tag]);}catch{}live.Remove(tag);}
     continue;
    }
    try{
     var toast=Build(args,tag);
     live[tag]=toast;
     manager.Show(toast);
     System.Threading.Thread.Sleep(100);
     Console.WriteLine(tag+"|"+(manager.Setting==NotificationSetting.Enabled?"sent":"blocked"));
    }catch{Console.WriteLine(tag+"|failed");}
   }
  }finally{foreach(var toast in live.Values){try{manager.Hide(toast);}catch{}}}
 }
}
"@
$options=New-Object System.CodeDom.Compiler.CompilerParameters
$options.GenerateInMemory=$true
$options.ReferencedAssemblies.AddRange([string[]]$refs)
$compiler=New-Object Microsoft.CSharp.CSharpCodeProvider
$out=$compiler.CompileAssemblyFromSource($options,$source)
if($out.Errors.HasErrors){throw ($out.Errors -join [Environment]::NewLine)}
$cls=$out.CompiledAssembly.GetType("DragonNotice")
$cls::Run($id)`;
const desktopTypes={complete:'任务已完成',fail:'任务执行失败',stall:'任务可能停滞',wait:'任务等待确认'};
function desktopXml(kind,r,sound){
  if(!Object.hasOwn(desktopTypes,kind))throw Error('通知类型无效');
  const sec=Math.max(0,Math.floor(r.ms/1000));
  const duration=sec>=3600?Math.floor(sec/3600)+' 小时 '+Math.floor(sec%3600/60)+' 分钟':
    sec>=60?Math.floor(sec/60)+' 分 '+sec%60+' 秒':sec+' 秒';
  const text=(kind==='complete'||kind==='fail'?'用时 ':'已运行 ')+duration+
    (r.steps?'　·　步骤 '+(r.steps.split('c').length-1)+'/'+r.steps.length:'');
  return '<toast launch="open" duration="long"><visual><binding template="ToastGeneric"><text>'+desktopTypes[kind]+
    '</text><text>'+text+'</text></binding></visual><actions>'+
    '<action content="返回对话" arguments="open" activationType="foreground"/>'+
    '<action content="查看时间树" arguments="tree" activationType="foreground"/></actions>'+
    (sound?'':'<audio silent="true"/>')+'</toast>';
}
// One short-lived sender handles concurrent notifications. With no live
// cards the pipe closes. EOF also clears the cards when the host exits.
let desktopSender=null;
function createNoticeSender(){
  const ps=join(process.env.SYSTEMROOT,'System32','WindowsPowerShell','v1.0','powershell.exe');
  const child=spawn(ps,['-NoProfile','-NonInteractive','-WindowStyle','Hidden','-Command',noticeScript],
    {windowsHide:true,shell:false,stdio:['pipe','pipe','ignore']});
  const cards=new Map();
  let ready=false;
  const owner={cards,send,remove};
  function send(tag){
    if(!ready)return;
    const c=cards.get(tag);
    if(!c)return;
    if(!c.allowed()){c.stop();return}
    c.submitted=true;
    child.stdin.write(tag+'|'+c.line+'\n');
  }
  function remove(tag){
    const c=cards.get(tag);
    cards.delete(tag);
    if(c?.submitted&&!child.stdin.destroyed)child.stdin.write(tag+'\n');
    if(!cards.size){
      if(desktopSender===owner)desktopSender=null;
      child.stdin.end();
      const drain=setTimeout(()=>{if(child.exitCode===null)child.kill()},3500);
      drain.unref?.();
    }
  }
  const failed=()=>{for(const c of cards.values())c.stop('failed')};
  child.on('error',failed);child.stdin.on('error',failed);child.on('close',failed);
  createInterface({input:child.stdout}).on('line',line=>{
    if(line==='ready'){ready=true;for(const tag of cards.keys())send(tag);return}
    const [tag,event]=line.split('|');
    cards.get(tag)?.event(event);
  });
  return owner;
}
function windowsNotice(dataDir,xml,allowed,clicked,sendResult){
  if(process.platform!=='win32'){sendResult('unsupported');return ()=>{}}
  let pid=0,born=0,ended=false,delivered=false;
  try{
    const launch=JSON.parse(readFileSync(join(dataDir,'..','launch-step.json'),'utf8'));
    if(launch.stage==='started'&&Number.isSafeInteger(launch.pid)&&Number.isFinite(Date.parse(launch.time))){
      pid=launch.pid;born=Date.parse(launch.time);
    }
  }catch{}
  const sender=desktopSender||(desktopSender=createNoticeSender());
  const tag=randomUUID().replaceAll('-','').slice(0,14);
  let timer=setTimeout(()=>stop('failed'),14000);
  function stop(reason='cancelled'){
    if(ended)return;
    ended=true;clearTimeout(timer);sender.remove(tag);
    if(!delivered)sendResult(reason);
  }
  function event(value){
    if(ended)return;
    if(value==='blocked'||value==='failed')stop(value);
    else if(value==='sent'||value==='open'||value==='tree'){
      if(!delivered){
        delivered=true;clearTimeout(timer);timer=setTimeout(()=>stop(),180000);
        sendResult('sent');
      }
      if(value!=='sent'){clicked(value);setTimeout(()=>stop(),400)}
    }
  }
  const line=Buffer.from(xml).toString('base64')+'|'+pid+'|'+born;
  sender.cards.set(tag,{line,allowed,stop,event});
  sender.send(tag);
  return stop;
}
function desktopQuiet(options,now){
  if(!options.quiet)return false;
  const time=new Date(now),n=time.getHours()*60+time.getMinutes();
  return options.from<options.to?n>=options.from&&n<options.to:n>=options.from||n<options.to;
}
function desktopOptions(d){
  const minutes=value=>{
    if(!/^([01]\d|2[0-3]):[0-5]\d$/.test(value))throw Error('通知时段无效');
    return Number(value.slice(0,2))*60+Number(value.slice(3));
  };
  return {sound:d.sound===true,quiet:d.quiet===true,from:minutes(d.from),to:minutes(d.to),
    delay:([1,3,5,10].includes(d.minutes)?d.minutes:3)*60000,
    kinds:new Set(Object.keys(desktopTypes).filter(k=>(k==='wait'?d.waitEnabled:d[k])===true))};
}
// The timer belongs to the host, so a minimized document need not keep ticking.
// A foreground page takes precedence over every background page of the same host.
function createDesktopWatch(dataDir,readTree,send=windowsNotice,clock=Date.now,inbox=null){
  const clients=new Map(),jobs=new Map(),receipts=new Map(),senders=new Map();
  let timer=null,running=false,paused=true,status='ready',lastScan=0;
  const registry=Symbol.for('xining.dragon.desktop');
  function stop(){
    clearTimeout(timer);timer=null;paused=true;
    for(const {cancel} of senders.values())cancel();
    senders.clear();clients.clear();jobs.clear();receipts.clear();
  }
  function expire(now){
    for(const [id,c] of clients)if(now-c.at>(c.front?45000:3600000))clients.delete(id);
    for(const [key,r] of receipts)if(now-r.at>3600000)receipts.delete(key);
    for(const [key,x] of senders)if(now-x.at>=180000){x.cancel();senders.delete(key)}
  }
  function muted(id,kind,now){
    return [...clients.values()].some(c=>c.muted.some(m=>m.id===id&&m.kind===kind&&m.until>now));
  }
  function schedule(ms){
    if(!timer&&!paused&&!running&&jobs.size) {
      timer=setTimeout(()=>{timer=null;void scan()},ms);
      timer.unref?.();
    }
  }
  function inform(j,kind,raw,now,mark){
    const c=clients.get(j.owner);
    if(!c||!c.options.kinds.has(kind)||muted(j.id,kind,now)||desktopQuiet(c.options,now))return;
    const key=[j.id,raw.start,kind,mark].join('/');
    if(receipts.has(key)){
      if(kind==='complete'||kind==='fail')j.done=true;
      return;
    }
    if(senders.has(key)||senders.size>=32||now<(j.retry||0))return;
    const pending={at:now,cancel:()=>{},id:j.id,kind,start:raw.start};
    senders.set(key,pending);
    const allowed=()=>!paused&&clients.get(j.owner)?.options.kinds.has(kind)&&jobs.get(j.id)===j&&
      !desktopQuiet(clients.get(j.owner).options,clock())&&!muted(j.id,kind,clock())&&
      j.candidate===key&&(kind!=='wait'||clients.get(j.owner).wait.has(j.id))&&
      (kind!=='stall'||!clients.get(j.owner).wait.has(j.id));
    j.candidate=key;
    const ms=Math.max(0,(j.waitAt||raw.end||now)-raw.start-j.waited);
    const steps=typeof raw.steps==='string'&&/^[acp]{0,100}$/.test(raw.steps)?raw.steps:'';
    const result=state=>{
      if(state==='sent'){
        status='sent';pending.sent=true;
        receipts.set(key,{id:j.id,kind,start:raw.start,mark,at:clock()});
        if(receipts.size>128)receipts.delete(receipts.keys().next().value);
        if(kind==='complete'||kind==='fail')j.done=true;
      }else{
        senders.delete(key);
        if(state!=='cancelled'){j.retry=clock()+60000;status=state}
      }
    };
    try{
      pending.cancel=send(dataDir,desktopXml(kind,{ms,steps},c.options.sound),allowed,action=>{
        const target=clients.get(j.owner)||[...clients.values()].at(-1);
        if(target)target.action={id:j.id,action,at:clock()};
        if(inbox)void inbox.request([j.id],{op:'read',start:raw.start});
      },result);
    }catch{result('failed')}
  }
  function measure(j,raw,now){
    const c=clients.get(j.owner);
    if(!c)return;
    // Give a newly submitted turn time to replace the previous log entry.
    if(!raw||!Number.isSafeInteger(raw.start)||raw.start<1||raw.start>now+3000||
        (raw.end&&raw.end<j.since)||raw.state==='inactive'){
      if(!c.running.has(j.id)&&now-j.since>=15000)j.done=true;
      else if(now-j.since>=30000)j.sleepUntil=now+30000;
      return;
    }
    j.sleepUntil=0;
    if(j.start!==raw.start){
      if(j.start&&j.start>raw.start)return;
      j.candidate='';j.start=raw.start;j.resumed=0;j.waited=c.pauses.get(j.id)||0;
      j.waitAt=0;j.retry=0;
    }
    const forecast=c.estimates.get(j.id);
    const meta={paused:j.waited,...(forecast?.start===raw.start?forecast:{})};
    if(raw.end){
      j.candidate='';
      if(raw.end>now+3000||now-raw.end>120000){j.done=true;return}
      const type=raw.state==='complete'?'complete':raw.failed===true?'fail':'';
      inbox?.note(j.id,raw,type==='fail'?'failed':type||'interrupted',meta);
      if(type&&c.options.kinds.has(type)&&!desktopQuiet(c.options,now))inform(j,type,raw,now,raw.end);
      else j.done=true;
      return;
    }
    if(raw.state!=='working')return;
    if(c.wait.has(j.id)){
      if(!j.waitAt)j.waitAt=now;
      inbox?.note(j.id,raw,'waiting',meta);
      inform(j,'wait',raw,now,j.waitAt);
    }else{
      if(j.waitAt){j.waited+=now-j.waitAt;j.waitAt=0;j.resumed=now}
      const at=Math.max(j.resumed,raw.lastAt||raw.start,raw.events?.at(-1)?.at||0);
      const stalled=now-at>=c.options.delay;
      const mark=[j.start,at,stalled,j.waited].join('/');
      if(j.recorded!==mark){
        inbox?.note(j.id,raw,stalled?'stall':'working',{...meta,paused:j.waited});
        j.recorded=mark;
      }
      if(stalled)inform(j,'stall',raw,now,at);
      else j.candidate='';
    }
  }
  async function scan(){
    if(paused||running)return;
    running=true;
    try{
      const now=clock();expire(now);
      if(!clients.size){stop();return}
      const rows=[...jobs.values()].filter(j=>!j.done&&clients.has(j.owner)&&now-j.checked>=3800&&!(j.sleepUntil>now));
      rows.sort((a,b)=>a.checked-b.checked);
      const pick=rows.slice(0,4);
      if(!pick.length)return;
      lastScan=now;
      for(const j of pick)j.checked=now;
      const data=await readTree({monitor:pick.map(j=>j.id),timeline:true});
      if(paused||!Array.isArray(data))return;
      pick.forEach((j,i)=>{if(jobs.get(j.id)===j)measure(j,data[i],clock())});
    }catch{/* A failed read is neither a stalled task nor an execution failure. */}
    finally{
      running=false;
      if(!paused&&[...jobs.values()].some(j=>!j.done))schedule(jobs.size>4?1200:4200);
    }
  }
  function sync(ids,d){
    if(!d||typeof d.client!=='string'||!/^[a-f0-9-]{36}$/i.test(d.client)||typeof d.front!=='boolean')
      throw Error('通知请求无效');
    const now=clock();expire(now);
    if(d.stop===true){
      clients.delete(d.client);
      if(!clients.size)stop();
      return {status:'off'};
    }
    const options=desktopOptions(d);
    if(!clients.has(d.client)&&clients.size>=8)throw Error('通知窗口过多');
    if(dataDir){
      const old=globalThis[registry];
      if(old?.dir===dataDir&&old.stop!==stop)old.stop();
      globalThis[registry]={dir:dataDir,stop};
    }
    const prior=clients.get(d.client);
    const c={at:now,front:d.front,ids,options,action:prior?.action,
      running:new Set(ids.filter(id=>Array.isArray(d.running)&&d.running.includes(id))),
      wait:new Set(ids.filter(id=>Array.isArray(d.wait)&&d.wait.includes(id))),
      muted:[],pauses:new Map(),estimates:new Map()};
    for(const m of Array.isArray(d.cues)?d.cues.slice(0,32):[]){
      if(!ids.includes(m?.id))continue;
      if(['wait','stall'].includes(m.kind)&&Number.isSafeInteger(m.until))c.muted.push({id:m.id,kind:m.kind,until:m.until});
      if(Number.isSafeInteger(m.paused)&&m.paused>=0)c.pauses.set(m.id,m.paused);
      if(Number.isFinite(m.estimate)&&m.estimate>0&&Number.isSafeInteger(m.turnStart))
        c.estimates.set(m.id,{start:m.turnStart,estimate:m.estimate,base:m.base});
    }
    clients.set(d.client,c);
    const before=paused;
    paused=[...clients.values()].some(it=>it.front);
    if(paused){
      clearTimeout(timer);timer=null;jobs.clear();
    }else{
      for(const [id,j] of jobs)if(!clients.has(j.owner))jobs.delete(id);
      for(const [client,entry] of clients){
        for(const id of entry.ids){
          const j=jobs.get(id);
          if(!j){if(jobs.size<32)jobs.set(id,{id,owner:client,since:now,checked:0,done:false})}
          else if(entry===c&&c.running.has(id)&&!prior?.running.has(id)){
            j.done=false;j.sleepUntil=0;j.owner=client;
          }
        }
      }
      if([...jobs.values()].some(j=>!j.done))schedule(before?650:Math.max(100,lastScan+3800-now));
    }
    const action=c.front&&c.action&&now-c.action.at<60000?c.action:null;
    if(action)c.action=null;
    return {status,action,seen:c.front?[...receipts.values()].slice(-48):[]};
  }
  return {sync,stop,scan};
}

// A single per-host ledger serves all windows. Persist only allowlisted
// lifecycle data, with the same (thread, turn start) identity as the tree.
function createTaskInbox(dataDir,readTree,clock=Date.now){
  const file=dataDir&&join(dataDir,'task-inbox-v1.json');
  const items=new Map(),deleted=new Set();
  const valid=id=>typeof id==='string'&&/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(id);
  const states=['working','waiting','stall','complete','failed','interrupted','inactive'];
  const attention=['waiting','stall','complete','failed'];
  const kinds=['change','tool','delegate','command','search','report','compact','image'];
  const stamp=v=>Number.isSafeInteger(v)&&v>0&&v<=clock()+3000;
  const duration=v=>Number.isFinite(v)&&v>0&&v<=86400000*14?Math.round(v):0;
  const key=r=>r.id+'/'+r.start;
  const steps=s=>typeof s==='string'&&/^[cap]{0,100}$/.test(s)?s:'';
  // Keep only bounded state changes, categorical codes and closed waits.
  // Do not persist labels or arbitrary keys from a plan or renderer message.
  function planData(raw,start,end){
    const plan=steps(raw.steps),planMarks=[];
    const kinds=raw.stepKinds;
    const stepKinds=typeof kinds==='string'&&kinds.length===plan.length&&/^[asctbdru]*$/.test(kinds)?kinds:'';
    if(plan&&Array.isArray(raw.planMarks)){
      for(const item of raw.planMarks.slice(-256)){
        if(!Array.isArray(item))continue;
        const [at,value]=item;
        if(!stamp(at)||at<start||end&&at>end||!steps(value))continue;
        const last=planMarks.at(-1);
        if(last&&at<last[0])continue;
        if(!last||last[1]!==value)planMarks.push([at,value]);
      }
    }
    return {planMarks,stepKinds};
  }
  function extendPlan(earlier,later){
    if(!earlier?.length||!later?.length)return later;
    const prefix=earlier.filter(([at])=>at<later[0][0]);
    if(prefix.at(-1)?.[1]===later[0][1])later=later.slice(1);
    return [...prefix,...later].slice(-256);
  }
  function periods(raw,start,end){
    const out=[];
    if(Array.isArray(raw))for(const item of raw.slice(-128)){
      if(!Array.isArray(item))continue;
      const [a,b]=item;
      if(stamp(a)&&stamp(b)&&a>=start&&b>a&&(!end||b<=end)&&(!out.length||a>=out.at(-1)[1]))out.push([a,b]);
    }
    return out;
  }
  const events=values=>(Array.isArray(values)?values:[]).slice(-18)
    .filter(e=>e&&kinds.includes(e.kind)&&stamp(e.at))
    .map(e=>({kind:e.kind,at:e.at,count:Number.isSafeInteger(e.count)&&e.count>0?e.count:1}));
  let loaded=false,dirty=false,revision=0,broken=false,write=null,cleared=0;
  function floor(){
    const d=new Date(clock());d.setHours(0,0,0,0);d.setDate(d.getDate()-6);return +d;
  }
  function change(){revision++;dirty=true}
  function load(){
    if(!loaded){
      loaded=true;
      if(file&&existsSync(file))try{
        const pack=JSON.parse(readFileSync(file,'utf8'));
        if(!Array.isArray(pack.rows))throw Error();
        cleared=stamp(pack.cleared)?pack.cleared:0;
        for(const v of pack.rows){
          if(!v||!valid(v.id)||!stamp(v.start)||!stamp(v.at)||!states.includes(v.state))continue;
          const end=stamp(v.end)&&v.end>=v.start?v.end:0;
          if(!!end!==['complete','failed','interrupted'].includes(v.state))continue;
          items.set(key(v),{id:v.id,start:v.start,at:v.at,state:v.state,end,
            read:v.read===true,pin:v.pin===true,estimate:duration(v.estimate),base:duration(v.base),paused:duration(v.paused),
            wait:stamp(v.wait)?v.wait:0,approx:v.approx===true,steps:steps(v.steps),events:events(v.events),
            periods:periods(v.periods,v.start,end),...planData(v,v.start,end)});
        }
      }catch{broken=true}
    }
    const cutoff=floor();
    for(const [k,r] of items)if(r.at<cutoff){items.delete(k);change()}
  }
  // Coalesce updates arriving during an atomic file replacement.
  function flush(){
    if(!file||broken||!dirty)return write;
    if(!write)write=(async()=>{
      const tmp=file+'.'+randomUUID()+'.tmp';
      try{
        while(dirty){
          dirty=false;
          const payload=JSON.stringify({cleared,rows:[...items.values()]});
          await writeFile(tmp,payload,{encoding:'utf8',flag:'wx'});
          await rename(tmp,file);
        }
      }catch{broken=true;await unlink(tmp).catch(()=>{})}
      finally{write=null}
    })();
    return write;
  }
  function note(id,raw,state,info={}){
    if(!valid(id)||!stamp(raw?.start)||!states.includes(state))return;
    load();
    const now=clock(),start=raw.start,k=id+'/'+start;
    const done=['complete','failed','interrupted'].includes(state);
    const end=done&&stamp(raw.end)?raw.end:0;
    if((done&&end<start)||deleted.has(k)||(end||start)<=cleared||(end&&end<floor()))return;
    let row=items.get(k);
    if(row?.end&&(!done||row.state!==state&&!(row.state==='interrupted'&&state==='failed')))return;
    const was=row?.state;
    if(!row){
      for(const other of items.values()){
        if(other.id===id&&!other.end&&other.start<start&&other.state!=='inactive'){
          other.state='inactive';other.read=true;
        }
      }
      row={id,start,estimate:0,base:0,pin:false,paused:0,wait:0,events:[],steps:'',approx:false,periods:[],planMarks:[],stepKinds:''};
      items.set(k,row);
    }
    const before=JSON.stringify(row);
    const transition=stamp(info.at)&&info.at>=start?info.at:now;
    if(row.wait&&state!=='waiting'){
      const until=end||transition;
      if(until>row.wait){
        row.paused+=until-row.wait;
        row.periods.push([row.wait,until]);
        if(row.periods.length>128)row.periods.shift();
      }
      row.wait=0;
    }
    // A renderer may know the exact approval bounds even when background
    // polling observed only part of that wait. Replace overlapping estimates.
    const precise=periods(info.periods,start,end);
    if(precise.length){
      const old=row.periods.filter(([a,b])=>!precise.some(([x,y])=>a<y&&x<b));
      const missing=Math.max(0,row.paused-row.periods.reduce((sum,[a,b])=>sum+b-a,0));
      row.periods=[...old,...precise].sort((a,b)=>a[0]-b[0]).slice(-128);
      const measured=row.periods.reduce((sum,[a,b])=>sum+b-a,0);
      row.paused=Math.max(measured,Math.min(row.paused,missing+measured));
    }
    row.paused=Math.max(row.paused,duration(info.paused));
    if(state==='waiting'&&!row.wait)row.wait=transition;
    if(!row.estimate&&duration(info.estimate)){
      row.estimate=duration(info.estimate);row.base=duration(info.base)||row.estimate;
    }
    if(!was||was!==state){
      row.at=end||now;
      row.read=!attention.includes(state);
    }
    row.state=state;row.end=end;
    if(end)row.at=end;
    if(!was||info.approx!==true)row.approx=info.approx===true;
    if(steps(raw.steps)){
      const data=planData(raw,start,end);
      if(data.planMarks.length)row.planMarks=extendPlan(row.planMarks,data.planMarks);
      if(data.stepKinds||raw.steps.length!==row.steps.length)row.stepKinds=data.stepKinds;
      row.steps=raw.steps;
    }
    if(raw.events?.length)row.events=events(raw.events);
    if(JSON.stringify(row)!==before){change();void flush()}
  }
  // Reuse a precise log start. A fast turn may finish between two tree paints.
  async function observe(id,d){
    if(!valid(id)||!states.includes(d.state)||d.state==='inactive'||!stamp(d.since))return;
    const done=['complete','failed','interrupted'].includes(d.state);
    let raw=null;
    if(d.lookup===true){
      try{raw=(await readTree({monitor:[id],timeline:true}))?.[0]}catch{}
    }
    const prior=[...items.values()].reverse().find(r=>r.id===id&&!r.end);
    const ended=stamp(d.end)?d.end:clock();
    if((raw?.end&&(!done||raw.end<d.since-1500))||raw?.start>ended+1500)raw=null;
    if(done&&stamp(d.start)&&raw?.start&&raw.start!==d.start&&raw.start>ended)raw=null;
    const exact=stamp(raw?.start)?raw.start:stamp(d.start)?d.start:prior?.start;
    if(prior?.approx&&exact&&prior.start!==exact&&!items.has(id+'/'+exact)&&
       (prior.start===d.since||prior.start>=exact&&prior.start<=ended)){
      items.delete(key(prior));prior.start=exact;prior.approx=false;items.set(key(prior),prior);change();
    }
    const start=exact||d.since;
    const state=raw?.failed===true&&done?'failed':d.state;
    const end=done?raw?.end||ended:0;
    const incoming=planData(d,start,end);
    const newer=incoming.planMarks.length&&(!raw?.steps||!raw.end&&raw.steps!==d.steps&&
      incoming.planMarks.at(-1)[0]>(raw.planMarks?.at(-1)?.[0]||0));
    const marks=newer?extendPlan(raw?.planMarks,incoming.planMarks):raw?.planMarks||incoming.planMarks;
    note(id,{start,end,steps:newer?d.steps:raw?.steps||d.steps,planMarks:marks,
      stepKinds:raw?.stepKinds||incoming.stepKinds,events:raw?.events||d.events},state,
      {at:d.lookup===true?d.end:0,estimate:d.estimate,base:d.base,paused:d.paused,periods:d.periods,
        approx:!exact||!raw?.start&&!d.start&&prior?.approx});
  }
  // When the host was closed, recover only turns already in the inbox.
  // A newer turn must never be substituted for a previous one.
  let resumed=false;
  async function resume(){
    if(resumed)return;
    resumed=true;
    const pending=[...items.values()].filter(r=>!r.end&&r.state!=='inactive');
    for(let i=0;i<pending.length;i+=4){
      const batch=pending.slice(i,i+4),at=batch.map(r=>r.at);
      let logs;
      try{logs=await readTree({monitor:batch.map(r=>r.id),timeline:true})}catch{continue}
      batch.forEach((r,n)=>{
        const raw=logs?.[n];
        if(!raw?.start||r.end||r.at!==at[n]||items.get(key(r))!==r)return;
        if(raw.start>r.start||raw.state==='inactive'){
          r.state='inactive';r.read=true;change();
        }else if(raw.start===r.start&&raw.end){
          note(r.id,raw,raw.failed?'failed':raw.state);
        }
      });
    }
  }
  // Keep model inputs numeric. Score the first displayed total, but learn
  // correction factors from the original, unadjusted total to avoid feedback.
  function calibration(ids,focus){
    const now=clock(),peers=new Map(ids.filter(valid).map(id=>[id,{samples:[],active:null}]));
    const days=Array.from({length:7},(_,i)=>{
      const d=new Date(now);d.setHours(0,0,0,0);d.setDate(d.getDate()-6+i);
      return {start:+d,total:0,hits:0};
    });
    const errors=[],timings=[];
    let short=0,long=0;
    for(const r of items.values()){
      const group=peers.get(r.id);
      if(group&&r.id===focus)timings.push(r);
      if(!r.end&&group&&r.state!=='inactive'&&!r.approx){
        if(!group.active||r.start>group.active.start)group.active={
          start:r.start,estimate:r.estimate,base:r.base||r.estimate,paused:r.paused,wait:r.wait
        };
      }
      const used=r.end-r.start-r.paused;
      if(r.state!=='complete'||r.approx||r.wait||r.end>now||r.end<days[0].start||
          !(r.estimate>0)||used<1000||used>86400000)continue;
      const error=Math.abs(r.estimate-used);
      const day=days.findLast(d=>r.end>=d.start);
      errors.push(error);day.total++;
      if(error*5<=used)day.hits++;
      else if(r.estimate<used)short++;
      else long++;
      if(group)group.samples.push([r.end,r.steps.length,used,r.base||r.estimate]);
    }
    for(const group of peers.values()){
      group.samples.sort((a,b)=>b[0]-a[0]);
      group.samples=group.samples.slice(0,48);
    }
    if(timings.length){
      // Only the conversation displayed in the tree needs the step history.
      peers.get(focus).timings=timings.sort((a,b)=>b.start-a.start).slice(0,33).map(r=>({
        start:r.start,end:r.end,state:r.state,approx:r.approx,paused:r.paused,periods:r.periods,wait:r.wait,
        steps:r.steps,stepKinds:r.stepKinds,planMarks:r.planMarks
      }));
    }
    errors.sort((a,b)=>a-b);
    const n=errors.length;
    const median=n?Math.round((errors[(n-1)>>1]+errors[n>>1])/2):0;
    return {at:now,stats:{total:n,hits:n-short-long,short,long,median,days},
      peers:Object.fromEntries(peers),broken};
  }
  async function request(ids,d){
    load();
    const k=ids[0]+'/'+d.start,r=items.get(k);
    switch(d.op){
      case 'note':await observe(ids[0],d);break;
      case 'list':break;
      case 'calibration':await flush();return calibration(ids,d.focus);
      case 'resume':await resume();break;
      case 'pin':if(r){r.pin=d.value===true;change()}break;
      case 'read':if(r&&!r.read){r.read=true;change()}break;
      case 'all':for(const x of items.values())if(!x.read){x.read=true;change()}break;
      case 'delete':if(r){items.delete(k);deleted.add(k);change()}break;
      case 'clear':
        items.clear();deleted.clear();cleared=clock();broken=false;change();break;
      default:throw Error('收件箱操作无效');
    }
    await flush();
    // The closed panel only needs the counter. Avoid copying a week of
    // timelines through the renderer bridge on every activity update.
    if(d.countOnly===true){
      let unread=0,complete=0,failed=0;
      const now=clock(),midnight=new Date(now).setHours(0,0,0,0);
      for(const row of items.values()){
        if(!row.read)unread++;
        if(row.end>=midnight&&row.end<=now+3000){
          if(row.state==='complete')complete++;
          if(row.state==='failed')failed++;
        }
      }
      return {revision,broken,unread,today:{at:now,complete,failed}};
    }
    return {revision,broken,rows:[...items.values()]};
  }
  return {note,request};
}


// Account login URLs and identity metadata never enter the renderer bridge.
// The worker opens only a Codex-generated browser sign-in. The page sees
// display fields, opaque row keys and a short-lived progress ticket.
function createQuotaCenter(dataDir){
  let loading=null, job=null, recent=null;
  const valid=k=>typeof k==='string'&&/^[0-9a-f]{32}$/.test(k);
  const queries=['refresh','refreshOne','retry','verify'];
  const run=(request,work)=>new Promise(resolve=>{
    if(!dataDir||!existsSync(script)){resolve({state:'unsupported'});return}
    const child=spawn(python,['-I','-B','-X','utf8',script,'--quota-center',dataDir],{
      windowsHide:true,shell:false,stdio:['pipe','pipe','ignore'],
      timeout:request.op==='login'?365000:queries.includes(request.op)?285000:request.op==='warmOne'?130000:12000
    });
    const lines=createInterface({input:child.stdout});
    let result;
    lines.on('line',line=>{
      if(line.length>524288)return;
      try{
        const row=JSON.parse(line);
        if(row?.progress){
          if(work&&['browser','checking','reading','warming'].includes(row.progress.phase))work.progress=row.progress;
        }else if(typeof row?.state==='string')result=row;
      }catch{}
    });
    child.once('error',()=>resolve({state:'client'}));
    child.stdin.on('error',()=>{});
    child.once('close',code=>resolve(code===0&&result?result:{state:child.killed?'timeout':'client'}));
    child.stdin.write(JSON.stringify(request)+'\n');
    if(request.op==='login')work.cancel=()=>{if(child.stdin.writable)child.stdin.end('cancel\n')};
    else child.stdin.end();
  });
  function read(){
    if(!loading)loading=run({op:'status'}).catch(()=>({state:'client'})).finally(()=>{loading=null});
    return loading;
  }
  const progress=task=>({state:'running',ticket:task.ticket,op:task.op,...task.progress});
  async function route({op,revision,key='',ticket,options,resetDetails=false}){
    if(op==='poll'||op==='cancel'){
      if(!ticket||typeof ticket!=='string')return {state:'invalid'};
      if(job?.ticket===ticket){
        if(op==='cancel'&&job.op==='login')job.cancel?.();
        return progress(job);
      }
      if(recent?.ticket===ticket&&recent.expires>Date.now())return recent.result;
      return {state:'changed'};
    }
    const query=queries.includes(op),tracked=query||op==='login'||op==='warmOne';
    if(![...queries,'login','remove','restore','warmOne','resetPrefs'].includes(op)||!valid(revision)
      ||typeof resetDetails!=='boolean'||(key!==''&&!valid(key))
      ||(query&&op!=='refreshOne'&&key)||(['remove','restore','refreshOne','warmOne','resetPrefs'].includes(op)&&!key))
      return {state:'invalid'};
    if(op==='resetPrefs'&&(!options||Object.keys(options).length!==3||
       !['notify','verify','warm'].every(k=>typeof options[k]==='boolean')))return {state:'invalid'};
    if(job)return query&&job.op===op&&job.key===key&&job.revision===revision&&job.resetDetails===resetDetails
      ?progress(job):{state:'busy'};
    if(loading)await loading;
    if(job)return {state:'busy'};
    const task={op,revision,key,resetDetails,ticket:randomUUID(),progress:{phase:op==='login'?'opening':op==='warmOne'?'warming':'reading'}};
    job=task;
    const request={op,revision,key,resetDetails};
    if(op==='resetPrefs')request.options={notify:options.notify,verify:options.verify,warm:options.warm};
    const result=run(request,task).catch(()=>({state:'client'})).then(row=>{
      job=null;
      if(tracked){
        recent={ticket:task.ticket,expires:Date.now()+90000,result:row};
        const timer=setTimeout(()=>{if(recent?.ticket===task.ticket)recent=null},90000);
        timer.unref?.();
      }
      return row;
    });
    return tracked?progress(task):result;
  }
  return {read,route,stamp:()=>dataDir?join(dataDir,'quota-accounts-v1','accounts.dat'):''};
}

export default function localUsage({dataDir} = {}) {
  const quotas=createQuotaCenter(dataDir);
  const readSummary = createReader(), readBar = createReader(), readTree = createReader();
  // On-demand directory searches and handoffs stay off the monitor's queue.
  const readDirectory=createReader(),readProject=createReader();
  const inbox=createTaskInbox(dataDir,readTree);
  const desktopWatch=createDesktopWatch(dataDir,readTree,windowsNotice,Date.now,inbox);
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
    const accounts=stamp(quotas.stamp());
    if(!marker&&!accounts)return {state:'disabled',accounts:true};
    // No Python launch or upstream polling between real local changes.
    return {state:'ready',revision:[marker,accounts,stamp(join(root,'schedule.json')),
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
    async background({ids,timeline=false,desktop=null,inbox:mail=null}={}){
      if(!Array.isArray(ids)||ids.length>32||ids.some(id=>typeof id!=='string'||!/^[-\w]{1,100}$/.test(id)))throw Error('任务编号不正确');
      if(mail)return inbox.request(ids,mail);
      if(desktop)return desktopWatch.sync(ids,desktop);
      if(timeline===true){
        if(ids.length>4)throw Error('单次最多读取四项任务');
        return readTree({monitor:ids,timeline:true});
      }
      return readSummary({monitor:ids});
    },
    async startupUpdate(args){
      if(args?.action==='preheat')return preheat();
      if(args?.action==='warmWatch')return warmWatch();
      if(args?.action==='quotaCenter')return quotas.route(args);
      if(args?.action==='warmPlanRead'){
        // Share only in-flight reads. A new read after a write always sees fresh data.
        if(!warmPlanRead){
          const job=Promise.resolve(warmPlan({action:'warmPlanRead'})).finally(()=>{
            if(warmPlanRead===job)warmPlanRead=null;
          });
          warmPlanRead=job;
        }
        if(args.center===true){
          const [row,center]=await Promise.all([warmPlanRead,quotas.read()]);
          return {...row,center};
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
      const partner=typeof view==='string'&&/^(?:(?:fox|cat|bunny|duck|bird|bee|pixel|parrot)-(?:join|idle|working|waiting|sleep|five|comfort|interrupted|complete|hug|tuck|quilt|beg|lamp|roam)|fox-roll|cat-pounce|bunny-chase|duck-splash|bird-perch|bee-nectar|pixel-power|parrot-treasure)$/.test(view);
      if (!dataDir || !partner&&!['layout','companion','landscape','size','history','recent','finish','quota-detail','account-center','warm-result'].includes(view)
          || ![width,height].every(x=>Number.isInteger(x)&&x>0&&x<=32768)) return false;
      const record = {version, at:new Date().toISOString(), view, width, height};
      if(view==='account-center'){
        if(!Number.isInteger(snapshotRows)||snapshotRows<0||snapshotRows>256||
           !Number.isInteger(visibleAccounts)||visibleAccounts<1||visibleAccounts>128||typeof hasToday!=='boolean')return false;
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
      if(Object.hasOwn(args,'project')){
        if(Object.keys(args).some(k=>!['id','project','cwd'].includes(k)))throw Error('无效的项目请求');
        return readProject(args,'project');
      }
      if(args.handoff===true)return readDirectory({id:args.id},'handoff');
      if(args.directory===true)return readDirectory(args,'directory');
      if(args.timeline===true&&args.id)return readTree({id:args.id,timeline:true});
      if (!args.home || args.id) return readBar(args);
      // A full history scan and the selected chat never share a busy pipe.
      if (!summary) summary=readSummary({home:true}).finally(()=>{summary=null});
      return summary;
    }
  };
}
