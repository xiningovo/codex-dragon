# 小白龙桌宠

小白龙会在 Codex 页面里陪你工作，气泡显示 5 小时和每周剩余额度，以及今天在本机使用的 Token。

**v1.63.0** · [下载 xining-dragon-1.63.0.zip](https://github.com/xiningovo/codex-dragon/releases/download/v1.63.0/xining-dragon-1.63.0.zip) · [更新日志](./CHANGELOG.md) · [使用说明](./xining-dragon/README.md) · [SHA-256 校验值](./SHA256SUMS.txt)

<img src="./xining-dragon/assets/companion.webp" width="130" alt="捧着茶杯的小白龙">

- 工作时敲键盘，空闲时喝茶，等待确认时举手。任务完成、任务中止和打盹也有各自的动作。
- 单击角色收起或展开气泡，拖动可改变吸附位置。悬停后点齿轮，可以调节大小或查看版本历史。
- 每轮任务完成后显示本轮 Token 和额度变化。额度来自账户快照，同时运行的其他任务也会影响这个数字。
- 两个插件可独立启用。同时安装时，小白龙会在更新后首次打开 Codex 时分别展示两个插件的更新内容。
- 打开齿轮设置里的「插件更新」，可同时或分别检查两个公开仓库，预览本版变化并一键更新。无需安装 GitHub CLI 或登录 GitHub。安装和热重载需要兼容的本地宿主。
- 打开 Codex 时自动检查两个插件的正式版。仅在有新版时弹出变更说明，可单独更新或点「全部更新」。点「稍后」会等到下次启动再提醒。
- 直启版 2.3.0 起可在「设置 → 任务」开启定时预热。需要本机预热工具和 pywin32。配置 CC-Warmup-All 1.4 后，手动和定时预热会覆盖所有托管账号，包括当前账号。每个可用账号可能消耗少量额度。

## 安装

### 已安装小白龙直启版

在小白龙设置的「更新」页检查并安装。定时预热仅限直启版 2.3.0 及以上，插件包不含宿主和预热工具。

### 使用 Codex++

适用于 Windows x64。需要 Codex++（`>=2.9.12 <3`）、可从命令行运行的 Node.js，以及安装在 `%LOCALAPPDATA%\Programs\Python\Python311\python.exe` 的 64 位 Python 3.11。

1. 在 Releases 下载 `xining-dragon-1.63.0.zip`。安装包只包含这个插件，Codex++ 需单独安装。
2. 把 ZIP 内的全部文件直接解压到 `%APPDATA%\Codex++\user_scripts\xining-dragon\`。确认 `codexpp.json` 就在该目录下，避免多套一层文件夹。
3. 打开 Codex++ 的「万物皆拓展 → 本地」，启用「小白龙 · 桌宠」，回到 Codex 查看。

插件沿用原有标识 `xining-dragon`。更新时请保留此目录名。插件从本机读取数据，无需填写 API 密钥。随包提供的 zstandard 模块附有[许可文件](./xining-dragon/backend/zstandard/LICENSE)。
