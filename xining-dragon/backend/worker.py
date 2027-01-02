"""Local metrics, project metadata and an explicit folder action over inherited pipes."""
import sys
import os
import stat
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

# Only the opt-in directory and handoff read user_message events. Cache a
# directory page source of short labels and match flags, never handoff data.
from functools import lru_cache
_dir_budget=64*1024*1024
_dir_line=512*1024
_dir_kinds=tuple(b'"'+name.encode()+b'"' for name in (
    *_tree_phase,'user_message','agent_message','item_completed','turn_context'))
_dir_request=re.compile(r'(?im)^[ \t]*##[ \t]+My request(?: for Codex)?[ \t]*:[ \t]*')

def _dir_text(value):
    if not isinstance(value,str):return ''
    text=value.strip()
    if text.startswith(('# AGENTS.md instructions','<environment_context>','<INSTRUCTIONS>',
        '<permissions instructions>','<send_user_message_question_reply>','<response-annotations>',
        '<app-context>','<developer_instructions>')):return ''
    # Desktop attachments, selections and IDE context precede the typed query.
    request=_dir_request.search(text)
    if request:text=text[request.end():].strip()
    elif text.startswith(('# Files mentioned by the user:', '# Response annotations:', '# Context from my IDE')):return ''
    text=re.split(r'(?i)<(?:environment_context|response-annotations|INSTRUCTIONS|permissions instructions)>|<image[\s>]',text,1)[0]
    text=re.sub(r'<\|image_\d+\|>',' ',text)
    return ' '.join(text.split())

def _dir_event(line,limit,query):
    try:
        row=json.loads(line)
        if limit is not None and row.get('ordinal',-1)>=limit:return
        p=row['payload']
        tid=p.get('turn_id') or p.get('turnId') or row.get('turn_id','')
        if not isinstance(tid,str) or not re.fullmatch(r'[A-Za-z0-9_-]{1,100}',tid):tid=''
        title='';matched=reply=False
        if row['type']=='turn_context':
            if not tid:return
            kind='context'
        elif row['type']=='event_msg':
            k=p.get('type')
            if k in _tree_phase:
                kind=_tree_phase[k]
                reply=bool(p.get('last_agent_message'))
            elif k=='user_message':
                kind='user'
                text=_dir_text(p.get('message'))
                title=text if len(text)<=50 else text[:49]+'…'
                matched=bool(query and query in text.casefold())
            elif k=='agent_message' or k=='item_completed' and p['item'].get('type')=='AgentMessage':
                if (p if k=='agent_message' else p['item']).get('phase') in ('commentary','analysis'):return
                kind='reply';reply=True
            else:return
        else:return
        at=int(datetime.fromisoformat(row['timestamp']).timestamp()*1000)
        if at>0:return at,kind,tid,title,matched,reply
    except (ValueError,KeyError,TypeError,AttributeError,OverflowError,OSError,RecursionError):return

def _recent_events(parts,kinds,parse,cap,*,remaining=None):
    # Prefer newer segments. Don't allocate a giant line for inline images,
    # or read past a branch's byte / ordinal boundary.
    budget=_dir_budget if remaining is None else remaining[0]
    limited=parts[0].continued
    events=deque()
    for part in reversed(parts):
        if not budget or len(events)>=cap:
            limited=True
            break
        packed=part.path.suffix=='.zst'
        stop=part.stop if part.stop is not None else None if packed else part.size
        rows=deque(maxlen=cap-len(events))
        with rows_from(part.path) as stream:
            pos=0;skip=False
            if not packed and stop>budget:
                pos=stop-budget
                stream.seek(pos-1)
                skip=stream.read(1)!=b'\n'
                limited=True
            while budget and (stop is None or pos<stop):
                line=stream.readline(min(_dir_line,budget,stop-pos if stop is not None else budget))
                if not line:break
                pos+=len(line);budget-=len(line)
                if remaining is not None:remaining[0]=budget
                whole=line.endswith(b'\n')
                if skip:
                    skip=not whole
                    continue
                skip=not whole
                head=line[:384]
                if not any(key in head for key in kinds):continue
                if skip:
                    limited=True
                    continue
                event=parse(line,part.ordinal)
                if event:
                    if len(rows)==rows.maxlen:limited=True
                    rows.append(event)
            if not budget and (stop is None or pos<stop):limited=True
        events.extendleft(reversed(rows))
    return events,limited

@lru_cache(maxsize=1)
def _dir_index(parts,query,stale):
    events,limited=_recent_events(parts,_dir_kinds,lambda line,limit:_dir_event(line,limit,query),32768)
    rows=[]
    task=None
    def finish():
        if task and (started or user or task['end']) and (not query or matched):
            if not task['title']:task['title']='未命名任务'
            rows.append(task)
    for at,kind,tid,title,hit,reply in events:
        if task and (kind=='working' and started and (not tid or task['turnId']!=tid)
                     or tid and task['turnId'] and task['turnId']!=tid):
            if kind not in ('context','working','user'):continue
            task['state']='inactive'
            finish();task=None
        if task is None:
            if kind not in ('working','context','user'):continue
            task=dict(turnId=tid,start=at,end=0,state='working',title='',hasReply=False)
            started=user=matched=False
        if tid and not task['turnId']:task['turnId']=tid
        if kind=='working' and not started:
            task['start']=at
            started=True
        if kind=='user':
            user=True
            if not task['title']:task['title']=title
            matched=matched or hit
        if reply:task['hasReply']=True
        if kind in ('complete','interrupted','failed'):
            task.update(end=max(at,task['start']),state=kind)
            finish();task=None
    if task:
        if stale:task['state']='inactive'
        finish()
    rows.sort(key=lambda r:r['start'],reverse=True)
    return rows,limited

def directory(db,target,arg):
    query=arg.get('query','')
    cursor=arg.get('cursor',0)
    favorites=arg.get('favorites')
    at=arg.get('at')
    turn_id=arg.get('turnId')
    if at is not None and (type(at) is not int or at<=0):raise ValueError()
    if turn_id is not None and (not isinstance(turn_id,str) or not re.fullmatch(r'[A-Za-z0-9_-]{1,100}',turn_id)):
        raise ValueError()
    if not target or not isinstance(query,str) or len(query)>256 or type(cursor) is not int or cursor<0:
        raise ValueError()
    if favorites is not None:
        if not isinstance(favorites,list) or len(favorites)>1024 or any(
                not isinstance(v,str) or not re.fullmatch(r'[A-Za-z0-9_-]{1,100}',v) for v in favorites):
            raise ValueError()
        favorites=set(favorites)
    rows=[];limited=False
    if favorites is None or favorites:
        with closing(sqlite3.connect(db.as_uri()+'?mode=ro',uri=True,timeout=1)) as c:
            entry=c.execute('SELECT rollout_path FROM threads WHERE id=?',(target,)).fetchone()
        if entry:
            file=log_file(entry[0])
            stale=file.suffix=='.zst' or time.time()-file.stat().st_mtime>1800
            rows,limited=_dir_index(lineage(file,target),' '.join(query.split()).casefold(),stale)
            if at is not None or turn_id is not None:
                exact=[r for r in rows if (at is None or r['start']==at) and (turn_id is None or r['turnId']==turn_id)]
                rows=exact if len(exact)==1 else []
            if favorites is not None:
                rows=[r for r in rows if (r['turnId'] or str(r['start'])) in favorites]
    return dict(rows=rows[cursor:cursor+40],total=len(rows),more=cursor+40<len(rows),limited=limited)

# Handoffs are built on demand. Return small, editable facts, never serialized
# conversations, tool output, file contents or a model summary.
_ho_kinds=_dir_kinds+tuple(b'"'+k.encode()+b'"' for k in (
    'plan_updated','turn_plan_updated','plan_update','update_plan','functions.update_plan','patch_apply_end'))
_ho_sensitive=re.compile(
    r'(?i)(?:-----BEGIN [^-]*PRIVATE KEY|data:[^,\s]*;base64,|[a-z]{2,12}(?:\+srv)?://[^\s/]+@|'
    r'(?:[?&](?:sig|key|code|auth|signature)=)|[a-z0-9._%+-]{1,80}@[a-z0-9.-]{1,80}\.[a-z]{2,}|'
    r'(?:密码|口令|密钥|密令|访问令牌|验证码|私钥|授权码|凭据|助记词)|'
    r'(?:^|[^a-z0-9])(?:bearer\s+|sk[-_]|gh[pousr]_|github_pat_|xox[baprs]-|AKIA|ASIA|AIza|eyJ|glpat-|npm_)[a-z0-9_./+=-]{6,}|'
    r'[A-Za-z0-9_+=-]{40,}|'
    r'(?:api[-_ ]?key|access[-_ ]?key|session[-_ ]?id|token|password|passwd|passphrase|'
    r'secret|auth(?:orization)?|credential|cookie|private[-_ ]?key|签名|令牌)'
    r"""["' ]{0,8}(?:[:：=]|是|为|\s)\s*\S|"""
    r'<(?:/?(?:instructions|environment_context|response-annotations|developer_instructions|system|app-context|'
    r'send_user_message_question_reply|permissions instructions))\b|[\x00-\x08\x0b\x0c\x0e-\x1f\u202a-\u202e\u2066-\u2069\ud800-\udfff])')
_ho_private_file=re.compile(r'(?i)(?:^|[\\/])(?:\.env(?:[./\\]|$)|\.ssh|\.aws|\.gnupg|\.npmrc|\.netrc|'
    r'id_(?:rsa|dsa|ed25519|ecdsa)|(?:auth|credentials?|secrets?|tokens?|passwords?|cookies?)(?:[./\\_-]|$))'
    r'|\.(?:pem|key|p12|pfx|kdbx)$')
_ho_short=re.compile(r'(?i)(?:请|好的?|可以|那就)?(?:开始|继续|执行|接着做|做这个|下一步|继续执行|继续做|开始吧|好的?|可以|go|start|continue|next)[。！!，,\s]*')
_ho_semver=r'v?(\d{1,4}\.\d{1,4}\.\d{1,5})(?![a-z0-9.-])'
_ho_current=re.compile(r'(?i)(?:当前(?:项目)?版本|current version)[ 为是:：\x60*]*'+_ho_semver)
_ho_published=re.compile(r'(?i)(?:已(?:经)?(?:成功)?发布|发布成功|released)\s*'+_ho_semver+
    r'|'+_ho_semver+r'[^。。，,\n]{0,40}?(?:已(?:经)?(?:成功)?(?:安装并)?发布|发布成功)')
_ho_proposal=re.compile(r'建议.{0,24}?v(\d{1,4}\.\d{1,4}\.\d{1,5})\s*[「《“]([^」》”\n]{2,48})[」》”]')
_ho_link=re.compile(r'\]\(((?:[A-Za-z]:[\\/]|/(?!/))[^()\r\n]{1,400})\)')
_ho_intro='请接续以下工作。交接记录仅供参考，请先核对工作目录和实际进度。'

def handoff(db,target):
    if not target:raise ValueError()
    result=dict(goal='',done=[],todo=[],cwd='',version='',files=[],limited=False,redacted=False)
    with closing(sqlite3.connect(db.as_uri()+'?mode=ro',uri=True,timeout=1)) as c:
        has_cwd=any(k[1]=='cwd' for k in c.execute('pragma table_info(threads)'))
        sql='select rollout_path,cwd from threads where id=?' if has_cwd else 'select rollout_path,null from threads where id=?'
        entry=c.execute(sql,(target,)).fetchone()
    if not entry:raise FileNotFoundError()
    file=log_file(entry[0])
    from segments import header
    st=file.stat()
    owner=header(file,st.st_size,st.st_mtime_ns)[0]
    if owner and owner!=target:raise ValueError()

    def safe(value,n=480,path=False):
        if not isinstance(value,str) or not value.strip():return ''
        value=value.strip()
        # Omit the entire field instead of carrying fragments of a credential.
        if _ho_sensitive.search(value) or path and _ho_private_file.search(value):
            result['redacted']=True
            return ''
        if path:
            if re.search(r'[\r\n<>|?"*]|://|^\\\\|^//',value):return ''
            if len(value)>n:
                result['limited']=True
                return ''
            return value
        text=' '.join(value.split())
        if len(text)>n:
            result['limited']=True
            return text[:n-1]+'…'
        return text

    def paths(values):
        names=[]
        for v in values:
            if len(names)>=12:
                result['limited']=True
                break
            clean=safe(v,path=True)
            if clean:names.append(clean)
        return names

    def facts(p):
        # Only take version markers, local file links and a proposed feature
        # title. Never forward a free-form assistant message.
        text=p if isinstance(p,str) else ''
        opening=re.sub(r'[*\x60]','',text[:320])
        release=_ho_published.search(opening)
        proposed=_ho_proposal.search(opening)
        title=safe(proposed[2]) if proposed else ''
        return (next((v for v in release.groups() if v),'') if release else '',
                title+'（v'+proposed[1]+'）' if title else '',paths(_ho_link.findall(text[:8192])))

    def sheet(raw):
        # Extract the exported fields once. Never import pins or project scope
        # from the prompt, and keep copied plan statuses visibly provisional.
        fields={};section=''
        if len(raw)>16000:result['limited']=True
        for line in raw[:16000].splitlines()[1:]:
            line=line.strip()
            if line.startswith('【') and line.endswith('】'):
                section=line[1:-1]
                continue
            if not line:
                section=''
            elif section in ('当前目标','项目版本'):
                fields.setdefault(section,[]).append(line)
            elif section in ('已完成','待继续','相关文件') and line.startswith('- '):
                fields.setdefault(section,[]).append(line[2:])
            elif line=='这份交接单只包含部分记录，请核对遗漏。':result['limited']=True
        steps=[]
        for label,status in (('已完成','completed'),('待继续','pending')):
            for value in fields.get(label,[]):
                if len(steps)==24:
                    result['limited']=True
                    break
                name=safe(value.removeprefix('待核对 · '),140)
                if name:steps.append((status,'待核对 · '+name))
        version=re.fullmatch(_ho_semver,' '.join(fields.get('项目版本',[])),re.I)
        return (safe(' '.join(fields.get('当前目标',[])),850),version[1] if version else '',
                steps,paths(fields.get('相关文件',[])))

    def parse(line,limit):
        try:
            row=json.loads(line)
            if limit is not None and row.get('ordinal',-1)>=limit:return
            p=row['payload']
            tid=p.get('turn_id') or p.get('turnId') or row.get('turn_id','')
            if not isinstance(tid,str) or not re.fullmatch(r'[A-Za-z0-9_-]{1,100}',tid):tid=''
            if row['type']=='turn_context':
                return 'context',tid,safe(p.get('cwd'),path=True)
            kind=p['type']
            if row['type']=='event_msg':
                if kind in _tree_phase:
                    return _tree_phase[kind],tid,facts(p.get('last_agent_message')) if kind=='task_complete' else None
                if kind=='user_message':
                    raw=p.get('message')
                    plain=_dir_text(raw)
                    if not plain:return
                    if plain.startswith(_ho_intro):
                        return 'sheet',tid,sheet(raw[raw.index(_ho_intro):])
                    text=safe(plain)
                    if not text:return 'user',tid,('',[])
                    marked=re.findall(r'(?m)^## [^:\n]{1,150}: ((?:[A-Za-z]:[\\/]|/(?!/))[^\r\n]+)$',
                        raw[:4096]) if raw.startswith('# Files mentioned by the user:') else []
                    refs=[v for v in marked if not re.search(r'(?i)codex-clipboard-|\.(?:png|webp|jpe?g|gif)$',v)]
                    return 'user',tid,(text,paths(refs+_ho_link.findall(text)))
                if kind=='agent_message' and p.get('phase') in ('final_answer',None):
                    return 'answer',tid,facts(p.get('message'))
                if kind=='item_completed':
                    item=p['item']
                    if item['type']=='FileChange' and item.get('status') in ('completed','success'):
                        return 'files',tid,paths(c.get('path') for c in item['changes'] if isinstance(c,dict))
                    if item['type'] not in ('PlanUpdate','TurnPlanUpdate'):return
                    steps=item.get('plan')
                elif kind=='patch_apply_end' and p.get('success') is True and isinstance(p.get('changes'),dict):
                    return 'files',tid,paths(p['changes'])
                elif kind in ('plan_updated','turn_plan_updated','plan_update'):
                    steps=p.get('plan')
                else:return
            elif row['type']=='response_item' and kind=='function_call' and p.get('name') in ('update_plan','functions.update_plan'):
                data=p.get('arguments')
                steps=(json.loads(data) if isinstance(data,str) else data).get('plan')
            else:return
            if isinstance(steps,list):
                if len(steps)>24:result['limited']=True
                return 'plan',tid,[(s['status'],name) for s in steps[:24] if isinstance(s,dict)
                    and s.get('status') in ('pending','in_progress','inProgress','completed') and (name:=safe(s.get('step'),140))]
        except (ValueError,KeyError,TypeError,AttributeError,OverflowError,RecursionError):
            return

    events,limited=_recent_events(lineage(file,target),_ho_kinds,parse,1024)
    result['limited']|=limited
    result['cwd']=safe(entry[1],path=True)
    goal=short=proposal=current=''
    plan=[];files={};changes={};answer=None
    released='';started=False
    def add(names,changed=False):
        for name in names:
            key=name.replace('\\','/').casefold()
            files.pop(key,None)
            files[key]=name
            if changed:changes[key]=name
    for kind,tid,value in events:
        if kind=='working' or tid and tid!=current and kind in ('context','user','sheet'):
            current=tid
            answer=None
            started=True
        if tid and current and current!=tid:continue
        if kind=='context' and value:result['cwd']=value
        if kind=='sheet':
            goal,result['version'],plan,related=value
            files.clear();changes.clear();add(related)
            started=False
            short=proposal=released=''
        if kind=='user':
            text,attached=value
            if _ho_short.fullmatch(text):
                short=text
                if proposal and re.search(r'开始|执行|做这个|继续做|start',text,re.I):
                    goal=proposal
                    plan=[];files.clear();changes.clear();released=''
            else:
                if started or not goal:
                    plan=[];files.clear();changes.clear();released=''
                    goal=text;short=''
                elif text:goal=safe(goal+'，'+text)
                version=_ho_current.search(text)
                if version:result['version']=version[1]
            started=False
            proposal=''
            add(attached)
        if kind=='plan':plan=value
        if kind=='files':add(value,True)
        if kind=='answer':answer=value
        if kind=='complete':
            if not any(value) and answer:value=answer
            version,proposal,linked=value
            if version:result['version']=released=version
            add(linked)
        if kind in ('complete','interrupted','failed'):
            current='';started=True;answer=None
    result['goal']=goal or short
    result['done']=[name for state,name in plan if state=='completed']
    result['todo']=[name for state,name in plan if state!='completed']
    if not plan:
        if released:result['done'].append('发布 v'+released)
        if changes:result['done'].append('已记录 '+str(len(changes))+' 个文件的改动')
    if len(files)>12:result['limited']=True
    result['files']=list(files.values())[-12:]
    return result

# The renderer can request only a known thread directory. Never expand a
# renderer path, recurse into the workspace or execute a project command.
_project_manifests=('codexpp.json','package.json','pyproject.toml','Cargo.toml')
_project_notes=('CHANGELOG.md','更新日志.md','CHANGES.md','HISTORY.md','RELEASES.md','CHANGELOG.txt')
_project_brands={'xining-dragon':'小白龙更新日志.md','xining-usage':'用量统计更新日志.md'}
_project_version=re.compile(r'v?(\d{1,5}(?:\.\d{1,5}){1,3}(?:[-+.][0-9a-z.-]{1,32})?)',re.I)

def _project_path(value):
    if not isinstance(value,str) or not 3<len(value)<=520:raise ValueError()
    value=value.replace('/','\\').rstrip('\\')
    if value.startswith('\\\\?\\'):value=value[4:]
    if (not re.fullmatch(r'[A-Za-z]:\\[^:*?"<>|\x00-\x1f]+',value) or _ho_private_file.search(value)
        or re.search(r'[\u202a-\u202e\u2066-\u2069\ud800-\udfff]',value)):
        raise ValueError()
    if any(not part or part.endswith(('.',' ')) or Path(part).is_reserved() for part in value[3:].split('\\')):
        raise ValueError()
    return Path(value)

def _project_root(db,target,cwd):
    expected=_project_path(cwd) if cwd is not None else None
    with closing(sqlite3.connect(db.as_uri()+'?mode=ro',uri=True,timeout=1)) as c:
        if target:
            row=c.execute('SELECT cwd FROM threads WHERE id=?',(target,)).fetchone()
        elif expected:
            # Archived projects may outlive the particular thread that added
            # them. Match the exact root against another thread, not a prefix.
            row=c.execute("SELECT cwd FROM threads WHERE rtrim(replace(cwd,'/','\\'),'\\') COLLATE NOCASE IN (?,?) LIMIT 1",
                          (str(expected),'\\\\?\\'+str(expected))).fetchone()
        else:raise ValueError()
    if not row:raise FileNotFoundError()
    root=_project_path(row[0])
    if expected and root!=expected:raise ValueError()
    from ctypes import windll
    if windll.kernel32.GetDriveTypeW(root.anchor) not in (2,3,6):raise ValueError()
    for folder in (*reversed(root.parents),root):
        st=folder.lstat()
        if st.st_file_attributes&stat.FILE_ATTRIBUTE_REPARSE_POINT or not stat.S_ISDIR(st.st_mode):raise ValueError()
    return root,st.st_mtime_ns

def _project_stat(root,name):
    # Only fixed paths and filenames derived from a single directory name.
    # Validate each extra directory before inspecting the next component.
    try:
        path=root/name
        folder=root
        blocked=stat.FILE_ATTRIBUTE_REPARSE_POINT|stat.FILE_ATTRIBUTE_OFFLINE
        for part in path.relative_to(root).parts[:-1]:
            folder=folder/part
            st=folder.lstat()
            if st.st_file_attributes&blocked or not stat.S_ISDIR(st.st_mode):return
        st=path.lstat()
        if st.st_file_attributes&blocked or not stat.S_ISREG(st.st_mode) or st.st_nlink!=1:return
        return st
    except (OSError,ValueError):return

def _project_file(root,name,limit):
    st=_project_stat(root,name)
    if not st:return
    try:
        with (root/name).open('rb') as stream:
            current=os.fstat(stream.fileno())
            if current.st_nlink!=1 or not os.path.samestat(st,current):return
            raw=stream.read(limit+1)
        return raw[:limit].decode('utf-8-sig',errors='replace'),st.st_mtime_ns,len(raw)>limit
    except OSError:return

def _project_manifest(root):
    candidates=[(name,'') for name in _project_manifests]
    # A root project, even one with no readable version, owns its workspace.
    # Never infer its version from an unrelated nested build or dependency.
    def present(name):
        try:(root/name).lstat()
        except FileNotFoundError:return False
        except OSError:pass
        return True
    if not any(present(name) for name in _project_manifests):
        if _project_stat(root,'CHANGELOG.md'):
            ids=[key for key in _project_brands if _project_stat(root,key+'/codexpp.json')]
            if len(ids)==1:candidates.append((ids[0]+'/codexpp.json',ids[0]))
        candidates.append(('outputs/xining-dragon/codexpp.json','xining-dragon'))
    for name,expected in candidates:
        data=_project_file(root,name,256*1024)
        if not data or data[2]:continue
        text,mtime,_=data
        plugin=''
        try:
            if name.endswith('.json'):
                obj=json.loads(text)
                if name.endswith('codexpp.json'):
                    plugin=obj.get('id')
                    if expected and plugin!=expected:continue
                version=obj.get('version')
            else:
                import tomllib
                obj=tomllib.loads(text)
                if name=='Cargo.toml':version=obj.get('package',{}).get('version')
                else:version=obj.get('project',{}).get('version') or obj.get('tool',{}).get('poetry',{}).get('version')
        except (ValueError,TypeError,AttributeError,RecursionError,OverflowError):continue
        match=_project_version.fullmatch(version) if isinstance(version,str) else None
        if match:return match[1],name,mtime,plugin if isinstance(plugin,str) else ''
    return '','',0,''

def _project_log(root,source,plugin):
    names=list(_project_notes)
    branded=_project_brands.get(plugin)
    if branded:names.append(branded)
    for suffix in ('更新日志.md','-更新日志.md','_更新日志.md'):
        name=root.name+suffix
        if plugin and name in _project_brands.values() and name!=branded:continue
        names.append(name)
    if source=='outputs/xining-dragon/codexpp.json' and plugin=='xining-dragon':
        names.append('outputs/小白龙更新日志.md')
    for name in dict.fromkeys(names):
        data=_project_file(root,name,64*1024)
        if not data:continue
        text,mtime,limited=data
        if '\x00' in text:continue
        redacted=False
        def hide(match):
            nonlocal redacted
            redacted=True
            return '\n[已过滤敏感内容]\n'
        text=re.sub(r'-----BEGIN [^-]*PRIVATE KEY-----.*?(?:-----END [^-]*PRIVATE KEY-----|$)',hide,text,flags=re.S|re.I)
        rows=[]
        for row in text.splitlines():
            if len(row)>1024 or _ho_sensitive.search(row) or _ho_private_file.search(row) or re.search(r'(?<!\d)1[3-9]\d{9}(?!\d)',row):
                rows.append('[已过滤敏感内容]')
                redacted=True
            else:rows.append(row)
        body='\n'.join(rows).strip()
        return dict(log=body[:8192],logName=name,limited=limited or len(body)>8192,redacted=redacted),mtime
    return dict(log='',logName='',limited=False,redacted=False),0

# Workbench snapshots are read only on an explicit sync request. Only collect
# task boundaries and structured plans, never messages or free-form outputs.
_sync_plans=('plan_update','plan_updated','turn_plan_updated','update_plan','functions.update_plan')
_sync_marks=tuple(b'"'+k.encode()+b'"' for k in (*_tree_phase,*_sync_plans,'PlanUpdate','TurnPlanUpdate','turn_context'))
_sync_states={'pending':'todo','in_progress':'doing','inProgress':'doing','completed':'done'}
_sync_max_threads=64
_sync_max_events=60
_sync_max_checkpoints=12

def _sync_event(line,limit):
    try:
        row=json.loads(line)
        if limit is not None and row.get('ordinal',-1)>=limit:return
        p=row['payload']
        kind=p.get('type')
        tid=p.get('turn_id') or p.get('turnId') or row.get('turn_id','')
        if not isinstance(tid,str) or not re.fullmatch(r'[A-Za-z0-9_-]{0,100}',tid):return
        if row['type']=='turn_context' and 'cwd' in p:
            return 0,'scope',tid,p['cwd']
        at=int(datetime.fromisoformat(row['timestamp']).timestamp()*1000)
        if at<=0:return
        if row['type']=='event_msg':
            if kind in _tree_phase:return at,_tree_phase[kind],tid,None
            if kind in _sync_plans:steps=p.get('plan')
            elif kind=='item_completed' and p['item']['type'] in ('PlanUpdate','TurnPlanUpdate'):
                steps=p['item'].get('plan')
            else:return
        elif row['type']=='response_item' and kind=='function_call' and p.get('name') in _sync_plans[-2:]:
            args=p.get('arguments')
            try:
                if isinstance(args,str):args=json.loads(args)
            except (ValueError,RecursionError):args=None
            steps=args.get('plan') if isinstance(args,dict) else None
        else:return
        if not isinstance(steps,list) or len(steps)>100:return at,'plan',tid,None
        result=[]
        for step in steps:
            if not isinstance(step,dict) or not isinstance(step.get('status'),str) or step['status'] not in _sync_states:
                return at,'plan',tid,None
            name=step.get('step')
            if (not isinstance(name,str) or not name.strip() or len(name)>180
                or _ho_sensitive.search(name) or _ho_private_file.search(name)
                or re.search(r'(?i)[\r\n\u200b-\u200f\ufeff]|<image|<\|image_|!\[|codex-clipboard-|(?<!\d)1[3-9]\d{9}(?!\d)',name)
                or any(_ho_private_file.search(word) for word in name.split())):
                # Hide the whole plan so its completion denominator is never
                # silently reduced by omitting sensitive or ambiguous steps.
                return at,'plan',tid,None
            result.append((' '.join(name.split()),_sync_states[step['status']]))
        return at,'plan',tid,tuple(result)
    except (TypeError,ValueError,AttributeError,KeyError,RecursionError,OSError,OverflowError):
        return

def _sync_scopes(events,root):
    # A turn can change directory independently of its thread. Inspect only
    # the explicit cwd field and discard the whole turn, even earlier steps.
    rejected=set();turns=set();opening=None;pending=None
    for at,kind,tid,value in events:
        if kind=='working':
            opening=(at,tid)
            if pending is not None and (not pending or not tid or pending==tid):rejected.add(opening)
            pending=None
        elif kind=='scope':
            try:
                if _project_path(value)==root:
                    pending=None
                    continue
            except (TypeError,ValueError):pass
            if tid:turns.add(tid)
            if opening and (not tid or not opening[1] or tid==opening[1]):rejected.add(opening)
            else:pending=tid
        elif kind!='plan':opening=None
    return rejected,turns

def _sync_thread(events,now,archived,root):
    start=plan_at=0;turn='';active=False
    plan=();seen=set();spans=[];done=[]
    # Keep only the final explicit plan within each task. A new task without
    # a plan must not replace a previous checkpoint or become its source.
    saved={};by_turn={};starts=set();ambiguous=set()
    def remember():
        if not start:return
        if turn:
            saved.pop(by_turn.get(turn),None)
            by_turn[turn]=start
        if plan:saved[start]=(plan_at,plan)
        else:saved.pop(start,None)
    def stopped(items):
        return tuple((name,'todo' if state=='doing' else state) for name,state in items)
    rejected,foreign=_sync_scopes(events,root)
    redacted=False;limited=bool(rejected or foreign)
    for at,kind,tid,steps in events:
        if kind=='scope':continue
        if at>now:limited=True;continue
        if kind=='working':
            # The directory uses (thread, start) to locate the original
            # prompt. Never offer a return link to two distinct tasks.
            if at in starts and not (active and tid and turn==tid and start==at):
                ambiguous.add(at);limited=True
            starts.add(at)
            if tid in foreign or (at,tid) in rejected:
                active=False
                continue
            if active and (not tid or turn==tid) and at==start:continue
            remember()
            start=at;turn=tid;active=True
            plan=();plan_at=0;seen.clear()
            continue
        if not active:continue
        if at<start or tid and turn and turn!=tid:
            limited=True
            continue
        if tid and not turn:turn=tid
        if kind=='plan':
            if steps is None:redacted=True
            plan=steps or ();plan_at=at if plan else 0
            for name,state in plan:
                if state=='done' and name not in seen:
                    seen.add(name);done.append((at,name))
            continue
        active=False
        if 0<at-start<7*86400000:spans.append((start,at))
        elif at!=start:limited=True
    remember()
    for stamp in ambiguous:saved.pop(stamp,None)
    if archived or not active:plan=stopped(plan)
    history=[]
    for stamp in sorted(saved,reverse=True)[:_sync_max_checkpoints]:
        when,items=saved[stamp]
        history.append((stamp,when,plan if stamp==start else stopped(items)))
    return (start,plan_at,plan),spans,done,limited,redacted,history

def _sync_totals(spans,now):
    # Local midnights rather than fixed 24-hour steps also handle DST.
    from datetime import timedelta
    today=datetime.fromtimestamp(now/1000).replace(hour=0,minute=0,second=0,microsecond=0)
    monday=today-timedelta(days=today.weekday())
    day_start=int(today.timestamp()*1000);week_start=int(monday.timestamp()*1000)
    if not spans:return None,None,None
    day=week=total=last=0
    for start,end in sorted(spans):
        start=max(last,start)
        if end<=start:continue
        day+=max(0,end-max(start,day_start))
        week+=max(0,end-max(start,week_start))
        total+=end-start
        last=end
    return day,week,total

@lru_cache(maxsize=128)
def _sync_segment_scope(part,root):
    # Only the current log has a direct SQLite mapping. An ancestor needs its
    # own matching session directory; absence of evidence is not a match.
    with rows_from(part.path) as stream:
        line=stream.readline(min(_dir_line,part.stop or _dir_line))
    if b'"session_meta"' not in line[:256]:return part.stop is None
    try:
        meta=json.loads(line)['payload']
        if 'subagent' in str(meta.get('source','')).lower():return False
        if 'cwd' not in meta:return part.stop is None
        return _project_path(meta['cwd'])==root
    except (ValueError,KeyError,TypeError,AttributeError,RecursionError):return False

def _sync_files(db,root):
    with closing(sqlite3.connect(db.as_uri()+'?mode=ro',uri=True,timeout=1)) as c:
        cols={row[1] for row in c.execute('PRAGMA table_info(threads)')}
        if 'rollout_path' not in cols:return (),True
        archived='archived' if 'archived' in cols else '0'
        sql=f"""SELECT id,rollout_path,{archived} FROM threads WHERE
            rtrim(replace(cwd,'/','\\'),'\\') COLLATE NOCASE IN (?,?)"""
        if 'source' in cols:sql+=" AND coalesce(source,'') NOT LIKE '%subagent%'"
        if 'updated_at' in cols:sql+=" ORDER BY updated_at DESC,id"
        else:sql+=" ORDER BY id"
        rows=c.execute(sql+' LIMIT ?',(str(root),'\\\\?\\'+str(root),_sync_max_threads+1)).fetchall()
    files=[];limited=len(rows)>_sync_max_threads
    from segments import header
    for tid,path,is_archive in rows[:_sync_max_threads]:
        try:
            if not isinstance(tid,str) or not re.fullmatch(r'[A-Za-z0-9_-]{1,100}',tid):raise ValueError()
            # Reject non-local or outside paths before resolving a possibly
            # stale database entry, even when CODEX_HOME is nested deeply.
            if not isinstance(path,str) or not re.fullmatch(r'(?:\\\\\?\\)?[A-Za-z]:[\\/][^:\x00]+',path):raise ValueError()
            indexed=Path(path.removeprefix('\\\\?\\'))
            if '..' in indexed.parts or not any(indexed.is_relative_to(home/d) for d in ('sessions','archived_sessions')):raise ValueError()
            file=log_file(path)
            st=file.stat()
            owner=header(file,st.st_size,st.st_mtime_ns)[0]
            if owner and owner!=tid:raise ValueError()
            parts=lineage(file,tid)
            for i in reversed(range(len(parts))):
                if not _sync_segment_scope(parts[i],root):
                    parts=parts[i+1:]
                    limited=True
                    break
            stale=bool(is_archive) or file.suffix=='.zst' or indexed.is_relative_to(home/'archived_sessions') or time.time()-st.st_mtime>1800
            # Continuation segments have their own file keys. Only the stable
            # session identifier can open the corresponding conversation.
            if parts:files.append((tid,parts,stale))
        except (OSError,ValueError,TypeError,zstd.ZstdError,RecursionError):
            limited=True
    return tuple(files),limited

@lru_cache(maxsize=2)
def _sync_summary(files,byte_cap,root):
    # Cache at most two sets of normalized aggregates by immutable segment
    # signatures. Appends, truncation and branch changes invalidate the key.
    latest=(0,0,());spans=[];done=set();remaining=[byte_cap];history=[]
    redacted=limited=False
    now=int(time.time()*1000)
    for thread,parts,archived in files:
        if not remaining[0]:
            limited=True
            break
        try:
            rows,partial=_recent_events(parts,_sync_marks,_sync_event,8192,remaining=remaining)
        except (OSError,ValueError,zstd.ZstdError):
            limited=True
            continue
        state,times,steps,incomplete,hidden,points=_sync_thread(rows,now,archived,root)
        if state[:2]>latest[:2]:latest=state
        history.extend((start,at,thread,plan) for start,at,plan in points)
        history.sort(key=lambda point:point[:2],reverse=True)
        del history[_sync_max_checkpoints:]
        spans.extend(times);done.update(steps)
        limited|=partial or incomplete;redacted|=hidden
    return latest,spans,sorted(done,reverse=True)[:_sync_max_events],limited,redacted,history

def _project_sync(db,root):
    files,partial=_sync_files(db,root)
    (_,at,plan),spans,done,limited,redacted,history=_sync_summary(files,_dir_budget,root)
    day,week,total=_sync_totals(spans,int(time.time()*1000))
    def steps(items):return [dict(name=name,state=state) for name,state in items]
    return dict(plan=steps(plan),planAt=at,
        checkpoints=[dict(thread=thread,start=start,at=when,plan=steps(items)) for start,when,thread,items in history],
        todayMs=day,weekMs=week,totalMs=total,
        events=[dict(at=when,kind='done',name=name) for when,name in done],
        limited=limited or partial,redacted=redacted)

def project(db,target,arg):
    action=arg['project']
    if (action not in ('info','log','open','sync') or set(arg)-{'id','project','cwd'}
        or (not target or action!='info') and not arg.get('cwd')):raise ValueError()
    root,mtime=_project_root(db,target,arg.get('cwd'))
    data=dict(cwd=str(root),version='',source='')
    if action=='open':
        # A fixed folder verb, never a command line or an executable path.
        os.startfile(str(root),'explore')
        data['opened']=True
    else:
        data['version'],data['source'],stamp,plugin=_project_manifest(root)
        mtime=max(mtime,stamp)
        if action=='sync':
            data['sync']=_project_sync(db,root)
        if action=='log':
            log,stamp=_project_log(root,data['source'],plugin)
            data.update(log)
            mtime=max(mtime,stamp)
    data['updatedAt']=mtime//1_000_000
    return data

def request(arg):
    target = arg.get('id','')
    if not isinstance(target,str) or not re.fullmatch(r'[A-Za-z0-9_-]{0,100}',target):
        raise ValueError()
    db = max(home.glob('state_*.sqlite'), key=lambda p:p.stat().st_mtime)
    if 'project' in arg:return {'project':project(db,target,arg)}
    if arg.get('handoff') is True:return {'handoff':handoff(db,target)}
    if arg.get('directory') is True:return {'directory':directory(db,target,arg)}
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


# The installed desktop host packages this worker alongside the metrics reader.
# Account operations run in separate, short-lived processes with their own stdin.
# The plugin never parses Codex login files. Only the official client signs in.
class _QuotaProblem(Exception):
    pass


def _quota_id(*parts):
    import hashlib
    return hashlib.sha256(json.dumps(parts, ensure_ascii=False).encode()).hexdigest()[:32]


def _quota_email(value):
    if not isinstance(value, str) or len(value) > 254:
        return ''
    if re.fullmatch(r"[^<>\s@,;:()\x00-\x1f\x7f]+@[\w.-]+\.[a-zA-Z]{2,63}", value) and not re.search(
            r'[\u200b-\u200f\u202a-\u202e\u2066-\u2069*…]', value):
        return value
    return ''


def _cc_provider(display,provider,current,slot=None):
    # A provider display name is public metadata. Never load auth or provider settings.
    display = display.strip() if isinstance(display,str) else ''
    matches = re.findall(r"(?:^|[\s<（(【\[])([\w.!#$%&'+/=?^{}|~-]+@[\w.-]+\.[a-zA-Z]{2,63})(?=$|[\s>）)】\]])",display)
    email = _quota_email(matches[0]) if len(matches)==1 and display.count('@')==1 else ''
    row = dict(key=_quota_id('cc',provider,email.casefold()),email=email,current=current,
               cc=bool(email),ccName=_quota_id('title',display))
    if slot is not None:
        row['slot'] = slot
    return row


def _cc_unpinned(warm):
    """Directly registered CC providers can also be used without a warmup stack."""
    root = Path.home()/'.cc-switch'
    if not (root/'cc-switch.db').is_file():
        return []
    try:
        selected = json.loads((root/'settings.json').read_bytes()).get('currentProviderCodex')
        with closing(warm.cc_database()) as db:
            providers = db.execute("""
                SELECT id,name,is_current,json_extract(meta,'$.authBinding.accountId')
                FROM providers WHERE app_type='codex' AND category='official'
                  AND json_extract(meta,'$.authBinding.authProvider')='codex_oauth'
                  AND json_extract(meta,'$.authBinding.source')='managed_account'
                ORDER BY is_current DESC, id""").fetchall()
        unique = {}
        for ident,title,active,account in providers:
            if not account or account in unique:
                continue
            row = _cc_provider(title,account,bool(active and ident==selected))
            if row['cc']:
                unique[account] = row
        return list(unique.values())
    except (OSError,ValueError,sqlite3.Error):
        return []


def _quota_roster():
    """Prefer verified slot numbers. Never guess a slot for an unbound account."""
    import warm_plan as warm
    if not warm.stack_selected():
        return '', _cc_unpinned(warm)
    try:
        binding = warm.check_stack()
        profile = warm.quota_scope().hex()
        current = warm.current_route()
        with closing(warm.cc_database()) as db:
            rows = db.execute("""
                SELECT DISTINCT p.name, a.name, json_extract(a.meta,'$.authBinding.accountId')
                FROM providers p JOIN providers a
                ON json_extract(p.meta,'$.authBinding.accountId')=json_extract(a.meta,'$.authBinding.accountId')
                WHERE p.app_type='claude' AND p.name GLOB 'Dragon Warm [1234]'
                  AND a.app_type='codex' AND a.category='official'
                  AND json_extract(a.meta,'$.authBinding.authProvider')='codex_oauth'
                  AND json_extract(a.meta,'$.authBinding.source')='managed_account'
                ORDER BY p.name""").fetchall()
        if warm.check_stack() != binding or current != warm.current_route() or len(rows) != 4:
            raise _QuotaProblem('changed')
        items = []
        for i,(name, display, provider) in enumerate(rows,1):
            if name != 'Dragon Warm '+str(i) or not provider:
                raise _QuotaProblem('changed')
            items.append(_cc_provider(display,provider,current==i,i))
        return profile, items
    except (OSError,ValueError,sqlite3.Error,warm.PlanError) as e:
        raise _QuotaProblem('binding') from e


def _quota_cli():
    # Do not run an executable supplied by the page or the current directory.
    import shutil
    import psutil
    base = Path(os.environ['ProgramFiles']) / 'WindowsApps'
    def valid(exe):
        try:
            p = Path(exe).resolve(strict=True)
            root = p.parents[2]
            if (root.parent == base and re.fullmatch(
                    r'OpenAI\.Codex_[\d.]+_(?:x64|arm64)__2p2nqsd0c76g0',root.name,re.I)
                    and p == root/'app/resources/codex.exe' and p.is_file()):
                return p
        except (IndexError,TypeError,ValueError,OSError):
            pass
    for value in (os.getenv('CODEX_APP_RUNTIME_CLI_PATH'),shutil.which('codex.exe')):
        exe = valid(value)
        if exe:
            return exe
    for proc in psutil.process_iter(['name','exe']):
        path = proc.info.get('exe')
        if not path or (proc.info.get('name') or '').lower() != 'codex.exe':
            continue
        exe = valid(path) or valid(Path(path).parent/'resources/codex.exe')
        if exe:
            return exe
    raise _QuotaProblem('client')


def _quota_credits(raw):
    """Only allowlisted summary fields. IDs and texts are not used for display or persisted."""
    info = raw.get('rateLimitResetCredits')
    if not isinstance(info,dict):
        return None
    count = info.get('availableCount')
    if type(count) is not int or not 0 <= count <= 1000000:
        return None
    details = info.get('credits')
    dates, seen = [], set()
    for item in details if isinstance(details,list) else ():
        if not isinstance(item,dict) or item.get('status')!='available' or 'expiresAt' not in item:
            continue
        credit_id = item.get('id')
        if isinstance(credit_id,str):
            if credit_id in seen:
                continue
            seen.add(credit_id)
        expiry = item['expiresAt']
        if expiry is None:
            dates.append(None)
        elif type(expiry) is int and 0<expiry<253402300800:
            dates.append(expiry*1000)
    dates.sort(key=lambda value:(value is None,value))
    return dict(count=count,expires=dates[:min(16,count)],source='codex')


def _cc_credit_day(text,now):
    # CC Switch's localized date omits the year for this year and has no time of day.
    import datetime
    today = datetime.date.fromtimestamp(now/1000)
    try:
        match = re.fullmatch(r'(?:(\d{4})年)?(\d{1,2})月(\d{1,2})日',text)
        if match:
            y,m,d = match.groups()
        else:
            match = re.fullmatch(r'([a-z]{3,4})\.?\s+(\d{1,2})(?:,\s*(\d{4}))?',text,re.I)
            if not match:
                return None
            name,d,y = match.groups()
            m = 'jan feb mar apr may jun jul aug sep oct nov dec'.split().index(name.lower()[:3])+1
        day = datetime.date(int(y or today.year),int(m),int(d))
        return day.isoformat() if day>=today else None
    except ValueError:
        return None


_CC_MORE_RESETS = (r'查看\s*([0-9]{1,6})\s*次(?:重置|重設)各自的到期(?:时间|時間)',
                   r'Show when each of the ([0-9]{1,6}) resets expires')


def _cc_credits(text,now):
    """Only the matched account card's explicit saved-reset label, never a period countdown."""
    matchers = (r'(?:限额|限額)?(?:重置|重設)\s*(?:剩余|剩餘)?\s*([0-9]{1,6})\s*次',
                r'\bresets(?:\s+left)?\s*:?\s*([0-9]{1,6})(?![\w%:./-]|\s*(?:%|h(?:ours?)?\b|m(?:in(?:ute)?s?)?\b|d(?:ays?)?\b))')
    matchers += _CC_MORE_RESETS
    counts = {int(x) for pat in matchers for x in re.findall(pat,text,re.I)}
    if len(counts)!=1:
        return None
    count = counts.pop()
    info = dict(source='cc',count=count,expires=[])
    if not count:
        return info
    # A credit expiry must be on the same detail line as the credit count.
    for line in text.splitlines():
        if not any(re.search(p,line,re.I) for p in matchers):
            continue
        when = re.search(r'最早\s*((?:\d{4}年)?\d{1,2}月\d{1,2}日)\s*到期|'
                         r'\bnext expires\s+([a-z]{3,4}\.?\s+\d{1,2}(?:,\s*\d{4})?)',line,re.I)
        if when:
            day = _cc_credit_day(when[1] or when[2],now)
            if day:
                info['day'] = day
                break
        if re.search(r'不会过期|不會過期|\bno expiry\b',line,re.I):
            info['noExpiry'] = True
    return info


def _quota_bounds(w):
    end = w.get('reset')
    if not end:
        return 0,0
    if w.get('underMinute'):
        return w.get('at') or end-60000,end
    return end,end+w.get('approx',0)*60000


def _quota_reset_settings(saved,profile,slot):
    settings = saved.get('resetOptions') or {}
    return dict(notify=settings.get('notify') is not False, verify=settings.get('verify') is True,
                warm=bool(slot and profile and settings.get('profile')==profile and
                          settings.get('warm') is True))


def _quota_next_check(saved):
    # A rounded CC reset is verified only after the upper bound. An attempt,
    # including a failed one, consumes that poll across all renderer windows.
    anchor = max(saved.get('attempt',0),saved.get('checked',0))
    deadlines = [_quota_bounds(w)[1]+3000 for w in saved.get('windows',[]) if w.get('reset')]
    return min([anchor+1800000]+[t for t in deadlines if t>anchor])


def _quota_recoveries(prior,latest):
    """Compare successive confirmed snapshots of the same account, source and window."""
    if prior.get('source')!=latest.get('source'):
        return []
    at = latest['checked']
    old = {w['minutes']:w for w in prior.get('windows',[])}
    events = []
    for w in latest['windows']:
        minutes = w['minutes']
        before = old.get(minutes)
        if not before or not 0<at-before['at']<=minutes*60000:
            continue
        gain = before['used']-w['used']
        if gain<=0:
            continue
        lo,hi = _quota_bounds(before)
        full = w['used']==0 and before['used']>=1
        # A reset might be global, redeemed by the user, or an allocation change.
        # The usage snapshot cannot identify its issuer. Do not label it as such.
        if full and lo and at<lo-3000:
            kind = 'early'
        elif hi and at>=hi and (not w.get('reset') or _quota_bounds(w)[0]>hi):
            kind = 'period'
        else:
            kind = 'gain'
        events.append(dict(at=at,minutes=minutes,kind=kind,before=round(100-before['used'],2),
                           after=round(100-w['used'],2),source=latest['source']))
    return events


def _quota_can_warm(events,latest,official):
    # A credit arriving, an estimated timer or healthy-looking percentages
    # alone are not evidence that the account is permitted to make requests.
    if not official or official.get('allowed') is not True or latest.get('restricted'):
        return False
    if not any(e['kind'] in ('early','period') and e['minutes']==300 and e['after']==100 for e in events):
        return False
    for snapshot in (latest,official):
        by_minutes = {w['minutes']:w for w in snapshot['windows']}
        if not (by_minutes.get(300,{}).get('used')==0 and by_minutes.get(10080,{}).get('used',100)<100):
            return False
    return True


def _quota_windows(data, now):
    # Never substitute a model-specific allowance for the normal Codex window.
    buckets = data.get('rateLimitsByLimitId')
    snapshot = (buckets.get('codex') if isinstance(buckets,dict) else None) or data.get('rateLimits')
    if not isinstance(snapshot,dict) or snapshot.get('limitId') not in (None,'codex'):
        raise _QuotaProblem('missing')
    windows = {}
    for name in ('primary','secondary'):
        item = snapshot.get(name)
        if not isinstance(item,dict):
            continue
        mins = item.get('windowDurationMins')
        used = item.get('usedPercent')
        reset = item.get('resetsAt')
        if (type(mins) is not int or mins not in (300,10080) or type(used) not in (float,int)
                or not 0 <= used <= 100 or mins in windows):
            continue
        if reset is not None:
            if type(reset) is not int or not now < reset*1000 <= now + mins*60000 + 120000:
                continue
            reset *= 1000
        windows[mins] = dict(minutes=mins,used=used,reset=reset,at=now)
    if not windows:
        raise _QuotaProblem('missing')
    return list(windows.values())


class _QuotaClient:
    """A private stdio connection with no model, chat, reset or workspace-switch actions."""
    def __init__(self, exe, account_home, stop):
        import subprocess, threading, queue
        self.stop = stop
        self.q = queue.Queue()
        self.serial = 0
        self.deadline = time.monotonic()+24
        self.login_id = None
        args = [str(exe),'app-server','--stdio','-c','analytics.enabled=false',
                '-c','check_for_update_on_startup=false']
        keys = {'SYSTEMROOT','WINDIR','COMSPEC','TEMP','TMP','USERPROFILE','APPDATA','LOCALAPPDATA',
                'HOMEDRIVE','HOMEPATH','PROGRAMFILES','PROGRAMFILES(X86)','PROGRAMDATA','PROGRAMW6432',
                'PATH','PATHEXT','USERNAME','HTTP_PROXY','HTTPS_PROXY','ALL_PROXY','NO_PROXY',
                'SSL_CERT_FILE','SSL_CERT_DIR','LANG'}
        env = {k:v for k,v in os.environ.items() if k.upper() in keys}
        if account_home is not None:
            env['CODEX_HOME'] = str(account_home)
            args += ['-c','cli_auth_credentials_store="file"']
        elif os.getenv('CODEX_HOME'):
            env['CODEX_HOME'] = str(home)
        self.p = subprocess.Popen(args, creationflags=subprocess.CREATE_NO_WINDOW, env=env,
            cwd=account_home or os.environ['LOCALAPPDATA'], stdin=subprocess.PIPE,
            stdout=subprocess.PIPE,stderr=subprocess.DEVNULL)
        def consume():
            try:
                for line in self.p.stdout:
                    if len(line)>1048576:
                        break
                    msg = json.loads(line)
                    if 'method' not in msg and 'id' in msg or msg.get('method')=='account/login/completed':
                        self.q.put(msg)
            except (OSError,ValueError):
                pass
            finally:
                self.q.put(None)
        threading.Thread(target=consume, daemon=True).start()

    def close(self):
        if self.login_id:
            try:
                self._write(dict(method='account/login/cancel',id=90,params={'loginId':self.login_id}))
            except (OSError,ValueError):
                pass
        try:
            self.p.stdin.close()
            self.p.wait(timeout=2)
        except Exception:
            self.p.kill()
            self.p.wait(timeout=2)
        self.p.stdout.close()

    def _write(self, obj):
        self.p.stdin.write((json.dumps(obj)+'\n').encode())
        self.p.stdin.flush()

    def _next(self):
        import queue
        while not self.stop.is_set():
            if time.monotonic() >= self.deadline:
                raise _QuotaProblem('timeout')
            try:
                obj = self.q.get(timeout=.2)
            except queue.Empty:
                continue
            if not obj:
                raise _QuotaProblem('client')
            return obj
        raise _QuotaProblem('cancelled')

    def call(self, method, params):
        self.serial += 1
        self._write(dict(id=self.serial,method=method,params=params))
        while True:
            msg = self._next()
            if msg.get('id') != self.serial:
                continue
            if msg.get('error'):
                why = str(msg['error']).lower()
                if re.search(r'\b401\b|unauthorized|not logged in|not authenticated|please log in|sign in again',why):
                    raise _QuotaProblem('expired')
                if re.search(r'\b429\b|too many requests',why):
                    raise _QuotaProblem('throttled')
                raise _QuotaProblem('network')
            return msg.get('result') or {}

    def start(self):
        self.call('initialize',dict(clientInfo=dict(name='xining_dragon',title='Dragon',version='1.0.0'),
                                    capabilities={}))
        self._write(dict(method='initialized',params={}))

    def login(self, opened):
        from urllib.parse import urlsplit, parse_qs
        reply = self.call('account/login/start',dict(type='chatgpt'))
        self.login_id = reply.get('loginId')
        url = reply.get('authUrl','')
        dest = urlsplit(url)
        redirect = parse_qs(dest.query).get('redirect_uri',[])
        if (reply.get('type')!='chatgpt' or not self.login_id or not url.isascii() or len(url)>8192
                or dest.scheme!='https' or dest.netloc not in ('auth.openai.com','chatgpt.com')
                or re.search(r'[\s\\\x00-\x1f\x7f]',url) or len(redirect)!=1
                or not re.fullmatch(r'http://(?:localhost|127\.0\.0\.1):\d{1,5}/auth/callback',redirect[0])):
            raise _QuotaProblem('browser')
        if self.stop.is_set():
            raise _QuotaProblem('cancelled')
        try:
            os.startfile(url,'open')
        except OSError:
            raise _QuotaProblem('browser')
        opened()
        self.deadline = time.monotonic()+300
        while True:
            event = self._next()
            if event.get('method')!='account/login/completed':
                continue
            params = event.get('params') or {}
            if params.get('loginId')!=self.login_id:
                continue
            self.login_id = None
            if not params.get('success'):
                raise _QuotaProblem('cancelled')
            self.deadline = time.monotonic()+24
            return

    def identity(self):
        info = self.call('account/read',{'refreshToken':False})
        account = info.get('account') or {}
        email = _quota_email(account.get('email'))
        if account.get('type')!='chatgpt' or not email:
            raise _QuotaProblem('expired')
        return email, _quota_id('user',email.casefold(),info.get('userId'))

    def query(self, expected, after_login=False):
        email, user = self.identity()
        if expected and email.casefold()!=expected.casefold():
            raise _QuotaProblem('mismatch')
        try:
            raw = self.call('account/rateLimits/read',dict(excludeResetCreditDetails=False))
            checked = int(time.time()*1000)
            if self.identity() != (email,user):
                raise _QuotaProblem('changed')
            credits = _quota_credits(raw)
            try:
                windows = _quota_windows(raw,checked)
            except _QuotaProblem:
                if not credits:
                    raise
                windows = []
            allowed = raw.get('ordinaryUsageAllowed')
            return dict(email=email,user=user,source='codex',identity=_quota_id('scope',user,raw.get('accountId')),
                        checked=checked,windows=windows,resetCredits=credits,
                        allowed=allowed is True,restricted=allowed is False)
        except _QuotaProblem as exc:
            # A verified sign-in can outlive a transient failure of the usage service.
            if after_login and str(exc) in ('timeout','network','throttled','missing'):
                return dict(email=email,user=user,issue=str(exc))
            raise


class _QuotaStore:
    """Only Windows-protected app metadata and disposable, isolated Codex homes live here."""
    def __init__(self, data_dir):
        self.root = Path(data_dir)/'quota-accounts-v1'
        self.index = self.root/'accounts.dat'
        self.validate_root()

    def validate_root(self):
        if (not self.root.is_absolute() or self.root.resolve().parent!=self.root.parent.resolve()
                or self.root.exists() and (not self.root.is_dir() or self.reparse(self.root))
                or self.index.exists() and self.reparse(self.index)):
            raise _QuotaProblem('storage')

    @staticmethod
    def reparse(path):
        return bool(getattr(path.lstat(),'st_file_attributes',0) & stat.FILE_ATTRIBUTE_REPARSE_POINT)

    def read(self):
        import win32crypt
        if not self.index.exists():
            return {'version':1,'generation':0,'hidden':[],'entries':{}}
        if self.index.stat().st_size > 512*1024:
            raise _QuotaProblem('storage')
        data = json.loads(win32crypt.CryptUnprotectData(self.index.read_bytes(),None,None,None,1)[1])
        if (data.get('version')!=1 or type(data.get('generation')) is not int or
                not isinstance(data.get('entries'),dict) or not isinstance(data.get('hidden'),list)):
            raise _QuotaProblem('storage')
        return data

    def save(self, data):
        import tempfile,win32crypt
        self.validate_root()
        data['generation'] += 1
        content = win32crypt.CryptProtectData(json.dumps(data,allow_nan=False,separators=(',',':')).encode(),None,None,None,None,1)
        if len(content)>512*1024:
            raise _QuotaProblem('storage')
        with tempfile.NamedTemporaryFile(dir=self.root,delete=False) as f:
            tmp = Path(f.name)
            f.write(content)
            f.flush()
            os.fsync(f.fileno())
        try:
            os.replace(tmp,self.index)
        finally:
            tmp.unlink(missing_ok=True)

    def lock(self):
        import msvcrt
        self.validate_root()
        self.root.mkdir(exist_ok=True,parents=True)
        f = (self.root/'write.lock').open('a+b')
        f.seek(0)
        try:
            msvcrt.locking(f.fileno(),msvcrt.LK_NBLCK,1)
        except OSError:
            f.close()
            raise _QuotaProblem('busy')
        return f

    def session(self, identifier, create=False):
        if not re.fullmatch(r'[a-f0-9]{32}',identifier or ''):
            raise _QuotaProblem('storage')
        self.validate_root()
        folder = self.root/('login-'+identifier)
        if create:
            folder.mkdir()
            (folder/'.dragon-owned').write_text(identifier,encoding='ascii')
        if (not folder.is_dir() or self.reparse(folder) or folder.resolve().parent!=self.root.resolve()
                or folder.resolve()==home.resolve() or folder.resolve() in home.resolve().parents
                or not (folder/'.dragon-owned').is_file() or self.reparse(folder/'.dragon-owned')
                or (folder/'.dragon-owned').read_bytes()!=identifier.encode()):
            raise _QuotaProblem('storage')
        return folder

    def destroy(self, identifier):
        import shutil
        folder = self.session(identifier)
        # Only the exact UUID home created by this account center, never a CC
        # Switch folder, the active user's home or a path supplied by the page.
        try:
            shutil.rmtree(folder)
        except OSError:
            # A browser callback may briefly keep a file open on Windows.
            # Preserve the ownership proof needed to resume a partial cleanup.
            if folder.is_dir() and not self.reparse(folder) and folder.resolve().parent==self.root.resolve():
                marker = folder/'.dragon-owned'
                if not marker.exists():
                    with marker.open('x',encoding='ascii') as stream:
                        stream.write(identifier)
            raise

    def retire(self, data, uid):
        if not re.fullmatch(r'[a-f0-9]{32}',uid or ''):
            raise _QuotaProblem('storage')
        if (self.root/('login-'+uid)).exists():
            self.session(uid)
            data.setdefault('retired',[]).append(uid)

    def clean_retired(self, data):
        # Record retirements in the same atomic index commit as the edit.
        # If a process still holds a file, retry on the next explicit operation.
        live = {v.get('session') for v in data['entries'].values()}
        pending = []
        for uid in data.get('retired',[]):
            if uid in live or not re.fullmatch(r'[a-f0-9]{32}',uid):
                raise _QuotaProblem('storage')
            try:
                if (self.root/('login-'+uid)).exists():
                    self.destroy(uid)
            except (OSError,_QuotaProblem):
                pending.append(uid)
        data['retired'] = pending
        return bool(pending)

    def view(self, data):
        detached = False
        try:
            profile, routes = _quota_roster()
        except _QuotaProblem as exc:
            if str(exc)!='binding':
                raise
            # Unverified CC slots must not label an independent account's usage.
            import warm_plan as warm
            profile, routes, detached = '', _cc_unpinned(warm), True
        if not any(row['current'] for row in routes):
            routes = [dict(key=_quota_id('default'),email='',current=True),*routes]
        keyset = {a['key'] for a in routes}
        members = [(a['key'],a.get('slot'),a['current'],a.get('ccName')) for a in routes]
        revision = _quota_id(profile,members,detached,data['generation'])
        rows = []
        for route in routes:
            key = route['key']
            row = dict(route,base=True,hidden=key in data['hidden'])
            prior = data['entries'].get(key,{})
            if not row['email']:
                row['email'] = prior.get('email','')
            rows.append(row)
        for key,item in data['entries'].items():
            if key not in keyset and item.get('session'):
                rows.append(dict(key=key,email=item['email'],base=False,current=False,hidden=False))
        for row in rows:
            saved = data['entries'].get(row['key'],{})
            row['linked'] = bool(saved.get('session'))
            row['resetOptions'] = _quota_reset_settings(saved,profile,row.get('slot'))
            if (row['resetOptions']['verify'] and not row['hidden']
                    and (row.get('cc') or row['current'] or row['linked'])):
                row['nextCheck'] = _quota_next_check(saved)
            for name in ('checked','windows','issue','restricted','source','resetCredits','resetLog','allowed'):
                if name=='issue' and not row['current'] and not row['linked'] and not row.get('cc'):
                    continue
                if name in saved:
                    row[name] = saved[name]
        return dict(state='ready',profile=profile,revision=revision,rows=rows,detached=detached)


# The stock CC Switch desktop client owns its session. Use only its public
# Windows accessibility controls on refresh or an opted-in check. No webview debugging,
# credentials, simulated input, foreground activation or provider switching.
class _CCDesktop:
    BUTTON, PROGRESS, TEXT, GROUP, DOCUMENT = 50000, 50012, 50020, 50026, 50030

    def __init__(self):
        import psutil, win32gui, win32process
        from comtypes import client
        self.dll = client.GetModule(str(Path(os.environ['SystemRoot'])/'System32/UIAutomationCore.dll'))
        self.api = client.CreateObject(self.dll.CUIAutomation,interface=self.dll.IUIAutomation)
        self.gui, self.proc = win32gui, win32process
        exe = Path(os.environ['LOCALAPPDATA'])/'Programs/CC Switch/cc-switch.exe'
        def find(window, found):
            if win32gui.GetWindowText(window)!='CC Switch':
                return
            pid = win32process.GetWindowThreadProcessId(window)[1]
            try:
                if Path(psutil.Process(pid).exe())==exe:
                    found.append((window,pid))
            except psutil.Error:
                pass
        found = []
        win32gui.EnumWindows(find,found)
        if len(found)!=1:
            raise _QuotaProblem('ccClosed')
        self.window,self.pid = found[0]
        self.root = self.api.ElementFromHandle(self.window)
        self.request = self.api.CreateCacheRequest()
        for prop in (30003,30005,30010,30011,30013,30102):
            self.request.AddProperty(prop)
        self.condition = None
        for kind in (self.BUTTON,self.PROGRESS,self.TEXT,self.GROUP,self.DOCUMENT):
            condition = self.api.CreatePropertyCondition(30003,kind)
            self.condition = condition if self.condition is None else self.api.CreateOrCondition(self.condition,condition)

    def verify(self):
        if not self.gui.IsWindow(self.window) or self.proc.GetWindowThreadProcessId(self.window)[1]!=self.pid:
            raise _QuotaProblem('ccClosed')

    def scan(self):
        self.verify()
        batch = self.root.FindAllBuildCache(self.dll.TreeScope_Descendants,self.condition,self.request)
        if batch.Length>3500:
            raise _QuotaProblem('ccPage')
        for index in range(batch.Length):
            node = batch.GetElement(index)
            yield _CCControl(node.CachedControlType,(node.CachedName or '').strip(),
                             (node.CachedHelpText or '').strip(),node.CachedAutomationId or '',
                             node.CachedAriaProperties or '',bool(node.CachedIsEnabled),node)

    def invoke(self, button):
        self.verify()
        node = button.node
        if (button.kind!=self.BUTTON or not _cc_action(button) or node.CurrentControlType!=self.BUTTON
                or node.CurrentName.strip()!=button.name or not node.CurrentIsEnabled
                or _cc_again(button.help) and not _cc_again(node.CurrentHelpText or '')):
            raise _QuotaProblem('ccChanged')
        pattern = node.GetCurrentPattern(self.dll.UIA_InvokePatternId)
        if not pattern:
            raise _QuotaProblem('ccPage')
        pattern.QueryInterface(self.dll.IUIAutomationInvokePattern).Invoke()


class _CCControl:
    __slots__ = ('kind','name','help','aid','aria','enabled','node')

    def __init__(self,kind,name,help='',aid='',aria='',enabled=True,node=None):
        self.kind,self.name,self.help,self.aid = kind,name,help,aid
        self.aria,self.enabled,self.node = aria,enabled,node

    @property
    def busy(self):
        return not self.enabled or bool(re.search(r'(?:^|;)(?:busy|disabled)=true(?:;|$)',self.aria,re.I))

    @property
    def selected(self):
        return bool(re.search(r'(?:^|;)current=(?:page|true)(?:;|$)',self.aria,re.I))


# CC Switch 4.0.56 uses the Windows accessibility Name for visible quota
# labels, HelpText for refresh age and AriaProperties for the in-flight flag.
_CC_AGAIN = ('点击重新查询','點擊重新查詢','Click to check again')
_CC_NOW = ('刚刚','剛剛','just now')
_CC_AUTH = ('授权中心','授權中心','Accounts')
_CC_PERIOD = r'(?:5\s*小[时時]|5[- ]hour|每[周週]|weekly)'
_CC_BADGE = re.compile(
    r'(?P<period>'+_CC_PERIOD+r')\s*[:：]?\s*'
    r'(?:(?P<empty>已用完|used up)|(?P<cn>剩余|剩餘|已用)\s*(?P<value>\d{1,3})\s*%'
    r'|(?P<number>\d{1,3})\s*%\s*(?P<mode>left|used)\b)',re.I)
_CC_CLOCK = re.compile(r'(?<!\w)(?:(\d{1,2})d(\d{1,2})h|(\d{1,2})h(\d{1,2})m|(\d{1,2})m)(?![a-z0-9])',re.I)


def _cc_login(name):
    for pattern in (r'刷新 (.+) 的额度',r'重新整理 (.+) 的額度',r'Refresh quota for (.+)'):
        match = re.fullmatch(pattern,name,re.I)
        if match:
            return _quota_email(match[1]).casefold()
    return ''


def _cc_again(help_text):
    return any(help_text.rstrip().endswith(label) for label in _CC_AGAIN)


def _cc_action(control):
    return bool(_cc_login(control.name) or _cc_again(control.help))


def _cc_period(label):
    return 300 if label.startswith('5') else 10080


def _cc_windows(text, hints, now):
    """Convert only explicitly labelled percentages, never a pace or credit count."""
    found = {}
    for m in _CC_BADGE.finditer(text):
        minutes = _cc_period(m['period'])
        value = int(m['value'] or m['number'] or '0')
        if minutes in found or value>100:
            return []
        used = value if (m['cn'] or m['mode'] or '').lower() in ('已用','used') else 100-value
        found[minutes] = dict(minutes=minutes,used=used,reset=None,at=now)
    for line in hints:
        label = re.match(_CC_PERIOD,line.strip(),re.I)
        clock = _CC_CLOCK.search(line)
        if not label or not clock:
            continue
        minutes = _cc_period(label.group())
        if minutes not in found:
            continue
        days,dh,hours,hm,mins = [int(v or 0) for v in clock.groups()]
        span = days*1440+(dh+hours)*60+hm+mins
        grain = 60 if days else 1
        if dh>23 or hm>59 or mins>59 or span>minutes or found[minutes]['reset'] is not None:
            return []
        # The UI truncates the countdown, so retain the granularity instead of
        # fabricating an exact timestamp. A displayed 0m expires within a minute.
        found[minutes].update(reset=now+max(1,span)*60000,approx=grain,underMinute=span==0)
    return list(found.values())


def _cc_rows(controls, targets):
    """Join by a unique account name, never by on-screen order."""
    now = int(time.time()*1000)
    by_email = {}
    for row in targets:
        email = row['email'].casefold()
        if email:
            by_email[email] = row if email not in by_email else None
    out,seen = {},set()
    def accept(row,button,kind,windows,fresh,credit_text):
        key = row['key']
        if key in seen:
            out.pop(key,None)
            return
        seen.add(key)
        out[key] = dict(slot=row.get('slot'),kind=kind,button=button,windows=windows,fresh=fresh,
                        resetCredits=_cc_credits(credit_text,now))
    pages = [node.name for node in controls if node.kind==_CCDesktop.BUTTON and node.selected]
    if len(pages)!=1:
        return {}
    page = pages[0].split(' · ',1)[0]
    if page=='Codex':
        # The user's main Codex page can remain in the background, minimized.
        # Only a heading matching a registered provider may own a refresh button.
        header = None
        titles = {r.get('ccName'):r for r in by_email.values() if r and r.get('ccName')}
        for node in controls:
            if node.kind==_CCDesktop.TEXT and 'level=' in node.aria:
                header = titles.get(_quota_id('title',node.name))
            if not header or node.kind!=_CCDesktop.BUTTON:
                continue
            if not _cc_again(node.help):
                if any(ch in node.name for ch in ('@','更多操作','More actions')):
                    header = None
                continue
            if '@' not in node.name:
                hints = node.help.splitlines()
                windows = _cc_windows(node.name,hints,now)
                fresh = any(s in node.help.casefold() for s in _CC_NOW)
                accept(header,node,'card',windows,fresh,node.name+'\n'+node.help)
            header = None
    elif page in _CC_AUTH:
        # Only the ChatGPT group. The global "refresh all" also contacts other
        # services and must never be used for this feature.
        start = next((i for i,c in enumerate(controls) if c.kind==_CCDesktop.GROUP and c.name=='ChatGPT'),None)
        if start is None:
            return {}
        group = controls[start+1:]
        if not any(n.aid=='auth-add-chatgpt' for n in group):
            return {}
        active,meters,hints,fresh,labels = None,[],[],False,[]
        for node in group:
            if node.aid.startswith('auth-add-') and node.aid!='auth-add-chatgpt':
                break
            if node.kind==_CCDesktop.TEXT and _quota_email(node.name):
                active = by_email.get(node.name.casefold())
                meters,hints,fresh,labels = [],[],False,[]
            if not active:
                continue
            if node.kind in (_CCDesktop.TEXT,_CCDesktop.GROUP,_CCDesktop.PROGRESS):
                labels.extend((node.name,node.help))
            # The multi-reset disclosure is labelled separately. It is read only.
            if node.kind==_CCDesktop.BUTTON and any(re.fullmatch(p,node.name,re.I) for p in _CC_MORE_RESETS):
                labels.append(node.name)
            if node.kind==_CCDesktop.GROUP and node.help:
                hints.append(node.help)
            if node.kind==_CCDesktop.PROGRESS:
                meters.append(node.name)
            if node.kind==_CCDesktop.TEXT and node.name.casefold() in _CC_NOW:
                fresh = True
            if node.kind==_CCDesktop.BUTTON and _cc_login(node.name):
                if active['email'].casefold()==_cc_login(node.name):
                    accept(active,node,'account',_cc_windows('\n'.join(meters),hints,now),fresh,'\n'.join(labels))
                active = None
    return out


def _cc_query(desktop, targets, stop):
    """One explicit per-account refresh. Do not pass off an old snapshot as live."""
    deadline = time.monotonic()+21
    opening = time.monotonic()+2.5
    waiting = {a['key']:a for a in targets}
    sent, started = {}, set()
    while waiting:
        if stop.is_set():
            raise _QuotaProblem('cancelled')
        if time.monotonic()>=deadline:
            break
        rows = _cc_rows(list(desktop.scan()),targets)
        for key,route in list(waiting.items()):
            item = rows.get(key)
            if not item:
                if time.monotonic()<opening and key not in sent:
                    continue
                del waiting[key]
                yield route,{'issue':'ccChanged' if key in sent else 'ccPage'}
                continue
            button = item['button']
            if key not in sent:
                if button.busy:
                    continue
                try:
                    desktop.invoke(button)
                except Exception:
                    del waiting[key]
                    yield route,{'issue':'ccChanged'}
                    continue
                sent[key] = (item['kind'],item['fresh'],time.monotonic())
                continue
            kind,was_fresh,at = sent[key]
            if item['kind']!=kind:
                del waiting[key]
                yield route,{'issue':'ccChanged'}
                continue
            if button.busy:
                started.add(key)
                continue
            if key not in started and not (item['fresh'] and not was_fresh):
                if time.monotonic()-at<2:
                    continue
                del waiting[key]
                yield route,{'issue':'ccUnconfirmed'}
                continue
            if item['fresh'] and item['windows']:
                del waiting[key]
                yield route,dict(email=route['email'],source='cc',windows=item['windows'],
                                 checked=item['windows'][0]['at'],restricted=False,resetCredits=item['resetCredits'])
            elif time.monotonic()-at>1:
                del waiting[key]
                yield route,{'issue':'ccUnavailable'}
        if waiting:
            stop.wait(.06 if sent else .16)
    for route in waiting.values():
        yield route,{'issue':'timeout'}


def _cc_read(targets,stop):
    waiting = {row['key']:row for row in targets}
    try:
        desktop = _CCDesktop()
        for row,result in _cc_query(desktop,targets,stop):
            waiting.pop(row['key'],None)
            yield row,result
        return
    except _QuotaProblem as exc:
        issue = str(exc)
    except ImportError:
        issue = 'ccRuntime'
    except Exception:
        issue = 'ccPage'
    for row in waiting.values():
        yield row,{'issue':issue}


class _QuotaDirectory:
    MAX_LOGINS = 12

    def __init__(self, store, stop, report=lambda phase:None):
        self.store = store
        self.stop = stop
        self.report = report

    def _persist(self, data, revision):
        if self.stop.is_set():
            raise _QuotaProblem('cancelled')
        if self.store.view(self.store.read())['revision']!=revision:
            raise _QuotaProblem('changed')
        self.store.save(data)

    @staticmethod
    def _validate_identity(prior, latest):
        for field in ('user','identity'):
            if prior.get(field) and latest.get(field) and prior[field]!=latest[field]:
                raise _QuotaProblem('mismatch')

    def _fetch(self, exe, row, prior):
        try:
            selected = row['current']
            profile = None if selected else self.store.session(prior['session'])
            expected = row['email'] if row.get('slot') or row.get('cc') or not selected else ''
            if row.get('slot') and not expected:
                raise _QuotaProblem('mismatch')
            with closing(_QuotaClient(exe,profile,self.stop)) as client:
                client.start()
                latest = client.query(expected)
            if expected:
                self._validate_identity(prior,latest)
            return latest
        except _QuotaProblem as e:
            return {'issue':str(e)}
        except (OSError,ValueError,KeyError):
            return {'issue':'client'}

    def _refresh(self, data, view, op='refresh', target=None, details=False):
        from concurrent.futures import ThreadPoolExecutor, as_completed
        now = int(time.time()*1000)
        shown = [a for a in view['rows'] if not a['hidden']]
        if op=='refreshOne':
            if not target or target['hidden']:
                raise _QuotaProblem('changed')
            shown = [target]
        elif op=='retry':
            shown = [a for a in shown if a.get('issue')]
        elif op=='verify':
            shown = [a for a in shown if a.get('nextCheck') is not None and a['nextCheck']<=now]
        work = [a for a in shown if a.get('cc') or a['current'] or a['linked']]
        counts = dict(updated=0,failed=0,unlinked=len(shown)-len(work),ccUpdated=0)
        if not work:
            return counts
        completed, recovered = [], []
        def finish(row,result,official=None):
            record = data['entries'].setdefault(row['key'],{})
            if 'issue' in result:
                counts['failed']+=1
                if result['issue'].startswith('cc'):
                    counts.setdefault('ccIssue',result['issue'])
                record['issue'] = result['issue']
            else:
                counts['updated']+=1
                if result.get('source')=='cc':
                    counts['ccUpdated']+=1
                    # CC Switch remains authoritative for the displayed windows.
                    # A separately verified official read can add exact credit dates.
                    result['allowed'] = False
                    if official and not official.get('issue'):
                        result.update({k:official[k] for k in ('user','identity','allowed') if k in official})
                        if official.get('resetCredits') is not None:
                            result['resetCredits'] = official['resetCredits']
                        result['restricted'] = bool(official.get('restricted'))
                else:
                    official = result
                # A stand-alone current login has a fixed row key. A different
                # identity must never inherit the old history or background consent.
                if any(record.get(k) and result.get(k) and record[k]!=result[k] for k in ('user','identity')):
                    record.clear()
                events = _quota_recoveries(record,result)
                previous = record.get('resetCredits') or {}
                current = result.get('resetCredits') or {}
                old_count,new_count = previous.get('count'),current.get('count')
                if (old_count is not None and new_count is not None and new_count>old_count
                        and previous.get('source')==current.get('source')):
                    events.insert(0,dict(kind='grant',at=result['checked'],before=old_count,after=new_count))
                saved = [e for e in record.get('resetLog',[]) if e['at']>=now-30*86400000]
                record['resetLog'] = (events+saved)[:8]
                if (not record.get('issue') and row.get('slot') and row['resetOptions']['warm'] and
                        _quota_can_warm(events,result,official)):
                    recovered.append(row)
                record.pop('issue',None)
                record.pop('resetCredits',None)
                record.update(result)
                # No identity metadata, credit IDs or credentials in partial results.
                if row['email'].casefold()==result['email'].casefold():
                    completed.append(dict(key=row['key'],windows=result['windows'],source=result['source'],
                                          checked=result['checked'],restricted=result['restricted'],
                                          resetCredits=result.get('resetCredits')))
            record['attempt'] = int(time.time()*1000)
            self.report(dict(phase='reading',done=counts['updated']+counts['failed'],total=len(work),
                             revision=view['revision'],completed=completed[:]))

        # Never select a look-alike card just because a retry targets fewer accounts.
        emails = [r['email'].casefold() for r in view['rows'] if r.get('cc')]
        managed, jobs, supplements, exe = [], {}, {}, None
        with ThreadPoolExecutor(max_workers=4) as pool:
            def direct(row):
                nonlocal exe
                try:
                    exe = exe or _quota_cli()
                except _QuotaProblem as exc:
                    return pool.submit(dict,issue=str(exc))
                prior = data['entries'].get(row['key'],{})
                return pool.submit(self._fetch,exe,row,prior)
            for row in work:
                if not row.get('cc'):
                    jobs[direct(row)] = (row,None)
                elif emails.count(row['email'].casefold())!=1:
                    finish(row,dict(issue='mismatch'))
                else:
                    managed.append(row)
                    if (details or row['resetOptions']['warm']) and (row['current'] or row['linked']):
                        supplements[row['key']] = direct(row)
            if managed:
                for row,result in _cc_read(managed,self.stop):
                    task = supplements.get(row['key'])
                    if task is None and 'issue' in result and (row['current'] or row['linked']) and not self.stop.is_set():
                        task = direct(row)
                    if task is None:
                        finish(row,result)
                    else:
                        jobs[task] = (row,result)
            for task in as_completed(jobs):
                row,cc = jobs[task]
                official = task.result()
                if cc and 'issue' not in cc:
                    finish(row,cc,official)
                else:
                    finish(row,official)
        # Commit evidence before a possible model submission. Only this transition
        # authorizes a warmup. A crash, a remount or a retry cannot replay it.
        self._persist(data,view['revision'])
        if recovered and not self.stop.is_set():
            self.report(dict(phase='warming',total=len(recovered)))
            counts['warmResult'] = self._warm(view,recovered,automatic=True)
        return counts

    def _warm(self, view, rows, automatic=False):
        import warm_plan as warm
        profile = view.get('profile')
        if not profile or view.get('detached') or not rows or not warm.stack_selected():
            return dict(state='binding',sent=0)
        slots = [r.get('slot') for r in rows]
        if (any(type(v) is not int or v not in (1,2,3,4) for v in slots)
                or len(set(slots))!=len(slots) or any(not row.get('email') for row in rows)):
            return dict(state='binding',sent=0)
        current = self.store.view(self.store.read())
        active = {r['key']:r for r in current['rows'] if not r['hidden']}
        if profile!=current['profile'] or any(active.get(r['key'],{}).get('slot')!=r['slot'] for r in rows):
            return dict(state='binding',sent=0)
        if automatic and any(not active[r['key']]['resetOptions']['warm'] or
                             not 0<=int(time.time()*1000)-active[r['key']].get('checked',0)<120000 for r in rows):
            return dict(state='skipped',sent=0)
        return warm.stack_execute(False,origin='recovery' if automatic else 'manual',
                                  selected=tuple(slots),expected_profile=profile)

    def _settings(self,data,view,row,settings):
        if (not isinstance(settings,dict) or set(settings)!={'notify','verify','warm'}
                or any(type(v) is not bool for v in settings.values())):
            raise _QuotaProblem('invalid')
        if settings['verify'] and not (row.get('cc') or row['linked'] or row['current']):
            raise _QuotaProblem('unlinked')
        if settings['warm'] and (not row.get('slot') or not view['profile'] or view['detached']
                                 or not (row['current'] or row['linked'])):
            raise _QuotaProblem('binding')
        record = data['entries'].setdefault(row['key'],{})
        record['resetOptions'] = dict(settings,profile=view['profile'] if settings['warm'] else '')
        if settings['verify'] and not row['resetOptions']['verify']:
            record['attempt'] = int(time.time()*1000)
        self._persist(data,view['revision'])

    def _add(self, data, view, target):
        import uuid
        if target and target['current']:
            raise _QuotaProblem('current')
        if target and not target['email']:
            raise _QuotaProblem('mismatch')
        exe = _quota_cli()
        uid = uuid.uuid4().hex
        path = self.store.session(uid,True)
        saved = False
        try:
            with closing(_QuotaClient(exe,path,self.stop)) as client:
                client.start()
                client.login(lambda:self.report(dict(phase='browser')))
                self.report(dict(phase='checking'))
                result = client.query(target['email'] if target else '',after_login=True)
            matches = [row for row in view['rows'] if row['email'].casefold()==result['email'].casefold()]
            if len(matches)>1 or target and (not matches or matches[0]['key']!=target['key']):
                raise _QuotaProblem('mismatch')
            original = matches[0] if matches else None
            if original and original['current']:
                raise _QuotaProblem('current')
            if original and original['linked'] and not target:
                raise _QuotaProblem('duplicate')
            key = original['key'] if original else _quota_id('extra',uid)
            old = data['entries'].get(key,{})
            self._validate_identity(old,result)
            if not old.get('session') and sum(bool(a.get('session')) for a in data['entries'].values())>=self.MAX_LOGINS:
                raise _QuotaProblem('limit')
            if old.get('session'):
                self.store.retire(data,old['session'])
            if result.get('issue'):
                result = {**old,**result}
            for field in ('resetOptions','resetLog'):
                if field in old:
                    result[field] = old[field]
            data['entries'][key] = dict(result,session=uid)
            data['hidden'] = [v for v in data['hidden'] if v!=key]
            self._persist(data,view['revision'])
            saved = True
            return dict(added=key,pending=bool(result.get('issue')))
        finally:
            if not saved:
                self.store.destroy(uid)

    def request(self, args):
        op = args.get('op')
        if op=='status':
            return self.store.view(self.store.read())
        if op not in ('login','refresh','refreshOne','retry','verify','warmOne','resetPrefs','remove','restore'):
            raise _QuotaProblem('invalid')
        if op in ('refresh','retry','verify') and args.get('key'):
            raise _QuotaProblem('invalid')
        with self.store.lock():
            data = self.store.read()
            view = self.store.view(data)
            if view['revision']!=args.get('revision'):
                raise _QuotaProblem('changed')
            key = args.get('key','')
            row = next((x for x in view['rows'] if x['key']==key),None)
            if key and not row:
                raise _QuotaProblem('changed')
            self.store.clean_retired(data)
            detail = {}
            if op in ('refresh','refreshOne','retry','verify'):
                detail = self._refresh(data,view,op,row,op!='refresh' or args.get('resetDetails') is True)
            elif op in ('warmOne','resetPrefs'):
                if not row or row['hidden']:
                    raise _QuotaProblem('changed')
                if op=='warmOne':
                    detail['warmResult'] = self._warm(view,[row])
                else:
                    self._settings(data,view,row,args.get('options'))
            elif op=='login':
                detail = self._add(data,view,row)
            elif op in ('remove','restore'):
                if not row or row['hidden']!=(op=='restore'):
                    raise _QuotaProblem('changed')
                if op=='remove':
                    prior = data['entries'].pop(key,{})
                    if row['base']:
                        data['hidden'].append(key)
                    if prior.get('session'):
                        self.store.retire(data,prior['session'])
                else:
                    data['hidden'].remove(key)
                self._persist(data,view['revision'])
            return dict(self.store.view(data),cleanupPending=self.store.clean_retired(data),**detail)


def _quota_main(folder):
    import threading
    stop = threading.Event()
    stream = sys.stdin.buffer.raw
    def status(part):
        print(json.dumps(dict(progress=part)),flush=True)
    try:
        args = json.loads(stream.readline(2048))
        if args.get('op')=='login':
            def cancel():
                try:
                    stream.readline(32)
                finally:
                    stop.set()
            threading.Thread(target=cancel,daemon=True).start()
        directory = _QuotaDirectory(_QuotaStore(folder),stop,status)
        result = directory.request(args)
        for row in result.get('rows',[]):
            row.pop('ccName',None)
    except _QuotaProblem as e:
        result = dict(state=str(e))
    except Exception:
        result = dict(state='storage')
    print(json.dumps(result,allow_nan=False,separators=(',',':')),flush=True)


if __name__ == '__main__' and len(sys.argv)==3 and sys.argv[1]=='--quota-center':
    _quota_main(sys.argv[2])
elif __name__ == '__main__':
    for line in sys.stdin.buffer:
        try:
            response = request(json.loads(line))
            print(json.dumps(response,allow_nan=False,separators=(',',':')),flush=True)
        except Exception as exc:
            print(json.dumps({'error':type(exc).__name__}),flush=True)
