"""Daily CC-Warmup schedule for the signed-in Windows user. No account data."""
import hashlib
import json
import msvcrt
import os
import re
import subprocess
import sys
import tempfile
import time
import uuid
from contextlib import contextmanager
from datetime import datetime, timedelta
from pathlib import Path

HOME = Path(os.environ["LOCALAPPDATA"]) / "XiningWidgets/direct/warmup"
HELPER = HOME / "CC-Warmup.exe"
DIGEST = "bfadb21b26c4bdffea3c082736f287c9684eeb4784a425664e8481d6870b57d0"
ALL_DIGEST = "a563050c9dd04eae7180a7712647eb671d1bf40330fc33675a7c848fb0bdcb45"
COUNTERS = ("completed", "login", "limited", "cooldown", "failed", "ready")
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
def locked(filename="schedule.lock"):
    HOME.mkdir(parents=True, exist_ok=True)
    with (HOME / filename).open("a+b") as f:
        f.seek(0)
        try:
            msvcrt.locking(f.fileno(), msvcrt.LK_NBLCK, 1)
        except OSError as exc:
            raise PlanError("busy") from exc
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
        if (managed_selected() or tool()[1]) and SCRIPT.read_bytes() != Path(__file__).read_bytes():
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
        s.MultipleInstances = 2  # TASK_INSTANCES_IGNORE_NEW
        s.ExecutionTimeLimit = "PT4M"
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
    synced = not on or (scheduler or Scheduler()).matches(p)
    upcoming = min(boundaries(p["times"], now, True)) if on and synced else None
    managed = managed_selected()
    all_accounts = managed or tool()[1]
    audit = execute(offline=True) if all_accounts else None
    return dict(state="ready", enabled=on, times=p["times"], revision=p["revision"],
                scope="all" if all_accounts else "idle", audit=audit, managed=managed,
                available=available(), needsSync=not synced,
                next=int(upcoming.timestamp() * 1000) if upcoming else None, last=last)


def settings(req):
    if req["action"] == "warmPlanRead":
        return view(read(), time.time())
    if (req["action"] != "warmPlanSave" or type(req.get("enabled")) is not bool
            or type(req.get("revision")) is not int):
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
                 revision=old["revision"] + 1, since=int(now))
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


def execute(offline=False):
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


def run(now, dispatch=execute):
    with locked():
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
    result = dispatch()
    if isinstance(result, str):
        result = {"state": result}
    with locked():
        latest = read()
        if latest["last"] == p["last"]:
            latest["last"].update(result)
            write(latest)
    return result["state"]


if __name__ == "__main__":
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
