"""Read stable releases on launch. Install only an explicitly selected version."""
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
GH_HASH = "76f889ffbbae5ea459b92e11208bcf1d88a60f915655b5c39100e4033d900cf3"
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


def gh_path():
    private = Path(os.environ["LOCALAPPDATA"]) / "Programs/XiningPlugins/gh.exe"
    if private.is_file():
        require(sha(private.read_bytes()) == GH_HASH, "本地 GitHub CLI 校验失败")
        return private
    standard = Path(os.environ["ProgramFiles"]) / "GitHub CLI/gh.exe"
    require(standard.is_file(), "请先安装 GitHub CLI 并登录")
    return standard


def gh(exe, *args, timeout=15):
    env = dict(os.environ, GH_HOST="github.com", GH_PROMPT_DISABLED="1", GH_PAGER="",
               GH_NO_UPDATE_NOTIFIER="1", GH_NO_EXTENSION_UPDATE_NOTIFIER="1")
    for attempt in range(3):
        try:
            result = subprocess.run([str(exe), *args], stdin=subprocess.DEVNULL, capture_output=True,
                                    env=env, timeout=timeout, creationflags=subprocess.CREATE_NO_WINDOW)
        except subprocess.TimeoutExpired:
            raise Problem("GitHub 连接超时，请重试")
        if result.returncode == 0:
            return result.stdout
        detail = result.stderr.lower()
        if any(x in detail for x in (b"http 401", b"gh auth login", b"not logged in")):
            raise Problem("请先用 GitHub CLI 登录有权限的账号")
        if b"http 404" in detail:
            raise Problem("未找到版本，请检查仓库地址或访问权限")
        if b"http 403" in detail:
            raise Problem("GitHub 限制访问，请检查权限或稍后重试")
        if attempt < 2:
            time.sleep(0.6 * (attempt + 1))
    raise Problem("GitHub 访问失败，请重试")


def api(exe, key, suffix=""):
    return json.loads(gh(exe, "api", "--hostname", "github.com", "repos/" + REPOS[key][0] + suffix))


def latest(exe, key):
    repo = api(exe, key)
    require(repo["full_name"] == REPOS[key][0] and repo["id"] == REPOS[key][1]
            and repo["owner"]["id"] == OWNER and not repo["archived"]
            and repo["visibility"] in ("public", "private")
            and repo["private"] is (repo["visibility"] == "private"),
            "仓库身份或可见性已改变")
    release = api(exe, key, "/releases/latest")
    tag = release["tag_name"]
    require(not release["draft"] and not release["prerelease"] and tag.startswith("v"))
    version(tag[1:])
    name = f"xining-{key}-{tag[1:]}.zip"
    assets = {a["name"]:a for a in release["assets"]}
    require(len(release["assets"]) == 2 and set(assets) == {name, "SHA256SUMS.txt"}, "安装包或校验文件不完整")
    for filename, asset in assets.items():
        require(asset["state"] == "uploaded" and 0 < asset["size"] <= (MAX_ZIP if filename == name else 512)
                and re.fullmatch(r"sha256:[0-9a-f]{64}", asset.get("digest") or ""), "附件缺少有效校验值")
    notes = (release.get("body") or "").split("\n### 安装", 1)[0].strip().removeprefix("## ")
    return dict(version=tag[1:], name=name, assets=assets, notes=notes[:600],
                digest=assets[name]["digest"].split(":")[1])


def check(exe, root, key):
    current = installed(root, key)
    info = latest(exe, key)
    state = "absent" if not current else ("available" if version(info["version"]) > version(current)
            else "current" if info["version"] == current else "ahead")
    return dict(state=state, current=current, version=info["version"], digest=info["digest"], notes=info["notes"])


def tree(exe, key, number):
    version(number)
    result = api(exe, key, f"/git/trees/v{number}?recursive=1")
    require(not result["truncated"])
    return {e["path"]:e["sha"] for e in result["tree"] if e["type"] == "blob" and e["mode"] == "100644"}


def blob(data):
    return hashlib.sha1(f"blob {len(data)}\0".encode() + data).hexdigest()


def sources(entries, key):
    prefix = "xining-" + key + "/"
    return {n[len(prefix):]:v for n,v in entries.items() if n.startswith(prefix)}


def unchanged(folder, expected):
    contents = {}
    for f in folder.rglob("*"):
        safe_path(f)
        if f.is_file() and "__pycache__" not in f.parts:
            contents[f.relative_to(folder).as_posix()] = blob(f.read_bytes())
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
            require(blob(content) == expected[name], "安装包内容与版本标签不一致")
            files[name] = content
    meta = json.loads(files["codexpp.json"])
    require(meta["id"] == "xining-" + key and meta["version"] == number and meta["renderer"]
            and all(f in files for f in [*meta["renderer"], meta["backend"]["script"]])
            and meta["engines"]["codexpp"] == ">=2.9.12 <3" and meta.get("permissions") == {"routes":[]},
            "插件标识、权限或兼容版本已改变")
    return files


def download(exe, key, info, folder):
    name, number = info["name"], info["version"]
    # Each attempt has its own directory. Never overwrite a partial download.
    for attempt in range(2):
        dst = folder / str(attempt)
        dst.mkdir()
        try:
            gh(exe, "release", "download", "v"+number, "--repo", REPOS[key][0], "--dir", str(dst),
               "--pattern", name, "--pattern", "SHA256SUMS.txt", timeout=45)
            break
        except Problem as failure:
            if attempt or not any(s in str(failure) for s in ("访问失败", "连接超时")):
                raise
    for filename, asset in info["assets"].items():
        path = dst / filename
        require(path.stat().st_size == asset["size"] and "sha256:" + sha(path.read_bytes()) == asset["digest"])
    sums = (dst / "SHA256SUMS.txt").read_bytes()
    require(sums.decode("ascii").strip() == info["digest"] + "  " + name)
    remote = tree(exe, key, number)
    require(remote.get("SHA256SUMS.txt") == blob(sums), "校验文件与版本标签不符")
    return unpack((dst / name).read_bytes(), key, number, sources(remote, key))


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


def install(exe, root, key, target, digest, store, manager, progress):
    return install_many(exe, root, {key:(target,digest)}, store, manager, progress)[key]


def install_many(exe, root, selected, store, manager, progress):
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
            info = latest(exe, key)
            require(target == info["version"] and info["digest"] == digest, "发布内容已变化，请重新检查")
            progress("downloading")
            work = Path(tmp) / key
            work.mkdir()
            files = download(exe, key, info, work)
            progress("verifying")
            originals[key] = current, sources(tree(exe, key, current), key)
            folder = root / ("xining-" + key)
            staged = work / "staged"
            for name, data in files.items():
                dest = staged / name
                dest.parent.mkdir(parents=True, exist_ok=True)
                dest.write_bytes(data)
            unchanged(staged, {n:blob(b) for n,b in files.items()})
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
    exe = gh_path()
    if action == "check":
        return check(exe, root, key)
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
            result = install_many(exe, root, selected, store, manager, progress)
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
