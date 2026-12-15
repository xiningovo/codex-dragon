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

def request(arg):
    target = arg.get('id','')
    if not isinstance(target,str) or not re.fullmatch(r'[A-Za-z0-9_-]{0,100}',target):
        raise ValueError()
    db = max(home.glob('state_*.sqlite'), key=lambda p:p.stat().st_mtime)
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
