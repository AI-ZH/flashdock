# 闪渡 FlashDock

**手机扫码，文件和文字秒到电脑；两台手机扫同一个码也能直接互传；打开网页版，一台发起、另一台扫码或输入 6 位验证码就能点对点直传。** 一个零依赖、不经过云端、不装手机 App 的互传工具。

[![release](https://img.shields.io/github/v/release/AI-ZH/flashdock?style=flat-square&color=4f46e5)](https://github.com/AI-ZH/flashdock/releases)
[![test](https://img.shields.io/github/actions/workflow/status/AI-ZH/flashdock/test.yml?style=flat-square&label=tests)](https://github.com/AI-ZH/flashdock/actions)
[![license](https://img.shields.io/badge/license-MIT-0891b2?style=flat-square)](LICENSE)
[![node](https://img.shields.io/badge/node-%E2%89%A518-3c873a?style=flat-square)](package.json)

在电脑上运行 `flashdock`，浏览器会打开一个带二维码的面板；手机连同一个 Wi‑Fi 扫一下，就能传文件、发文字。**第二台手机再扫同一个码（或让第一台手机点「邀请」把二维码/链接发给它），两台手机之间也能立刻互传**——不用数据线，不用登录，不用装 App，流量不出局域网。

**不想装程序 / 临时在别的设备上传？** 直接打开 **[直传网页版](https://ai-zh.github.io/flashdock/direct.html)**：手机或电脑的浏览器都行。一台点「我来发起」展示二维码和 **6 位验证码**，另一台**扫一下发起码或在界面输入这 6 位验证码**就自动完成 WebRTC 点对点加密直连（加密应答经公共 MQTT 信令自动回传给发起方），不用互扫、不用第二步；随后即可互传文件与文字，文件与文字本身不经过任何中转服务器。

<p align="center">
  <img src="docs/screenshots/pc-after-all.png" width="860" alt="电脑端面板：三台设备在线，记录来自不同手机" />
</p>
<p align="center">
  <img src="docs/screenshots/phone-invite.png" width="250" alt="手机端：邀请另一台手机" />
  &nbsp;&nbsp;
  <img src="docs/screenshots/phone-from-peer.png" width="250" alt="手机端：收到另一台手机发来的图片" />
  &nbsp;&nbsp;
  <img src="docs/screenshots/phone-after-send.png" width="250" alt="手机端：自己发送的记录与电脑发来的文件" />
</p>

## 纯网页直连：手机 ↔ 手机、电脑 ↔ 手机

不想在电脑上装任何东西，或者手边只有两台手机？两台设备各自打开 **[ai-zh.github.io/flashdock/direct.html](https://ai-zh.github.io/flashdock/direct.html)**（GitHub Pages 托管的纯静态页面，手机和电脑浏览器都可用），连同一个 Wi‑Fi（或一台开热点）：

1. 设备 A 点「我来发起」，屏幕上出现配对二维码和 6 位验证码——二维码是一条**带验证码的配对链接**（`https://ai-zh.github.io/flashdock/direct.html#j=FD1.…&c=123456`）：另一台设备用**系统相机直接扫**、在页面点「扫码 / 输码加入」扫，或者打开直传页直接输入这 6 位验证码（首页唯一的手动入口「输入发起人的 6 位验证码」），都走同一条直连流程。
2. 设备 B 扫到 / 输入验证码后，会立即用自己的连接信息生成应答，并通过公共 MQTT 信令（topic 由验证码哈希派生、载荷用验证码经 PBKDF2 21 万次迭代派生的 AES‑GCM 密钥加密）自动回传给 A，两台设备**直接连上进入聊天**，**不需要 A 再扫 B 的应答码**。A 页面也会实时显示等待 / 已连上状态。
3. **只有自动回传失败时才回落互扫**（例如信令不可达、路由器拦截）：B 页面会自动出现「应答码」，此时 A 点「扫描对方的应答码」扫 B 屏幕，或在发起页点「对方给了 6 位应答码？输入应答码」输入 B 屏幕上的 6 位数字即可；复制 / 粘贴长「连接码」的入口收在配对页底部的「备用连接码（离线时用）」折叠项里，日常不用管。
   - **验证码 ≠ 连接码**：验证码是 6 位数字（发起方二维码上方），靠联网的信令自动交换连接信息；连接码是 `FD1.…` 长串 / 链接（自带完整连接信息，可离线互贴），只在完全没网或信令被拦时当备用。
4. 连上后互相发文件、相册、拍照、文字，收到方一键「保存到设备」或「复制」。
5. **扫错码不用猜**：扫到自己的发起码、或两台都点了「我来发起」时扫到对方的发起码，会暂停扫描并弹出说明面板（不会再反复弹 toast）；两台都发起时还可以一键「让这台设备加入对方」，自动切换成加入方并直接连上。
   - **隐私说明**：握手阶段仅把**加密后的连接信息**经公共 MQTT 信令 `broker.emqx.io` 转发，文件与文字始终走 WebRTC 点对点直传；验证码每次发起随机生成，断开后立即失效。完全不联网的纯离线场景仍可用「复制 / 粘贴连接码」互贴原始连接码。

**电脑怎么连手机？** 电脑浏览器打开同一个网址（macOS / Windows / Linux 都可以）：
- **推荐：手机发起、电脑加入（电脑不需要摄像头）。** 手机点「我来发起」→ 点「复制连接码」把带验证码的配对链接发到电脑（微信文件传输助手、聊天软件等）→ 电脑打开链接，或在直传页点「已有连接码？粘贴连接码」把链接粘进去，电脑会自动回传应答并直接连上；也可以直接在电脑上输入手机屏幕上的 6 位验证码。若自动回传失败，电脑才会出现应答码，此时用手机扫一下即可。
- **电脑发起、手机加入。** 电脑点「我来发起」显示二维码和 6 位验证码 → 手机用系统相机扫码打开链接（或点「扫码 / 输码加入」扫、或直接输入 6 位验证码）→ 手机自动回传应答、直接连上。
- 连上后电脑端同样能选文件 / 相册 / 拍照、打字发送，也可以直接把文件**拖进页面**发送；对方发来的文件点「保存到设备」即可。

- **不需要任何服务器**：页面是静态的；两台设备之间用 WebRTC DataChannel 建立 DTLS 端到端加密直连，同一 Wi‑Fi 下数据直接在局域网内走，GitHub Pages 只负责把这份网页发下来，看不到、也中转不了任何传输内容。
- **配对码很小**：浏览器生成的会话描述被压成约 120–140 个字符的自定义二进制配对码（`FD1.…`），再用 L 级纠错二维码编码——点阵稀疏、好扫。发起端二维码会包成带验证码的链接（`direct.html#j=FD1.…&c=123456`），回落互扫时应答端二维码包成链接（`direct.html#a=FD1.…`），系统相机扫出来就是一个可点开的网页；不扫码时也能互贴原始连接码。
- **扫码有多重兜底**：实时扫码优先用浏览器原生 BarcodeDetector（Android Chrome 识别更快），不支持时退回内置 jsQR；摄像头不可用（例如微信内置浏览器）时可点「拍张照识别二维码」调起系统相机拍对方屏幕，或「从相册选二维码图片」，识别都走 jsQR；还有「粘贴连接码」。
- **连接后**：发送文件 / 相册 / 拍照（可多选）、文字与链接；16 KB 分块 + 背压流式发送，大文件实时进度；收到图片点缩略图看大图；对方断开会被立刻感知。
- **可安装为应用（PWA）**：页面右上角有「安装应用」按钮。Chrome / Edge（电脑与 Android）会直接调起浏览器原生安装确认，装好后像独立 App 一样从主屏幕 / 开始菜单 / 程序坞一键打开；iOS Safari 与微信内置浏览器会弹出对应的「添加到主屏幕 / 在浏览器打开」分步引导。`manifest.webmanifest` + `sw.js` 会缓存离线页面外壳，断网也能从桌面打开页面；首次加载仍需联网，文件与文字始终点对点直传。
- **限制说明**：两台设备都需要先联网把页面打开一次（之后传输不需要外网）；接收文件是把内容收进浏览器内存后再存成文件，超大文件受设备可用内存限制；公共 Wi‑Fi 若开了「AP 隔离」，请改由一台手机开热点。界面中 / 英双语、深色 / 浅色自动适配。电脑版侧栏也留了入口（`/direct.html`，本地运行时可用；摄像头扫码需 HTTPS，Pages 版满足）。

<p align="center">
  <img src="docs/screenshots/pages-landing.png" width="760" alt="直传落地页" />
</p>
<p align="center">
  <img src="docs/screenshots/direct-home.png" width="240" alt="直传首页：我来发起 / 扫码加入" />
  &nbsp;&nbsp;
  <img src="docs/screenshots/direct-host.png" width="240" alt="发起连接：显示含配对链接的二维码" />
  &nbsp;&nbsp;
  <img src="docs/screenshots/direct-answer.png" width="240" alt="扫码打开链接后自动加入并显示应答码" />
</p>
<p align="center">
  <img src="docs/screenshots/pc-direct-host.png" width="760" alt="电脑端发起连接：手机用系统相机扫码或页面扫码加入" />
</p>
<p align="center">
  <img src="docs/screenshots/pc-direct-answer.png" width="300" alt="电脑打开手机发来的链接后显示应答码" />
  &nbsp;&nbsp;
  <img src="docs/screenshots/pc-direct-chat.png" width="420" alt="电脑与手机直连后互传文字和文件" />
</p>
<p align="center">
  <img src="docs/screenshots/direct-code-pair.png" width="240" alt="发起页显示 6 位验证码，对方可输入验证码配对" />
  &nbsp;&nbsp;
  <img src="docs/screenshots/direct-code-sheet.png" width="240" alt="输入 6 位验证码配对" />
  &nbsp;&nbsp;
  <img src="docs/screenshots/direct-scan-guide.png" width="240" alt="扫到发起码时的引导：直接说明该扫应答码" />
</p>
<p align="center">
  <img src="docs/screenshots/direct-install-sheet.png" width="240" alt="安装为应用：分平台安装步骤引导" />
  &nbsp;&nbsp;
  <img src="docs/screenshots/direct-received.png" width="240" alt="收到文字与图片，一键保存到设备" />
  &nbsp;&nbsp;
  <img src="docs/screenshots/direct-a-feed.png" width="240" alt="自己发出的内容与对方回复" />
  &nbsp;&nbsp;
  <img src="docs/screenshots/direct-home-dark.png" width="240" alt="直传深色模式" />
</p>

## 为什么是它

- **纯网页也能直传（手机 ↔ 手机、电脑 ↔ 手机）**：打开 [直传网页版](https://ai-zh.github.io/flashdock/direct.html)，一台发起、另一台扫码或输入 6 位验证码即可直连，还能「安装应用」装成 PWA（WebRTC DataChannel，DTLS 端到端加密），文件与文字在局域网内点对点直传，GitHub Pages 只托管静态页面、看不到也中转不了内容；摄像头不方便时可用「从相册选二维码图片」或互贴「连接码」。详见下文「[纯网页直连](#纯网页直连手机--手机电脑--手机)」。
- **扫码即连，手机之间也能互传**：二维码里带着一次性配对链接。手机 A 连上后，在顶部点「邀请」会出现自己的邀请二维码和链接，手机 B 一扫（或打开分享过去的链接）就进入同一个传输空间：A 发的照片、文字、压缩包，B 立刻收到，点「保存到手机」就行，反过来也一样。
- **每台设备都有名字，不搞混**：默认自动识别 iPhone / Android 手机；点「邀请 → 本机名称」可以改成「小明的 iPhone」，之后所有设备看到的发送者都会同步更新，两台同名手机也能区分开（每台设备有独立身份 ID，在线列表不会重复或串号）。
- **双向都顺手**：手机发的文件和文字会广播给所有其他已连接设备；电脑同时归档到 `下载/FlashDock`；电脑发给手机的，手机点「保存到手机」即可，图片能直接看大图。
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
4. **想和另一台手机互传？** 拿起第一台手机，点顶部「邀请」，让第二台手机扫屏幕上的邀请码；或者把链接复制 / 分享给对方在浏览器打开。两台手机就能互相收发。

电脑端收到的东西默认保存在 `~/Downloads/FlashDock`（Windows 为「下载\FlashDock」），文件名和手机上的完全一样；重名自动变成 `文件名 (1)`，不会覆盖旧文件。

> 同一个二维码对应**同一个传输空间**：所有已连接设备（电脑 + 每台手机）共享一份传输记录，彼此发送的内容会实时出现在所有设备的列表里，并标明发送者。别把二维码或邀请链接给不相干的人；不放心时在电脑端点「刷新二维码」即可让所有旧连接失效。

### 手机端能做什么

| 操作 | 说明 |
| --- | --- |
| 发送文件 / 相册 / 拍照 | 顶部三个大按钮，手机本地文件、照片视频、现场拍照都行，支持多选 |
| 发文字 | 输入框回车或点发送，其他设备立刻弹出记录，一键「复制」 |
| 收他人发来的文件 | 无论来自电脑还是另一台手机，都带有「保存到手机」按钮；图片点缩略图直接看大图，视频 / 音频 / PDF 还能「预览」 |
| 邀请另一台手机 | 顶部「邀请」：显示本机的邀请二维码与链接，可复制链接或调用系统分享（微信 / 隔空投送等） |
| 本机改名 | 「邀请」弹层底部可改本机名称（最多 24 字），改完其他设备立刻显示新名字 |
| 管理记录 | 删除单条、清空列表；刷新页面后记录还在 |

<p align="center">
  <img src="docs/screenshots/phone-with-text.png" width="245" alt="手机端：收到另一台手机发来的文字并一键复制" />
  &nbsp;&nbsp;
  <img src="docs/screenshots/phone-with-zip.png" width="245" alt="手机端：接收文件与文字" />
  &nbsp;&nbsp;
  <img src="docs/screenshots/phone-dark.png" width="245" alt="手机端深色模式" />
</p>

### 电脑端能做什么

| 操作 | 说明 |
| --- | --- |
| 收手机文件 | 自动保存到保存目录，每条记录带「打开位置」按钮直达文件夹，并标明来自哪台手机 |
| 发文件给手机 | 拖拽文件 / 文件夹到窗口，或点击选择、`Ctrl+V` 粘贴截图 |
| 发文字 | 输入后按 `Enter` 发送（`Shift+Enter` 换行），手机上点「复制」即可用 |
| 管理连接 | 在线设备列出电脑和每台手机（按独立设备 ID 去重）；多网卡可切换网络；「刷新二维码」让所有手机立刻失效；可在本机页面切换中 / 英文与深色模式 |

<p align="center">
  <img src="docs/screenshots/pc-dark.png" width="640" alt="电脑端深色模式" />
</p>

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
│ 手机 A 浏览器 │ ⇄  HTTP 上传 / 下载   │ 电脑上的 FlashDock 进程      │
│ （扫码打开）  │ ⇄  SSE 实时推送       │  ├─ 网页界面 public/         │
└──────────────┘        ⇅              │  ├─ 文件 → ~/Downloads/FlashDock
┌──────────────┐   同一传输空间、即时   │  └─ 记录 → ~/.flashdock/db.json
│ 手机 B 浏览器 │ ⇄  中转与同步         └─────────────────────────────┘
│ （扫邀请码）  │
└──────────────┘
```

- 电脑上跑的是一个单进程 Node 服务：静态页面 + JSON API + 一条 SSE 长连接负责「谁上线了 / 收到了什么 / 传输进度」。手机之间互传时，数据在电脑进程内即时中转与同步，**全程仍在局域网内，不经过任何云端服务器**。
- 每台设备（电脑、手机 A、手机 B…）在浏览器里生成一个稳定的设备 ID，随请求带给电脑；消息和文件记录会带上发送者 ID 与设备名，其他设备据此区分「我发出的」和「来自某某」。
- 同一台设备重连（网络抖动、改名）时会替换掉旧的长连接，在线列表不会重复堆叠；设备改名即时同步给所有在线设备。
- 文件采用流式上传（`POST /api/upload`，边收边写盘），不经过内存整体缓冲，大文件也稳；下载支持 `Range`（视频拖动进度条、iOS 预览都靠它）。手机 → 手机的文件同样经由电脑落盘归档，再由对方的浏览器下载。
- 配对码每次启动随机生成（32 位十六进制），所有 API、SSE、下载链接都要校验；电脑端页面把配对码放在 URL `#` 后面，不会出现在服务端访问日志里。
- 历史记录保存在 `~/.flashdock/db.json`（最多保留最近 300 条）；在界面里删除文件记录时，保存目录里的对应文件也会一起删掉，「清空记录」则只清列表、文件保留。任意一台设备的删除 / 清空都会实时同步到所有设备。

## 常见问题

**扫码后页面打不开？**
1. 确认手机和电脑连的是同一个 Wi‑Fi（不是访客网络或手机热点）。
2. 关掉电脑 / 手机上的 VPN、代理软件再试。
3. Windows 第一次运行时防火墙会询问，请勾选「专用网络」并允许；如果已经点过取消，到「Windows 安全中心 → 防火墙和网络保护 → 允许应用通过防火墙」里把 Node.js（或 flashdock）勾上。
4. 电脑有多块网卡（Docker、虚拟机、VPN 虚拟网卡）时，在电脑端面板的「网络」下拉框里换一个 `192.168.x.x` / `10.x.x.x` 地址，二维码会立刻跟着变。
5. 路由器开了「AP 隔离 / 访客隔离」时，同一 Wi‑Fi 下设备也不能互访，需要关掉该功能。

**第二台手机怎么加入？两台手机怎么互传？**
在同一个 Wi‑Fi 下，直接扫电脑屏幕上的二维码也行；或者在第一台手机顶部点「邀请」，把弹层里的二维码给第二台手机扫，或点「复制链接」/「分享…」发给对方用浏览器打开。加入后，任意一台手机发送文件或文字，另一台手机的记录里立刻出现，点「保存到手机」或「复制」即可。

**两台手机名字一样怎么办？**
点「邀请」→「本机名称」改成不同的名字（比如「小明的 iPhone」「小红的手机」），点保存后所有设备的列表和发送者标注都会立刻更新。

**手机之间传文件，电脑上会留存吗？**
会。电脑是这次传输的中枢，所有收到的文件都会归档到保存目录，方便你之后在电脑上继续用；传输记录里能看到每一份文件来自哪台设备。如果不希望留存，随时可以在任意设备上删除该条记录（电脑磁盘上的文件会一并删除）。

**手机 ↔ 手机、电脑 ↔ 手机怎么用网页版互传？**
两台设备都打开 [直传网页版](https://ai-zh.github.io/flashdock/direct.html)（手机可把网址发到微信聊天再点开，电脑直接输入网址）。一台点「我来发起」展示二维码（内容是配对链接），另一台用系统相机直接扫码就能打开页面并自动加入，或在页面里点「扫码加入」扫它；加入方随后出现「应答码」，发起方扫它一次即直连，不需要登录或安装 App。电脑端若没有摄像头，可用「复制连接码 / 粘贴连接码」把配对链接和应答码在两台设备间互换完成握手（更省事的做法：手机发起、把链接发到电脑打开，再由手机扫电脑上的应答码）。

**网页直传需要联网吗？安全吗？**
只有「打开页面」这一步需要联网（页面托管在 GitHub Pages 上）；配对和传文件本身是手机与手机之间的 WebRTC DTLS 端到端加密直连，数据不经过 GitHub 或任何服务器。用完关掉网页连接即断开。注意公共 Wi‑Fi 开了「AP 隔离」时两台手机无法互访，用其中一台开热点即可。

**网页直传扫码没反应 / 摄像头打不开？**
可能是浏览器未授予摄像头权限（微信内置浏览器常拿不到摄像头）：点扫码界面下方的「拍张照识别二维码」直接拍对方屏幕，或点「从相册选二维码图片」把对方二维码截图 / 拍照后选进来识别；也可以用「复制连接码 / 粘贴连接码」直接完成配对。

**一直提示「连接失败」？**
请确认两台设备连的是同一个 Wi‑Fi（不要一台 Wi‑Fi、一台用流量）；公共 Wi‑Fi 开了「AP 隔离」时改由一台手机开热点。确认后重新点「重新生成二维码」再走一遍即可。

**文件保存在哪里？可以改吗？**
默认 `~/Downloads/FlashDock`，启动时加 `--dir` 即可修改，例如 `flashdock --dir ~/Desktop/收件箱`。

**微信里点「保存到手机」没反应？**
微信内置浏览器不允许直接下载文件，页面顶部会提示：点右上角「···」→「在浏览器打开」即可。

**iPhone 保存的文件在哪？**
Safari 里点「保存到手机」后会存到「文件」App 的「下载项」；图片也可以在缩略图上点开大图后长按保存到相册。

**电脑重启 / 重新运行后，手机页面还能用吗？**
配对码每次启动都会变，旧手机会自动提示「配对已失效」，重新扫一下屏幕上的新二维码（或新的邀请码）就行。

**在公共 Wi‑Fi 下安全吗？**
传输只在局域网内，不经过任何服务器；但同一个二维码对应同一个传输空间，所有连入的设备都能看到彼此发送的内容。别把二维码或邀请链接给不相干的人；用完后在电脑端面板点「刷新二维码」，所有旧链接立即作废，也可以直接 `Ctrl+C` 退出程序。请注意它面向「可信任的局域网」，没有做传输层加密（HTTPS）。

**会不会上传到外网 / 需要流量？**
不会。页面资源全部由你电脑上的进程提供，没有任何外网请求、统计或账号体系。

## Frequently Asked Questions (English)

**FlashDock** lets your phone scan a QR code shown on your computer and transfer files & text over the local Wi‑Fi network — no app install, no cloud, no account. **No computer around?** Open **[ai-zh.github.io/flashdock/direct.html](https://ai-zh.github.io/flashdock/direct.html)** on both phones and scan twice (start code → reply code) to get a direct WebRTC peer-to-peer encrypted link — no server relays your data. **Several phones can join the same room** (scan the same QR, or tap **Invite** on the first phone to show an invite QR / copy link / share) and exchange files and text directly with each other, with the computer relaying and archiving everything locally.

```bash
npx github:AI-ZH/flashdock      # or: npm i -g github:AI-ZH/flashdock && flashdock
```

- The PC panel opens at `http://localhost:4321`; scan the QR with your phone (same Wi‑Fi).
- Tap **Invite** on a phone to show its invite QR / link and to rename the device (e.g. “Ming’s iPhone”) so other devices see who sent what.
- Everything a device sends appears on every other connected device, labelled with the sender; received files can be saved to the phone with one tap.
- Received files are archived on the computer in `~/Downloads/FlashDock` (change with `--dir`).
- The UI is bilingual (中文 / English) — use the `EN` / `中文` button in the corner.
- Inside WeChat, tap `···` → “Open in Browser” to download files.
- Windows Firewall may ask for permission on first launch — allow it on private networks.
- All devices that scanned the same code share one transfer room. Refresh the QR code on the computer to revoke every old link at once.

## 更新日志

- **v1.5.1** — 界面只保留「验证码」，收起「连接码」：
  - 首页去掉「已有连接码？粘贴连接码」，只保留「输入发起人的 6 位验证码」按钮，并加一行说明「验证码就是发起方二维码上方那 6 位数字」，避免和连接码混淆。
  - 配对页把「复制连接码 / 粘贴连接码」和长提示收进底部「备用连接码（离线时用）」折叠项，默认不占版面；自动直连流程完全不碰它。
  - 落地页英文说明同步为新入口文案；Service Worker 缓存版本升至 `v1.5.1`。
- **v1.5.0** — 支持安装为 PWA 应用：
  - **安装入口**：直传页顶栏新增「安装应用」按钮，落地页新增「安装到设备」按钮；已安装 / 以独立窗口打开时自动隐藏。
  - **原生安装 + 分平台引导**：Chrome / Edge（桌面、Android）拦截 `beforeinstallprompt`，点按钮直接调起浏览器安装确认，安装完成后提示并隐藏入口；iOS Safari、Android、桌面与微信内置浏览器分别展示对应的 3 步图文引导（添加到主屏幕 / 安装应用 / 在浏览器打开）。
  - **manifest 与图标**：新增 Pages 版 `manifest.webmanifest`（`display: standalone`、`start_url: ./direct.html`、any + maskable 的 192 / 512 图标）；补充生成 `icon-maskable-192.png`、`icon-maskable-512.png` 适配 Android 自适应图标，本地版 manifest 同步更新。
  - **Service Worker 离线壳**：新增 `sw.js`，安装时预缓存页面与脚本 / 样式 / 图标；导航与脚本网络优先、断网回退缓存，图标缓存优先；跨域（MQTT / STUN）与文件传输不拦截。断网后仍可从桌面 / 主屏幕打开直传页；每次发版递增 `VERSION` 清理旧缓存。
  - 落地页同步修正流程文案（自动直连、无需互扫），README 与截图更新。
- **v1.4.0** — 一步直连：扫发起人的码 / 输入发起人的验证码就能直接连上：
  - **不再要求互扫**：发起方二维码现在携带 6 位验证码（`#j=…&c=…`）。加入方无论在页面里「扫码 / 输码加入」扫它、用系统相机扫码打开链接，还是直接在首页输入发起人的 6 位验证码，都会立刻生成应答并通过验证码对应的加密信令频道自动回传给发起方，两台设备直接进入聊天。扫完不再出现「让对方扫这个应答码」的第二张码。
  - **文案与入口重排**：首页入口改为「扫码 / 输码加入」「输入发起人的 6 位验证码」；发起页说明改为「扫它自动直连，或输入下方 6 位验证码」；双发起时一键「让这台设备加入对方」也走直连通道。
  - **兜底不丢**：自动回传超时或信令不可达时，加入方会自动切回原来的「应答码互扫」（并 toast 说明）；不带验证码的旧式发起码仍走原互扫 / 输入应答码流程。输入框支持粘贴带 `&c=` 的链接自动直连。
  - 新增 6 项端到端测试覆盖：扫码直连、输入验证码直连、打开链接直连、信令不可达回落、扫到自己的码引导、旧式应答码互扫。
- **v1.3.1** — 真机连不上时的排查与增强：
  - **连接诊断**：连接失败时页面新增「查看连接诊断」，记录本机 / 对方实际交换的 ICE 候选（host / srflx、是否 mDNS `.local`）、PeerConnection 各阶段状态与时间线、STUN 错误（`icecandidateerror`）以及每个候选对的 `requestsSent / responsesReceived` 统计，可一键复制或截图发给开发者定位原因。
  - **失败提示更具体**：微信内置浏览器失败时直接提示点右上角「…」→「在浏览器打开」用系统浏览器重试；其他情况提示可重新生成重试，若路由器开了「AP 隔离 / 访客网络」，建议两台都改用系统浏览器（Chrome）或一台开热点让另一台连接。
  - **STUN 与候选改进**：候选从 8 个提高到 12 个；STUN 列表改为 `stun.miwifi.com`、`stun.chat.bilibili.com`（国内响应快）+ `stun.cloudflare.com`、`stun.l.google.com` 兜底；二维码生成前会真正等待 STUN 反射候选（srflx）返回（最长 3.6 秒，期间显示「正在准备连接信息…」），避免路由器拦截 mDNS 时候选里只剩不可解析的 `.local`。
- **v1.3.0** — 连得更顺：6 位验证码配对 + 扫错码引导：
  - **6 位数字验证码配对**：发起方在二维码上方直接显示 6 位验证码（可一键复制），另一台打开直传页点「有 6 位验证码？输入验证码配对」输入数字，就会经公共 MQTT 信令（`wss://broker.emqx.io:8084/mqtt`）自动找到对方并完成 WebRTC 握手；握手信息用验证码经 PBKDF2（21 万次迭代）派生的 AES‑GCM 密钥加密，topic 也由验证码哈希派生；文件与文字仍点对点直传。输入不足 6 位即时提示，12 秒找不到对方给出确认提示，可随时取消重试；信令不可达时自动提示改用扫码。
  - **扫错码直接引导**：在「扫描对方的应答码」时扫到发起码（或「扫码加入」时扫到应答码），不再每帧重复弹 toast，而是暂停扫描并弹出说明面板——告诉你扫到的是什么码、接下来该扫哪一张；两台设备都点了「我来发起」时提供「让这台设备加入对方」，一键改为应答方并自动生成应答码，点「继续扫码」即可回到取景。
  - 首页副文案补充验证码入口；中 / 英双语、深色 / 浅色与电脑 / 手机双端同步更新。
- **v1.2.3** — 图片记录显示真实预览：
  - 发送方和接收方的图片记录都改为照片缩略图卡片（自适应宽度、最高 280px），点击即打开大图灯箱；发送方也能在传输记录里看到自己刚发出的图片，而不是一个文件图标占位；
  - 浏览器无法解码的格式（如部分 HEIC）自动回退为图片类型图标，避免出现破图；图片发送进度条、已发送徽章与接收方「保存到手机」保持不变。
- **v1.2.2** — 修复真机上「应答码扫了连不上」：
  - 应答端二维码/复制内容也改为**链接**（`direct.html#a=FD1.…`）：用系统相机扫应答码，或在发起设备的同一浏览器里打开该链接，新标签会通过 BroadcastChannel 把应答码自动交给正在等待的发起页面并完成连接；浏览器里没有等待页面时，会显示应答码并提供一键复制，方便贴到「粘贴连接码」。
  - 扫码界面新增「**拍张照识别二维码**」（`capture` 文件输入，调起系统相机拍照后由 jsQR 识别），解决微信等内置浏览器拿不到摄像头时扫不了的问题；实时扫码优先使用原生 BarcodeDetector，不支持再退回 jsQR。
  - ICE 候选等待改为等候选列表稳定（最长 2.8 秒），避免多网卡手机（Wi‑Fi + 流量 + IPv6）候选没收集全就生成二维码；连接失败提示补充「两台设备需在同一 Wi‑Fi」的排查建议。
- **v1.2.1** — 网页直传支持电脑 ↔ 手机，并让系统相机扫码真正可用：
  - 发起端二维码改为编码一条**配对链接**（`direct.html#j=FD1.…`），手机系统相机一扫即可打开页面并自动加入；「复制连接码」在发起端复制的也是这条链接（发到电脑点开即可）。
  - 页面与落地页去掉「不用电脑」标语，文案改为「点对点直传 · 端到端加密」；桌面端首页标题改为「扫一扫，直连互传」，设备名识别为 Mac / Windows 电脑 / Linux 电脑。
  - 电脑端体验：首页新增「已有连接码？粘贴连接码」入口、配对页无摄像头提示、拖拽文件到页面即发送；粘贴与扫码都同时接受链接或 `FD1.…` 连接码。
  - 应答码仍为 `FD1.…` 连接码；二维码静区由 3 模块扩大到 4 模块，提升相机识别率。
- **v1.2.0** — 网页直传：新增纯静态网页版（GitHub Pages 托管），两台手机「我来发起 → 扫码加入 → 回扫应答码」建立 WebRTC 点对点加密直连，双向互传文件 / 相册 / 拍照 / 文字，收到可保存到手机或复制；自研紧凑二进制配对码（约 120–140 字符）+ 扩展二维码编码器到 L 级纠错 1–20 版；应用内扫码（摄像头实时扫 + 相册二维码图片 jsQR 兜底 + 粘贴连接码）；分块背压传输与实时进度、断线感知；中英双语与深浅色；电脑端侧栏新增入口。
- **v1.1.0** — 多设备互传：两台（多台）手机扫同一个码即可互相收发文件与文字；每台设备有独立身份与名称，可一键改名并实时同步；手机端新增「邀请另一台手机」二维码 / 链接 / 系统分享；在线设备按设备 ID 去重，重连不重复；发送者标注区分「我发出的 / 来自某某」；修复手机端把其他手机发来的文件误判为“自己发的”而看不到保存按钮的问题。
- **v1.0.0** — 首发：扫码即连的电脑 ↔ 手机 LAN 传输、自研零依赖二维码编码器、SSE 实时同步、进度/取消/重试、预览与灯箱、中英双语与深浅色主题、5 平台单文件可执行程序。

## 开发与测试

> 发版提示：修改前端静态文件发布 GitHub Pages 前，记得同步递增 `pages-src/sw.js` 里的 `VERSION`，让已安装的 PWA 清掉旧缓存；`npm run pages` 会把 `manifest.webmanifest`、`sw.js` 与 maskable 图标一起拷进 `pages-dist/`。


```bash
git clone https://github.com/AI-ZH/flashdock.git
cd flashdock
npm test          # 22 个测试：二维码 M 级 1–10 与 L 级 11–20 矩阵对照参考实现、配对码编解码与 SDP 重建、存储与路径清洗、HTTP API / SSE / 手机互传 / Range / 安全边界
node bin/flashdock.js --port 4400 --no-open
node scripts/build-pages.js   # 组装手机直传静态站点到 pages-dist/（GitHub Actions 自动部署到 Pages）
```

项目结构：

```text
bin/flashdock.js       命令行入口（参数解析、终端二维码、自动开浏览器）
src/server.js          HTTP 服务 + API + SSE + 安全响应头（多设备身份 cid、同设备重连替换）
src/store.js           文件落盘、去重命名、路径清洗、历史记录（含 senderId）
src/qr.js              零依赖二维码编码器（字节模式 / M 级 1–10 + L 级 1–20，Node 与浏览器共用，输出 SVG / 终端 ANSI / 矩阵）
src/direct-codec.js    手机直传配对码编解码（紧凑二进制会话载荷 ↔ 最小 DataChannel SDP，Node 与浏览器共用）
src/net.js             局域网网卡挑选（自动优先 192.168 / 10 / 172.16 并降权虚拟网卡）
public/                电脑端 & 手机端共用的单页界面（原生 JS，无框架、无构建）
public/direct.*        手机直传页（WebRTC + 二维码握手 + 应用内扫码；内置 jsQR 解码库，Apache-2.0）
pages-src/home.html    手机直传落地页（静态，由 scripts/build-pages.js 组装进 pages-dist/ 发布到 GitHub Pages）
test/                  node:test 测试（含与 ISO 18004 参考实现逐模块比对的夹具）
scripts/               内嵌资源、Pages 站点组装（build-pages.js）& 单文件二进制构建脚本（需要 Bun）
docs/screenshots/      README 用截图
```

想自己构建单文件版：安装 [Bun](https://bun.sh) 后运行 `bash scripts/build-release.sh`，产物在 `dist/`。

## 许可

[MIT](LICENSE) © AI-ZH

手机直传页内置 [jsQR](https://github.com/cozmo/jsQR) 1.4.0 用于识别二维码图片，按 Apache License 2.0 分发，详见 [THIRD-PARTY.txt](https://ai-zh.github.io/flashdock/THIRD-PARTY.txt)。