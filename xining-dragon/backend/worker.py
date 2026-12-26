"""Local, read-only worker. One JSON request and response per line on inherited pipes."""
import sys
import json
import sqlite3
import time
import re
from contextlib import closing
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from metrics import home, usage, log_file, zstd
from recap import recap

def summary(db):
    # Standalone fallback for yesterday, normally reused from the usage plugin.
    from datetime import date,timedelta,datetime
    from collections import Counter
    from metrics import parse
    today=date.today()
    total=0
    yesterday=today-timedelta(days=1)
    stats=Counter();models=Counter();spans=[];prior=0
    limit=None
    with closing(sqlite3.connect(db.as_uri()+'?mode=ro',uri=True,timeout=1)) as c:
        files=c.execute('select rollout_path,source,model from threads order by updated_at desc').fetchall()
    for path,source,default_model in files:
        try:
            f=log_file(path)
            stat=f.stat()
            days,lim,intervals=parse(f,stat.st_size,stat.st_mtime_ns)
        except (OSError,zstd.ZstdError):continue
        if lim and (not limit or lim[0]>limit[0]):limit=lim
        if 'subagent' not in (source or ''):spans.extend(intervals)
        for (d,model),v in days.items():
            if d==today:total+=v['tok']
            elif d==yesterday:
                stats.update(v)
                if v['tok']:models[model or default_model or '未知']+=v['tok']
            elif d==yesterday-timedelta(days=1):prior+=v['tok']
    lo=datetime.combine(yesterday,datetime.min.time()).timestamp()
    hi=datetime.combine(today,datetime.min.time()).timestamp()
    active=count=0;last=lo
    for start,end in sorted(spans):
        if lo<=end<hi:count+=1
        active+=max(0,min(end,hi)-max(start,last))
        last=max(last,end)
    report=dict(date=str(yesterday),seconds=round(active),completed=count,tok=stats['tok'],prior=prior,
                cache=min(1,stats['hit']/stats['known']) if stats['known'] else None,
                model=models.most_common(1)[0][0] if models else '—')
    limits = []
    if limit:
        for k in ('primary', 'secondary'):
            row = limit[1].get(k)
            if row and row.get('used_percent') is not None:
                limits.append([limit[0],row.get('window_minutes'),row['used_percent'],row.get('resets_at')])
    now = int(time.time())
    return dict(today=total,limits=limits,activityUntil=now,at=now*1000,report=report)

def bar(db, target):
    with closing(sqlite3.connect(db.as_uri()+'?mode=ro',uri=True,timeout=1)) as c:
        match = c.execute('SELECT rollout_path FROM threads WHERE id=?',(target,)).fetchone() if target else None
    output = {}
    if not match:return output
    path, = match
    try:
        file = log_file(path)
        stat = file.stat()
        info, prior, phase = usage(file,stat.st_size,stat.st_mtime_ns)
        if phase:
            # A historic unclosed rollout must not look like a running task forever.
            if phase['state']!='working' or (file.suffix!='.zst' and time.time()-stat.st_mtime<1800):
                output['phase']=phase
            else:
                output['phase']=dict(state='inactive',at=phase['at'])
            if phase.get('lastComplete'):
                try:
                    output['recap']=recap(db,file,phase['lastComplete'])
                except (OSError,sqlite3.Error,TypeError,KeyError,ValueError,zstd.ZstdError):
                    pass
        if not info:
            return output
        n = info['total_token_usage']['total_tokens']
        output['selected']=[None,max(0,n-prior)]
    except (OSError, ValueError, KeyError, TypeError, zstd.ZstdError):
        pass
    return output

def phases(db,ids):
    result=[]
    with closing(sqlite3.connect(db.as_uri()+'?mode=ro',uri=True,timeout=1)) as c:
        for target in ids:
            match=c.execute('select rollout_path from threads where id=?',(target,)).fetchone()
            phase=None
            if match:
                try:
                    file=log_file(match[0])
                    stat=file.stat()
                    phase=usage(file,stat.st_size,stat.st_mtime_ns)[2]
                    if phase and phase['state']=='working' and time.time()-stat.st_mtime>1800:
                        phase=dict(state='inactive',at=phase['at'])
                except (OSError,ValueError,TypeError,KeyError,zstd.ZstdError):pass
            result.append(phase)
    return result

# Task-tree requests have their own reader process. Cache only normalized
# timestamps, plan statuses and coarse activity kinds, never the source log.
from collections import OrderedDict, deque
from datetime import datetime
from segments import lineage
from metrics import rows_from,_PHASE

# Keep the compatibility phase ('interrupted') for the host. Only explicit
# task-level failures get a distinct flag in the timeline and monitor.
_tree_phase={**_PHASE,'task_failed':'failed','turn_failed':'failed'}

_tree_cache=OrderedDict()
_tree_kinds={
    'CommandExecution':'command','FileChange':'change','WebSearch':'search',
    'McpToolCall':'tool','DynamicToolCall':'tool','ImageView':'image',
    'CollabAgentToolCall':'delegate','CollabToolCall':'delegate',
    'AgentMessage':'report','ImageGeneration':'image','ContextCompaction':'compact'
}
# Classify explicit actions only. The cache never contains plan text or a
# fingerprint of it. Mixed actions and unrecognized verbs remain unclassified.
_step_actions=tuple((code,re.compile(pattern,re.I)) for code,pattern in (
    ('a',r'分析|梳理|评估|审查|调研|(?:analyse|analyze|review|assess|investigate)\b'),
    ('s',r'搜索|检索|查找|查阅|搜集|收集资料|(?:search|find|lookup|look up|gather)\b'),
    ('t',r'(?:(?:执行|运行|编写|补充|添加)?(?:单元|集成|回归|自动化)?测试)|验证|校验|复测|(?:test|verify|validate|retest|(?:run|write|add) (?:unit |integration |regression )?tests?)\b'),
    ('b',r'构建|打包|编译|(?:build|package|bundle|compile)\b'),
    ('d',r'(?:(?:编写|撰写|更新|补充|修改|整理|完善|写)?(?:文档|说明书|使用说明|README\b))|(?:document|(?:write|update|edit) (?:the )?(?:docs?|documentation|readme))\b'),
    ('r',r'发布|部署|上线|(?:publish|deploy|release)\b'),
    ('c',r'编写|修改|实现|修复|重构|开发|调整|优化|编辑|新增|添加|(?:write|edit|change|fix|refactor|implement|develop|modify|optimize|add)\b')
))
def _step_kind(step):
    name=step.get('step')
    if not isinstance(name,str) or not 0<len(name)<=256:return 'u'
    actions=re.split(r'(?:并且|然后|[与和并及、，,；;＋+&]|(?:\band\b)|\s+/\s+)',name.strip())
    kinds=set()
    for action in actions:
        text=action.strip()
        for code,pattern in _step_actions:
            match=pattern.match(text)
            if match and text[match.end():match.end()+1] not in ('.','/','\\','_'):
                kinds.add(code)
                break
        else:return 'u'
    return next(iter(kinds)) if len(kinds)==1 else 'u'

def _tree_event(line,limit=None,*,include_kinds=False):
    head=line[:384]
    if b'"event_msg"' not in head and b'"update_plan"' not in head and b'"functions.update_plan"' not in head:
        return
    if b'"token_count"' in head or b'"Reasoning"' in head or b'"UserMessage"' in head:return
    try:
        # Very large tool output can follow the marker. Only inspect its prefix.
        if len(line)>256*1024:
            m=re.match(rb'^\s*\{\s*"timestamp"\s*:\s*"([^"]+)".{0,140}?"type"\s*:\s*"event_msg"\s*,\s*"payload"\s*:\s*\{\s*"type"\s*:\s*"([a-z_]+)"',head)
            if not m or limit is not None or not line.endswith(b'\n'):return
            kind=m[2].decode()
            at=int(datetime.fromisoformat(m[1].decode()).timestamp()*1000)
            if kind in _tree_phase:return (at,_tree_phase[kind],None)
            if kind=='item_completed':
                t=re.search(rb'"item"\s*:\s*\{\s*"type"\s*:\s*"([a-zA-Z]+)"',head)
                if t and t[1].decode() in _tree_kinds:return (at,_tree_kinds[t[1].decode()],None)
            return
        row=json.loads(line)
        if limit is not None and row.get('ordinal',-1)>=limit:return
        at=int(datetime.fromisoformat(row['timestamp']).timestamp()*1000)
        p=row['payload']
        kind=p['type']
        if row['type']=='event_msg':
            if kind in _tree_phase:
                duration=p.get('duration_ms')
                return (at,_tree_phase[kind],duration if type(duration) is int and 0<duration<604800000 else None)
            if kind=='item_started':
                name=p['item'].get('type')
                if name in _tree_kinds:return (at,'activity',_tree_kinds[name])
                return
            if kind in ('exec_command_begin','patch_apply_begin','web_search_begin'):
                return (at,'activity',{'exec_command_begin':'command','patch_apply_begin':'change','web_search_begin':'search'}[kind])
            if kind=='item_completed':
                item=p['item']
                name=item.get('type')
                if name in _tree_kinds:
                    return (at,_tree_kinds[name],None)
                if name not in ('PlanUpdate','TurnPlanUpdate'):return
                steps=item.get('plan')
            elif kind in ('plan_updated','turn_plan_updated','plan_update'):
                steps=p.get('plan')
            elif kind=='agent_message':return (at,'report',None)
            elif kind=='exec_command_end':return (at,'command',None)
            elif kind=='patch_apply_end':return (at,'change',None)
            elif kind=='web_search_end':return (at,'search',None)
            else:return
        elif row['type']=='response_item' and kind=='function_call' and p.get('name') in ('update_plan','functions.update_plan'):
            data=p.get('arguments')
            steps=(json.loads(data) if isinstance(data,str) else data).get('plan')
        else:return
        if isinstance(steps,list) and 0<len(steps)<=100:
            states={'pending':'p','in_progress':'a','inProgress':'a','completed':'c'}
            # Step names, descriptions, paths and tool inputs stay out of the response.
            plan=''.join(states[s['status']] for s in steps)
            if include_kinds:
                return (at,'plan',(plan,''.join(_step_kind(s) for s in steps)))
            return (at,'plan',plan)
    except (ValueError,TypeError,KeyError,AttributeError,OverflowError,OSError):return

def _tree_rows(part):
    key=(part.path,part.stop,part.ordinal)
    item=_tree_cache.pop(key,None)
    packed=part.path.suffix=='.zst'
    if item and item[:2]==(part.size,part.modified):_tree_cache[key]=item;return item[3]
    if item and not packed and item[0]<part.size and part.modified>=item[1]:
        pos,rows=item[2:]
    else:
        pos=0
        rows=deque(maxlen=4096)
    with rows_from(part.path) as src:
        if not packed:
            end=part.stop if part.stop is not None else part.size
            # Do not scan an entire multi-gigabyte thread to open the panel.
            if end-pos>24*1024*1024:
                src.seek(end-24*1024*1024)
                src.readline()
                pos=src.tell()
            else:src.seek(pos)
        else:end=part.stop
        for line in src:
            after=pos+len(line)
            if end is not None and after>end:break
            if not packed and not line.endswith(b'\n'):break
            pos=after
            event=_tree_event(line,part.ordinal,include_kinds=True)
            if event:rows.append(event)
    _tree_cache[key]=(part.size,part.modified,pos,rows)
    while len(_tree_cache)>8:_tree_cache.popitem(last=False)
    return rows

def _tree_summary(rows,stale):
    prior=deque(maxlen=32)
    turn=None
    for at,kind,value in rows:
        if at<1:continue
        if kind=='working':
            turn=dict(start=at,state='working',end=None,events=[],steps='',samples=[],actions=0)
            continue
        if kind in ('interrupted','complete','failed'):
            if not turn or turn['end'] is not None:
                if not value:continue
                turn=dict(start=at-value,state='working',end=None,events=[],steps='',samples=[],actions=0)
            if kind=='failed':
                turn['failed']=True
                kind='interrupted'
            turn.update(state=kind,end=max(at,turn['start']))
            if kind=='complete':
                ms=at-turn['start']
                if 1000<=ms<=86400000:prior.append([ms,turn['actions']])
            continue
        if not turn or turn['end'] is not None or at<turn['start']:continue
        if at>=turn.get('lastAt',0):
            turn.update(lastAt=at,activity=value if kind=='activity' else kind)
        if kind=='activity':continue
        if kind=='plan':
            if isinstance(value,tuple):value,kinds=value
            else:kinds='u'*len(value)
            turn['stepKinds']=kinds
            old=turn['steps']
            if old==value:continue
            # Count-only samples miss handovers and pauses with no completions.
            marks=turn.setdefault('planMarks',[])
            marks.append([at,value])
            del marks[:-256]
            if len(old)!=len(value) or value.count('c')<old.count('c'):turn['samples']=[]
            turn['steps']=value
            done=value.count('c')
            if not turn['samples'] or done!=turn['samples'][-1][1]:
                turn['samples'].append([at,done])
            continue
        events=turn['events']
        turn['actions']+=1
        if events and events[-1]['kind']==kind and at-events[-1]['at']<60000:
            events[-1].update(at=at,count=events[-1]['count']+1)
        else:
            events.append(dict(kind=kind,at=at,count=1))
            del events[:-18]
    if not turn:return {}
    if stale and turn['state']=='working':turn['state']='inactive'
    if turn['state']=='complete' and 1000<=turn['end']-turn['start']<=86400000 and prior:prior.pop()
    turn['history']=list(prior)
    return turn

def task_tree(db,target):
    if not target:return {}
    with closing(sqlite3.connect(db.as_uri()+'?mode=ro',uri=True,timeout=1)) as c:
        entry=c.execute('SELECT rollout_path FROM threads WHERE id=?',(target,)).fetchone()
    if not entry:return {}
    f=log_file(entry[0])
    st=f.stat()
    pieces=lineage(f,target)
    rows=[]
    for part in reversed(pieces):
        rows[:0]=_tree_rows(part)
        if sum(1 for row in rows if row[1]=='working')>=33 or len(rows)>4096:break
    return _tree_summary(rows,f.suffix=='.zst' or time.time()-st.st_mtime>1800)

def request(arg):
    target = arg.get('id','')
    if not isinstance(target,str) or not re.fullmatch(r'[A-Za-z0-9_-]{0,100}',target):
        raise ValueError()
    db = max(home.glob('state_*.sqlite'), key=lambda p:p.stat().st_mtime)
    if arg.get('timeline') is True:
        ids=arg.get('monitor')
        if isinstance(ids,list):
            if len(ids)>4 or any(not isinstance(k,str) or not re.fullmatch(r'[A-Za-z0-9_-]{1,100}',k) for k in ids):
                raise ValueError()
            result=[]
            for tid in ids:
                try:result.append(task_tree(db,tid))
                except (OSError,ValueError,sqlite3.Error,zstd.ZstdError):result.append(None)
            return result
        return {'timeline':task_tree(db,target)}
    if isinstance(arg.get('monitor'),list):return phases(db,arg['monitor'][:32])
    if arg.get('home') is True and not target:
        return summary(db)
    return bar(db,target)

if __name__ == '__main__':
    for line in sys.stdin:
        try:
            response = request(json.loads(line))
            print(json.dumps(response,allow_nan=False,separators=(',',':')),flush=True)
        except Exception as exc:
            print(json.dumps({'error':type(exc).__name__}),flush=True)
