// Local metrics and an on-demand release check. No network listener or shell.
import { spawn } from 'node:child_process';
import { createInterface } from 'node:readline';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { homedir } from 'node:os';
import { existsSync, readFileSync, statSync, unlinkSync, writeFileSync } from 'node:fs';
import { randomUUID } from 'node:crypto';
import { writeFile } from 'node:fs/promises';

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
    if(!keys.includes(key)||!['check','install'].includes(action))throw Error('无效的更新请求');
    const snapshot=status();
    if(jobs.has(key)||keys.some(k=>running.has(snapshot[k]?.state)))return snapshot;
    const args=['-I','-B','-u',updater,action,key];
    if(action==='install'){
      const row=results.get(key);
      if(row?.state!=='available'||row.version!==target||!validVersion(target)||
         !/^[a-f0-9]{64}$/.test(row.digest)||Date.now()-row.checked>15*60000){
        results.set(key,fail('请重新检查更新'));return status();
      }
      args.push(row.version,row.digest);
    }
    if(!existsSync(python)||!existsSync(updater)){
      results.set(key,fail('缺少 Python 3.11 或更新组件'));return status();
    }
    const env=Object.fromEntries(['SYSTEMROOT','WINDIR','USERPROFILE','LOCALAPPDATA','APPDATA','ProgramFiles',
      'TEMP','TMP','PATH','HTTP_PROXY','HTTPS_PROXY','ALL_PROXY','NO_PROXY']
      .filter(k=>process.env[k]).map(k=>[k,process.env[k]]));
    const proc=spawn(python,args,{stdio:['ignore','pipe','ignore'],shell:false,windowsHide:true,env});
    jobs.set(key,proc);
    results.set(key,{state:action==='check'?'checking':'preparing',version:target});
    const finish=()=>{
      if(jobs.get(key)!==proc)return;
      jobs.delete(key);
      const row=results.get(key);
      if(row.state==='checking'||running.has(row.state))results.set(key,fail('更新进程中断，请重试'));
    };
    proc.once('error',finish);
    createInterface({input:proc.stdout}).on('line',line=>{
      if(jobs.get(key)!==proc)return;
      try{
        const row=JSON.parse(line);
        if(row?.state)results.set(key,{...row,checked:Date.now()});
      }catch{}
    }).once('close',finish);
    return status();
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
  return async function read({id = '', home = false} = {}) {
      if (typeof id !== 'string' || !/^[a-zA-Z0-9_-]{0,100}$/.test(id) || queue.length >= 6)
        throw new Error('无效的用量请求');
      clearTimeout(idle);
      const proc = worker || start();
      return new Promise((resolve,reject) => {
        const timer = setTimeout(() => {end(proc); proc.kill();}, 16000);
        queue.push({resolve,reject,timer});
        proc.stdin.write(JSON.stringify({id,home:!!home && !id})+'\n');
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

export default function localUsage({dataDir} = {}) {
  const readSummary = createReader(), readBar = createReader();
  let summary = null;
  return {
    pluginUpdate:createUpdater(dataDir),
    async usageHistory(){return usageCatalog()},
    async updateNotice(args){return updates(dataDir,args)},
    async motion({kind,pose,frames,reduced,width,height}={}){
      if (!dataDir||!['live','preview'].includes(kind)||
        !['idle','working','waiting','complete','interrupted','sleep'].includes(pose)||
        !Number.isInteger(frames)||frames<1||frames>9||typeof reduced!=='boolean'||
        ![width,height].every(n=>Number.isInteger(n)&&n>0&&n<=2048))return false;
      const record={version,at:new Date().toISOString(),kind,pose,frames,reduced,width,height};
      await writeFile(join(dataDir,'motion-'+kind+'-'+pose+'.json'),JSON.stringify(record)+'\n','utf8');
      return true;
    },
    async rendered({view,width,height,bubbleWidth,bubbleHeight,quotaRows,hasToday,shownVersion,historyId,releases,scrollable} = {}) {
      if (!dataDir || !['layout','companion','size','history','recent','finish'].includes(view)
          || ![width,height].every(x=>Number.isInteger(x)&&x>0&&x<=32768)) return false;
      const record = {version, at:new Date().toISOString(), view, width, height};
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
      if (!args.home || args.id) return readBar(args);
      // A full history scan and the selected chat never share a busy pipe.
      if (!summary) summary=readSummary({home:true}).finally(()=>{summary=null});
      return summary;
    }
  };
}
