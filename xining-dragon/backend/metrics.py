"""Read numeric Codex usage from local SQLite indexes and plain or compressed log files."""
from pathlib import Path
from collections import Counter, defaultdict
from functools import lru_cache
from contextlib import closing, contextmanager
from datetime import datetime,date
import os, sqlite3, json, io
import zstandard as zstd
from segments import events as segment_events, header, lineage, inherited, FIELDS
home=Path(os.getenv('CODEX_HOME') or (Path.home()/'.codex')).resolve()
_PHASE={'task_started':'working','task_complete':'complete','turn_aborted':'interrupted',
        'task_aborted':'interrupted','task_failed':'interrupted','turn_failed':'interrupted'}
_MARKS=tuple(b'"'+k.encode()+b'"' for k in (*_PHASE,'token_count'))

def _read_marker(line):
    # Only top-level local lifecycle markers. Never forward message or tool contents.
    head=line[:256]
    if b'"event_msg"' not in head or not any(marker in head for marker in _MARKS):
        return None
    try:
        e=json.loads(line)
        if e.get('type')!='event_msg':return None
        p=e['payload']
        kind=p.get('type')
        if kind=='token_count':
            return kind,p.get('info')
        if kind in _PHASE:
            phase=dict(state=_PHASE[kind],at=int(datetime.fromisoformat(e['timestamp']).timestamp()*1000))
            if kind in ('task_failed','turn_failed'):phase['failed']=True
            return kind,phase
    except (ValueError,KeyError,TypeError,AttributeError,OverflowError):pass
    return None

@lru_cache(256)
def usage(path,size,mtime):
    latest=prior=phase=None
    start=False
    continued=bool(header(path,size,mtime)[2])
    first=None
    if Path(path).suffix=='.zst':
        end=None
        with rows_from(path) as stream:
            for row in stream:
                marker=_read_marker(row)
                if not marker:continue
                kind,value=marker
                if kind=='task_started' and latest:
                    prior=latest['total_token_usage']['total_tokens']
                if kind=='token_count' and value:
                    if continued and first is None:
                        first=value
                        prior=inherited(value)[0]
                    latest=value
                elif kind in _PHASE:
                    phase=value
                    if kind=='task_complete':end=value['at']
        if end and phase:phase['lastComplete']=end
        return latest,prior or 0,phase
    with open(path,'rb') as f:
        buf=b''
        while size:
            n=min(65536,size);size-=n;f.seek(size)
            lines=(f.read(n)+buf).split(b'\n')
            if size:buf=lines.pop(0)
            for line in reversed(lines):
                marker=_read_marker(line)
                if not marker:continue
                kind,value=marker
                if kind in _PHASE and phase is None:phase=value
                if kind=='task_complete' and phase is not None:
                    phase.setdefault('lastComplete',value['at'])
                if kind=='task_started':start=True
                if kind=='token_count' and value:
                    if start:
                        prior=value['total_token_usage']['total_tokens']
                        if latest is None:latest=value
                        return latest,prior,phase
                    if latest is None:latest=value
                    first=value
    return latest,inherited(first)[0] if continued and first else 0,phase


def valid_log(path):
    try:
        f=Path(os.path.normpath(path.removeprefix('\\\\?\\'))).resolve()
        return (f.suffix=='.jsonl' or f.name.endswith('.jsonl.zst')) and any(
            f.is_relative_to((home/x).resolve()) for x in ('sessions','archived_sessions'))
    except (OSError,ValueError,TypeError,AttributeError):return False

def log_file(path):
    # The index can store either the archive itself or the former plain path.
    if not valid_log(path):raise FileNotFoundError
    original=Path(path)
    if original.is_file():return original
    if original.suffix=='.zst':raise FileNotFoundError
    packed=original.with_suffix('.jsonl.zst').resolve()
    if packed.parent!=original.resolve().parent or packed.name!=original.name+'.zst':
        raise FileNotFoundError
    return packed

@contextmanager
def rows_from(path):
    with open(path,'rb') as raw:
        if Path(path).suffix!='.zst':
            yield raw
            return
        reader=zstd.ZstdDecompressor().stream_reader(raw,read_across_frames=True)
        with io.BufferedReader(reader,buffer_size=256*1024) as stream:
            yield stream

def parse(path,size,mtime):
    return parse_parts(lineage(Path(path)))

@lru_cache(180)
def parse_parts(parts):
    days=defaultdict(Counter);last=[0]*4;model=None;limits=None;activity=[];start=None
    unknown=parts[0].continued
    for e in segment_events(parts):
        try:
            p=e['payload']
            if e['type']=='turn_context':
                model=p.get('model');continue
            if e['type']!='event_msg':continue
            moment=datetime.fromisoformat(e['timestamp']).astimezone()
            d=moment.date()
            if p['type']=='task_started':start=moment.timestamp();continue
            if p['type']=='task_complete':
                end=moment.timestamp()
                if start is not None and 0<=end-start<7*86400:activity.append((start,end))
                start=None;continue
            if p['type'] in ('user_message','agent_message'):
                days[d,model]['msg']+=1;continue
            if p['type']!='token_count':continue
            rate=p.get('rate_limits')
            # Unrelated service events may carry two empty windows.
            if isinstance(rate,dict) and rate.get('limit_id') in (None,'codex'):
                valid={}
                for slot in ('primary','secondary'):
                    window=rate.get(slot)
                    if not isinstance(window,dict):continue
                    used=window.get('used_percent')
                    if window.get('window_minutes') in (300,10080) and isinstance(used,(float,int)) and 0<=used<=100:
                        valid[slot]=window
                if valid:limits=(e['timestamp'],valid)
            info=p.get('info')
            if not info:continue
            a=info['total_token_usage']
            vals=[a.get(i,0) or 0 for i in FIELDS]
            if unknown and vals[0]:
                last=inherited(info)
                unknown=False
            if vals[0]>last[0]:
                c=days[d,model]
                for key,v,b in zip(('tok','in','hit','out'),vals,last):c[key]+=max(0,v-b)
                if a.get('cached_input_tokens') is not None:
                    c['known']+=max(0,vals[1]-last[1])
                last=vals
        except (KeyError,ValueError,TypeError):continue
    return dict(days),limits,tuple(activity)

