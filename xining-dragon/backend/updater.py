"""Read stable releases on launch. Install only an explicitly selected version."""
from http.client import HTTPException, IncompleteRead
from html.parser import HTMLParser
from urllib.error import HTTPError
from urllib.parse import urlsplit
from urllib.request import HTTPRedirectHandler, Request, build_opener
import hashlib
import io
import json
import os
from pathlib import Path
import re
import shutil
import stat
import subprocess
import sys
import tempfile
import time
import zipfile

REPOS = {"dragon": ("xiningovo/codex-dragon", 1498076226),
         "usage": ("xiningovo/codex-usage", 1498076655)}
OWNER = 243949881
MANAGER_HASH = "b3a3d5bafeeafc2f6bbb8ee9fa81fdd9a59bd4d295862f69337d31648976387f"
VERSION = r"(?:0|[1-9]\d{0,7})\.(?:0|[1-9]\d{0,7})\.(?:0|[1-9]\d{0,7})"


# Each update runs in its own process. Keep room for both archives, decoded
# members, verification and the direct renderer (including its base64 copy).
def available_memory():
    if os.name == "nt":
        import ctypes
        class MemoryStatus(ctypes.Structure):
            _fields_ = [("length", ctypes.c_uint32), ("load", ctypes.c_uint32)] + [
                (name, ctypes.c_uint64) for name in ("physical", "free_physical", "page",
                                                   "free_commit", "virtual", "free_virtual", "extended")]
        status = MemoryStatus()
        status.length = ctypes.sizeof(status)
        if not ctypes.windll.kernel32.GlobalMemoryStatusEx(ctypes.byref(status)):
            raise OSError("无法检查可用内存")
        return min(status.free_physical, status.free_commit, status.free_virtual)
    return os.sysconf("SC_AVPHYS_PAGES") * os.sysconf("SC_PAGE_SIZE")


MAX_ZIP = MAX_EXPANDED = available_memory() // 10


class Problem(Exception):
    pass


def require(condition, text="校验失败，已停止更新"):
    if not condition:
        raise Problem(text)


def require_space(folder, additional):
    # Retain a small reserve for the filesystem and the rollback manifest.
    require(shutil.disk_usage(folder).free >= additional + 8 * 1024**2,
            "磁盘可用空间不足，请清理后重试，已保留原版")


def check_archive(entries, size, max_entries):
    require(0 < len(entries) <= max_entries)
    expanded = sum(e.file_size for e in entries)
    require(expanded <= MAX_EXPANDED, "可用内存不足以展开安装包，已保留原版")
    require(expanded <= size * 256, "安装包压缩比例异常，已保留原版")


def read_archive(response, limit, deadline):
    # Do not request an allocation the size of the resource budget.
    out = io.BytesIO()
    read = getattr(response, "read1", None) or response.read
    while True:
        if time.monotonic() >= deadline:
            raise TimeoutError()
        chunk = read(min(64 * 1024, limit - out.tell() + 1))
        if not chunk:
            return out.getvalue()
        require(out.tell() + len(chunk) <= limit, "安装包超过当前可用内存预算，已保留原版")
        out.write(chunk)


def version(text):
    require(isinstance(text, str) and re.fullmatch(VERSION, text, re.ASCII), "版本格式不受支持")
    return tuple(map(int, text.split(".")))


def sha(data):
    return hashlib.sha256(data).hexdigest()


def safe_path(path):
    require(not path.is_symlink() and not (path.lstat().st_file_attributes & stat.FILE_ATTRIBUTE_REPARSE_POINT),
            "目录含链接，已停止更新")


def installed(root, key):
    folder = root / ("xining-" + key)
    if not folder.exists():
        return None
    safe_path(root)
    safe_path(folder)
    manifest = folder / "codexpp.json"
    safe_path(manifest)
    meta = json.loads(manifest.read_bytes())
    require(meta["id"] == folder.name, "本地插件标识不符")
    version(meta["version"])
    return meta["version"]


# GitHub's public "latest" asset follows the published stable release, unlike
# the default branch, which may already point at a draft. No API or account.
ASSET_HOSTS = {"release-assets.githubusercontent.com", "objects.githubusercontent.com",
               "github-releases.githubusercontent.com"}
SUMS = "SHA256SUMS.txt"


class ReleaseRedirect(HTTPRedirectHandler):
    max_redirections = 2

    def __init__(self, key):
        self.repo, self.rid = REPOS[key]
        self.key = key
        self.number = None

    def redirect_request(self, req, fp, code, msg, headers, newurl):
        origin, dest = urlsplit(req.full_url), urlsplit(newurl)
        root = f"/{self.repo}/releases/"
        valid = (origin.scheme == dest.scheme == "https" and origin.netloc == "github.com"
                 and not origin.query and not dest.fragment)
        if origin.path == root + "latest/download/" + SUMS:
            match = re.fullmatch(re.escape(root) + rf"download/v({VERSION})/" + re.escape(SUMS),
                                 dest.path, re.ASCII)
            valid = valid and dest.netloc == "github.com" and not dest.query and match
            if valid:
                self.number = match[1]
        else:
            match = re.fullmatch(re.escape(root) + rf"download/v({VERSION})/([^/]+)", origin.path, re.ASCII)
            valid = (valid and match and match[2] in (SUMS, f"xining-{self.key}-{match[1]}.zip")
                     and dest.netloc in ASSET_HOSTS
                     and dest.path.startswith(f"/github-production-release-asset/{self.rid}/"))
        if not valid:
            fp.close()
            raise Problem("发布地址或仓库编号不符，已停止更新")
        return super().redirect_request(req, fp, code, msg, headers, newurl)


# Only the install lock holder touches these files. No signed URLs, cookies or
# server-provided paths are persisted. A release's SHA-256 identifies its bytes.
class PartialZip:
    def __init__(self, store, key, digest):
        require(key in REPOS and re.fullmatch(r"[a-f0-9]{64}", digest))
        folder = store / "downloads"
        folder.mkdir(exist_ok=True)
        safe_path(folder)
        self.digest = digest
        self.path = folder / f"{key}-{digest}.part"
        for other in folder.glob(key + "-*.part"):
            if re.fullmatch(key + r"-[a-f0-9]{64}\.part", other.name) and other != self.path:
                safe_path(other)
                other.unlink(missing_ok=True)
        self.offset = 0
        if self.path.exists():
            safe_path(self.path)
            meta = self.path.stat()
            require(stat.S_ISREG(meta.st_mode) and meta.st_nlink == 1, "下载缓存路径异常")
            self.offset = meta.st_size
            require(self.offset <= MAX_ZIP, "可用内存不足，已保留下载进度，请稍后重试")
        elif self.path.is_symlink():
            raise Problem("下载缓存路径异常")

    def clear(self):
        self.path.unlink(missing_ok=True)
        self.offset = 0

    def verified(self):
        if self.offset:
            safe_path(self.path)
            with self.path.open("rb") as stream:
                meta = os.fstat(stream.fileno())
                require(stat.S_ISREG(meta.st_mode) and meta.st_nlink == 1
                        and meta.st_size == self.offset <= MAX_ZIP, "下载缓存已改变")
                data = stream.read(self.offset + 1)
            require(len(data) == self.offset, "下载缓存已改变")
            if sha(data) == self.digest:
                return data
        return None

    def read(self, response, length, deadline, report):
        resumed = response.status == 206
        if resumed:
            span = re.fullmatch(r"bytes ([0-9]{1,19})-([0-9]{1,19})/([0-9]{1,19})",
                                response.headers.get("Content-Range", ""))
            require(self.offset and span, "续传范围无效，已停止下载")
            start, last, total = map(int, span.groups())
            require(start == self.offset <= last < total <= MAX_ZIP
                    and (length is None or length == last + 1 - start), "续传范围与下载进度不符")
            end = last + 1
        else:
            # A server ignoring Range returns a new complete response. Never
            # append it to the old prefix, even when the byte count looks right.
            require(response.status == 200 and not response.headers.get("Content-Range"))
            end = total = length
            self.offset = 0

        label = "断点续传" if resumed else "正在下载"
        last_notice = 0
        if total is not None:
            require_space(self.path.parent, total - self.offset)
        if resumed or self.path.exists() or self.path.is_symlink():
            safe_path(self.path)
            meta = self.path.stat()
            require(stat.S_ISREG(meta.st_mode) and meta.st_nlink == 1, "下载缓存路径异常")
        with self.path.open("ab" if resumed else "wb") as stream:
            require(stream.tell() == self.offset, "下载缓存已改变")
            while True:
                now = time.monotonic()
                if now >= deadline:
                    raise TimeoutError()
                if not last_notice or now - last_notice >= 0.5:
                    progress = f"{self.offset * 100 // total}%" if total else f"{self.offset // 1024} KB"
                    report(f"{label} · {progress}")
                    last_notice = now
                interrupted = False
                try:
                    chunk = response.read1(64 * 1024)
                except IncompleteRead as exc:
                    chunk, interrupted = exc.partial, True
                if not chunk:
                    break
                if end is None:
                    require(self.offset + len(chunk) <= MAX_ZIP, "安装包超过当前可用内存预算，已保留原版")
                    require_space(self.path.parent, len(chunk))
                else:
                    require(self.offset + len(chunk) <= end, "安装包长度与服务器声明不符")
                stream.write(chunk)
                self.offset += len(chunk)
                if interrupted:
                    break
        if total and self.offset < total:
            return None
        data = self.verified()
        if data is not None:
            return data
        if total is None and self.offset < MAX_ZIP:
            # A close-delimited response may have ended mid-file.
            return None
        self.clear()
        if resumed:
            return None  # Discard a corrupt prefix, retry a fresh full download.
        raise Problem("安装包校验失败，已保留原版")


def fetch(key, url, limit, *, attempts=None, partial=None, report=lambda message: None):
    target = urlsplit(url)
    repo = REPOS[key][0]
    require(target.scheme == "https" and not target.query and not target.fragment
            and target.netloc in {"github.com", "raw.githubusercontent.com", "codeload.github.com"}
            and target.path.startswith("/" + repo + "/"))
    if partial:
        require(limit == MAX_ZIP and "/releases/download/" in target.path)
        cached = partial.verified()
        if cached is not None:
            report("已校验本地安装包")
            return cached, None
    large = bool(partial) or target.netloc == "codeload.github.com"
    attempts = attempts or (6 if large else 4)
    deadline = time.monotonic() + (120 if large else 20)
    for attempt in range(attempts):
        remaining = deadline - time.monotonic()
        if remaining <= 0:
            break
        headers = {"User-Agent":"xining-dragon-updater", "Accept-Encoding":"identity"}
        if "/releases/latest/" in target.path or partial:
            headers["Cache-Control"] = "no-cache"
        if partial and partial.offset:
            headers["Range"] = f"bytes={partial.offset}-"
        # Always resolve a fresh signed URL from the fixed release endpoint.
        redirect = ReleaseRedirect(key)
        opener = build_opener(redirect)
        delay = min(8, 0.5 * 2 ** attempt)
        try:
            with opener.open(Request(url, headers=headers), timeout=min(remaining, 20 if large else 7)) as response:
                if "/releases/latest/" in target.path or "/releases/download/" in target.path:
                    require(urlsplit(response.geturl()).netloc in ASSET_HOSTS, "发布附件地址不符")
                length = response.headers.get("Content-Length")
                if length is not None:
                    require(re.fullmatch(r"[0-9]{1,19}", length) and 0 < int(length) <= limit,
                            "GitHub 响应大小不符或当前可用内存不足" if large else "GitHub 响应大小不符")
                    length = int(length)
                require(response.headers.get("Content-Encoding", "identity").lower() == "identity")
                if partial:
                    data = partial.read(response, length, deadline, report)
                else:
                    require(response.status == 200, "GitHub 响应不完整")
                    data = read_archive(response, limit, deadline) if large else response.read(limit + 1)
                    require(len(data) <= limit, "GitHub 响应超出大小限制")
                    if length is not None and len(data) != length:
                        data = None
                    if large and data and not zipfile.is_zipfile(io.BytesIO(data)):
                        data = None
                if data:
                    return data, redirect.number
        except HTTPError as err:
            err.close()
            if err.code == 416 and partial and partial.offset:
                partial.clear()
            elif err.code == 403 and urlsplit(err.geturl()).netloc in ASSET_HOSTS:
                pass  # Expired asset signature. Retry via the original public URL.
            elif err.code == 404:
                raise Problem("未找到公开的正式版或安装包") from None
            elif err.code not in (408, 429, 500, 502, 503, 504):
                raise Problem("GitHub 暂时无法访问，请稍后重试") from None
            retry_after = err.headers.get("Retry-After")
            if retry_after or err.code == 429:
                if not re.fullmatch(r"[0-9]{1,4}", retry_after or "") or int(retry_after) >= deadline - time.monotonic():
                    raise Problem("GitHub 暂时限制访问，请稍后重试") from None
                delay = max(delay, int(retry_after))
        except (OSError, HTTPException) as exc:
            if isinstance(exc, (PermissionError, FileNotFoundError, IsADirectoryError)) or getattr(exc, "errno", None) == 28:
                raise Problem("无法写入下载缓存，请检查磁盘空间和权限") from exc
        if attempt + 1 >= attempts or time.monotonic() + delay >= deadline:
            break
        if large:
            label = "自动续传" if partial and partial.offset else ("自动重试" if partial else "源码包重试")
            report(f"{label} · 第 {attempt + 1}/{attempts - 1} 次")
        time.sleep(delay)
    if partial and partial.offset:
        raise Problem("下载中断，已保留进度。再次更新时会继续下载")
    raise Problem("GitHub 连接中断或超时，请稍后重试")


def latest(key):
    prefix = f"https://github.com/{REPOS[key][0]}/releases/"
    data, number = fetch(key, prefix + "latest/download/" + SUMS, 512)
    version(number)
    name = f"xining-{key}-{number}.zip"
    match = re.fullmatch(rb"([0-9a-f]{64})  " + re.escape(name.encode()) + rb"\r?\n?", data)
    require(match, "正式版标签和校验文件不符")
    return dict(version=number, name=name, digest=match[1].decode(), sums=data)


def notes(key, number):
    version(number)
    url = f"https://raw.githubusercontent.com/{REPOS[key][0]}/refs/tags/v{number}/CHANGELOG.md"
    try:
        data, _ = fetch(key, url, 512 * 1024, attempts=2)
        entry = data.decode("utf-8-sig").replace("\r\n", "\n").partition(f"\n### {number} · ")[2]
        if entry:
            return entry.split("\n[下载 ", 1)[0].split("\n##", 1)[0].strip()[:600]
    except (Problem, UnicodeError):
        pass  # Release notes are optional and never determine what gets installed.
    return "更新说明暂时无法读取，可稍后重新检查。"


def check(root, key):
    current = installed(root, key)
    info = latest(key)
    state = "absent" if not current else ("available" if version(info["version"]) > version(current)
            else "current" if info["version"] == current else "ahead")
    return dict(state=state, current=current, version=info["version"], digest=info["digest"],
                notes=notes(key, info["version"]) if state == "available" else "")


# Cross-check the numeric owner and repository again before installing any code.
class Identity(HTMLParser):
    def __init__(self):
        super().__init__()
        self.values = {}

    def handle_starttag(self, tag, attrs):
        if tag == "meta":
            meta = dict(attrs)
            name = meta.get("name") or ""
            if name.startswith("octolytics-dimension-"):
                self.values.setdefault(name.removeprefix("octolytics-dimension-"), meta.get("content"))


def verify_identity(key, number):
    version(number)
    repo, rid = REPOS[key]
    data, _ = fetch(key, f"https://github.com/{repo}/releases/tag/v{number}", 2 * 1024**2)
    parser = Identity()
    parser.feed(data.decode("utf8").partition("</head>")[0])
    fields = parser.values
    require(fields.get("repository_id") == str(rid) and fields.get("user_id") == str(OWNER)
            and fields.get("repository_nwo") == repo and fields.get("repository_public") == "true",
            "无法确认发布仓库身份，已停止更新")


def tree(key, number, report=lambda message: None):
    # Compare against GitHub's independent, tagged source archive. Read in
    # memory only. Neither the source ZIP nor the installer is extracted here.
    version(number)
    repo = REPOS[key][0]
    data, _ = fetch(key, f"https://codeload.github.com/{repo}/zip/refs/tags/v{number}", MAX_ZIP, report=report)
    prefix = f"{repo.split('/')[1]}-{number}/"
    files = {}
    with zipfile.ZipFile(io.BytesIO(data)) as z:
        entries = z.infolist()
        check_archive(entries, len(data), 1024)
        for entry in entries:
            require(entry.filename.startswith(prefix))
            if entry.is_dir():
                continue
            path = entry.filename[len(prefix):]
            # Git archive stores ordinary files with DOS host and zero attributes.
            mode = entry.external_attr >> 16
            regular = ((entry.create_system == 0 and entry.external_attr == 0)
                       or (stat.S_ISREG(mode) and not mode & 0o111))
            require(path and path not in files and regular, "版本源码包含异常文件")
            files[path] = sha(z.read(entry))
    require(SUMS in files and f"xining-{key}/codexpp.json" in files, "版本源码不完整")
    return files


def sources(entries, key):
    prefix = "xining-" + key + "/"
    return {n[len(prefix):]:v for n,v in entries.items() if n.startswith(prefix)}


def unchanged(folder, expected):
    contents = {}
    for f in folder.rglob("*"):
        safe_path(f)
        if f.is_file() and "__pycache__" not in f.parts:
            contents[f.relative_to(folder).as_posix()] = sha(f.read_bytes())
    require(contents == expected, "本地文件与已发布版本不同，已保留你的改动")


def unpack(data, key, number, expected):
    with zipfile.ZipFile(io.BytesIO(data)) as z:
        names = z.namelist()
        check_archive(z.infolist(), len(data), 512)
        require(len({n.casefold() for n in names}) == len(names) and set(names) == set(expected))
        files = {}
        for i in z.infolist():
            name = i.filename
            require(not stat.S_ISLNK(i.external_attr >> 16) and not i.is_dir())
            for part in name.split("/"):
                require(part and not part.startswith(".") and not part.endswith((" ", "."))
                        and not re.search(r'[\x00-\x1f\\:*?"<>|]', part) and not Path(part).is_reserved())
            content = z.read(i)
            require(sha(content) == expected[name], "安装包内容与版本标签不一致")
            files[name] = content
    meta = json.loads(files["codexpp.json"])
    require(meta["id"] == "xining-" + key and meta["version"] == number and meta["renderer"]
            and all(f in files for f in [*meta["renderer"], meta["backend"]["script"]])
            and meta["engines"]["codexpp"] == ">=2.9.12 <3" and meta.get("permissions") == {"routes":[]},
            "插件标识、权限或兼容版本已改变")
    return files


def download(key, info, partial, report):
    name, number = info["name"], info["version"]
    verify_identity(key, number)
    remote = tree(key, number, report)
    require(remote.get(SUMS) == sha(info["sums"]), "校验文件与版本标签不符")
    base = f"https://github.com/{REPOS[key][0]}/releases/download/v{number}/"
    data, _ = fetch(key, base + name, MAX_ZIP, partial=partial, report=report)
    require(sha(data) == info["digest"], "下载的附件校验失败，已保留原版")
    return unpack(data, key, number, sources(remote, key))


def reload_plugins(manager, keys):
    messages = [
        dict(id=1, method="initialize", params=dict(protocolVersion="2025-03-26", capabilities={},
             clientInfo=dict(name="xining-updater", version="1.0"))),
        dict(method="notifications/initialized"),
        dict(id=2, method="tools/call", params=dict(name="codexpp_extension_reload", arguments={})) ]
    data = "".join(json.dumps({"jsonrpc":"2.0", **msg})+"\n" for msg in messages)
    result = subprocess.run([str(manager), "--codex-plus-extension-mcp"], input=data.encode(),
                            capture_output=True, timeout=38, creationflags=subprocess.CREATE_NO_WINDOW)
    for line in result.stdout.splitlines():
        msg = json.loads(line)
        if msg.get("id") != 2:
            continue
        for block in msg.get("result", {}).get("content", []):
            status = json.loads(block["text"])
            ready = {row.get("key") for row in status["items"] if row.get("status") in ("loaded","disabled")}
            if status["reload"]["reloaded"] and all("user:xining-" + k in ready for k in keys):
                return
    raise Problem("热重载未确认")


def swap(plans, reload):
    # Staging and backup live outside user_scripts on the same volume.
    moved = []
    try:
        for target, staged, backup in plans:
            target.rename(backup)
            moved.append((target, staged, backup))
            staged.rename(target)
        reload()
    except BaseException as failure:
        if not moved:
            raise
        incomplete = False
        for target, staged, backup in reversed(moved):
            try:
                if not staged.exists():
                    target.rename(staged)
                backup.rename(target)
            except OSError:
                incomplete = True
        if incomplete:
            raise Problem("还原受阻，请在扩展数据的 backups 中恢复备份") from failure
        try:
            reload()
        except Exception:
            raise Problem("已还原旧版，请重开 Codex") from failure
        raise Problem("安装失败，已还原旧版") from failure


def install(root, key, target, digest, store, manager, progress):
    return install_many(root, {key:(target,digest)}, store, manager, progress)[key]


def install_many(root, selected, store, manager, progress, *, notify=None):
    require(selected and selected.keys() <= REPOS.keys())
    require(manager.is_file() and sha(manager.read_bytes()) == MANAGER_HASH, "Codex++ 版本已变化，需先核对兼容性")
    plans, originals, downloads = [], {}, []
    with tempfile.TemporaryDirectory(dir=store) as tmp:
        backup = store / "backups"
        backup.mkdir(exist_ok=True)
        safe_path(backup)
        for key, (target, digest) in selected.items():
            current = installed(root, key)
            require(current and version(target) > version(current), "本地版本已变化，请重新检查")
            info = latest(key)
            require(target == info["version"] and info["digest"] == digest, "发布内容已变化，请重新检查")
            progress("downloading")
            work = Path(tmp) / key
            work.mkdir()
            partial = PartialZip(store, key, digest)
            downloads.append(partial)
            def report(message):
                if notify:
                    notify(key, message)
            files = download(key, info, partial, report)
            progress("verifying")
            originals[key] = current, sources(tree(key, current, report), key)
            folder = root / ("xining-" + key)
            require_space(work, sum(map(len, files.values())))
            staged = work / "staged"
            for name, data in files.items():
                dest = staged / name
                dest.parent.mkdir(parents=True, exist_ok=True)
                dest.write_bytes(data)
            unchanged(staged, {n:sha(b) for n,b in files.items()})
            plans.append((folder, staged, backup / f"{folder.name}-{current}-{time.time_ns()}"))
        # Verify every source again after all downloads, before replacing either folder.
        for key, (current, previous) in originals.items():
            require(installed(root, key) == current, "本地版本已变化，请重新检查")
            unchanged(root / ("xining-" + key), previous)
        progress("installing")
        swap(plans, lambda:reload_plugins(manager, list(selected)))
    for partial in downloads:
        try:
            partial.clear()
        except OSError:
            pass  # A successful installation must not fail because cleanup was blocked.
    return {k:dict(state="installed", current=v, version=v) for k,(v,_) in selected.items()}


def emit(row):
    try:
        print(json.dumps(row), flush=True)
    except (BrokenPipeError, OSError):
        pass  # A hot reload can close the old backend's pipe.


def main():
    action, key, *args = sys.argv[1:]
    require((key in REPOS and action in ("check", "install")) or (key == "all" and action == "install"))
    root = Path(__file__).resolve().parents[2]
    if action == "check":
        return check(root, key)
    keys = ("dragon","usage") if key == "all" else (key,)
    require(len(args) == len(keys)*2)
    selected = {k:(args[i*2],args[i*2+1]) for i,k in enumerate(keys)}
    import msvcrt
    app = Path(os.environ["APPDATA"]) / "Codex++"
    require(root == app / "user_scripts" and Path(__file__).resolve().parents[1].name == "xining-dragon")
    store = app / "extension-data/xining-dragon/updater"
    store.mkdir(parents=True, exist_ok=True)
    for path in (app, store.parent.parent, store.parent, store):
        safe_path(path)
    manager = Path(os.environ["LOCALAPPDATA"]) / "Programs/Codex++/codex-plus-plus.exe"
    with (store / "install.lock").open("a+b") as lock:
        try:
            lock.seek(0)
            msvcrt.locking(lock.fileno(), msvcrt.LK_NBLCK, 1)
        except OSError:
            raise Problem("已有更新正在安装")
        def record(k, row):
            path = store / (k + ".json")
            tmp = path.with_suffix(".tmp")
            tmp.write_bytes(json.dumps(dict(row, at=int(time.time()*1000))).encode())
            tmp.replace(path)
            emit(dict(row, key=k))
        def progress(stage):
            for k,(v,_) in selected.items():
                record(k, dict(state=stage, version=v))
        def notify(k, message):
            row = dict(state="downloading", version=selected[k][0], message=message)
            try:
                record(k, row)
            except OSError:
                # A locked status file must not interrupt an active transfer.
                emit(dict(row, key=k))
        try:
            progress("preparing")
            result = install_many(root, selected, store, manager, progress, notify=notify)
        except Exception as error:
            result = {k:dict(state="error", message=reason(error)) for k in keys}
        for k in keys:
            record(k, result[k])


def reason(error):
    if isinstance(error, Problem):
        return str(error)
    if isinstance(error, PermissionError):
        return "文件被占用或没有写入权限，请稍后重试"
    return "无法完成更新，请检查本地文件和网络后重试"


if __name__ == "__main__":
    try:
        reply = main()
        if reply:
            emit(reply)
    except Exception as error:
        emit(dict(state="error", message=reason(error)))
