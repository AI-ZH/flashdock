# 闪渡 FlashDock

**手机扫码，文件和文字秒到电脑。** 一个零依赖、不经过云端、不装手机 App 的局域网互传工具。

[![release](https://img.shields.io/github/v/release/AI-ZH/flashdock?style=flat-square&color=4f46e5)](https://github.com/AI-ZH/flashdock/releases)
[![test](https://img.shields.io/github/actions/workflow/status/AI-ZH/flashdock/test.yml?style=flat-square&label=tests)](https://github.com/AI-ZH/flashdock/actions)
[![license](https://img.shields.io/badge/license-MIT-0891b2?style=flat-square)](LICENSE)
[![node](https://img.shields.io/badge/node-%E2%89%A518-3c873a?style=flat-square)](package.json)

在电脑上运行 `flashdock`，浏览器会打开一个带二维码的面板；手机连同一个 Wi‑Fi 扫一下，就能**双向**传文件、发文字。不用数据线，不用登录，不用装 App，流量不出局域网。

<p align="center">
  <img src="docs/screenshots/pc-after-all.png" width="820" alt="电脑端面板" />
</p>
<p align="center">
  <img src="docs/screenshots/phone-with-zip.png" width="250" alt="手机端：接收电脑发来的文件" />
  &nbsp;&nbsp;
  <img src="docs/screenshots/phone-after-send.png" width="250" alt="手机端：发送文件到电脑" />
  &nbsp;&nbsp;
  <img src="docs/screenshots/phone-dark.png" width="250" alt="手机端深色模式" />
</p>

## 为什么是它

- **扫码即连**：二维码里带着一次性配对链接，手机相机 / 微信 / 浏览器扫一下就能用，没有任何学习成本。
- **双向都顺手**：手机发给电脑的文件直接落进电脑的 `下载/FlashDock`；电脑发给手机的文件在手机上点「保存到手机」即可，图片还能直接看大图。
- **真正的日常细节**：多选、整个文件夹（保留目录结构）、拖拽、`Ctrl+V` 粘贴截图、实时进度/速度、取消/重试、同名文件自动加序号不覆盖、长文本折叠、一键复制、传输记录刷新不丢。
- **零依赖**：整台工具只用 Node.js 内置模块写成（连二维码编码器都是自己实现的，并和 ISO 18004 参考实现逐模块比对过）。`npx` 一行就能跑，不需要装一堆包。
- **隐私干净**：不注册、不联网、无遥测；数据只在你的电脑和手机之间直连；每次启动换一把随机配对钥匙，可随时「刷新二维码」踢掉旧设备。
- **照顾两端**：电脑端和手机端分开设计，深色 / 浅色自动适配，中 / 英双语。

## 安装

需要电脑上有 [Node.js](https://nodejs.org) 18 或更新版本。任选一种：

```bash
# 方式一：免安装直接运行
npx github:AI-ZH/flashdock

# 方式二：装成全局命令（推荐，之后随时输入 flashdock）
npm install -g github:AI-ZH/flashdock
flashdock
```

**不想装 Node？** 到 [Releases](https://github.com/AI-ZH/flashdock/releases) 下载对应系统的单文件可执行程序，双击 / 运行即可：

| 系统 | 下载 | 首次运行提示 |
| --- | --- | --- |
| Windows 10/11 | `flashdock-windows-x64.exe` | SmartScreen 弹窗时点「更多信息 → 仍要运行」 |
| macOS Apple 芯片 | `flashdock-darwin-arm64` | 首次被拦截时右键 → 打开；或终端执行 `xattr -dr com.apple.quarantine ./flashdock-darwin-arm64` |
| macOS Intel | `flashdock-darwin-x64` | 同上 |
| Linux x64 / arm64 | `flashdock-linux-x64` / `flashdock-linux-arm64` | 先 `chmod +x` |

> 单文件版由 Bun 编译发布，未做商业代码签名，所以系统会礼貌性地拦一下，属于正常现象。

## 三步开始用

1. 在电脑上运行 `flashdock`（会自动打开电脑端面板；终端里也会打印二维码和链接）。
2. 让手机连上和电脑**同一个 Wi‑Fi**，用相机或微信「扫一扫」扫描屏幕上的二维码。
3. 手机上出现「已连接至 你的电脑」后，直接互发文件或文字。

电脑端收到的东西默认保存在 `~/Downloads/FlashDock`（Windows 为「下载\FlashDock」），文件名和手机上的完全一样；重名自动变成 `文件名 (1)`，不会覆盖旧文件。

### 手机端能做什么

| 操作 | 说明 |
| --- | --- |
| 发送文件 / 相册 / 拍照 | 顶部三个大按钮，手机本地文件、照片视频、现场拍照都行，支持多选 |
| 发文字 | 输入框回车或点发送，电脑立刻弹出记录，一键「复制」 |
| 收电脑的文件 | 点「保存到手机」；图片点缩略图直接看大图，视频 / 音频 / PDF 还能「预览」 |
| 管理记录 | 删除单条、清空列表；刷新页面后记录还在 |

### 电脑端能做什么

| 操作 | 说明 |
| --- | --- |
| 收手机文件 | 自动保存到保存目录，每条记录带「打开位置」按钮直达文件夹 |
| 发文件给手机 | 拖拽文件 / 文件夹到窗口，或点击选择、`Ctrl+V` 粘贴截图 |
| 发文字 | 输入后按 `Enter` 发送（`Shift+Enter` 换行），手机上点「复制」即可用 |
| 管理连接 | 多网卡可切换网络；「刷新二维码」让旧手机立刻失效；在线设备一目了然 |

## 命令选项

```text
flashdock [选项]

  -p, --port <端口>      指定端口（默认 4321，被占用时自动顺延）
  -d, --dir <目录>       收到的文件保存到该目录（默认 ~/Downloads/FlashDock）
      --name <名称>      这台电脑显示给手机的名称（默认主机名）
      --max-size <MB>    单个文件大小上限（默认不限）
      --no-open          不自动打开电脑端页面
      --no-qr            不在终端打印二维码（只显示链接）
  -h, --help             显示帮助
  -v, --version          显示版本号
```

终端里会同时打印一个二维码和两条链接：

- **手机扫码打开**：`http://<电脑局域网 IP>:4321/j/<配对码>`（就是二维码里的内容）
- **电脑端面板**：`http://localhost:4321/#t=<配对码>`（自动在浏览器打开）

## 它是怎么工作的

```text
┌──────────────┐   同一 Wi‑Fi 局域网   ┌─────────────────────────────┐
│ 手机浏览器    │ ⇄  HTTP 上传 / 下载   │ 电脑上的 FlashDock 进程      │
│ （扫码打开）  │ ⇄  SSE 实时推送       │  ├─ 网页界面 public/         │
└──────────────┘                      │  ├─ 文件 → ~/Downloads/FlashDock
                                      │  └─ 记录 → ~/.flashdock/db.json
                                      └─────────────────────────────┘
```

- 电脑上跑的是一个单进程 Node 服务：静态页面 + JSON API + 一条 SSE 长连接负责「谁上线了 / 收到了什么 / 传输进度」。
- 文件采用流式上传（`POST /api/upload`，边收边写盘），不经过内存整体缓冲，大文件也稳；下载支持 `Range`（视频拖动进度条、iOS 预览都靠它）。
- 配对码每次启动随机生成（32 位十六进制），所有 API、SSE、下载链接都要校验；电脑端页面把配对码放在 URL `#` 后面，不会出现在服务端访问日志里。
- 历史记录保存在 `~/.flashdock/db.json`（最多保留最近 300 条）；在界面里删除文件记录时，保存目录里的对应文件也会一起删掉，「清空记录」则只清列表、文件保留。

## 常见问题

**扫码后页面打不开？**
1. 确认手机和电脑连的是同一个 Wi‑Fi（不是访客网络或手机热点）。
2. 关掉电脑 / 手机上的 VPN、代理软件再试。
3. Windows 第一次运行时防火墙会询问，请勾选「专用网络」并允许；如果已经点过取消，到「Windows 安全中心 → 防火墙和网络保护 → 允许应用通过防火墙」里把 Node.js（或 flashdock）勾上。
4. 电脑有多块网卡（Docker、虚拟机、VPN 虚拟网卡）时，在电脑端面板的「网络」下拉框里换一个 `192.168.x.x` / `10.x.x.x` 地址，二维码会立刻跟着变。
5. 路由器开了「AP 隔离 / 访客隔离」时，同一 Wi‑Fi 下设备也不能互访，需要关掉该功能。

**文件保存在哪里？可以改吗？**
默认 `~/Downloads/FlashDock`，启动时加 `--dir` 即可修改，例如 `flashdock --dir ~/Desktop/收件箱`。

**微信里点「保存到手机」没反应？**
微信内置浏览器不允许直接下载文件，页面顶部会提示：点右上角「···」→「在浏览器打开」即可。

**iPhone 保存的文件在哪？**
Safari 里点「保存到手机」后会存到「文件」App 的「下载项」；图片也可以在缩略图上点开大图后长按保存到相册。

**电脑重启 / 重新运行后，手机页面还能用吗？**
配对码每次启动都会变，旧手机会自动提示「配对已失效」，重新扫一下屏幕上的新二维码就行。

**在公共 Wi‑Fi 下安全吗？**
传输只在局域网内，不经过任何服务器。如果不放心，用完后在电脑端面板点「刷新二维码」，旧链接立即作废；也可以直接 `Ctrl+C` 退出程序。请注意它面向「可信任的局域网」，没有做传输层加密（HTTPS）。

**会不会上传到外网 / 需要流量？**
不会。页面资源全部由你电脑上的进程提供，没有任何外网请求、统计或账号体系。

## 常见问题（English）

**FlashDock** lets your phone scan a QR code shown on your computer and transfer files & text both ways over the local Wi‑Fi network — no app install, no cloud, no account.

```bash
npx github:AI-ZH/flashdock      # or: npm i -g github:AI-ZH/flashdock && flashdock
```

- The PC panel opens at `http://localhost:4321`; scan the QR with your phone (same Wi‑Fi).
- Received files are saved to `~/Downloads/FlashDock` (change with `--dir`).
- The UI is bilingual (中文 / English) — use the `EN` button in the corner.
- Inside WeChat, tap `···` → “Open in Browser” to download files.
- Windows Firewall may ask for permission on first launch — allow it on private networks.

## 开发与测试

```bash
git clone https://github.com/AI-ZH/flashdock.git
cd flashdock
npm test          # 14 个测试：二维码矩阵对照参考实现、存储与路径清洗、HTTP API / SSE / Range / 安全边界
node bin/flashdock.js --port 4400 --no-open
```

项目结构：

```text
bin/flashdock.js       命令行入口（参数解析、终端二维码、自动开浏览器）
src/server.js          HTTP 服务 + API + SSE + 安全响应头
src/store.js           文件落盘、去重命名、路径清洗、历史记录
src/qr.js              零依赖二维码编码器（字节模式 / M 级纠错 / 版本 1–10，输出 SVG 与终端 ANSI）
src/net.js             局域网网卡挑选（自动优先 192.168 / 10 / 172.16 并降权虚拟网卡）
public/                电脑端 & 手机端共用的单页界面（原生 JS，无框架、无构建）
test/                  node:test 测试（含与 ISO 18004 参考实现逐模块比对的夹具）
scripts/               内嵌资源 & 单文件二进制构建脚本（需要 Bun）
docs/screenshots/      README 用截图
```

想自己构建单文件版：安装 [Bun](https://bun.sh) 后运行 `bash scripts/build-release.sh`，产物在 `dist/`。

## 许可

[MIT](LICENSE) © AI-ZH