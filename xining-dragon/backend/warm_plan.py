"""Local CC-Warmup schedule. Persist only numbered routes and usage counters."""
import http.client
import hashlib
import json
import msvcrt
import os
import re
import sqlite3
import subprocess
import sys
import tempfile
import time
import uuid
from contextlib import closing, contextmanager, nullcontext
from datetime import datetime, timedelta
from pathlib import Path

HOME = Path(os.environ["LOCALAPPDATA"]) / "XiningWidgets/direct/warmup"
HELPER = HOME / "CC-Warmup.exe"
DIGEST = "bfadb21b26c4bdffea3c082736f287c9684eeb4784a425664e8481d6870b57d0"
ALL_DIGEST = "a563050c9dd04eae7180a7712647eb671d1bf40330fc33675a7c848fb0bdcb45"
COUNTERS = ("completed", "login", "limited", "cooldown", "failed", "ready")
GATEWAY_ERRORS = {502: "http502", 503: "http503", 504: "http504"}
GATEWAY_DELAYS = (2, 5)
GATEWAY_BUDGET = 110  # Leave room for the manual bridge's 123 s timeout.
MANAGED_MARKER = b"XiningDragon-CCSwitch-1"
SCRIPT = HOME / "warm_plan.py"
CONFIG = HOME / "schedule.json"
SOURCE = "XiningDragon.DailyWarmup.v1"
CLOCK = re.compile(r"(?:[01]\d|2[0-3]):[0-5]\d", re.ASCII)


class PlanError(Exception):
    pass


def managed_enabled():
    try:
        return (HOME / "cc-managed-v1/enabled").read_bytes() == MANAGED_MARKER
    except OSError:
        return False


def managed_selected():
    # A damaged opt-in marker must never silently route a batch to another sender.
    return (HOME / "cc-managed-v1/enabled").exists()


def stack_selected():
    return (HOME / "cc-stack-v1/enabled").exists()


def stack_routes():
    """Resolve only the dedicated CC Switch stack. Never open login files."""
    import sqlite3
    from contextlib import closing

    root = Path.home() / ".cc-switch"
    settings = json.loads((root / "settings.json").read_bytes())
    if Path(settings.get("claudeConfigDir") or "") != HOME.parent.parent / "cc-stack/claude":
        raise PlanError("binding")
    state = json.loads((root / "live-state.json").read_bytes())["apps"]["claude"]
    stack = state.get("stack") or {}
    if state["mode"] != "proxy" or not state.get("attached") or not stack.get("enabled"):
        raise PlanError("disconnected")
    with closing(sqlite3.connect((root / "cc-switch.db").as_uri()+"?mode=ro", uri=True, timeout=2)) as db:
        db.execute("BEGIN")
        host, port, active, failover = db.execute(
            "SELECT listen_address, listen_port, enabled, auto_failover_enabled "
            "FROM proxy_config WHERE app_type='claude'").fetchone()
        if host != "127.0.0.1" or not active or failover or not 1024 <= port <= 65535:
            raise PlanError("disconnected")
        rows = db.execute("""
            SELECT id, json_extract(meta,'$.authBinding.accountId')
            FROM providers WHERE app_type='claude' AND name GLOB 'Dragon Warm [1234]'
              AND category='third_party' AND json_extract(meta,'$.providerType')='codex_oauth'
              AND json_extract(meta,'$.authBinding.source')='managed_account'
              AND json_extract(meta,'$.authBinding.authProvider')='codex_oauth'
              AND json_extract(meta,'$.apiFormat')='openai_responses'
              AND coalesce(json_extract(meta,'$.codexFastMode'),0)=0
              AND json_extract(settings_config,'$.env.ANTHROPIC_BASE_URL')='https://chatgpt.com/backend-api/codex'
              AND json_extract(settings_config,'$.env.ANTHROPIC_MODEL')='gpt-6-luna'
              ORDER BY name""").fetchall()
        accounts = db.execute("""
            SELECT DISTINCT json_extract(meta,'$.authBinding.accountId')
            FROM providers WHERE app_type='codex' AND category='official'
              AND json_extract(meta,'$.authBinding.source')='managed_account'
              AND json_extract(meta,'$.authBinding.authProvider')='codex_oauth'""").fetchall()
    targets = {x[0] for x in accounts}
    members = {r[0] for r in rows}
    if (len(rows) != 4 or len(targets) != 4 or not all(targets)
            or {r[1] for r in rows} != targets or len(members) != 4
            or set(stack["members"]) != members or state["proxy_route"] not in members):
        raise PlanError("binding")
    keys = {v: k for k, v in stack["keys"].items() if v in members}
    if set(keys) != members or not all(re.fullmatch("[a-z0-9]+(?:-[a-z0-9]+)*", k) for k in keys.values()):
        raise PlanError("binding")
    models = ["ccs-claude-"+keys[i]+"--gpt-6-luna" for i, _ in rows]
    fingerprint = hashlib.sha256(json.dumps([rows, models, port], sort_keys=True).encode()).hexdigest()
    return port, models, fingerprint


def stack_catalog(port, models):
    import http.client
    import psutil
    exe = Path(os.environ["LOCALAPPDATA"]) / "Programs/CC Switch/cc-switch.exe"
    listeners = [c for c in psutil.net_connections(kind="tcp") if
                 c.status == "LISTEN" and c.laddr.port == port]
    if (len(listeners) != 1 or listeners[0].laddr.ip != "127.0.0.1" or not listeners[0].pid
            or Path(psutil.Process(listeners[0].pid).exe()) != exe):
        raise PlanError("disconnected")
    conn = http.client.HTTPConnection("127.0.0.1", port, timeout=3)
    try:
        conn.request("GET", "/v1/models", headers={"anthropic-version": "2023-06-01"})
        response = conn.getresponse()
        if response.status != 200:
            raise PlanError("disconnected")
        data = json.loads(response.read(262144))["data"]
        ids = [item["id"] for item in data]
        if any(ids.count(m) != 1 for m in models):
            raise PlanError("binding")
    finally:
        conn.close()


def stack_result(code, raw):
    if code == 429:
        return "limited"
    if code in (401, 403):
        return "rejected"
    if code != 200:
        return "transport"
    if len(raw) > 1048576:
        return "invalid"
    try:
        if raw.lstrip().startswith(b"{"):
            msg = json.loads(raw)
            ok = (msg.get("type") == "message" and not msg.get("error") and msg.get("stop_reason") == "end_turn"
                  and any(p.get("text", "").strip() for p in msg.get("content", [])))
            return "completed" if ok else "invalid"
        ended = stopped = text = False
        for line in raw.splitlines():
            if not line.startswith(b"data:") or line[5:].strip() in (b"", b"[DONE]"):
                continue
            row = json.loads(line[5:])
            kind = row.get("type")
            if kind == "error" or row.get("error"):
                return "rejected"
            if kind in ("content_block_start", "content_block_delta"):
                text |= bool((row.get("delta") or row.get("content_block") or {}).get("text", "").strip())
            if kind == "message_delta":
                ended = row["delta"].get("stop_reason") == "end_turn"
            if kind == "message_stop":
                stopped = ended
        return "completed" if stopped and text and ended else "invalid"
    except (AttributeError, KeyError, TypeError, ValueError):
        return "invalid"


ROUTES = (1, 2, 3, 4)
ITEM_STATES = {"completed", "limited", "rejected", "invalid", "transport", "binding",
               "active", "exhausted", "unknown",
               "disconnected", "offline", "cooldown", "pending", "interrupted", "unsent"}
DAY = 86400000


def millis():
    return int(time.time() * 1000)


def masked(name, distinguish=False):
    match = re.search(r"([\w.+-]+)@([\w-]+)(?:\.[\w-]+)*\.([a-zA-Z]{2,12})\b", name or "")
    if not match:
        return ""
    user, domain, suffix = match.groups()
    tail = user[-2:] if distinguish and len(user) >= 6 else user[-1] if len(user) > 3 else ""
    return f"{user[0]}***{tail}@{domain[0]}***.{suffix}"


def cc_database():
    path = Path.home() / ".cc-switch/cc-switch.db"
    return sqlite3.connect(path.as_uri()+"?mode=ro", uri=True, timeout=2)


def labels():
    # Only the official provider display name is used, never a login file.
    try:
        with closing(cc_database()) as db:
            rows = db.execute("""
                SELECT p.name, a.name FROM providers p JOIN providers a
                  ON json_extract(p.meta,'$.authBinding.accountId')=json_extract(a.meta,'$.authBinding.accountId')
                WHERE p.app_type='claude' AND p.name GLOB 'Dragon Warm [1234]'
                  AND a.app_type='codex' AND a.category='official'
                  AND json_extract(a.meta,'$.authBinding.authProvider')='codex_oauth'
                ORDER BY p.name""").fetchall()
        short = [masked(display) for _, display in rows]
        return {int(name[-1]): masked(display, short.count(masked(display)) > 1)
                for name, display in rows}
    except (OSError, sqlite3.Error):
        return {}


def proxy_counts(models, begin, end):
    with closing(cc_database()) as db:
        rows = db.execute("""
            SELECT p.name, r.request_model, r.created_at, r.latency_ms,
                   r.input_tokens, r.output_tokens
              FROM proxy_request_logs r JOIN providers p
                ON p.id=r.provider_id AND p.app_type=r.app_type
             WHERE p.app_type='claude' AND p.name GLOB 'Dragon Warm [1234]'
               AND r.created_at BETWEEN ? AND ? AND r.status_code=200
             ORDER BY r.created_at""", (begin // 1000, end // 1000)).fetchall()
    for name, model, at, ms, inp, out in rows:
        slot = int(name[-1])
        if (model == models[slot-1] and all(type(n) is int and n >= 0 for n in (at, ms, inp, out))
                and ms <= 120000 and inp + out > 0):
            yield slot, at*1000-ms, ms, inp+out


def import_previous(db, models, now):
    # Import only fully corroborated batches on the dedicated stack. Never infer
    # intent from clock hour or count unrelated traffic as a manual warmup.
    if db.execute("PRAGMA user_version").fetchone()[0]:
        return
    sources = [(t*1000, "scheduled") for t in read()["seen"].values() if type(t) is int]
    try:
        initial = json.loads((HOME.parent.parent / "cc-stack/initial-live-result.json").read_bytes())
        if initial["summary"]["completed"] == 4:
            sources.append((int(initial["begin"]*1000), "manual"))
    except (KeyError, TypeError, OSError, ValueError):
        pass
    for at, origin in sorted(sources):
        if not now-30*DAY <= at <= now or db.execute(
                "SELECT 1 FROM batches WHERE abs(at-?)<6000", (at,)).fetchone():
            continue
        rows = [r for r in proxy_counts(models, at-2000, at+125000) if -1500 <= r[1]-at <= 5000]
        if len(rows) == 4 and {r[0] for r in rows} == set(ROUTES):
            elapsed = max(ms for _, _, ms, _ in rows)
            ident = db.execute("INSERT INTO batches(at,origin,ms,imported) VALUES(?,?,?,1)",
                               (at, origin, elapsed)).lastrowid
            db.executemany("INSERT INTO items(batch,slot,state,ms,tokens,submitted) VALUES(?,?,'completed',?,?,?)",
                           [(ident, i, ms, tokens, at) for i, _, ms, tokens in rows])
    db.execute("PRAGMA user_version=1")


@contextmanager
def ledger(models=None):
    folder = HOME / "cc-stack-v1"
    path = folder / "history.sqlite3"
    if path.is_symlink():
        raise PlanError("storage")
    with closing(sqlite3.connect(path, timeout=2)) as db:
        db.execute("PRAGMA foreign_keys=ON")
        db.execute("PRAGMA secure_delete=ON")
        db.execute("""CREATE TABLE IF NOT EXISTS batches(
            id INTEGER PRIMARY KEY, at INTEGER NOT NULL, origin TEXT NOT NULL,
            ms INTEGER, resumed INTEGER DEFAULT 0, imported INTEGER DEFAULT 0)""")
        db.execute("CREATE INDEX IF NOT EXISTS batch_time ON batches(at DESC, id DESC)")
        if not any(row[1] == "smart" for row in db.execute("PRAGMA table_info(batches)")):
            db.execute("ALTER TABLE batches ADD COLUMN smart INTEGER DEFAULT 0")
        db.execute("""CREATE TABLE IF NOT EXISTS windows(
            slot INTEGER NOT NULL, minutes INTEGER NOT NULL, used REAL NOT NULL,
            reset INTEGER NOT NULL, at INTEGER NOT NULL, scope BLOB NOT NULL,
            PRIMARY KEY(slot,minutes))""")
        db.execute("""CREATE TABLE IF NOT EXISTS items(
            batch INTEGER REFERENCES batches(id) ON DELETE CASCADE, slot INTEGER, state TEXT,
            ms INTEGER, tokens INTEGER, submitted INTEGER, retries INTEGER DEFAULT 0, reason TEXT,
            PRIMARY KEY(batch,slot))""")
        if not any(row[1] == "reason" for row in db.execute("PRAGMA table_info(items)")):
            db.execute("ALTER TABLE items ADD COLUMN reason TEXT")
        with db:
            now = millis()
            cutoff = now-30*DAY
            if db.execute("SELECT 1 FROM batches WHERE at<? LIMIT 1", (cutoff,)).fetchone():
                db.execute("DELETE FROM batches WHERE at<?", (cutoff,))
            if models is not None:
                try:
                    import_previous(db, models, now)
                except (sqlite3.Error, OSError, ValueError, KeyError):
                    pass  # The old proxy log is optional.
        yield db


def cooldowns(db):
    stamp = HOME / "cc-stack-v1/last-submit-ms"
    legacy = int(stamp.read_bytes()) if stamp.exists() else 0
    last = dict(db.execute("SELECT slot,max(submitted) FROM items WHERE submitted IS NOT NULL GROUP BY slot"))
    # A newer marker from an older helper covered all four routes.
    if legacy > max(last.values(), default=0):
        last = dict.fromkeys(ROUTES, legacy)
    return {i: last.get(i, 0)+600000 for i in ROUTES}


def public_item(slot, state, cost, tokens, retries, reason, at):
    if slot not in ROUTES or state not in ITEM_STATES:
        return None
    if state == "pending" and millis() - at > 180000:
        state = "interrupted"
    return dict(slot=slot, state=state, ms=cost if type(cost) is int else None,
                tokens=tokens if type(tokens) is int else None,
                reason=reason if reason in (*RETRYABLE, *GATEWAY_ERRORS.values()) else None,
                retries=retries if type(retries) is int else 0)


def entries(db, before=0, limit=None):
    rows = db.execute("""SELECT id,at,origin,ms,resumed,imported,smart FROM batches
                         WHERE (?=0 OR (at,id)<(SELECT at,id FROM batches WHERE id=?))
                         ORDER BY at DESC,id DESC LIMIT ?""",
                      (before, before, limit or -1))
    for ident, at, origin, ms, resumed, imported, smart in rows:
        if origin not in ("scheduled", "manual", "recovery") or type(at) is not int:
            continue
        parts = []
        for slot, state, cost, tokens, retries, reason, submitted in db.execute(
                "SELECT slot,state,ms,tokens,retries,reason,submitted FROM items WHERE batch=? ORDER BY slot", (ident,)):
            item = public_item(slot, state, cost, tokens, retries, reason, submitted or at)
            if item:
                parts.append(item)
        if parts:
            charged = [r["tokens"] for r in parts if r["state"] not in (
                "cooldown", "offline", "binding", "disconnected", "unsent", "active", "exhausted", "unknown")]
            yield dict(id=ident, at=at, origin=origin, ms=ms if type(ms) is int else None,
                       completed=sum(r["state"] == "completed" for r in parts),
                       smart=bool(smart), skipped=sum(r["state"] in ("cooldown","active","exhausted","unknown") for r in parts),
                       recovered=sum(r["state"] == "completed" and r["retries"] > 0 for r in parts),
                       tokens=sum(charged) if None not in charged else None,
                       resumed=bool(resumed), imported=bool(imported), items=parts)


def history(req):
    before = req.get("before", 0)
    if not stack_selected() or type(before) is not int or not 0 <= before < 2**53:
        raise PlanError("invalid")
    with ledger() as db:
        if req["action"] == "warmHistory":
            rows = list(entries(db, before, 11))
            return dict(state="ready", rows=rows[:10], more=len(rows)>10)
        rows = list(entries(db))
    dest = HOME / "exports"
    dest.mkdir(exist_ok=True)
    if dest.is_symlink():
        raise PlanError("storage")
    path = dest / ("warmup-" + datetime.now().strftime("%Y%m%d-%H%M%S-%f") + ".json")
    with path.open("x", encoding="utf-8") as f:
        json.dump(dict(days=30, exportedAt=millis(), batches=rows), f, indent=2)
    return dict(state="ready", count=len(rows), path=str(path))


def statistics():
    """Rolling windows by request time. Skips and unsent rows are not failures."""
    if not stack_selected():
        raise PlanError("unavailable")
    with ledger() as db:
        now = millis()
        rows = db.execute("""
            SELECT i.slot,i.state,i.ms,i.tokens,i.submitted,b.at
            FROM items i JOIN batches b ON b.id=i.batch
            WHERE b.origin IN ('manual','scheduled','recovery') AND b.at >= ?
        """, (now-30*DAY,)).fetchall()
    def bucket():
        return dict(sent=0, success=0, skipped=0, unsent=0, pending=0,
                    tokens=0, unknown=0, measured=0, elapsed=0)
    def period(days):
        groups = [bucket() for _ in range(5)]
        for slot, state, ms, tokens, submitted, at in rows:
            stamp = submitted if submitted is not None else at
            if (slot not in ROUTES or state not in ITEM_STATES or type(stamp) is not int
                    or not now-days*DAY <= stamp <= now):
                continue
            for g in (groups[0], groups[slot]):
                if submitted is None:
                    g["skipped" if state in ("active","exhausted","cooldown","unknown") else "unsent"] += 1
                    continue
                if state == "pending" and now-stamp <= 180000:
                    g["pending"] += 1
                    continue
                g["sent"] += 1
                if state == "completed":
                    g["success"] += 1
                    if type(ms) is int and ms >= 0:
                        g["measured"] += 1
                        g["elapsed"] += ms
                if type(tokens) is int and tokens >= 0:
                    g["tokens"] += tokens
                else:
                    g["unknown"] += 1
        for g in groups:
            elapsed = g.pop("elapsed")
            g["meanMs"] = round(elapsed/g["measured"]) if g["measured"] else None
        return dict(days=days, total=groups[0], accounts=[dict(slot=i, **groups[i]) for i in ROUTES])
    return dict(state="ready", at=now, periods=[period(7), period(30)])


def read_windows(response):
    """Only quota numbers and reset timestamps cross the local proxy boundary."""
    if not hasattr(response, "getheader"):
        return []
    now = millis()
    rows = []
    for kind in ("primary", "secondary"):
        def field(key):
            return response.getheader(f"x-codex-{kind}-{key}")
        try:
            minutes = int(field("window-minutes"))
            used = float(field("used-percent"))
            reset = field("reset-at")
            until = int(reset)*1000 if reset else now + int(field("reset-after-seconds"))*1000
            if (minutes in (300, 10080) and 0 <= used <= 100
                    and now < until <= now+minutes*60000+120000):
                rows.append((minutes, used, until, now))
        except (TypeError, ValueError, OverflowError):
            continue
    return rows


def quota_scope():
    pin = (HOME / "cc-stack-v1/enabled").read_bytes()
    return hashlib.sha256(b"quota-v1:" + pin).digest()[:16]


def windows(db):
    scope = quota_scope()
    return {(slot, minutes):dict(minutes=minutes, used=used, reset=reset, at=at)
            for slot, minutes, used, reset, at in db.execute(
                "SELECT slot,minutes,used,reset,at FROM windows WHERE scope=?", (scope,))
            if slot in ROUTES and minutes in (300, 10080) and type(used) in (float, int)
            and 0 <= used <= 100 and type(at) is int and type(reset) is int
            and at <= millis()+3000 and at < reset <= at+minutes*60000+120000}


def current_route():
    try:
        setting = json.loads((Path.home()/".cc-switch/settings.json").read_bytes()).get("currentProviderCodex")
        with closing(cc_database()) as db:
            rows = db.execute("""
                SELECT p.name FROM providers p JOIN providers a
                  ON json_extract(p.meta,'$.authBinding.accountId')=json_extract(a.meta,'$.authBinding.accountId')
                WHERE p.app_type='claude' AND p.name GLOB 'Dragon Warm [1234]'
                  AND a.app_type='codex' AND a.category='official' AND a.is_current=1 AND a.id=?
                  AND json_extract(a.meta,'$.authBinding.authProvider')='codex_oauth'""",(setting,)).fetchall()
        return int(rows[0][0][-1]) if len(rows)==1 else None
    except (OSError, ValueError, sqlite3.Error):
        return None
def recent_local_windows():
    """Read only recent numeric token events, also from the standalone timer."""
    home = Path(os.getenv("CODEX_HOME") or (Path.home()/".codex")).resolve()
    try:
        index = max(home.glob("state_*.sqlite"), key=lambda f: f.stat().st_mtime)
        with closing(sqlite3.connect(index.as_uri()+"?mode=ro", uri=True, timeout=.4)) as db:
            files = db.execute("SELECT rollout_path FROM threads ORDER BY updated_at DESC LIMIT 4").fetchall()
    except (OSError, ValueError, sqlite3.Error):
        return {}
    now = millis()
    latest, best = 0, {}
    for (path,) in files:
        try:
            f = Path(os.path.normpath(path.removeprefix('\\\\?\\'))).resolve()
            if f.suffix != ".jsonl" or not f.is_relative_to(home/"sessions"):
                continue
            stat = f.stat()
            if now-stat.st_mtime*1000 > 18000000:
                continue
            with f.open("rb") as stream:
                stream.seek(max(0, stat.st_size-524288))
                lines = stream.read(524288).splitlines()
            for line in reversed(lines):
                if b'"event_msg"' not in line[:256] or b'"token_count"' not in line[:256]:
                    continue
                try:
                    event = json.loads(line)
                    payload = event["payload"]
                    rate = payload["rate_limits"]
                    if (event.get("type") != "event_msg" or payload.get("type") != "token_count"
                            or not rate or rate.get("limit_id") not in (None, "codex")):
                        continue
                    at = int(datetime.fromisoformat(event["timestamp"]).timestamp()*1000)
                    if not max(latest, now-18000000)<at<=now+3000:
                        continue
                    valid = {}
                    for name in ("primary", "secondary"):
                        row = rate.get(name) or {}
                        m, used, reset = row.get("window_minutes"), row.get("used_percent"), row.get("resets_at")
                        if (m in (300,10080) and type(used) in (int,float) and 0<=used<=100
                                and type(reset) is int and now<reset*1000<=at+m*60000+120000):
                            valid[m] = dict(minutes=m,used=used,reset=reset*1000,at=at)
                    if len(valid)==2:
                        latest, best = at, valid
                        break
                except (AttributeError, KeyError, TypeError, ValueError, OverflowError):
                    continue
        except (AttributeError, OSError, TypeError, ValueError):
            continue
    return best


def merge_current(quotas, current):
    # The Codex event itself has no account ID. Only use it when the selected
    # route and a unique weekly boundary agree. Nearby accounts can have
    # similar clocks, so an ambiguous or older event must never replace data.
    if current not in ROUTES or any((i,10080) not in quotas for i in ROUTES):
        return
    fresh = recent_local_windows()
    if not fresh:
        return
    week = quotas[current,10080]
    if (fresh[10080]["at"] <= week["at"] or fresh[10080]["used"] < week["used"]
            or abs(fresh[10080]["reset"]-week["reset"]) > 2500
            or any(i != current and abs(quotas[i,10080]["reset"]-fresh[10080]["reset"])<=2500 for i in ROUTES)):
        return
    previous = quotas.get((current,300))
    if previous and (fresh[300]["at"]<=previous["at"] or
                     (fresh[300]["at"]<previous["reset"] and
                      (abs(fresh[300]["reset"]-previous["reset"])>3000 or fresh[300]["used"]<previous["used"]))):
        return
    for m, row in fresh.items():
        quotas[current,m] = dict(row, local=True)


def account_rows(db, show_labels):
    names = labels() if show_labels else {}
    quotas = windows(db) if show_labels else {}
    current = current_route() if names else None
    merge_current(quotas, current)
    ends = cooldowns(db)
    known = {}
    # Walk the timestamp index newest first and stop at the first real
    # result for each route, even if the rest have never been used.
    for slot in ROUTES:
        row = db.execute("""SELECT i.slot,i.state,i.ms,i.tokens,i.retries,i.reason,COALESCE(i.submitted,b.at)
                            FROM batches b CROSS JOIN items i ON i.batch=b.id
                            WHERE i.slot=? AND i.state NOT IN ('cooldown','active','exhausted','unknown')
                            ORDER BY b.at DESC,b.id DESC LIMIT 1""", (slot,)).fetchone()
        if row and type(row[-1]) is int:
            item = public_item(*row)
            if item:
                known[slot] = dict(item, at=row[-1])
    return [dict(slot=i, label=names.get(i, ""), until=ends[i] if ends[i] > millis() else 0,
                 current=i==current, windows=[quotas[i,m] for m in (300,10080) if (i,m) in quotas],
                 last=known.get(i)) for i in ROUTES]


def response_tokens(raw):
    try:
        events = [json.loads(raw)] if raw.lstrip().startswith(b"{") else (
            json.loads(line[5:]) for line in raw.splitlines()
            if line.startswith(b"data:") and line[5:].strip() not in (b"", b"[DONE]"))
        counts = {}
        for evt in events:
            usage = (evt.get("message") or evt).get("usage") or {}
            for key in ("input_tokens", "output_tokens", "cache_read_input_tokens", "cache_creation_input_tokens"):
                n = usage.get(key)
                if type(n) is int and n >= 0:
                    counts[key] = max(counts.get(key, 0), n)
        if "input_tokens" in counts and "output_tokens" in counts:
            return sum(counts.values()) or None
    except (ValueError, AttributeError, TypeError):
        pass
    return None


def connected():
    # Advisory OS network signal only. Do not send a separate internet probe.
    try:
        import ctypes
        flags = ctypes.c_ulong()
        return bool(ctypes.windll.wininet.InternetGetConnectedState(ctypes.byref(flags), 0))
    except (AttributeError, OSError):
        return True


def stack_connect(port):
    conn = http.client.HTTPConnection("127.0.0.1", port, timeout=3)
    try:
        conn.connect()
        conn.sock.settimeout(85)
        conn.auto_open = False
        return conn
    except OSError:
        conn.close()
        return None


def gateway_hint(response, raw):
    # Never retry broken sockets, partial successes or unclassified errors.
    reason = GATEWAY_ERRORS.get(response.status)
    if not reason or len(raw) > 1048576 or response_tokens(raw) or stack_result(200, raw) == "completed":
        return None
    header = response.getheader("Retry-After") if hasattr(response, "getheader") else None
    wait = 0
    if header:
        from email.utils import parsedate_to_datetime
        try:
            value = header.strip()
            wait = int(value) if value.isdecimal() else max(0, parsedate_to_datetime(value).timestamp()-time.time())
        except (ValueError, TypeError, OSError, OverflowError):
            # Report the gateway error, but don't guess when it is safe to retry.
            wait = GATEWAY_BUDGET
        wait = min(wait, GATEWAY_BUDGET)
    return reason, wait


def stack_post(conn, model, gate):
    # In aggregate mode CC Switch preserves the upstream quota headers.
    payload = json.dumps(dict(model=model, max_tokens=64, stream=False,
                              messages=[dict(role="user", content="Reply with OK only.")],
                              output_config={"effort": "low"}))
    if gate is not None:
        gate.wait(timeout=6)
    start = time.perf_counter_ns()
    tokens = None
    quotas = []
    hint = None
    try:
        conn.request("POST", "/v1/messages", payload, {
            "Content-Type": "application/json", "Accept": "application/json",
            "anthropic-version": "2023-06-01", "Authorization": "Bearer PROXY_MANAGED"})
        response = conn.getresponse()
        raw = response.read(1048577)
        result = stack_result(response.status, raw)
        if result == "completed":
            tokens = response_tokens(raw)
            quotas = read_windows(response)
        elif result == "transport" and not getattr(response, "length", 0):
            hint = gateway_hint(response, raw)
    except (OSError, http.client.HTTPException):
        result = "transport"
    return start, time.perf_counter_ns(), result, tokens, quotas, hint


def check_stack():
    try:
        pin = (HOME / "cc-stack-v1/enabled").read_text(encoding="ascii")
        routes = stack_routes()
        if managed_selected() or routes[2] != pin:
            raise PlanError("binding")
        return routes
    except PlanError:
        raise
    except Exception as exc:
        raise PlanError("disconnected") from exc


def inspect_stack():
    try:
        routes = check_stack()
        stack_catalog(*routes[:2])
        if check_stack() != routes:
            raise PlanError("binding")
        return routes
    except PlanError:
        raise
    except Exception as exc:
        raise PlanError("disconnected") from exc


def stack_audit():
    state, models = "ready", None
    try:
        # A slow GET must not prevent a manual or scheduled submit.
        _, models, _ = inspect_stack()
        with locked("managed.lock"):
            pass
    except PlanError as exc:
        state = str(exc)
    with ledger(models) as db:
        accounts = account_rows(db, models is not None)
    return dict(dict.fromkeys(COUNTERS, 0), state=state, stack=True, managed=True, sent=0,
                profile=quota_scope().hex() if models else None,
                total=4, ready=4 if state == "ready" else 0, accounts=accounts)


def finish_batch(db, at, started, origin, resumed, items, ident, results, smart=False, job=None):
    ms = (time.perf_counter_ns()-started)//1000000
    with db:
        if ident is None:
            ident = db.execute("INSERT INTO batches(at,origin,resumed) VALUES(?,?,?)",
                               (at, origin, resumed)).lastrowid
        db.execute("UPDATE batches SET ms=?,smart=?,resumed=? WHERE id=?", (ms, smart, resumed, ident))
        db.executemany("""INSERT OR REPLACE INTO items(batch,slot,state,ms,tokens,submitted,retries,reason)
                          VALUES(?,?,?,?,?,?,?,?)""",
                       [(ident, i, r["state"], r.get("ms"), r.get("tokens"), r.get("submitted"), r["retries"], r.get("reason"))
                        for i, r in items.items()])
    counts = dict.fromkeys(COUNTERS, 0)
    if job is not None:
        job["batch"] = ident
    counts.update(total=len(items), managed=True, stack=True,
                  sent=sum("submitted" in r for r in items.values()), overlap=False, model=0,smart=smart)
    for label in ("completed", "cooldown", "limited", "rejected", "invalid", "transport", "unsent", "interrupted",
                  "active", "exhausted", "unknown"):
        counts[label] = sum(r["state"] == label for r in items.values())
    skipped = sum(counts[k] for k in ("cooldown", "active", "exhausted", "unknown"))
    counts["failed"] = len(items)-counts["completed"]-counts["limited"]-skipped
    counts["issues"] = [[i, r["state"]] for i,r in items.items() if
                        r["state"] not in ("completed","active","cooldown","unknown","exhausted")]
    counts["recovered"] = sum(r["state"] == "completed" and r["retries"] > 0 for r in items.values())
    counts["gatewayFailed"] = sum(r["state"] == "transport" and r.get("reason") in GATEWAY_ERRORS.values()
                                  for r in items.values())
    counts["gatewayRecovered"] = sum(r["state"] == "completed" and r.get("reason") in GATEWAY_ERRORS.values()
                                     for r in items.values())
    if len(results) > 1:
        starts = [r[0] for r in results.values()]
        counts["overlap"] = max(starts) < min(r[1] for r in results.values())
        counts["span_ms"] = round((max(starts)-min(starts))/1000000, 2)
    state = next((r["state"] for r in items.values() if r["state"] in ("offline","disconnected","binding")), None)
    if not state:
        state = ("skipped" if skipped == len(items) else
                 "ready" if counts["completed"]+skipped == len(items) else
                 "partial" if counts["completed"] else "error")
    return dict(counts, state=state)


def smart_reason(quotas, slot, at):
    short = quotas.get((slot, 300))
    week = quotas.get((slot, 10080))
    if any(r and r["used"] >= 100 and r["reset"] > at for r in (short, week)):
        return "exhausted"
    # A successful request with 0% rounded usage is still an active period.
    if not short:
        return "unknown"
    return "active" if short["reset"] > at else "unsent"


RETRYABLE = ("offline", "disconnected", "unsent")


def check_job(job):
    if job is None:
        return
    p = read()
    now = millis()
    if (not p["enabled"] or p["revision"] != job["revision"] or
            (p.get("last") or {}).get("at") != job["start"] or
            not job["start"] <= now <= job["expires"] or
            job["scope"] != quota_scope() or managed_selected()):
        raise PlanError("cancelled")


def save_reply(db, ident, slot, item, scope, reply):
    hint, quotas = None, []
    if reply is None:
        item.update(state="interrupted", ms=None, tokens=None)
    else:
        a, b, state, tokens = reply[:4]
        quotas = reply[4] if len(reply) > 4 else []
        if state == "transport":
            hint = reply[5] if len(reply) > 5 else None
            if hint:
                item["reason"] = hint[0]
            elif item.get("reason") in GATEWAY_ERRORS.values():
                # The newest attempt is ambiguous. Do not replay the previous error.
                state = "interrupted"
        item.update(state=state, ms=(b-a)//1000000, tokens=tokens)
    with db:
        db.execute("UPDATE items SET state=?,ms=?,tokens=?,reason=? WHERE batch=? AND slot=?",
                   (item["state"], item["ms"], item["tokens"], item.get("reason"), ident, slot))
        db.executemany("INSERT OR REPLACE INTO windows(slot,minutes,used,reset,at,scope) VALUES(?,?,?,?,?,?)",
                       [(slot, *row, scope) for row in quotas])
    return hint


def retry_gateways(db, ident, items, scope, routes, hints, job, deadline):
    # Only explicit responses from this invocation can authorize a retry.
    # Never reconstruct this queue from history on scheduled resume.
    port, models, _ = routes
    now = time.monotonic()
    queue = [(now + max(GATEWAY_DELAYS[0], wait), i, 1) for i, (_, wait) in hints.items()]
    while queue:
        queue.sort(reverse=True)
        due, i, attempt = queue.pop()
        if due >= deadline or time.monotonic() >= deadline:
            break
        delay = max(0, due-time.monotonic())
        if job and millis() + delay*1000 >= job["expires"]:
            break
        time.sleep(delay)
        check_job(job)
        if not connected() or inspect_stack() != routes:
            break
        conn = stack_connect(port)
        if not conn:
            continue
        item = items[i]
        with closing(conn):
            with (locked(wait=5) if job else nullcontext()), db:
                check_job(job)
                if check_stack() != routes or quota_scope() != scope:
                    break
                remaining = deadline-time.monotonic()
                if remaining < 1:
                    break
                if getattr(conn, "sock", None):
                    conn.sock.settimeout(min(20, remaining))
                stamp = millis()
                # Reserve the exact failure before POST. A crash or a changed
                # row must not create another opportunity to send this request.
                changed = db.execute("""UPDATE items SET state='pending',submitted=?,retries=retries+1
                    WHERE batch=? AND slot=? AND state='transport' AND submitted=? AND reason=?""",
                    (stamp, ident, i, item["submitted"], item["reason"]))
                if changed.rowcount != 1:
                    raise PlanError("cancelled")
                item.update(state="pending", submitted=stamp, retries=item["retries"]+1)
            replace(HOME/"cc-stack-v1/last-submit-ms", str(stamp).encode("ascii"))
            try:
                reply = stack_post(conn, models[i-1], None)
            except Exception:
                reply = None
        hint = save_reply(db, ident, i, item, scope, reply)
        if hint and attempt < len(GATEWAY_DELAYS):
            queue.append((time.monotonic()+max(GATEWAY_DELAYS[attempt], hint[1]), i, attempt+1))


def stack_batch(db, slots, origin, resumed, smart=False, job=None, expected_profile=None):
    import threading
    from concurrent.futures import ThreadPoolExecutor, as_completed
    at, started = millis(), time.perf_counter_ns()
    deadline = time.monotonic() + GATEWAY_BUDGET
    ends = cooldowns(db)
    items = {i: dict(state="cooldown" if ends[i] > at else "unsent", retries=0) for i in slots}
    ident = job.get("batch") if job else None
    if job:
        check_job(job)
    if ident:
        # Resume the original batch under managed.lock. Only slots with a
        # definitive pre-POST failure and no reservation can be reconsidered.
        row = db.execute("SELECT at,smart FROM batches WHERE id=? AND origin='scheduled'", (ident,)).fetchone()
        if not row or bool(row[1]) != smart:
            raise PlanError("cancelled")
        original = row[0]
        previous = db.execute("SELECT slot,state,ms,tokens,submitted,retries,reason FROM items WHERE batch=?",
                              (ident,)).fetchall()
        if {r[0] for r in previous} != set(slots):
            raise PlanError("cancelled")
        for i, state, cost, tokens, stamp, retries, reason in previous:
            if stamp is not None or state not in RETRYABLE:
                items[i] = dict(state=state, ms=cost, tokens=tokens, retries=retries, reason=reason)
                if stamp is not None:
                    items[i]["submitted"] = stamp
            elif ends[i]-600000 >= original:
                # A manual warmup may have happened even more than 10 minutes ago.
                items[i]["state"] = "cooldown"
            else:
                items[i].update(retries=retries+1, reason=reason or state)
        resumed = True
    if smart:
        # Eligibility is read locally. inspect_stack verifies the binding before
        # any submission, including when CC Switch was offline at the boundary.
        if not job:
            check_stack()
        quotas = windows(db)
        if any(m==10080 for _,m in quotas):
            merge_current(quotas, current_route())
        for i in slots:
            if items[i]["state"] == "unsent" and "submitted" not in items[i]:
                items[i]["state"] = smart_reason(quotas, i, at)
    active = [i for i in slots if items[i]["state"]=="unsent" and "submitted" not in items[i]]
    results, conns = {}, {}
    if active:
        # Only retry preflight and failed local TCP connects. Nothing on this
        # path has written a model request, including the already-open sockets.
        delays = (0,) if ident else (0, 2, 6, 15) if origin == "scheduled" else (0, 1, 2)
        try:
            with ThreadPoolExecutor(max_workers=len(active)) as pool:
                for attempt, delay in enumerate(delays):
                    waiting = [i for i in active if i not in conns]
                    if delay:
                        time.sleep(delay)
                    for i in waiting:
                        if not ident:
                            items[i]["retries"] = attempt
                    try:
                        routes = inspect_stack()
                        if not connected():
                            raise PlanError("offline")
                    except PlanError as exc:
                        if str(exc) not in ("offline", "disconnected") or attempt == len(delays)-1:
                            raise
                        for i in waiting:
                            items[i]["reason"] = str(exc)
                        continue
                    port, models, _ = routes
                    jobs = {i: pool.submit(stack_connect, port) for i in waiting}
                    for i, future in jobs.items():
                        try:
                            conn = future.result()
                        except Exception:
                            conn = None  # no POST was attempted on this socket
                        if conn:
                            conns[i] = conn
                        else:
                            items[i]["reason"] = "unsent"
                    if len(conns) == len(active):
                        break
                if conns:
                    if check_stack() != routes:
                        raise PlanError("binding")
                    if job and not connected():
                        raise PlanError("offline")
                    scope = quota_scope()
                    if expected_profile is not None and scope.hex()!=expected_profile:
                        raise PlanError("binding")
                    # Durably reserve before releasing any worker. A crash or
                    # timeout leaves the cooldown intact and the result unknown.
                    with (locked(wait=5) if job else nullcontext()), db:
                        check_job(job)
                        submitted = millis()
                        if ident is None:
                            ident = db.execute("INSERT INTO batches(at,origin,resumed,smart) VALUES(?,?,?,?)",
                                               (at, origin, resumed, smart)).lastrowid
                        for i, item in items.items():
                            if i in conns:
                                item.update(submitted=submitted, state="pending")
                            if not job or not job.get("batch"):
                                db.execute("INSERT INTO items(batch,slot,state,submitted,retries,reason) VALUES(?,?,?,?,?,?)",
                                           (ident, i, item["state"], item.get("submitted"), item["retries"], item.get("reason")))
                            elif i in conns:
                                changed = db.execute("""UPDATE items SET state='pending',submitted=?,retries=?,reason=?
                                    WHERE batch=? AND slot=? AND submitted IS NULL
                                      AND state IN ('offline','disconnected','unsent')""",
                                    (submitted, item["retries"], item.get("reason"), ident, i))
                                if changed.rowcount != 1:
                                    raise PlanError("cancelled")
                    replace(HOME/"cc-stack-v1/last-submit-ms", str(submitted).encode("ascii"))
                    gate = threading.Barrier(len(conns))
                    hints = {}
                    jobs = {pool.submit(stack_post, conn, models[i-1], gate): i for i, conn in conns.items()}
                    for future in as_completed(jobs):
                        i = jobs[future]
                        try:
                            reply = future.result()
                            results[i] = reply[:4]
                        except Exception:
                            reply = None
                        hint = save_reply(db, ident, i, items[i], scope, reply)
                        if hint:
                            hints[i] = hint
                    if hints:
                        for conn in conns.values():
                            conn.close()
                        conns.clear()
                        retry_gateways(db, ident, items, scope, routes, hints, job, deadline)
                    missing = [i for i in jobs.values() if items[i]["state"] == "completed" and items[i]["tokens"] is None]
                    if missing:
                        try:
                            logs = list(proxy_counts(models, submitted-1500, millis()+1000))
                            for i in missing:
                                match = [n for slot, t, _, n in logs if slot == i and abs(t-items[i]["submitted"]) <= 2000]
                                if len(match) == 1:
                                    items[i]["tokens"] = match[0]
                        except (OSError, sqlite3.Error):
                            pass
        except PlanError as exc:
            if str(exc) in ("busy", "cancelled"):
                raise
            for i in active:
                if items[i]["state"] == "unsent":
                    items[i]["state"] = str(exc)
        finally:
            for conn in conns.values():
                conn.close()
    return finish_batch(db, at, started, origin, resumed, items, ident, results, smart, job)


def stack_execute(offline, slot=None, origin="manual", resumed=False, smart=False, job=None,
                  *, selected=None, expected_profile=None):
    try:
        if offline:
            return stack_audit()
        # A single manual slot may still be running when Windows wakes a timer.
        # Wait only for ownership, never re-enter a batch once it has started.
        waits = (0, 2, 6, 15) if origin == "scheduled" else (0,)
        for index, delay in enumerate(waits):
            if delay:
                time.sleep(delay)
            acquired = False
            try:
                with locked("managed.lock"):
                    acquired = True
                    if selected is not None:
                        # Only verified slot bindings from the quota worker can use this path.
                        if (not selected or any(type(i) is not int or i not in ROUTES for i in selected)
                                or len(set(selected))!=len(selected) or not expected_profile
                                or quota_scope().hex()!=expected_profile):
                            raise PlanError("binding")
                        with ledger() as db:
                            return stack_batch(db,selected,origin,resumed,expected_profile=expected_profile)
                    with ledger() as db:
                        return stack_batch(db, ROUTES if slot is None else (slot,), origin, resumed, smart, job)
            except PlanError as exc:
                if acquired or str(exc) != "busy" or index == len(waits)-1:
                    raise
    except PlanError as exc:
        return {"state": str(exc), "stack": True, "sent": 0}
    except (OSError, sqlite3.Error, ValueError):
        return {"state": "storage", "stack": True}
    except Exception:
        return {"state": "interrupted", "stack": True}


def tool():
    # The all-account helper is installed separately. Keep older, idle-only
    # installations working without silently falling back on a hash mismatch.
    path = HOME / "CC-Warmup-All.exe"
    all_accounts = path.exists()
    if not all_accounts:
        path = HELPER
    try:
        if hashlib.sha256(path.read_bytes()).hexdigest() == (ALL_DIGEST if all_accounts else DIGEST):
            return path, all_accounts
    except OSError:
        pass
    return None, False


def available():
    if stack_selected():
        return not managed_selected()
    return managed_enabled() if managed_selected() else tool()[0] is not None


def slots(values):
    if (not isinstance(values, list) or not 1 <= len(values) <= 8
            or any(not isinstance(t, str) or not CLOCK.fullmatch(t) for t in values)
            or len(values) != len(set(values))):
        raise PlanError("invalid")
    return sorted(values)


def read():
    if not CONFIG.exists():
        return dict(enabled=False, revision=0, times=["06:00"], since=0, seen={}, last=None)
    p = json.loads(CONFIG.read_bytes())
    if (type(p["enabled"]) is not bool or type(p["revision"]) is not int
            or type(p["since"]) is not int or not isinstance(p["seen"], dict)):
        raise PlanError("invalid")
    p["times"] = slots(p["times"])
    return p


def replace(path, data):
    with tempfile.NamedTemporaryFile(dir=HOME, delete=False) as f:
        f.write(data)
    try:
        os.replace(f.name, path)
    finally:
        Path(f.name).unlink(missing_ok=True)


def write(p):
    replace(CONFIG, json.dumps(p, sort_keys=True).encode())


@contextmanager
def locked(filename="schedule.lock", wait=0):
    HOME.mkdir(parents=True, exist_ok=True)
    with (HOME / filename).open("a+b") as f:
        f.seek(0)
        deadline = time.monotonic() + wait
        while True:
            try:
                msvcrt.locking(f.fileno(), msvcrt.LK_NBLCK, 1)
                break
            except OSError as exc:
                if time.monotonic() >= deadline:
                    raise PlanError("busy") from exc
                time.sleep(.05)
        yield


def boundaries(times, now, future):
    # Floating local wall times keep the same clock hour across date changes.
    today = datetime.fromtimestamp(now).date()
    for slot in times:
        dt = datetime.fromisoformat(f"{today}T{slot}")
        if future and dt.timestamp() <= now:
            dt += timedelta(days=1)
        elif not future and dt.timestamp() > now:
            dt -= timedelta(days=1)
        yield dt


class Scheduler:
    def __init__(self):
        import win32api
        import win32con
        import win32security as sec
        from win32com.client import Dispatch
        token = sec.OpenProcessToken(win32api.GetCurrentProcess(), win32con.TOKEN_QUERY)
        self.sid = sec.ConvertSidToStringSid(sec.GetTokenInformation(token, sec.TokenUser)[0])
        self.name = "XiningDragon-Warmup-" + self.sid
        self.service = Dispatch("Schedule.Service")
        self.service.Connect()
        self.root = self.service.GetFolder("\\")
        self.exe = str(Path(sys.executable).with_name("pythonw.exe"))
        self.args = f'-I -B "{SCRIPT}" --run'

    def current(self):
        import pywintypes
        try:
            task = self.root.GetTask(self.name)
        except pywintypes.com_error as exc:
            if -2147024894 in (exc.hresult, (exc.excepinfo or [None])[-1]):
                return None
            raise
        d = task.Definition
        if (d.RegistrationInfo.Source != SOURCE or d.Actions.Count != 1
                or d.Actions.Item(1).Type != 0 or d.Actions.Item(1).Arguments != self.args
                or d.Actions.Item(1).Path.casefold() != self.exe.casefold()):
            raise PlanError("conflict")
        return task

    def matches(self, p):
        task = self.current()
        if not task or not task.Enabled or not SCRIPT.is_file():
            return False
        if stack_selected() or managed_selected() or tool()[1]:
            scheduled = SCRIPT.read_bytes()
            # The 1.76 scheduler has the same timed execution path. This update
            # only adds interactive commands and history readers. Keep the
            # installed task intact. Remove this pin when scheduled logic changes.
            if (scheduled != Path(__file__).read_bytes() and
                    hashlib.sha256(scheduled).hexdigest() != "bb3a453b7033630cd1aa177c38bd53c317c27db80040aa10acc0906627c4ff6b"):
                return False
        if stack_selected() and (task.Definition.Settings.MultipleInstances != 1 or
                                 task.Definition.Settings.ExecutionTimeLimit not in ("PT65M", "PT1H5M")):
            return False
        triggers = task.Definition.Triggers
        actual = [t.StartBoundary[11:16] for t in triggers
                  if t.Enabled and t.Type == 2 and t.DaysInterval == 1]
        return sorted(actual) == p["times"] and len(actual) == triggers.Count

    def definition(self, times, now):
        d = self.service.NewTask(0)
        d.RegistrationInfo.Source = SOURCE
        d.RegistrationInfo.Description = "小白龙每日预热，可在小白龙设置的「任务」页关闭。"
        d.Principal.UserId = self.sid
        d.Principal.LogonType = 3  # TASK_LOGON_INTERACTIVE_TOKEN
        d.Principal.RunLevel = 0
        s = d.Settings
        s.StartWhenAvailable = True
        s.WakeToRun = False
        s.DisallowStartIfOnBatteries = False
        s.StopIfGoingOnBatteries = False
        # Queue a close next boundary while the previous worker is winding
        # down. A connected run still exits immediately upon completion.
        s.MultipleInstances = 1 if stack_selected() else 2
        s.ExecutionTimeLimit = "PT65M" if stack_selected() else "PT4M"
        for dt in boundaries(times, now, True):
            trigger = d.Triggers.Create(2)
            trigger.DaysInterval = 1
            trigger.StartBoundary = dt.isoformat(timespec="seconds")
        action = d.Actions.Create(0)
        action.Path, action.Arguments = self.exe, self.args
        return d

    def apply(self, p, now):
        previous = self.current()
        if not p["enabled"]:
            if previous:
                self.root.DeleteTask(self.name, 0)
            return
        if not Path(self.exe).is_file():
            raise PlanError("unsupported")
        d = self.definition(p["times"], now)
        replace(SCRIPT, Path(__file__).read_bytes())
        self.root.RegisterTaskDefinition(self.name, d, 4 if previous else 2, None, None, 3)


def view(p, now, scheduler=None):
    on = p["enabled"]
    last = p["last"]
    if last and last["state"] == "running" and now * 1000 - last["at"] > 180000:
        last = {**last, "state": "interrupted"}
    if last and last["state"] == "waiting" and (not on or now*1000 > last["expires"]):
        last = {**last, "state": "cancelled" if not on else "expired"}
    synced = not on or (scheduler or Scheduler()).matches(p)
    upcoming = min(boundaries(p["times"], now, True)) if on and synced else None
    managed = managed_selected() or stack_selected()
    all_accounts = managed or tool()[1]
    audit = execute(offline=True) if all_accounts else None
    return dict(state="ready", enabled=on, times=p["times"], revision=p["revision"],
                smart=p.get("smart") is True and stack_selected(),
                scope="all" if all_accounts else "idle", audit=audit, managed=managed, stack=stack_selected(),
                available=available(), needsSync=not synced,
                next=int(upcoming.timestamp() * 1000) if upcoming else None, last=last)


def settings(req):
    if req["action"] == "warmStats":
        return statistics()
    if req["action"] == "warmSmart":
        if not stack_selected():
            raise PlanError("unavailable")
        return stack_execute(False, smart=True)
    if req["action"] in ("warmHistory", "warmExport"):
        return history(req)
    if req["action"] == "warmSlot":
        slot = req.get("slot")
        if type(slot) is not int or slot not in ROUTES or not stack_selected():
            raise PlanError("invalid")
        return stack_execute(False, slot)
    if req["action"] == "warmPlanRead":
        return view(read(), time.time())
    if (req["action"] != "warmPlanSave" or type(req.get("enabled")) is not bool
            or type(req.get("revision")) is not int):
        raise PlanError("invalid")
    if type(req.get("smart", False)) is not bool or (req.get("smart") and not stack_selected()):
        raise PlanError("invalid")
    times = slots(req.get("times"))
    with locked():
        old = read()
        if old["revision"] != req["revision"]:
            raise PlanError("stale")
        if req["enabled"] and not available():
            raise PlanError("unavailable")
        scheduler = Scheduler()
        now = time.time()
        p = dict(old, enabled=req["enabled"], times=times if req["enabled"] else old["times"],
                 smart=req.get("smart", old.get("smart",False)) if stack_selected() else False,
                 revision=old["revision"] + 1, since=int(now))
        if (p.get("last") or {}).get("state") == "waiting":
            p["last"] = dict(p["last"], state="cancelled")
        # Commit under the same lock used by --run. A failed registration
        # restores the old configuration, including its deduplication keys.
        write(p)
        try:
            scheduler.apply(p, now)
        except Exception:
            write(old)
            raise
    return view(p, now, scheduler)


def summary(raw, offline):
    try:
        row = json.loads(raw)
        counts = {k: row[k] for k in ("total", *COUNTERS)}
        if (not all(type(n) is int and n >= 0 for n in counts.values())
                or counts["total"] < 1 or sum(counts[k] for k in COUNTERS) != counts["total"]
                or (not offline and counts["ready"]) or (offline and counts["completed"])):
            raise ValueError()
    except (KeyError, TypeError, ValueError):
        return {"state": "error"}
    succeeded = counts["ready" if offline else "completed"]
    if succeeded == counts["total"]:
        state = "ready"
    elif succeeded:
        state = "partial"
    elif counts["failed"] or counts["login"]:
        state = "error"
    else:
        state = "skipped"
    return dict(counts, state=state)


def managed_request(action):
    """Only predefined operations and aggregate counts. Do not retry a timed-out batch."""
    if action not in ("check", "verify", "warm") or not managed_enabled():
        return {"state": "unavailable"}
    try:
        with locked("managed.lock"):
            return managed_exchange(action)
    except PlanError as e:
        return {"state": str(e)}
    except (OSError, ValueError):
        return {"state": "error"}


def managed_exchange(action):
    folder = HOME / "cc-managed-v1"
    request, reply = folder / "request.json", folder / "result.json"
    if request.exists() and time.time() - request.stat().st_mtime < 5:
        return {"state": "busy"}
    key = str(uuid.uuid4())
    start = time.monotonic()
    replace(request, json.dumps({"action": action, "id": key, "at": int(time.time()*1000)}).encode())
    deadline = start + (5 if action == "check" else 119)
    while time.monotonic() < deadline:
        if time.monotonic() - start > 4 and request.exists():
            if json.loads(request.read_bytes()).get("id") == key:
                request.unlink(missing_ok=True)
                return {"state": "disconnected"}
        if reply.is_file() and reply.stat().st_size <= 2048:
            try:
                r = json.loads(reply.read_bytes())
            except (ValueError, OSError):
                r = {}
            if isinstance(r, dict) and r.get("id") == key:
                if r.get("state") != "ok":
                    return {"state": "timeout" if r.get("state") == "timeout" else "error"}
                raw = r.get("counts")
                result = summary(json.dumps(raw), action != "warm")
                if ("total" not in result or result["total"] > 32
                        or type(raw.get("sent")) is not int
                        or not result["completed"] <= raw["sent"] <= result["total"]
                        or (action != "warm" and raw["sent"])):
                    return {"state": "error"}
                result["managed"] = True
                for field in ("sent", "span_ms", "model", "rejected", "invalid", "transport"):
                    n = raw.get(field)
                    if type(n) is int and 0 <= n <= (120000 if field == "span_ms" else result["total"]):
                        result[field] = n
                result["overlap"] = raw.get("overlap") is True
                return result
        time.sleep(.10)
    return {"state": "timeout"}


def execute(offline=False, origin="manual", resumed=False, smart=False):
    if stack_selected():
        return stack_execute(offline, origin=origin, resumed=resumed, smart=smart)
    if smart:
        return {"state":"unavailable"}
    if managed_selected():
        return managed_request("check" if offline else "warm")
    exe, all_accounts = tool()
    if exe is None or (offline and not all_accounts):
        return {"state": "unavailable"}
    args = [str(exe), "--no-pause"]
    if all_accounts:
        args.append("--check-all" if offline else "--all")
    env = {k: os.environ[k] for k in ("SYSTEMROOT", "WINDIR", "USERPROFILE", "LOCALAPPDATA", "CODEX_HOME",
           "APPDATA", "TEMP", "TMP", "PATH", "HTTP_PROXY", "HTTPS_PROXY", "ALL_PROXY",
           "NO_PROXY") if k in os.environ}
    try:
        result = subprocess.run(args, env=env, timeout=5 if offline else 120,
                                creationflags=subprocess.CREATE_NO_WINDOW,
                                stdin=subprocess.DEVNULL, stdout=subprocess.PIPE if all_accounts else subprocess.DEVNULL,
                                stderr=subprocess.DEVNULL)
        if all_accounts and result.returncode in (0, 2):
            return summary(result.stdout, offline)
        return {"state": {0: "ready", 2: "partial", 3: "busy", 4: "timeout"}.get(result.returncode, "error")}
    except subprocess.TimeoutExpired:
        return {"state": "timeout"}
    except OSError:
        return {"state": "error"}


def wait_for_reset(plan, due):
    # The Windows clock fires at :00. Real 5-hour quotas can turn over a
    # few seconds later. Align the whole group before any socket is opened.
    with ledger() as db:
        readings = windows(db)
    start = int(due*1000)
    end = max((r["reset"] for r in readings.values()
               if start-2000 <= r["reset"] <= start+60000), default=0)
    if not end:
        return True
    deadline = end+3000
    pause = deadline-millis()
    if pause <= 0:
        return True
    if pause > 65000:
        return False
    time.sleep(pause/1000)
    with locked(wait=5):
        current = read()
        return (current["enabled"] and current["revision"] == plan["revision"]
                and current["last"] == plan["last"] and stack_selected()
                and deadline <= millis() <= start+3600000)


def scheduled_stack(p, due, now):
    # No extra trigger, resident agent, or network request for checking the
    # internet. The original scheduled worker waits only on proven non-sends.
    start = p["last"]["at"]
    until = min(due+3600, min(boundaries(p["times"], due, True)).timestamp()-.001)
    job = dict(start=start, expires=int(until*1000), revision=p["revision"], scope=quota_scope())
    smart = p.get("smart") is True
    result = stack_execute(False, origin="scheduled", resumed=now-due>=60, smart=smart, job=job)
    # Never keep managed.lock or a SQLite connection open during this wait.
    deadline = time.monotonic()+max(0, (job["expires"]-millis())/1000)
    attempt = 0
    while job.get("batch"):
        pending = [i for i, reason in result.get("issues", []) if reason in RETRYABLE]
        if not pending:
            break
        waiting = dict(result, state="waiting", pending=pending, expires=job["expires"], at=start)
        with locked(wait=5):
            check_job(job)
            current = read()
            if current["last"] != waiting:
                current["last"] = waiting
                write(current)
        delay = min((10, 20, 30, 60)[min(attempt,3)], deadline-time.monotonic())
        if delay <= 0:
            return dict(result, state="expired")
        time.sleep(delay)
        attempt += 1
        if millis() >= job["expires"] or time.monotonic() >= deadline:
            return dict(result, state="expired")
        check_job(job)
        if not connected():
            continue
        retry = stack_execute(False, origin="scheduled", resumed=True, smart=smart, job=job)
        if retry["state"] != "busy":
            result = retry
    return result


def run(now, dispatch=None):
    with locked(wait=5):
        p = read()
        if not p["enabled"]:
            return "disabled"
        slot = max(boundaries(p["times"], now, False))
        key, due = slot.strftime("%Y-%m-%d %H:%M"), slot.timestamp()
        if due <= p["since"] or not 0 <= now - due <= 3600 or key in p["seen"]:
            return "skipped"
        p["seen"] = {k: t for k, t in p["seen"].items() if t >= now - 3 * 86400}
        p["seen"][key] = int(now)
        p["last"] = {"at": int(now * 1000), "state": "running"}
        write(p)
    try:
        if dispatch:
            result = dispatch()
        elif stack_selected():
            if not wait_for_reset(p, due):
                result = {"state":"cancelled", "sent":0}
            else:
                result = scheduled_stack(p, due, now)
        else:
            result = execute(origin="scheduled", resumed=now-due >= 60,smart=p.get("smart") is True)
    except PlanError as exc:
        result = {"state": str(exc)}
    except Exception:
        result = {"state": "interrupted"}
    if isinstance(result, str):
        result = {"state": result}
    with locked(wait=5):
        latest = read()
        if (latest["last"] or {}).get("at") == p["last"]["at"]:
            latest["last"] = dict(result, at=p["last"]["at"])
            if stack_selected():
                latest["last"]["finishedAt"] = millis()
            write(latest)
    return result["state"]


if __name__ == "__main__":
    if sys.argv[1:] == ["--bind-stack"]:
        # Explicit local enrollment only, never called by the renderer or timer.
        try:
            with locked("managed.lock"):
                if managed_selected():
                    raise PlanError("conflict")
                port, models, fingerprint = stack_routes()
                stack_catalog(port, models)
                if stack_routes() != (port, models, fingerprint):
                    raise PlanError("binding")
                folder = HOME / "cc-stack-v1"
                folder.mkdir(exist_ok=True)
                replace(folder / "enabled", fingerprint.encode("ascii"))
        except Exception:
            sys.exit("CC Switch stack not confirmed. No warmup sent.")
        print("4 CC Switch routes pinned. No warmup sent.")
        sys.exit(0)
    if sys.argv[1:] == ["--run"]:
        result = run(time.time())
        sys.exit(0 if result in ("disabled", "skipped", "ready") else 1)
    if sys.argv[1:] == ["--manual"]:
        print(json.dumps(execute()))
        sys.exit(0)
    if sys.argv[1:] != ["--settings"]:
        sys.exit(2)
    try:
        response = settings(json.loads(sys.stdin.buffer.read(1024)))
    except PlanError as e:
        response = {"state": str(e)}
    except ImportError:
        response = {"state": "unsupported"}
    except Exception:
        response = {"state": "error"}
    print(json.dumps(response))
