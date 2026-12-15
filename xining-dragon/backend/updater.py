"""Read stable releases on launch. Install only an explicitly selected version."""
from http.client import HTTPException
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
MAX_ZIP = 24 * 1024**2
MAX_EXPANDED = 64 * 1024**2


class Problem(Exception):
    pass


def require(condition, text="校验失败，已停止更新"):
    if not condition:
        raise Problem(text)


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


def fetch(key, url, limit, *, attempts=4):
    target = urlsplit(url)
    repo = REPOS[key][0]
    require(target.scheme == "https" and not target.query and not target.fragment
            and target.netloc in {"github.com", "raw.githubusercontent.com", "codeload.github.com"}
            and target.path.startswith("/" + repo + "/"))
    headers = {"User-Agent":"xining-dragon-updater", "Accept-Encoding":"identity"}
    if "/releases/latest/" in target.path:
        headers["Cache-Control"] = "no-cache"
    large = limit >= MAX_ZIP
    deadline = time.monotonic() + (55 if large else 20)
    for attempt in range(attempts):
        remaining = deadline - time.monotonic()
        if remaining <= 0:
            break
        redirect = ReleaseRedirect(key)
        opener = build_opener(redirect)
        try:
            with opener.open(Request(url, headers=headers), timeout=min(remaining, 20 if large else 7)) as response:
                require(response.status == 200, "GitHub 响应不完整")
                if "/releases/latest/" in target.path or "/releases/download/" in target.path:
                    require(urlsplit(response.geturl()).netloc in ASSET_HOSTS, "发布附件地址不符")
                length = response.headers.get("Content-Length")
                if length is not None:
                    require(length.isdigit() and 0 < int(length) <= limit, "GitHub 响应大小不符")
                data = response.read(limit + 1)
                require(len(data) <= limit, "GitHub 响应超出大小限制")
                if data and (length is None or len(data) == int(length)):
                    return data, redirect.number
        except HTTPError as err:
            err.close()
            if err.code in (429, 403):
                raise Problem("GitHub 暂时限制访问，请稍后重试") from None
            if err.code == 404:
                raise Problem("未找到公开的正式版或安装包") from None
            if err.code not in (408, 500, 502, 503, 504):
                raise Problem("GitHub 暂时无法访问，请稍后重试") from None
        except (OSError, HTTPException):
            pass
        if attempt + 1 < attempts:
            time.sleep(0.4 * (2 ** attempt))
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


def tree(key, number):
    # Compare against GitHub's independent, tagged source archive. Read in
    # memory only. Neither the source ZIP nor the installer is extracted here.
    version(number)
    repo = REPOS[key][0]
    data, _ = fetch(key, f"https://codeload.github.com/{repo}/zip/refs/tags/v{number}", MAX_ZIP)
    prefix = f"{repo.split('/')[1]}-{number}/"
    files = {}
    with zipfile.ZipFile(io.BytesIO(data)) as z:
        entries = z.infolist()
        require(0 < len(entries) <= 1024 and sum(e.file_size for e in entries) <= MAX_EXPANDED)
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
        require(0 < len(names) <= 512 and len({n.casefold() for n in names}) == len(names)
                and set(names) == set(expected) and sum(i.file_size for i in z.infolist()) <= MAX_EXPANDED)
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


def download(key, info):
    name, number = info["name"], info["version"]
    verify_identity(key, number)
    remote = tree(key, number)
    require(remote.get(SUMS) == sha(info["sums"]), "校验文件与版本标签不符")
    base = f"https://github.com/{REPOS[key][0]}/releases/download/v{number}/"
    data, _ = fetch(key, base + name, MAX_ZIP)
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


def install_many(root, selected, store, manager, progress):
    require(selected and selected.keys() <= REPOS.keys())
    require(manager.is_file() and sha(manager.read_bytes()) == MANAGER_HASH, "Codex++ 版本已变化，需先核对兼容性")
    plans, originals = [], {}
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
            files = download(key, info)
            progress("verifying")
            originals[key] = current, sources(tree(key, current), key)
            folder = root / ("xining-" + key)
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
        try:
            progress("preparing")
            result = install_many(root, selected, store, manager, progress)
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
