"""Compute a finished turn from local counters. Quotas are account observations, not a bill."""
from contextlib import closing
from datetime import datetime
from functools import lru_cache
import json
import sqlite3
from metrics import log_file,rows_from,zstd
from segments import header,inherited

def records(path,include_baseline=False):
    if include_baseline:
        st=path.stat()
        include_baseline=bool(header(path,st.st_size,st.st_mtime_ns)[2])
    with rows_from(path) as stream:
        for line in stream:
            h=line[:256]
            if b'"event_msg"' not in h or not any(x in h for x in (b'"token_count"',b'"task_started"',b'"task_complete"')):
                continue
            try:
                e=json.loads(line)
                if e.get('type')!='event_msg':continue
                p=e['payload']
                when=int(datetime.fromisoformat(e['timestamp']).timestamp()*1000)
                kind=p['type']
                if kind=='token_count':
                    total=((p.get('info') or {}).get('total_token_usage') or {}).get('total_tokens')
                    rate=p.get('rate_limits') or {}
                    values={}
                    if rate.get('limit_id') in (None,'codex'):
                        for k in ('primary','secondary'):
                            item=rate.get(k) or {}
                            window,used,reset=(item.get(key) for key in ('window_minutes','used_percent','resets_at'))
                            if window in (300,10080) and isinstance(used,(int,float)) and 0<=used<=100:
                                values[window]=(when,used,reset)
                    if include_baseline and total:
                        yield when,'inherited',inherited(p['info'])[0],{}
                        include_baseline=False
                    yield when,kind,total,values
                elif kind in ('task_started','task_complete'):
                    yield when,kind,None,None
            except (KeyError,ValueError,TypeError,AttributeError,OverflowError):
                continue

def delta(before,first,last):
    if not last:return ['missing',None]
    base=before or first
    if not base or base[0]>=last[0]:return ['missing',None]
    a,b=base[2],last[2]
    if not isinstance(a,(int,float)) or not isinstance(b,(int,float)):
        return ['missing',None]
    if a*1000<=last[0] or abs(a-b)>60 or last[1]<base[1]:
        return ['reset',None]
    return ['observed' if before else 'partial',round(last[1]-base[1],3)]

@lru_cache(maxsize=48)
def recap(db,path,end):
    current=baseline=started=None
    prior={};observed={};first={};last={}
    sample=False
    for ts,kind,total,values in records(path,True):
        if kind=='task_complete' and ts==end:break
        if ts>end:return None
        if kind=='task_started':
            started=ts;baseline=current or 0;prior=observed.copy()
            sample=False;first={};last={}
        elif kind=='inherited':
            current=baseline=total
        elif kind=='token_count':
            if isinstance(total,int) and total>=0:
                current=total;sample=True
            for minutes,row in values.items():
                first.setdefault(minutes,row)
                observed[minutes]=last[minutes]=row
    else:return None
    if started is None:return None
    tokens=current-baseline if sample and current is not None and current>=baseline else None
    # Check other locally active threads for a newer pre-turn observation and overlapping usage.
    # Never add their token counts to this turn.
    concurrent=False
    with closing(sqlite3.connect(db.as_uri()+'?mode=ro',uri=True,timeout=1)) as c:
        candidates=c.execute('SELECT rollout_path FROM threads WHERE updated_at>=? AND tokens_used>0 ORDER BY updated_at DESC LIMIT 33',
                             (started//1000-1800,)).fetchall()
    for (other,) in candidates[:32]:
        try:
            other=log_file(other)
            if other==path:continue
            for ts,kind,total,values in records(other):
                if ts>end:break
                if kind!='token_count' or not values:continue
                if ts>=started:concurrent=True;break
                for period,value in values.items():
                    if period not in prior or prior[period][0]<ts:prior[period]=value
        except (OSError,ValueError,zstd.ZstdError):continue
    result=[]
    for minutes in (300,10080):
        base=prior.get(minutes)
        if base and started-base[0]>1800000:base=None
        result.append(delta(base,first.get(minutes),last.get(minutes)))
    return dict(at=end,tokens=tokens,quota=result,shared=concurrent or len(candidates)>32)
