/* 闪渡 FlashDock Direct — phone-to-phone transfer via WebRTC DataChannel + QR handshake.
   No computer or signaling server involved: two phones trade session tokens by scanning QR codes. */
(() => {
  'use strict';

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  // ------------------------------------------------------------------ i18n
  const I18N = {
    zh: {
      docTitle: '闪渡直传 · 扫码直连，设备直传',
      brandName: '闪渡', brandEn: '直传',
      badge: '点对点直传 · 端到端加密',
      homeTitle: '两台手机，扫码直连就能传',
      homeTitlePc: '扫一扫，直连互传',
      homeSub: '连接同一 Wi‑Fi 或一台开热点即可。一台点「我来发起」，另一台扫码或输入 6 位验证码就自动直连；文件与文字端到端加密，不经过任何服务器中转。',
      hostTitle: '我来发起', hostSub: '生成二维码，让对方扫我（手机、电脑均可）',
      joinTitle: '扫码 / 输码加入', joinSub: '扫发起方的二维码，或输入 6 位验证码直连',
      tip1: '两台设备连同一个 Wi‑Fi，或一台开热点给另一台连',
      tip2: '端到端加密直传（WebRTC），服务器只托管这个网页，看不到内容',
      tip3: '首次打开需要联网加载页面；连上后设备之间点对点直传，关掉网页即断开',
      homeCode: '输入发起人的 6 位验证码',
      homeCodeNote: '验证码就是发起方二维码上方那 6 位数字；连接信息会自动交换，不用再复制长连接码。',
      pairMoreHost: '备用连接码（离线时用）',
      pairMoreJoin: '备用连接码（离线时用）',
      pasteFallbackHint: '没摄像头也能连：点「复制连接码」把链接发给对方，再点「粘贴连接码」粘上对方返回的应答码。',
      pasteFallbackHintAnswer: '没摄像头也能连：点「复制连接码」把应答码链接发给对方，对方打开链接或粘贴即可。',
      pairOfferTitle: '让对方扫这个二维码',
      pairOfferSub: '用另一台设备扫它（「扫码 / 输码加入」或系统相机都行），扫完自动直连；也可以让对方输入下方 6 位验证码',
      pairOfferSubCode: '用另一台设备在本页点「扫码加入」扫它；连不上时互贴连接码',
      pairAnswerTitle: '让对方扫这个应答码',
      pairAnswerSub: '回到发起方设备扫它，或让发起方点「输入应答码」输入上方 6 位数字；也可复制连接码发给对方粘贴',
      pcHostTip: '电脑没有摄像头：可让手机点「我来发起」，把链接发到电脑打开，再用手机扫电脑上的应答码。',
      step2Host: '然后扫对方的应答码',
      waitingScan: '等待对方扫码…',
      connecting: '正在建立直连…',
      connectFailed: '连接失败：请确认两台设备连的是同一个 Wi‑Fi（不要一台用流量），再重新生成二维码试一次',
      preparingLink: '正在准备连接信息…',
      connectFailedTip: '如果两台设备确实在同一个 Wi‑Fi 仍失败：可点「重新生成」再试一次；若路由器开启了「AP 隔离 / 访客网络」，请改用系统浏览器（Chrome）或让一台手机开热点、另一台连热点。',
      connectFailedTipWechat: '连接失败：检测到你在微信内置浏览器里打开，它对这些网页直连支持不稳定。请点右上角「…」→「在浏览器打开」（用系统浏览器 / Chrome）后两台重试，或点「重新生成」再试一次。',
      diagBtn: '查看连接诊断',
      diagTitle: '连接诊断',
      diagHint: '连接失败时，把这页内容截图或点下面按钮复制发给开发者，可用来定位是候选被拦、mDNS 不通还是网络隔离。',
      diagCopy: '复制诊断信息',
      diagCopied: '诊断信息已复制',
      scanAnswer: '扫描对方的应答码',
      regen: '重新生成二维码',
      regenAnswer: '重新生成应答码',
      copyToken: '复制连接码', pasteToken: '粘贴连接码', back: '返回',
      tokenCopied: '连接码已复制，粘贴到发起端设备即可',
      linkCopied: '链接已复制：发给对方打开，或用系统相机扫码也能加入',
      answerLinkCopied: '应答码链接已复制：发给发起方打开，或用系统相机扫码即可完成连接',
      disconnect: '断开', backHome: '返回首页',
      lostTitle: '连接已断开', lostSub: '返回首页重新连接，即可继续传输',
      connected: '已直连', connSub: '端到端加密 · 不经过服务器', connSubPeer: '端到端加密 · 对方：{name}',
      reconnecting: '连接波动，正在恢复…',
      pickFiles: '发送文件', pickAlbum: '相册', pickCamera: '拍照',
      composerPh: '输入文字或链接…', send: '发送',
      feedTitle: '传输记录',
      emptyTitle: '已连接，可以开始传了', emptySub: '发文件、发文字，对方手机会立刻收到',
      scanTitle: '扫描二维码', scanOfferTitle: '扫描对方的发起码', scanHint: '将二维码放入框内',
      answerNeedsHost: '这是应答码 —— 请在发起连接的设备上粘贴它',
      dropFiles: '松开即可发送 {n} 个文件',
      scanNoCam: '摄像头不可用：点下方「拍张照识别二维码」或「从相册选二维码图片」，也可以粘贴对方的连接码',
      scanFromCamera: '拍张照识别二维码',
      scanFromAlbum: '从相册选二维码图片',
      scanInvalid: '这不是闪渡直传的二维码',
      scanFailImg: '没识别到二维码，换一张更清晰的图片试试',
      needOffer: '这是应答码 —— 请扫对方「我来发起」的那张二维码',
      needAnswer: '这是发起码 —— 请扫对方的第二张二维码（应答码）',
      
      codeLabel: '验证码配对',
      answerCodeLabel: '应答码配对',
      codeHint: '让对方打开本页，点「输入发起人的 6 位验证码」，输入这 6 位数字即可自动直连。',
      answerCodeHint: '这是备用方式：让对方在发起页点「对方给了 6 位应答码？输入应答码」，输入这 6 位数字即可连上。',
      answerRelayOffline: '当前网络连不上数字配对服务：请让对方扫下方应答码，或互贴连接码。',
      codeHintBusy: '正在准备验证码配对…',
      codeRelayOffline: '当前网络连不上验证码配对服务：请让对方扫码，或互贴连接码。',
      codeCopied: '验证码已复制',
      codeSheetTitle: '输入发起人的验证码',
      codeSheetHint: '在发起方设备「让对方扫这个二维码」页面找到 6 位验证码，输入后会自动直连。仅通过公共信令交换加密握手，文件与文字仍点对点直传。',
      codeConnect: '连接',
      codeCancel: '取消',
      codePh: '6 位数字',
      codeInvalid: '请输入 6 位数字验证码',
      codeSearching: '正在查找验证码 {code} 的发起方…',
      codeDirectSearching: '正在连接发起方，自动完成配对…',
      directFallback: '自动回传没成功，已切换为应答码互扫：请让对方扫你屏幕上的应答码',
      directRelayFail: '当前网络连不上自动配对服务，已切换为应答码互扫：请让对方扫你屏幕上的应答码',
      codeFound: '已找到对方，正在建立直连…',
      codeNotFound: '没找到验证码 {code} 的发起方。请确认对方仍停留在「让对方扫这个二维码」页面、两台设备都已联网，或改用扫码连接。',
      codeRelayFail: '连不上验证码配对服务（需要联网）。请改用扫码或粘贴连接码。',
      codeTimeout: '已找到对方，但直连没有建立：请确认两台设备在同一个 Wi‑Fi，或改用扫码连接。',
      enterAnswerCodeBtn: '对方给了 6 位应答码？输入应答码',
      answerSheetTitle: '输入应答码',
      answerSheetHint: '在对方设备「让对方扫这个应答码」页面找到 6 位应答码，输入后会自动完成连接。仅通过公共信令交换加密握手，文件与文字仍点对点直传。',
      answerPh: '6 位数字',
      answerConnect: '连接',
      answerHintBusy: '正在准备应答码配对…',
      answerSearching: '正在向应答码 {code} 的应答方获取连接信息…',
      answerFound: '已收到应答信息，正在建立直连…',
      answerNotFound: '没找到应答码 {code} 的应答方。请确认对方仍停留在「让对方扫这个应答码」页面、两台设备都已联网，或改用扫码连接。',
      guideOwnOfferTitle: '这是你当前页面上的发起码',
      guideOwnOfferBody: '这是给另一台设备扫的发起码，不能用来连你自己。让对方扫它（或打开链接）就会自动直连；只有自动连接没成功时，对方才会出现应答码，再回来扫它。',
      guideOtherOfferTitle: '这是发起码，不是应答码',
      guideOtherOfferBody: '两台设备都点了「我来发起」。只能有一台发起：可以让这台设备改为加入对方；也可以让对方改用你屏幕上的发起码加入。',
      guideOfferNotAnswerTitle: '这是发起码，不是应答码',
      guideOfferNotAnswerBody: '请让对方先扫这个发起码，通常会直接连上；如果没连上、对方出现应答码，再回来扫对方屏幕上的应答码。',
      guideAnswerNotOfferTitle: '这是应答码，不是发起码',
      guideAnswerNotOfferBody: '请用发起方的设备扫这个应答码（或输入应答码）；如果你现在想加入，请直接扫对方屏幕上「让对方扫这个二维码」的那张发起码，会自动直连。',
      guideSwitchJoin: '让这台设备加入对方',
      guideRescan: '继续扫码',
      switchedToJoin: '已改为加入方，正在连接对方…',
      pasteTitle: '粘贴连接码', pasteHint: '把对方发来的链接或连接码粘贴到这里（以 FD1. 开头，或包含 #j= 的链接）。',
      pastePh: 'FD1.…', pasteInvalid: '连接码无效，请确认复制完整', confirm: '确定', close: '关闭',
      copySheetTitle: '长按全选并复制',
      deliverOkTitle: '已把应答码交给发起页面',
      deliverOkBody: '请切回刚才打开的闪渡页面，两台设备已经连上了。',
      deliverNoTitle: '把应答码交给发起页面',
      deliverNoBody: '当前浏览器里没有正在等待的发起页面。请切回发起设备上的闪渡页面，点「粘贴连接码」，把下面内容粘贴进去。',
      deliverCopy: '复制应答码',
      own: '我发出的', sent: '已发送', sendingBadge: '发送中', failed: '发送失败', receiveFailed: '接收中断',
      fromPeer: '来自 {name}', fromPhone: '来自对方',
      sendingPct: '发送中', receivingPct: '接收中',
      saveToPhone: '保存到手机', preview: '预览', copy: '复制', copied: '已复制', saveStarted: '开始保存：{name}',
      toastGotFile: '收到文件：{name}', toastGotText: '收到一条文字', toastSendFail: '发送失败，请检查连接',
      lockedHint: '连接已断开，请返回首页重新连接',
      devicePhone: '手机',
      installBtn: '安装应用',
      installTitle: '安装闪渡到设备',
      installHintIos: '用 Safari 打开本页，两步添加到主屏幕，之后像 App 一样一键打开：',
      installHintAndroid: '在浏览器里两步安装，之后从桌面图标直接打开：',
      installHintDesktop: '在 Chrome / Edge 里两步安装，之后像桌面应用一样从开始菜单或程序坞打开：',
      installHintWechat: '微信里不能直接安装，请先改用系统浏览器：',
      installIos1: '点 Safari 底部工具栏的「分享」按钮（方框带向上箭头）',
      installIos2: '向下滑，选择「添加到主屏幕」',
      installIos3: '点右上角「添加」，桌面会出现「闪渡」图标',
      installAndroid1: '点浏览器右上角「⋮」菜单',
      installAndroid2: '选「安装应用」或「添加到主屏幕」',
      installAndroid3: '点「安装」确认，桌面会出现「闪渡」图标',
      installDesktop1: '点地址栏右侧的「安装」图标（显示器加向下箭头）',
      installDesktop2: '或在浏览器右上角菜单里选「安装闪渡」/「将此站点作为应用安装」',
      installDesktop3: '确认后闪渡会以独立窗口打开，可从开始菜单 / 程序坞 / 桌面启动',
      installWechat1: '点右上角「…」→「在浏览器打开」',
      installWechat2: '在系统浏览器里再点顶部的「安装应用」',
      installWechat3: '按提示添加到主屏幕，之后从桌面图标直接打开',
      installNote: '安装后像 App 一样从桌面一键打开，不占空间；首次打开仍需联网加载页面，文件与文字始终点对点直传。',
      installGot: '知道了',
      installAccepted: '已安装闪渡，可从桌面图标直接打开',
    },
    en: {
      docTitle: 'FlashDock Direct — scan, connect, transfer peer-to-peer',
      brandName: 'FlashDock', brandEn: 'Direct',
      badge: 'Peer-to-peer · End-to-end encrypted',
      homeTitle: 'Two phones. Scan. Connect. Transfer.',
      homeTitlePc: 'Scan. Connect. Transfer.',
      homeSub: 'Same Wi‑Fi or one phone as a hotspot. One device taps “Start here”, the other scans the QR or types the 6-digit code and connects directly — end-to-end encrypted, never through a server.',
      hostTitle: 'Start here', hostSub: 'Show a QR code for the other device to scan (phone or computer)',
      joinTitle: 'Scan or enter code', joinSub: 'Scan the starter’s QR or enter the 6-digit code',
      tip1: 'Both devices on the same Wi‑Fi, or one sharing a hotspot',
      tip2: 'End-to-end encrypted (WebRTC). The server only hosts this page and never sees your data',
      tip3: 'Internet is needed once to load the page; after pairing devices talk peer-to-peer. Close the page to disconnect',
      homeCode: 'Enter the starter’s 6-digit code',
      homeCodeNote: 'The code is the 6 digits above the starter’s QR code — connection info is exchanged automatically, no long pairing code needed.',
      pairMoreHost: 'Backup pairing code (offline)',
      pairMoreJoin: 'Backup pairing code (offline)',
      pasteFallbackHint: 'No camera? Tap “Copy code” to send the link over, then paste the reply code back with “Paste code”.',
      pasteFallbackHintAnswer: 'No camera? Tap “Copy code” to send the reply link over — the other device can open it or paste it.',
      pairOfferTitle: 'Let the other device scan this',
      pairOfferSub: 'Scan it with the other device (“Scan or enter code” or the system camera) to connect automatically — or have them type the 6-digit code below',
      pairOfferSubCode: 'On the other device tap “Scan to join” and scan it; or exchange pairing codes',
      pairAnswerTitle: 'Let the first device scan this reply code',
      pairAnswerSub: 'On the first device scan it, or tap “Have a 6-digit reply code?” and enter the 6 digits above; you can also send the link over to paste',
      pcHostTip: 'No webcam on this computer? Let the phone tap “Start here”, send the link to the computer to open, then scan the reply code on the computer with the phone.',
      step2Host: 'Then scan the other phone’s reply code',
      waitingScan: 'Waiting for the other phone…',
      connecting: 'Connecting directly…',
      connectFailed: 'Connection failed — make sure both devices are on the same Wi‑Fi (not one on cellular), then generate a new QR code and try again',
      preparingLink: 'Preparing connection info…',
      connectFailedTip: 'Still failing on the same Wi‑Fi? Tap “New QR” to retry; if your router has AP isolation / a guest network, try the system browser (Chrome) on both phones, or turn one phone into a hotspot and connect the other to it.',
      connectFailedTipWechat: 'Connection failed: you are in WeChat’s built-in browser, which is unreliable for direct WebRTC links. Tap “…” (top-right) → “Open in browser” (system browser / Chrome) on both phones, or tap “New QR” to retry.',
      diagBtn: 'Connection diagnostics',
      diagTitle: 'Connection diagnostics',
      diagHint: 'On failure, copy or screenshot this for debugging (blocked candidates, mDNS, network isolation).',
      diagCopy: 'Copy diagnostics',
      diagCopied: 'Diagnostics copied',
      scanAnswer: 'Scan the reply code',
      regen: 'New QR code',
      regenAnswer: 'New reply code',
      copyToken: 'Copy code', pasteToken: 'Paste code', back: 'Back',
      tokenCopied: 'Pairing code copied — paste it on the device that started',
      linkCopied: 'Link copied: send it to the other device to open, or scan it with the system camera',
      answerLinkCopied: 'Reply link copied: send it to the first device to open, or scan it with the system camera',
      disconnect: 'Disconnect', backHome: 'Back to start',
      lostTitle: 'Connection lost', lostSub: 'Go back and pair again to continue',
      connected: 'Direct link', connSub: 'End-to-end encrypted · server-free', connSubPeer: 'End-to-end encrypted · {name}',
      reconnecting: 'Connection unstable, recovering…',
      pickFiles: 'Send files', pickAlbum: 'Photos', pickCamera: 'Camera',
      composerPh: 'Type text or a link…', send: 'Send',
      feedTitle: 'Transfers',
      emptyTitle: 'Connected — start sending', emptySub: 'Send a file or text and the other phone gets it instantly',
      scanTitle: 'Scan QR code', scanOfferTitle: 'Scan the start code', scanHint: 'Put the QR code inside the frame',
      answerNeedsHost: 'That is a reply code — paste it on the device that started the connection',
      dropFiles: 'Drop to send {n} file(s)',
      scanNoCam: 'Camera unavailable: tap “Take a photo of the QR” or “Pick QR image from album” below, or paste the pairing code',
      scanFromCamera: 'Take a photo of the QR',
      scanFromAlbum: 'Pick QR image from album',
      scanInvalid: 'Not a FlashDock pairing code',
      scanFailImg: 'No QR code found — try a sharper image',
      needOffer: 'That is the reply code — scan the “Start” QR code first',
      needAnswer: 'That is the start code — scan the second QR code (reply code) instead',
      
      codeLabel: 'Pair with a code',
      answerCodeLabel: 'Reply-code pairing',
      codeHint: 'On the other device open this page, tap “Enter the starter’s 6-digit code” and type these 6 digits to connect automatically.',
      answerCodeHint: 'Fallback only: on the first device tap “Have a 6-digit reply code?” and enter these 6 digits to connect.',
      answerRelayOffline: 'Cannot reach the numeric pairing service right now — scan the reply code below or exchange pairing codes instead.',
      codeHintBusy: 'Preparing code pairing…',
      codeRelayOffline: 'Cannot reach the code-pairing service right now — scan the QR or exchange pairing codes instead.',
      codeCopied: 'Code copied',
      codeSheetTitle: 'Enter the starter’s code',
      codeSheetHint: 'Find the 6-digit code on the starter’s “Let the other device scan this” page and enter it here to connect automatically. Only the encrypted handshake goes through a public relay; files and text stay peer-to-peer.',
      codeConnect: 'Connect',
      codeCancel: 'Cancel',
      codePh: '6 digits',
      codeInvalid: 'Enter the 6-digit code',
      codeSearching: 'Looking for the device with code {code}…',
      codeDirectSearching: 'Connecting to the starter automatically…',
      directFallback: 'Auto reply failed — switched to reply-code scan: have the starter scan the reply code on your screen',
      directRelayFail: 'Cannot reach the auto-pairing service — switched to reply-code scan: have the starter scan the reply code on your screen',
      codeFound: 'Found the other device — connecting directly…',
      codeNotFound: 'No device found for code {code}. Make sure the other device is still on its “Let the other device scan this” page and both are online, or scan the QR instead.',
      codeRelayFail: 'Cannot reach the code-pairing service (internet needed). Scan the QR or paste the pairing code instead.',
      codeTimeout: 'Found the other device but could not connect: check that both devices are on the same Wi‑Fi, or scan the QR instead.',
      enterAnswerCodeBtn: 'Have a 6-digit reply code? Enter it',
      answerSheetTitle: 'Enter reply code',
      answerSheetHint: 'Find the 6-digit reply code on the other device’s “Let the first device scan this reply code” page and enter it here to finish connecting. Only the encrypted handshake goes through a public relay; files and text stay peer-to-peer.',
      answerPh: '6 digits',
      answerConnect: 'Connect',
      answerHintBusy: 'Preparing reply-code pairing…',
      answerSearching: 'Fetching connection info from the device with reply code {code}…',
      answerFound: 'Reply received — connecting directly…',
      answerNotFound: 'No device found for reply code {code}. Make sure the other device is still on its “Let the first device scan this reply code” page and both are online, or scan the code instead.',
      guideOwnOfferTitle: 'That is the start code on this screen',
      guideOwnOfferBody: 'This start code is for the other device to scan — it cannot connect a device to itself. When the other device scans it (or opens the link) you connect automatically; only if that fails does a reply code appear for you to scan.',
      guideOtherOfferTitle: 'That is a start code, not a reply code',
      guideOtherOfferBody: 'Both devices tapped “Start here”. Only one should start: you can switch this device to join the other one, or let the other device join with the start code on your screen.',
      guideOfferNotAnswerTitle: 'That is a start code, not a reply code',
      guideOfferNotAnswerBody: 'Let the other device scan this start code first — it usually connects automatically; if not, scan the reply code that appears on their screen.',
      guideAnswerNotOfferTitle: 'That is a reply code, not a start code',
      guideAnswerNotOfferBody: 'Scan this reply code (or enter the reply code) on the device that started. To join instead, scan the starter’s “Let the other device scan this” QR — it connects automatically.',
      guideSwitchJoin: 'Switch this device to join the other',
      guideRescan: 'Keep scanning',
      switchedToJoin: 'Switched to joining — connecting to the other device…',
      pasteTitle: 'Paste pairing code', pasteHint: 'Paste the link or pairing code you were sent (starts with FD1, or a link containing #j=).',
      pastePh: 'FD1.…', pasteInvalid: 'Invalid pairing code — make sure it was copied fully', confirm: 'OK', close: 'Close',
      copySheetTitle: 'Select all & copy',
      deliverOkTitle: 'Reply code handed to the waiting page',
      deliverOkBody: 'Switch back to the FlashDock page you opened first — the two devices are now connected.',
      deliverNoTitle: 'Hand the reply code to the first device',
      deliverNoBody: 'No waiting FlashDock page was found in this browser. Go back to the FlashDock page on the first device, tap “Paste code”, and paste the text below.',
      deliverCopy: 'Copy reply code',
      own: 'Sent by me', sent: 'Sent', sendingBadge: 'Sending', failed: 'Failed', receiveFailed: 'Interrupted',
      fromPeer: 'From {name}', fromPhone: 'From the other phone',
      sendingPct: 'Sending', receivingPct: 'Receiving',
      saveToPhone: 'Save to phone', preview: 'Preview', copy: 'Copy', copied: 'Copied', saveStarted: 'Saving {name}',
      toastGotFile: 'Received file: {name}', toastGotText: 'Received text', toastSendFail: 'Send failed — check the connection',
      lockedHint: 'Disconnected — go back and pair again',
      devicePhone: 'Phone',
      installBtn: 'Install',
      installTitle: 'Install FlashDock',
      installHintIos: 'Open this page in Safari and add it to the Home Screen in two steps:',
      installHintAndroid: 'Install from the browser in two steps, then launch it from your home screen:',
      installHintDesktop: 'Install from Chrome / Edge in two steps, then launch it like a desktop app:',
      installHintWechat: 'Install isn’t available inside WeChat — open in your system browser first:',
      installIos1: 'Tap the Share button in Safari’s bottom toolbar (square with an up arrow)',
      installIos2: 'Scroll down and choose “Add to Home Screen”',
      installIos3: 'Tap “Add” — a “闪渡” icon appears on your Home Screen',
      installAndroid1: 'Tap the “⋮” menu in the browser’s top-right corner',
      installAndroid2: 'Choose “Install app” or “Add to Home screen”',
      installAndroid3: 'Tap “Install” — a “闪渡” icon appears on your home screen',
      installDesktop1: 'Click the Install icon at the right of the address bar (screen with a down arrow)',
      installDesktop2: 'Or open the browser menu and choose “Install FlashDock…”',
      installDesktop3: 'Confirm — FlashDock opens in its own window and can be pinned to the taskbar / dock',
      installWechat1: 'Tap “…” (top-right) → “Open in browser”',
      installWechat2: 'In the system browser, tap “Install” at the top of the page',
      installWechat3: 'Follow the prompt to add it to your home screen',
      installNote: 'Once installed it launches from your home screen or desktop like an app and takes almost no space. The first load still needs the internet; files and text always stay peer-to-peer.',
      installGot: 'Got it',
      installAccepted: 'FlashDock installed — launch it from your home screen or desktop',
    },
  };

  const state = {
    lang: 'zh',
    desktop: isDesktopDevice(),
    view: 'home',
    role: null, // 'host' | 'join'
    pairPhase: 'show', // 'show' | 'connecting' | 'failed'
    token: '',
    offerToken: '',
    pc: null,
    dc: null,
    connectTimer: 0,
    inChat: false,
    lost: false,
    peerName: '',
    items: [],
    incoming: null,
    sendQueue: [],
    sending: false,
    closingByMe: false,
    pasteCtx: null,
    pairCode: '', // host: 6-digit numeric pairing code shown on the pair page
    answerCode: '', // join: 6-digit numeric reply code shown on the answer page
    diag: null, // connection diagnostics captured for the current pairing attempt
    relay: null, // host: numeric pairing relay session (public MQTT signaling, encrypted SDP)
    answerRelay: null, // join: numeric reply-code relay session (public MQTT signaling, encrypted SDP)
  };

  function t(key, vars) {
    const dict = I18N[state.lang] || I18N.zh;
    let s = dict[key] != null ? dict[key] : key;
    if (vars) for (const k of Object.keys(vars)) s = s.replace(new RegExp('\\{' + k + '\\}', 'g'), String(vars[k]));
    return s;
  }

  // ------------------------------------------------------------------ small helpers
  function fmtSize(bytes) {
    const n = Number(bytes) || 0;
    if (n < 1024) return `${n} B`;
    if (n < 1024 * 1024) return `${(n / 1024).toFixed(n < 10240 ? 1 : 0)} KB`;
    if (n < 1024 * 1024 * 1024) return `${(n / 1024 / 1024).toFixed(n < 10 * 1024 * 1024 ? 1 : 0)} MB`;
    return `${(n / 1024 / 1024 / 1024).toFixed(2)} GB`;
  }

  function newId() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  }

  function toast(msg, type) {
    const host = $('#toasts');
    while (host.children.length >= 2) host.firstElementChild.remove();
    const node = document.createElement('div');
    node.className = 'toast' + (type ? ' ' + type : '');
    node.textContent = msg;
    host.appendChild(node);
    setTimeout(() => {
      node.classList.add('out');
      setTimeout(() => node.remove(), 220);
    }, 2300);
  }

  function el(tag, props, children) {
    const node = document.createElement(tag);
    if (props) {
      for (const k of Object.keys(props)) {
        const v = props[k];
        if (v == null) continue;
        if (k === 'class') node.className = v;
        else if (k === 'text') node.textContent = v;
        else if (k.startsWith('on') && typeof v === 'function') node.addEventListener(k.slice(2), v);
        else if (k === 'dataset') Object.assign(node.dataset, v);
        else node.setAttribute(k, v);
      }
    }
    if (children) {
      for (const c of [].concat(children)) {
        if (c == null) continue;
        node.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
      }
    }
    return node;
  }

  const ICONS = {
    file: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M13.5 3.5H7.5A2 2 0 0 0 5.5 5.5v13a2 2 0 0 0 2 2h9a2 2 0 0 0 2-2V8.5z"/><path d="M13.5 3.5v5h5"/></svg>',
    image: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="4.5" width="17" height="15" rx="3"/><circle cx="9" cy="10" r="1.6"/><path d="m4.5 17 4.7-4.4a1.6 1.6 0 0 1 2.2 0l3 2.8 1.8-1.6a1.6 1.6 0 0 1 2.1 0l2.2 2"/></svg>',
    video: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5.5" width="13" height="13" rx="3"/><path d="m16 10.2 4.2-2.4a.6.6 0 0 1 .8.5v7.4a.6.6 0 0 1-.8.5L16 13.8"/></svg>',
    audio: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V6.2l10-2v11.6"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="15.8" r="2.5"/></svg>',
    pdf: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M13.5 3.5H7.5A2 2 0 0 0 5.5 5.5v13a2 2 0 0 0 2 2h9a2 2 0 0 0 2-2V8.5z"/><path d="M13.5 3.5v5h5"/></svg>',
    archive: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7.5 12 3.5l8 4v9l-8 4-8-4z"/><path d="m4 7.5 8 4 8-4M12 11.5v9"/></svg>',
    doc: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M13.5 3.5H7.5A2 2 0 0 0 5.5 5.5v13a2 2 0 0 0 2 2h9a2 2 0 0 0 2-2V8.5z"/><path d="M13.5 3.5v5h5M8.5 13h7M8.5 16.3h5"/></svg>',
    sheet: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="4" width="16" height="16" rx="2.5"/><path d="M4 9.5h16M4 14.7h16M10 4v16"/></svg>',
    code: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="m8.5 8-4.3 4 4.3 4M15.5 8l4.3 4-4.3 4M13.5 5.5l-3 13"/></svg>',
  };

  function kindOf(name, mime) {
    const ext = String(name || '').split('.').pop().toLowerCase();
    const m = String(mime || '').toLowerCase();
    if (m.startsWith('image/') || ['jpg', 'jpeg', 'png', 'gif', 'webp', 'heic', 'heif', 'avif', 'bmp', 'svg'].includes(ext)) return 'image';
    if (m.startsWith('video/') || ['mp4', 'mov', 'm4v', 'webm', 'mkv', 'avi', '3gp'].includes(ext)) return 'video';
    if (m.startsWith('audio/') || ['mp3', 'm4a', 'wav', 'aac', 'flac', 'ogg', 'opus'].includes(ext)) return 'audio';
    if (m === 'application/pdf' || ext === 'pdf') return 'pdf';
    if (['zip', 'rar', '7z', 'tar', 'gz', 'bz2', 'xz'].includes(ext)) return 'archive';
    if (['doc', 'docx', 'txt', 'md', 'rtf', 'pages'].includes(ext)) return 'doc';
    if (['xls', 'xlsx', 'csv', 'numbers'].includes(ext)) return 'sheet';
    if (['js', 'ts', 'json', 'html', 'htm', 'css', 'py', 'java', 'go', 'rs', 'sh', 'c', 'cpp', 'xml', 'yml', 'yaml'].includes(ext)) return 'code';
    return 'file';
  }

  function isDesktopDevice() {
    const ua = navigator.userAgent || '';
    if (/Android|iPhone|iPad|iPod|Mobile/i.test(ua)) return false;
    return true;
  }
  function guessDevice() {
    const ua = navigator.userAgent || '';
    if (/iPhone/i.test(ua)) return 'iPhone';
    if (/iPad/i.test(ua)) return 'iPad';
    if (/Android/i.test(ua)) return state.lang === 'zh' ? 'Android 手机' : 'Android phone';
    if (/Macintosh|Mac OS X/i.test(ua)) return 'Mac';
    if (/Windows/i.test(ua)) return state.lang === 'zh' ? 'Windows 电脑' : 'Windows PC';
    if (/Linux/i.test(ua)) return state.lang === 'zh' ? 'Linux 电脑' : 'Linux PC';
    return t('devicePhone');
  }
  function myName() {
    try {
      const saved = localStorage.getItem('fd_name');
      if (saved) return saved.slice(0, 24);
    } catch {}
    return guessDevice();
  }

  // ------------------------------------------------------------------ token / link helpers
  // Accepts a raw pairing token ("FD1.…"), a join link ("…/direct.html#j=FD1.…") or any text that contains one.
  function normalizeToken(raw) {
    if (typeof raw !== 'string') return '';
    const s = raw.trim();
    if (!s) return '';
    let decoded = s;
    try { decoded = decodeURIComponent(s); } catch {}
    const m = decoded.match(/FD1\.[A-Za-z0-9_-]+/);
    return m ? m[0] : decoded;
  }

  // Whether this page can hand out a clickable join link (a system-camera scan of the QR opens the page and joins).
  function canUseLinkQr() {
    try {
      if (!/^https?:$/.test(location.protocol)) return false;
      return !/^(localhost|127\.\d+\.\d+\.\d+|\[?::1\]?|0\.0\.0\.0)$/i.test(location.hostname);
    } catch {
      return false;
    }
  }

  function joinLinkFor(token, code) {
    return location.origin + location.pathname + '#j=' + token + (code ? '&c=' + code : '');
  }

  // 6-digit starter code carried inside a scanned/copied join link ("…&c=123456") or raw text.
  function extractPairCode(raw) {
    if (typeof raw !== 'string') return '';
    let s = raw.trim();
    try { s = decodeURIComponent(s); } catch {}
    const m = s.match(/[#&?]c=(\d{6})(?:&|$|\s)/);
    return m ? m[1] : '';
  }

  // The answer (reply) code can also be a link: opening it on the device that started the session hands
  // the answer over to the waiting page in the same browser (BroadcastChannel), so a system-camera scan works.
  function answerLinkFor(token) {
    return location.origin + location.pathname + '#a=' + token;
  }

  // What the host QR encodes / copies: a real link when possible, otherwise the raw token.
  function hostPayload(token, code) {
    return canUseLinkQr() ? joinLinkFor(token, code || state.pairCode) : token;
  }
  function answerPayload(token) {
    return canUseLinkQr() ? answerLinkFor(token) : token;
  }

  // Reads a token from the URL hash: "#j=…" (join link) or "#a=…" (reply link). Cleans the hash afterwards.
  function takeHashPayload() {
    const h = location.hash || '';
    if (!h) return null;
    let kind = '';
    let tok = '';
    const code = extractPairCode(h);
    const m = h.match(/[#&?](j|join|a|answer)=([^&]+)/);
    if (m) {
      kind = (m[1] === 'a' || m[1] === 'answer') ? 'answer' : 'join';
      tok = normalizeToken(m[2]);
    } else {
      tok = normalizeToken(h.replace(/^#/, ''));
    }
    try {
      window.history.replaceState({ fd: 'home' }, '', location.pathname + location.search);
    } catch {}
    if (!/^FD1\./.test(tok)) return null;
    return { kind, token: tok, code };
  }

  const ANSWER_CHANNEL = 'flashdock-direct-answer-v1';

  // ------------------------------------------------------------------ views / history
  function showView(name) {
    state.view = name;
    $('#viewHome').classList.toggle('hidden', name !== 'home');
    $('#viewPair').classList.toggle('hidden', name !== 'pair');
    $('#viewChat').classList.toggle('hidden', name !== 'chat');
    window.scrollTo(0, 0);
  }
  function pushInner() {
    try {
      if (!window.history.state || window.history.state.fd !== 'inner') window.history.pushState({ fd: 'inner' }, '');
    } catch {}
  }
  function goHome() {
    closeScanner();
    closePaste();
    if (window.history.state && window.history.state.fd === 'inner') window.history.back();
    else resetToHome();
  }

  function resetToHome() {
    closePeer();
    stopHostRelay();
    stopAnswerRelay();
    state.pairCode = '';
    state.answerCode = '';
    if (typeof closeCodeSheet === 'function') closeCodeSheet();
    if (typeof closeAnswerSheet === 'function') closeAnswerSheet();
    for (const it of state.items) {
      if (it.blobUrl) {
        try { URL.revokeObjectURL(it.blobUrl); } catch {}
      }
    }
    state.items = [];
    state.incoming = null;
    state.sendQueue = [];
    state.sending = false;
    state.role = null;
    state.token = '';
    state.offerToken = '';
    state.pairPhase = 'show';
    state.peerName = '';
    state.inChat = false;
    state.lost = false;
    const ta = $('#textInput');
    if (ta) { ta.value = ''; autoGrow(); }
    setSendingEnabled(true);
    $('#connBar').classList.remove('hidden', 'lost');
    $('#lostBar').classList.add('hidden');
    renderFeed();
    showView('home');
  }

  // ------------------------------------------------------------------ diagnostics
  function diagReset(role) {
    state.diag = {
      t0: performance.now(),
      role: role || '',
      ua: navigator.userAgent || '',
      secure: !!window.isSecureContext,
      online: navigator.onLine !== false,
      events: [],
      localRaw: [],
      localToken: [],
      remoteToken: [],
      pcState: '',
      iceState: '',
      gatherState: '',
      sigState: '',
      stats: null,
    };
  }

  function diagEvent(text) {
    const d = state.diag;
    if (!d) return;
    const at = Math.round(performance.now() - d.t0);
    if (d.events.length < 80) d.events.push(at + 'ms ' + text);
  }

  function shortAddr(host) {
    const h = String(host || '');
    if (/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.local$/i.test(h)) return h.slice(0, 8) + '…local';
    return h;
  }

  function diagCands(list) {
    return (list || []).map((c) => c.typ + ' ' + shortAddr(c.host) + ':' + c.port);
  }

  function diagRawCands(sdp) {
    return (String(sdp || '').match(/^a=candidate:.*$/gm) || []).map((line) => {
      const m = /^a=candidate:\S+ \d+ \S+ \d+ (\S+) (\d+) typ (\S+)/.exec(line);
      return m ? m[3] + ' ' + shortAddr(m[1]) + ':' + m[2] : line.slice(0, 96);
    });
  }

  async function collectDiagStats(pc) {
    try {
      const report = await pc.getStats();
      const locals = {};
      const remotes = {};
      const pairs = [];
      report.forEach((r) => {
        if (r.type === 'local-candidate' && r.id) locals[r.id] = (r.candidateType || '?') + ' ' + shortAddr(r.address || r.ip || '') + (r.port ? ':' + r.port : '');
        else if (r.type === 'remote-candidate' && r.id) remotes[r.id] = (r.candidateType || '?') + ' ' + shortAddr(r.address || r.ip || '') + (r.port ? ':' + r.port : '');
      });
      report.forEach((r) => {
        if (r.type !== 'candidate-pair') return;
        pairs.push({
          state: r.state || (r.succeeded ? 'succeeded' : ''),
          nom: !!r.nominated,
          req: r.requestsSent || 0,
          res: r.responsesReceived || 0,
          local: locals[r.localCandidateId] || '?',
          remote: remotes[r.remoteCandidateId] || '?',
        });
      });
      pairs.sort((a, b) => (b.res - a.res) || (Number(b.nom) - Number(a.nom)));
      return pairs.slice(0, 10);
    } catch {
      return null;
    }
  }

  function buildDiagText() {
    const d = state.diag;
    if (!d) return '';
    const pc = state.pc;
    const lines = [];
    lines.push('FlashDock Direct diag');
    lines.push('role=' + d.role + ' secure=' + d.secure + ' online=' + d.online);
    lines.push(
      'pc=' + (pc ? pc.connectionState : d.pcState) +
      ' ice=' + (pc ? pc.iceConnectionState : d.iceState) +
      ' gather=' + (pc ? pc.iceGatheringState : d.gatherState) +
      ' sig=' + (pc ? pc.signalingState : d.sigState)
    );
    lines.push('ua=' + d.ua);
    lines.push('local-raw: ' + (d.localRaw.join(' | ') || '-'));
    lines.push('token-local: ' + (d.localToken.join(' | ') || '-'));
    lines.push('token-remote: ' + (d.remoteToken.join(' | ') || '-'));
    lines.push('events:');
    for (const e of d.events.slice(-28)) lines.push('  ' + e);
    if (d.stats && d.stats.length) {
      lines.push('pairs:');
      for (const p of d.stats) lines.push('  ' + (p.nom ? '*' : ' ') + (p.state || '?') + ' ' + p.local + ' -> ' + p.remote + ' req=' + p.req + ' res=' + p.res);
    } else {
      lines.push('pairs: (collecting…)');
    }
    return lines.join('\n');
  }

  // ------------------------------------------------------------------ WebRTC
  function newPeer() {
    // Prefer STUN servers that answer fast in mainland China; keep two global ones as fallback.
    const iceServers = navigator.onLine === false ? [] : [{
      urls: [
        'stun:stun.miwifi.com:3478',
        'stun:stun.chat.bilibili.com:3478',
        'stun:stun.cloudflare.com:3478',
        'stun:stun.l.google.com:19302',
      ],
    }];
    const pc = new RTCPeerConnection({ iceServers });
    pc.addEventListener('connectionstatechange', onPcState);
    pc.addEventListener('connectionstatechange', () => {
      if (state.diag && state.pc === pc) { state.diag.pcState = pc.connectionState; diagEvent('conn=' + pc.connectionState); }
    });
    pc.addEventListener('iceconnectionstatechange', () => {
      if (state.diag && state.pc === pc) { state.diag.iceState = pc.iceConnectionState; diagEvent('ice=' + pc.iceConnectionState); }
    });
    pc.addEventListener('icegatheringstatechange', () => {
      if (state.diag && state.pc === pc) { state.diag.gatherState = pc.iceGatheringState; diagEvent('gather=' + pc.iceGatheringState); }
    });
    pc.addEventListener('signalingstatechange', () => {
      if (state.diag && state.pc === pc) { state.diag.sigState = pc.signalingState; diagEvent('sig=' + pc.signalingState); }
    });
    pc.addEventListener('icecandidateerror', (e) => {
      if (state.diag && state.pc === pc) diagEvent('candErr ' + (e.errorCode || '') + ' ' + (e.errorText || '') + ' ' + (e.url || ''));
    });
    return pc;
  }

  function waitIce(pc, { minSrflxWait = 600, maxWait = 3600 } = {}) {
    return new Promise((resolve) => {
      const start = performance.now();
      const check = () => {
        if (!state.pc || state.pc !== pc || !pc.localDescription) return resolve();
        const sdp = pc.localDescription.sdp || '';
        const now = performance.now();
        const elapsed = now - start;
        const hasHost = / typ host /.test(sdp);
        const hasSrflx = / typ srflx /.test(sdp);
        // Keep waiting long enough for a STUN reply (srflx) to land in the token: when a router blocks multicast
        // DNS, the mDNS host candidates alone cannot connect, and srflx is the only other chance on the LAN.
        if (pc.iceGatheringState === 'complete' && hasHost) return resolve();
        if (hasHost && hasSrflx && elapsed >= minSrflxWait) return resolve();
        if (elapsed >= maxWait) return resolve();
        setTimeout(check, 60);
      };
      setTimeout(check, 60);
    });
  }

  function attachDC(dc) {
    state.dc = dc;
    dc.binaryType = 'arraybuffer';
    dc.bufferedAmountLowThreshold = 256 * 1024;
    dc.onopen = () => {
      if (state.dc !== dc) return;
      enterChat();
      sendControl({ t: 'hello', name: myName() });
    };
    dc.onmessage = (ev) => {
      if (state.dc !== dc) return;
      if (typeof ev.data === 'string') {
        try { onControl(JSON.parse(ev.data)); } catch { /* ignore malformed control */ }
      } else if (ev.data instanceof ArrayBuffer) {
        onBinary(ev.data);
      }
    };
    dc.onclose = () => {
      if (state.dc !== dc) return;
      if (state.inChat) {
        if (!state.closingByMe) peerLost();
      } else if (state.role && state.view === 'pair') {
        markPairFailed();
      }
    };
    dc.onerror = () => {};
  }

  function onPcState() {
    const pc = state.pc;
    if (!pc) return;
    const st = pc.connectionState;
    if (st === 'connected') {
      if (state.inChat) {
        updateConnBar();
        return;
      }
      if (state.dc && state.dc.readyState === 'open') enterChat();
      else if (!state.dc || state.dc.readyState === 'closed') markPairFailed();
    } else if (st === 'failed') {
      if (state.inChat) {
        if (!state.closingByMe) peerLost();
      } else if (state.role) {
        markPairFailed();
      }
    } else if (st === 'disconnected') {
      if (state.inChat && !state.lost) $('#connSub').textContent = t('reconnecting');
    }
  }

  function closePeer() {
    state.closingByMe = true;
    const dc = state.dc;
    const pc = state.pc;
    state.dc = null;
    state.pc = null;
    try {
      if (dc) {
        dc.onopen = null;
        dc.onmessage = null;
        dc.onclose = null;
        dc.close();
      }
    } catch {}
    try { if (pc) pc.close(); } catch {}
    state.closingByMe = false;
    if (state.connectTimer) {
      clearTimeout(state.connectTimer);
      state.connectTimer = 0;
    }
    if (state.incoming) {
      state.incoming.status = 'failed';
      state.incoming = null;
    }
    state.sendQueue.length = 0;
    state.diag = null;
    stopHostRelay();
    stopAnswerRelay();
  }

  function dcOpen() {
    return !!(state.dc && state.dc.readyState === 'open');
  }

  function sendControl(obj) {
    if (!dcOpen()) return false;
    try {
      state.dc.send(JSON.stringify(obj));
      return true;
    } catch {
      return false;
    }
  }

  // ---- host: create offer QR ----
  async function startHost() {
    closeScanner();
    closePeer();
    state.role = 'host';
    state.pairPhase = 'preparing';
    state.token = '';
    state.offerToken = '';
    state.answerCode = '';
    stopAnswerJoin();
    state.inChat = false;
    state.lost = false;
    state.peerName = '';
    diagReset('host');
    diagEvent('startHost');
    showPairView();
    renderPair();
    try {
      const pc = newPeer();
      state.pc = pc;
      const dc = pc.createDataChannel('flashdock', { ordered: true });
      attachDC(dc);
      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);
      await waitIce(pc);
      if (state.pc !== pc) return;
      const localSdp = pc.localDescription.sdp;
      const info = FDDirect.parseSdp(localSdp, 'offer');
      if (state.diag) {
        state.diag.localRaw = diagRawCands(localSdp);
        state.diag.localToken = diagCands(info.candidates);
      }
      state.token = FDDirect.encodeToken(info);
      state.pairCode = newPairCode();
      state.pairPhase = 'show';
      drawQr(hostPayload(state.token));
      renderPair();
      startHostRelay();
    } catch (err) {
      diagEvent('err ' + (err && err.message ? err.message : err));
      toast(t('connectFailed'));
      if (state.view === 'pair') resetToHome();
    }
  }

  function showPairView() {
    if (state.view === 'home') pushInner();
    showView('pair');
  }

  // ---- join: scan offer → answer QR ----
  async function applyOfferToken(text, relayCtx) {
    let info;
    try { info = FDDirect.decodeToken(normalizeToken(text)); } catch { toast(t('scanInvalid')); return; }
    if (info.type !== 'offer') { toast(t('needOffer')); return; }
    const offerToken = FDDirect.encodeToken(info);
    closePeer();
    state.offerToken = offerToken;
    state.role = 'join';
    state.pairPhase = 'preparing';
    state.token = '';
    state.answerCode = '';
    state.inChat = false;
    state.lost = false;
    state.peerName = '';
    diagReset('join');
    if (state.diag) {
      state.diag.remoteToken = diagCands(info.candidates);
    }
    diagEvent('applyOffer');
    showPairView();
    renderPair();
    try {
      const pc = newPeer();
      state.pc = pc;
      pc.ondatachannel = (e) => attachDC(e.channel);
      await pc.setRemoteDescription({ type: 'offer', sdp: FDDirect.buildSdp(info) });
      const answer = await pc.createAnswer();
      await pc.setLocalDescription(answer);
      await waitIce(pc);
      if (state.pc !== pc) return;
      const localSdp = pc.localDescription.sdp;
      const outInfo = FDDirect.parseSdp(localSdp, 'answer');
      if (state.diag) {
        state.diag.localRaw = diagRawCands(localSdp);
        state.diag.localToken = diagCands(outInfo.candidates);
      }
      state.token = FDDirect.encodeToken(outInfo);
      state.answerCode = newPairCode();
      state.pairPhase = 'show';
      drawQr(answerPayload(state.token));
      renderPair();
      if (!relayCtx || typeof relayCtx.publishAnswer !== 'function') startAnswerRelay();
      if (relayCtx && typeof relayCtx.publishAnswer === 'function') {
        try { await relayCtx.publishAnswer(state.token); } catch {}
      }
    } catch (err) {
      diagEvent('err ' + (err && err.message ? err.message : err));
      toast(t('connectFailed'));
      if (state.view === 'pair') resetToHome();
    }
  }

  // ---- host: scan answer ----
  async function applyAnswerToken(text) {
    let info;
    try { info = FDDirect.decodeToken(normalizeToken(text)); } catch { toast(t('scanInvalid')); return; }
    if (info.type !== 'answer') { toast(t('needAnswer')); return; }
    const pc = state.pc;
    if (!pc || pc.signalingState !== 'have-local-offer') {
      toast(t('connectFailed'));
      return;
    }
    if (state.diag) {
      state.diag.remoteToken = diagCands(info.candidates);
      diagEvent('applyAnswer');
    }
    state.pairPhase = 'connecting';
    renderPair();
    try {
      await pc.setRemoteDescription({ type: 'answer', sdp: FDDirect.buildSdp(info) });
      if (state.connectTimer) clearTimeout(state.connectTimer);
      state.connectTimer = setTimeout(() => {
        if (!state.inChat && state.pc === pc && pc.connectionState !== 'connected') markPairFailed();
      }, 13000);
    } catch (err) {
      markPairFailed();
    }
  }

  function markPairFailed() {
    if (state.inChat || !state.role) return;
    if (state.connectTimer) {
      clearTimeout(state.connectTimer);
      state.connectTimer = 0;
    }
    if (state.pairPhase === 'failed') return;
    state.pairPhase = 'failed';
    diagEvent('markPairFailed');
    if (typeof closeAnswerSheet === 'function' && !$('#answerSheet').classList.contains('hidden')) closeAnswerSheet();
    const pc = state.pc;
    const d = state.diag;
    if (state.view === 'pair') renderPair();
    if (pc && d) {
      collectDiagStats(pc).then((pairs) => {
        if (state.diag !== d) return;
        d.stats = pairs;
        if (state.pairPhase === 'failed' && state.view === 'pair') renderPair();
      }).catch(() => {});
    }
  }

  function enterChat() {
    if (state.inChat) return;
    state.inChat = true;
    state.pairPhase = 'show';
    stopHostRelay();
    stopAnswerRelay();
    stopAnswerJoin();
    closeCodeSheet();
    if (state.connectTimer) {
      clearTimeout(state.connectTimer);
      state.connectTimer = 0;
    }
    if (state.view === 'home') pushInner();
    showView('chat');
    updateConnBar();
    setSendingEnabled(true);
    renderFeed();
  }

  function peerLost() {
    if (!state.inChat) return;
    state.lost = true;
    $('#connBar').classList.add('hidden');
    $('#lostBar').classList.remove('hidden');
    setSendingEnabled(false);
    if (state.incoming) {
      state.incoming.status = 'failed';
      state.incoming = null;
      renderFeed();
    }
  }

  function setSendingEnabled(on) {
    for (const id of ['#pickFilesBtn', '#pickAlbumBtn', '#pickCameraBtn', '#sendTextBtn']) {
      $(id).disabled = !on;
    }
    $('#composer').classList.toggle('locked', !on);
  }

  function updateConnBar() {
    if (state.lost) return;
    $('#connBar').classList.remove('hidden');
    $('#lostBar').classList.add('hidden');
    $('#connTitle').textContent = t('connected');
    $('#connSub').textContent = state.peerName ? t('connSubPeer', { name: state.peerName }) : t('connSub');
  }

  // ------------------------------------------------------------------ QR display
  function drawQr(text) {
    const canvas = $('#qrCanvas');
    const enc = FDQR.encode(text, { ecc: 'L' });
    const margin = 4;
    const total = enc.size + margin * 2;
    const scale = Math.max(2, Math.floor(760 / total));
    const px = total * scale;
    canvas.width = px;
    canvas.height = px;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, px, px);
    ctx.fillStyle = '#0b1220';
    for (let y = 0; y < enc.size; y++) {
      for (let x = 0; x < enc.size; x++) {
        if (enc.modules[y][x]) ctx.fillRect((x + margin) * scale, (y + margin) * scale, scale, scale);
      }
    }
    canvas.dataset.version = String(enc.version);
    canvas.dataset.modules = String(enc.size);
  }

  function renderPair() {
    const isHost = state.role === 'host';
    const phase = state.pairPhase;
    const preparing = phase === 'preparing';
    $('#step1Dot').textContent = '1';
    $('#step2Dot').textContent = '2';
    $('#step1Dot').className = 'step-dot' + (isHost && phase !== 'connecting' ? ' active' : ' done');
    $('#step2Dot').className = 'step-dot' + (phase === 'connecting' ? ' active' : isHost ? '' : ' active');
    $('#pairTitle').textContent = isHost ? t('pairOfferTitle') : t('pairAnswerTitle');
    const wechat = /MicroMessenger/i.test(navigator.userAgent || '');
    $('#pairSub').textContent = preparing || phase === 'failed'
      ? t(preparing ? 'preparingLink' : (wechat ? 'connectFailedTipWechat' : 'connectFailedTip'))
      : (isHost
        ? (phase === 'connecting' ? t('step2Host') : t(canUseLinkQr() ? 'pairOfferSub' : 'pairOfferSubCode'))
        : t('pairAnswerSub'));
    const hint = $('#pairHint');
    if (hint) hint.textContent = t(isHost ? 'pasteFallbackHint' : 'pasteFallbackHintAnswer');
    const moreSummary = $('#pairMoreSummary');
    if (moreSummary) moreSummary.textContent = t(isHost ? 'pairMoreHost' : 'pairMoreJoin');
    const pcTip = $('#pcHostTip');
    if (pcTip) {
      pcTip.textContent = t('pcHostTip');
      pcTip.classList.toggle('hidden', !(state.desktop && isHost && phase === 'show'));
    }

    const status = $('#pairStatus');
    const spinner = $('#pairSpinner');
    const text = $('#pairStatusText');
    status.classList.remove('error');
    if (phase === 'failed') {
      spinner.classList.add('hidden');
      status.classList.add('error');
      text.textContent = t('connectFailed');
    } else if (preparing) {
      spinner.classList.remove('hidden');
      text.textContent = t('preparingLink');
    } else if (phase === 'connecting') {
      spinner.classList.remove('hidden');
      text.textContent = t('connecting');
    } else {
      spinner.classList.remove('hidden');
      text.textContent = t('waitingScan');
    }

    const qrWrap = $('#qrWrap');
    if (qrWrap) qrWrap.classList.toggle('hidden', preparing);
    const actions = $('#pairActions');
    if (actions) actions.classList.toggle('hidden', preparing);

    $('#scanAnswerBtn').classList.toggle('hidden', !(isHost && phase === 'show'));
    $('#regenBtn').classList.toggle('hidden', phase !== 'failed');
    const diagBtn = $('#diagBtn');
    if (diagBtn) {
      diagBtn.classList.toggle('hidden', phase !== 'failed');
      diagBtn.textContent = t('diagBtn');
    }
    const enterAnsBtn = $('#enterAnswerCodeBtn');
    if (enterAnsBtn) {
      enterAnsBtn.classList.toggle('hidden', !(isHost && phase === 'show'));
      enterAnsBtn.textContent = t('enterAnswerCodeBtn');
    }
    $('#regenLabel').textContent = isHost ? t('regen') : t('regenAnswer');
    $('#scanAnswerLabel').textContent = t('scanAnswer');
    $('#copyTokenBtn').textContent = t('copyToken');
    $('#pasteTokenBtn').textContent = t('pasteToken');
    $('#pairBackBtn').textContent = t('back');

    const codeBox = $('#pairCodeBox');
    if (codeBox) {
      const codeVal = isHost ? state.pairCode : state.answerCode;
      const showCode = !!codeVal && phase === 'show';
      codeBox.classList.toggle('hidden', !showCode);
      if (showCode) {
        const label = $('#pairCodeLabel');
        if (label) label.textContent = t(isHost ? 'codeLabel' : 'answerCodeLabel');
        $('#pairCodeDigits').textContent = formatPairCode(codeVal);
        $('#copyPairCodeBtn').textContent = t('copy');
        const relayFailed = isHost ? !!(state.relay && state.relay.failed) : !!(state.answerRelay && state.answerRelay.failed);
        $('#pairCodeHint').textContent = t(relayFailed ? (isHost ? 'codeRelayOffline' : 'answerRelayOffline') : (isHost ? 'codeHint' : 'answerCodeHint'));
      }
    }
  }

  function openDiagSheet() {
    const sheet = $('#diagSheet');
    if (!sheet) return;
    $('#diagTitle').textContent = t('diagTitle');
    $('#diagHint').textContent = t('diagHint');
    $('#diagCopyBtn').textContent = t('diagCopy');
    $('#diagText').textContent = buildDiagText();
    sheet.classList.remove('hidden');
  }

  function closeDiagSheet() {
    const sheet = $('#diagSheet');
    if (sheet) sheet.classList.add('hidden');
  }

  // ------------------------------------------------------------------ control protocol
  function onControl(msg) {
    if (!msg || typeof msg !== 'object') return;
    if (msg.t === 'hello') {
      state.peerName = String(msg.name || '').slice(0, 32);
      updateConnBar();
      renderFeed();
    } else if (msg.t === 'text') {
      if (typeof msg.text !== 'string' || !msg.text) return;
      const text = msg.text.slice(0, 200000);
      state.items.push({ id: String(msg.id || newId()), kind: 'text', own: false, text });
      renderFeed();
      scrollToNewest();
      toast(t('toastGotText'));
    } else if (msg.t === 'file-begin') {
      startIncoming(msg);
    } else if (msg.t === 'file-end') {
      if (state.incoming && state.incoming.id === String(msg.id)) finalizeIncoming();
    }
  }

  function startIncoming(msg) {
    if (state.incoming) {
      // previous transfer never finished; drop it
      state.incoming.status = 'failed';
      state.incoming = null;
    }
    let name = String(msg.name || 'file').replace(/[\\/:*?"<>|\u0000-\u001f]/g, '_').slice(0, 200) || 'file';
    const size = Math.max(0, Math.floor(Number(msg.size) || 0));
    const mime = String(msg.mime || '').slice(0, 120);
    const item = { id: String(msg.id || newId()), kind: 'file', own: false, name, size, mime, status: 'receiving', received: 0, parts: [] };
    state.incoming = item;
    state.items.push(item);
    renderFeed();
    scrollToNewest();
  }

  function onBinary(buf) {
    const item = state.incoming;
    if (!item || item.status !== 'receiving') return;
    item.parts.push(buf);
    item.received += buf.byteLength;
    if (item.size > 0 && item.received >= item.size) finalizeIncoming();
    else queueProgress(item);
  }

  function finalizeIncoming() {
    const item = state.incoming;
    if (!item) return;
    state.incoming = null;
    item.status = 'done';
    item.received = item.size;
    try {
      const blob = new Blob(item.parts || [], { type: item.mime || 'application/octet-stream' });
      item.blob = blob;
      item.blobUrl = URL.createObjectURL(blob);
    } catch {
      item.status = 'failed';
    }
    item.parts = null;
    renderFeed();
    if (item.status === 'done') toast(t('toastGotFile', { name: item.name }));
  }

  // ------------------------------------------------------------------ sending
  function sendText() {
    const ta = $('#textInput');
    const text = ta.value.trim();
    if (!text) return;
    if (!dcOpen()) {
      toast(t('lockedHint'));
      return;
    }
    const id = newId();
    if (!sendControl({ t: 'text', id, text })) {
      toast(t('toastSendFail'));
      return;
    }
    state.items.push({ id, kind: 'text', own: true, text });
    ta.value = '';
    autoGrow();
    renderFeed();
    scrollToNewest();
  }

  function queueFiles(fileList) {
    if (!dcOpen()) {
      toast(t('lockedHint'));
      return;
    }
    for (const f of fileList) state.sendQueue.push({ id: newId(), file: f });
    pumpSend();
  }

  function waitBuffer(dc, high) {
    if (dc.bufferedAmount <= high) return Promise.resolve();
    return new Promise((resolve, reject) => {
      const tick = setInterval(() => {
        if (dc.readyState !== 'open') {
          clearInterval(tick);
          reject(new Error('closed'));
        } else if (dc.bufferedAmount <= high) {
          clearInterval(tick);
          resolve();
        }
      }, 70);
    });
  }

  async function pumpSend() {
    if (state.sending) return;
    const next = state.sendQueue.shift();
    if (!next) return;
    state.sending = true;
    const { id, file } = next;
    const item = {
      id,
      kind: 'file',
      own: true,
      name: file.name || 'file',
      size: file.size || 0,
      mime: file.type || '',
      status: 'sending',
      sent: 0,
      progress: 0,
    };
    // Local preview for images on the sending side too (revoked in resetToHome).
    if (kindOf(item.name, item.mime) === 'image') {
      try { item.blobUrl = URL.createObjectURL(file); } catch {}
    }
    state.items.push(item);
    renderFeed();
    scrollToNewest();
    try {
      if (!dcOpen()) throw new Error('closed');
      sendControl({ t: 'file-begin', id, name: item.name, size: item.size, mime: item.mime });
      const CHUNK = 16 * 1024;
      for (let offset = 0; offset < item.size; offset += CHUNK) {
        await waitBuffer(state.dc, 512 * 1024);
        if (!dcOpen() || state.dc.bufferedAmount > 4 * 1024 * 1024) throw new Error('closed');
        const buf = await file.slice(offset, Math.min(item.size, offset + CHUNK)).arrayBuffer();
        if (!dcOpen()) throw new Error('closed');
        state.dc.send(buf);
        item.sent = Math.min(item.size, offset + CHUNK);
        item.progress = item.size ? item.sent / item.size : 1;
        queueProgress(item);
      }
      if (!dcOpen()) throw new Error('closed');
      sendControl({ t: 'file-end', id });
      item.status = 'done';
      item.progress = 1;
      renderFeed();
    } catch (err) {
      item.status = 'failed';
      renderFeed();
      toast(t('toastSendFail'));
    } finally {
      state.sending = false;
      pumpSend();
    }
  }

  function queueProgress(item) {
    if (item._pending) return;
    item._pending = true;
    requestAnimationFrame(() => {
      item._pending = false;
      updateProgressDom(item);
    });
  }

  function updateProgressDom(item) {
    if (!item._fill) return;
    const total = item.size || 0;
    const doneBytes = item.own ? item.sent || 0 : item.received || 0;
    const pct = total > 0 ? Math.min(100, Math.floor((doneBytes / total) * 100)) : 100;
    item._fill.style.width = pct + '%';
    if (item._ptext) item._ptext.textContent = `${t(item.own ? 'sendingPct' : 'receivingPct')} ${pct}% · ${fmtSize(doneBytes)} / ${fmtSize(total)}`;
  }

  // ------------------------------------------------------------------ feed rendering
  function scrollToNewest() {
    const feed = $('#feed');
    const last = feed.lastElementChild;
    if (last && typeof last.scrollIntoView === 'function') {
      requestAnimationFrame(() => {
        try { last.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } catch {}
      });
    }
  }

  function renderFeed() {
    const feed = $('#feed');
    feed.innerHTML = '';
    for (const item of state.items) feed.appendChild(buildItem(item));
    const count = state.items.length;
    $('#feedCount').textContent = count ? String(count) : '';
    $('#empty').classList.toggle('hidden', count > 0);
  }

  function buildItem(item) {
    item._fill = null;
    item._ptext = null;
    if (item.kind === 'text') return buildTextItem(item);
    return buildFileItem(item);
  }

  function buildTextItem(item) {
    const meta = el('div', { class: 'bubble-meta' });
    meta.appendChild(el('span', { text: item.own ? t('own') : state.peerName ? t('fromPeer', { name: state.peerName }) : t('fromPhone') }));
    if (item.own) {
      meta.appendChild(el('span', { text: '· ' + t('sent') }));
    } else {
      const copyBtn = el('button', { class: 'btn subtle sm', type: 'button', text: t('copy'), onclick: () => copyWithFallback(item.text) });
      meta.appendChild(copyBtn);
    }
    const bubble = el('div', { class: 'bubble' }, [el('div', { class: 'bubble-text', text: item.text }), meta]);
    return el('li', { class: 'item text-item' + (item.own ? ' own' : ''), dataset: { id: item.id } }, bubble);
  }

  // Image records (sent or received) show a real photo preview; tap it to open the full-size lightbox.
  function buildImageItem(item, kind) {
    const own = !!item.own;
    const sending = item.status === 'sending';
    const receiving = item.status === 'receiving';
    const failed = item.status === 'failed';

    const img = el('img', { class: 'photo-img', src: item.blobUrl, alt: item.name });
    const frame = el('button', { class: 'photo-frame', type: 'button', 'aria-label': item.name });
    frame.appendChild(img);
    img.addEventListener('error', () => {
      // e.g. HEIC the browser cannot decode — fall back to the type icon
      frame.classList.add('broken');
      frame.innerHTML = ICONS[kind] || ICONS.image || ICONS.file;
    });
    frame.addEventListener('click', () => {
      if (!frame.classList.contains('broken')) openLightbox(item.blobUrl);
    });

    const title = el('div', { class: 'item-title', text: item.name });
    const meta = el('div', { class: 'item-meta' });
    meta.appendChild(el('span', { text: fmtSize(item.size) }));
    if (!own) meta.appendChild(el('span', { text: '· ' + (state.peerName ? t('fromPeer', { name: state.peerName }) : t('fromPhone')) }));

    const body = el('div', { class: 'item-body' }, [frame, title, meta]);

    if (sending || receiving) {
      const fill = el('div', { class: 'progress-fill' });
      const ptext = el('div', { class: 'progress-text' });
      body.appendChild(el('div', { class: 'progress' }, [el('div', { class: 'progress-track' }, fill), ptext]));
      item._fill = fill;
      item._ptext = ptext;
    }

    const actions = el('div', { class: 'item-actions' });
    if (own) {
      if (sending) actions.appendChild(el('span', { class: 'badge warn', text: t('sendingBadge') }));
      else if (failed) actions.appendChild(el('span', { class: 'badge danger', text: t('failed') }));
      else actions.appendChild(el('span', { class: 'badge ok', text: t('sent') }));
    } else if (failed) {
      actions.appendChild(el('span', { class: 'badge danger', text: t('receiveFailed') }));
    } else if (!receiving) {
      actions.appendChild(el('button', { class: 'btn primary sm', type: 'button', text: t('saveToPhone'), onclick: () => saveItem(item) }));
    }
    if (actions.childNodes.length) body.appendChild(actions);

    const li = el('li', { class: 'item photo-item' + (own ? ' own' : ''), dataset: { id: item.id } }, body);
    if (sending || receiving) requestAnimationFrame(() => updateProgressDom(item));
    return li;
  }

  function buildFileItem(item) {
    const kind = kindOf(item.name, item.mime);
    if (kind === 'image' && item.blobUrl) return buildImageItem(item, kind);
    const own = !!item.own;
    const sending = item.status === 'sending';
    const receiving = item.status === 'receiving';
    const failed = item.status === 'failed';

    const tile = el('div', { class: 'tile' + (own ? ' sm' : ''), dataset: { kind }, 'aria-hidden': 'true' });
    tile.innerHTML = ICONS[kind] || ICONS.file;

    const title = el('div', { class: 'item-title', text: item.name });
    const meta = el('div', { class: 'item-meta' });
    meta.appendChild(el('span', { text: fmtSize(item.size) }));
    if (!own) meta.appendChild(el('span', { text: '· ' + (state.peerName ? t('fromPeer', { name: state.peerName }) : t('fromPhone')) }));

    const body = el('div', { class: 'item-body' }, [title, meta]);

    if (sending || receiving) {
      const fill = el('div', { class: 'progress-fill' });
      const ptext = el('div', { class: 'progress-text' });
      body.appendChild(el('div', { class: 'progress' }, [el('div', { class: 'progress-track' }, fill), ptext]));
      item._fill = fill;
      item._ptext = ptext;
    }

    const actions = el('div', { class: 'item-actions' });
    if (own) {
      if (sending) actions.appendChild(el('span', { class: 'badge warn', text: t('sendingBadge') }));
      else if (failed) actions.appendChild(el('span', { class: 'badge danger', text: t('failed') }));
      else actions.appendChild(el('span', { class: 'badge ok', text: t('sent') }));
    } else if (failed) {
      actions.appendChild(el('span', { class: 'badge danger', text: t('receiveFailed') }));
    } else if (!receiving) {
      actions.appendChild(el('button', { class: 'btn primary sm', type: 'button', text: t('saveToPhone'), onclick: () => saveItem(item) }));
      if (['pdf', 'video', 'audio', 'doc', 'sheet', 'code'].includes(kind)) {
        actions.appendChild(el('button', { class: 'btn subtle sm', type: 'button', text: t('preview'), onclick: () => previewItem(item) }));
      }
    }
    if (actions.childNodes.length) body.appendChild(actions);

    const li = el('li', { class: 'item' + (own ? ' own' : '') + (own ? ' compact' : ''), dataset: { id: item.id } }, [tile, body]);
    if (sending || receiving) {
      // paint initial progress once attached
      requestAnimationFrame(() => updateProgressDom(item));
    }
    return li;
  }

  function saveItem(item) {
    if (!item.blobUrl) return;
    const a = el('a', { href: item.blobUrl, download: item.name || 'file' });
    document.body.appendChild(a);
    a.click();
    a.remove();
    toast(t('saveStarted', { name: item.name }));
  }

  function previewItem(item) {
    if (!item.blobUrl) return;
    const a = el('a', { href: item.blobUrl, target: '_blank', rel: 'noopener' });
    document.body.appendChild(a);
    a.click();
    a.remove();
  }

  async function copyWithFallback(text, okKey) {
    let ok = false;
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        ok = true;
      }
    } catch {}
    if (!ok) {
      try {
        const ta = el('textarea', { readonly: '' });
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        ta.setSelectionRange(0, text.length);
        ok = document.execCommand('copy');
        ta.remove();
      } catch {}
    }
    if (ok) toast(t(okKey || 'copied'));
    else showCopySheet(text);
  }

  // ------------------------------------------------------------------ numeric code pairing (6 digits)
  // The 6-digit code is only a short room key: the two pages exchange their (encrypted) WebRTC session tokens
  // through a public MQTT-over-WebSocket signaling broker. Files and text still go peer-to-peer (DTLS).
  const RELAY_WS = 'wss://broker.emqx.io:8084/mqtt';
  const RELAY_TOPIC_PREFIX = 'flashdock/pair/v1/';
  const codeJoin = {
    active: false, phase: 'idle', code: '', error: '', direct: false,
    client: null, key: null, topic: '', sid: '',
    hello: 0, notFoundTimer: 0, connectTimer: 0, relayCtx: null,
  };
  const answerJoin = {
    active: false, phase: 'idle', code: '', error: '',
    client: null, key: null, topic: '', sid: '',
    requestTimer: 0, timeoutTimer: 0,
  };

  function newPairCode() {
    return String(100000 + Math.floor(Math.random() * 900000));
  }
  function formatPairCode(code) {
    const c = String(code || '');
    return c.length === 6 ? c.slice(0, 3) + ' ' + c.slice(3) : c;
  }

  function validSubtle() {
    try { return !!(window.crypto && window.crypto.subtle && window.crypto.subtle.digest); } catch { return false; }
  }
  function b64urlEncode(bytes) {
    let bin = '';
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  function b64urlDecode(str) {
    let t = String(str || '').replace(/-/g, '+').replace(/_/g, '/');
    while (t.length % 4) t += '=';
    const bin = atob(t);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }

  // Topic hidden behind a hash of the code; payload encrypted with AES-GCM keyed from the code (https pages).
  async function pairRoute(code) {
    const src = 'flashdock-pair-topic-v1:' + code;
    if (validSubtle()) {
      const buf = await window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(src));
      const hex = Array.from(new Uint8Array(buf)).slice(0, 16).map((b) => b.toString(16).padStart(2, '0')).join('');
      return RELAY_TOPIC_PREFIX + hex;
    }
    let h1 = 0x811c9dc5;
    let h2 = 0x9e3779b9;
    for (let i = 0; i < src.length; i++) {
      h1 ^= src.charCodeAt(i); h1 = Math.imul(h1, 0x01000193);
      h2 ^= src.charCodeAt(i) + i; h2 = Math.imul(h2, 0x85ebca6b);
    }
    return RELAY_TOPIC_PREFIX + (h1 >>> 0).toString(16).padStart(8, '0') + (h2 >>> 0).toString(16).padStart(8, '0');
  }

  async function pairCryptoKey(code) {
    if (!validSubtle()) return null;
    try {
      const base = await window.crypto.subtle.importKey('raw', new TextEncoder().encode('flashdock-pair-key-v1:' + code), 'PBKDF2', false, ['deriveKey']);
      return await window.crypto.subtle.deriveKey(
        { name: 'PBKDF2', salt: new TextEncoder().encode('flashdock-pair-salt-v1'), iterations: 210000, hash: 'SHA-256' },
        base,
        { name: 'AES-GCM', length: 256 },
        false,
        ['encrypt', 'decrypt']
      );
    } catch {
      return null;
    }
  }

  // Reply-code ("answer") pairing uses its own namespace so a reply code never collides with a start code.
  const ANSWER_RELAY_SCOPE = 'answer:';
  function answerRoute(code) { return pairRoute(ANSWER_RELAY_SCOPE + code); }
  function answerCryptoKey(code) { return pairCryptoKey(ANSWER_RELAY_SCOPE + code); }

  async function pairPack(obj, key) {
    const plain = new TextEncoder().encode(JSON.stringify(obj));
    if (!key) return 'p:' + b64urlEncode(plain);
    const iv = window.crypto.getRandomValues(new Uint8Array(12));
    const ct = new Uint8Array(await window.crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, plain));
    const all = new Uint8Array(iv.length + ct.length);
    all.set(iv);
    all.set(ct, iv.length);
    return 'e:' + b64urlEncode(all);
  }

  async function pairUnpack(text, key) {
    try {
      const s = String(text || '');
      if (s.startsWith('p:')) return JSON.parse(new TextDecoder().decode(b64urlDecode(s.slice(2))));
      if (!s.startsWith('e:') || !key || !validSubtle()) return null;
      const raw = b64urlDecode(s.slice(2));
      const pt = await window.crypto.subtle.decrypt({ name: 'AES-GCM', iv: raw.slice(0, 12) }, key, raw.slice(12));
      return JSON.parse(new TextDecoder().decode(pt));
    } catch {
      return null;
    }
  }

  // Tiny MQTT 3.1.1 client over WebSocket (QoS 0): CONNECT, SUBSCRIBE, PUBLISH, PINGREQ. Just enough for pairing.
  function mqttStr(str) {
    const b = new TextEncoder().encode(str);
    return [b.length >> 8, b.length & 255, ...b];
  }
  function mqttPacket(type, body) {
    const len = [];
    let n = body.length;
    do { let x = n % 128; n = Math.floor(n / 128); if (n > 0) x |= 128; len.push(x); } while (n > 0);
    const out = new Uint8Array(1 + len.length + body.length);
    out[0] = type;
    out.set(len, 1);
    out.set(body, 1 + len.length);
    return out;
  }
  function mqttConnect(timeoutMs = 7000) {
    return new Promise((resolve, reject) => {
      let ws;
      try { ws = new WebSocket(RELAY_WS, 'mqtt'); } catch (e) { reject(e); return; }
      ws.binaryType = 'arraybuffer';
      let settled = false;
      let closed = false;
      let acc = new Uint8Array(0);
      let pingTimer = 0;
      let subId = 0;
      let openTimer = 0;

      const send = (bytes) => { try { if (ws.readyState === 1) ws.send(bytes); } catch {} };
      const cleanup = () => {
        clearTimeout(openTimer);
        clearInterval(pingTimer);
        pingTimer = 0;
      };
      const shutdown = () => {
        closed = true;
        cleanup();
        ws.onopen = null;
        ws.onmessage = null;
        ws.onerror = null;
        ws.onclose = null;
        try { ws.close(); } catch {}
      };
      const fail = (err) => {
        if (settled) return;
        settled = true;
        shutdown();
        reject(err);
      };
      const client = {
        onmessage: null,
        subscribe(topic) {
          if (closed) return;
          subId = (subId + 1) & 0xffff || 1;
          send(mqttPacket(0x82, [subId >> 8, subId & 255, ...mqttStr(topic), 0]));
        },
        publish(topic, payload) {
          if (closed) return;
          const body = new TextEncoder().encode(String(payload == null ? '' : payload));
          const t = mqttStr(topic);
          const all = new Uint8Array(t.length + body.length);
          all.set(t, 0);
          all.set(body, t.length);
          send(mqttPacket(0x30, all));
        },
        close() {
          if (closed) return;
          settled = true;
          shutdown();
        },
      };

      openTimer = setTimeout(() => fail(new Error('relay timeout')), timeoutMs);
      ws.onopen = () => {
        send(mqttPacket(0x10, [...mqttStr('MQTT'), 4, 0x02, 0, 45, ...mqttStr('fd_' + newId().replace(/[^a-z0-9]/g, '').slice(0, 18))]));
      };
      ws.onerror = () => fail(new Error('relay socket error'));
      ws.onclose = () => fail(new Error('relay closed'));
      ws.onmessage = (ev) => {
        const chunk = ev.data instanceof ArrayBuffer ? new Uint8Array(ev.data) : new TextEncoder().encode(String(ev.data || ''));
        const merged = new Uint8Array(acc.length + chunk.length);
        merged.set(acc, 0);
        merged.set(chunk, acc.length);
        acc = merged;
        while (acc.length >= 2) {
          let mult = 1;
          let len = 0;
          let i = 1;
          let complete = false;
          for (; i < acc.length && i <= 4; i++) {
            const b = acc[i];
            len += (b & 127) * mult;
            mult *= 128;
            if ((b & 128) === 0) { complete = true; i++; break; }
          }
          if (!complete || acc.length < i + len) break;
          const header = acc[0];
          const type = header >> 4;
          const body = acc.slice(i, i + len);
          acc = acc.slice(i + len);
          if (type === 2) {
            if (body[1] !== 0) { fail(new Error('relay refused')); return; }
            if (settled) continue;
            settled = true;
            clearTimeout(openTimer);
            pingTimer = setInterval(() => send(new Uint8Array([0xc0, 0])), 20000);
            resolve(client);
          } else if (type === 3 && body.length >= 2) {
            const tlen = (body[0] << 8) | body[1];
            const topic = new TextDecoder().decode(body.slice(2, 2 + tlen));
            let off = 2 + tlen;
            if (((header >> 1) & 3) > 0) off += 2;
            const payload = new TextDecoder().decode(body.slice(off));
            try { if (client.onmessage) client.onmessage(topic, payload); } catch {}
          }
        }
      };
    });
  }

  // ---- host side: listen on the room of its 6-digit code, answer "hello" with the offer token, accept the answer
  function stopHostRelay() {
    const relay = state.relay;
    if (!relay) return;
    state.relay = null;
    if (relay.client) { try { relay.client.close(); } catch {} }
  }

  async function startHostRelay() {
    stopHostRelay();
    const code = state.pairCode;
    if (!code || !state.token) return;
    const relay = { role: 'host', code, client: null, key: null, topic: '', sid: '', failed: false };
    state.relay = relay;
    renderPair();
    try {
      relay.key = await pairCryptoKey(code);
      relay.topic = await pairRoute(code);
      if (state.relay !== relay || state.inChat) return;
      const client = await mqttConnect();
      if (state.relay !== relay || state.inChat) { try { client.close(); } catch {} return; }
      relay.client = client;
      client.onmessage = async (topic, payload) => {
        if (state.relay !== relay || state.inChat) return;
        const msg = await pairUnpack(payload, relay.key);
        if (!msg || msg.from !== 'join') return;
        if (msg.t === 'hello' && msg.sid) {
          if (!state.pc || state.pc.signalingState !== 'have-local-offer' || !state.token) return;
          relay.sid = String(msg.sid);
          try {
            client.publish(relay.topic, await pairPack({ t: 'offer', from: 'host', sid: relay.sid, token: state.token }, relay.key));
          } catch {}
        } else if (msg.t === 'answer' && msg.token) {
          if (relay.sid && msg.sid && String(msg.sid) !== relay.sid) return;
          if (!state.pc || state.pc.signalingState !== 'have-local-offer') return;
          applyAnswerToken(String(msg.token));
        }
      };
      client.subscribe(relay.topic);
    } catch {
      if (state.relay === relay) {
        relay.failed = true;
        renderPair();
      }
    }
  }

  // ---- join side: listen on the room of its 6-digit reply code, reply to a host "request" with the answer token
  function stopAnswerRelay() {
    const rel = state.answerRelay;
    if (!rel) return;
    state.answerRelay = null;
    if (rel.client) { try { rel.client.close(); } catch {} }
  }

  async function startAnswerRelay() {
    stopAnswerRelay();
    const code = state.answerCode;
    if (!code || !state.token || state.role !== 'join') return;
    const rel = { role: 'answer', code, client: null, key: null, topic: '', failed: false };
    state.answerRelay = rel;
    renderPair();
    try {
      rel.key = await answerCryptoKey(code);
      rel.topic = await answerRoute(code);
      if (state.answerRelay !== rel || state.inChat) return;
      const client = await mqttConnect();
      if (state.answerRelay !== rel || state.inChat || state.role !== 'join') { try { client.close(); } catch {} return; }
      rel.client = client;
      client.onmessage = async (topic, payload) => {
        if (state.answerRelay !== rel || state.inChat) return;
        const msg = await pairUnpack(payload, rel.key);
        if (!msg || msg.from !== 'host' || msg.t !== 'request' || !msg.sid || !state.token) return;
        try {
          client.publish(rel.topic, await pairPack({ t: 'reply', from: 'answer', sid: String(msg.sid), token: state.token }, rel.key));
        } catch {}
      };
      client.subscribe(rel.topic);
    } catch {
      if (state.answerRelay === rel) {
        rel.failed = true;
        renderPair();
      }
    }
  }

  // ---- host side: type the 6-digit reply code shown on the answer page, request + apply its answer token
  function stopAnswerJoin() {
    if (answerJoin.requestTimer) { clearInterval(answerJoin.requestTimer); answerJoin.requestTimer = 0; }
    if (answerJoin.timeoutTimer) { clearTimeout(answerJoin.timeoutTimer); answerJoin.timeoutTimer = 0; }
    if (answerJoin.client) { try { answerJoin.client.close(); } catch {} }
    answerJoin.client = null;
    answerJoin.active = false;
    answerJoin.phase = 'idle';
    answerJoin.error = '';
    answerJoin.code = '';
    answerJoin.topic = '';
    answerJoin.key = null;
    answerJoin.sid = '';
  }

  function renderAnswerSheet() {
    const phase = answerJoin.phase;
    $('#answerTitle').textContent = t('answerSheetTitle');
    $('#answerCloseBtn').textContent = t(phase === 'connecting' || phase === 'searching' || phase === 'applying' ? 'codeCancel' : 'close');
    $('#answerSheetHint').textContent = t('answerSheetHint');
    const input = $('#answerInput');
    input.placeholder = t('answerPh');
    $('#answerOkBtn').textContent = t('answerConnect');
    const showInput = phase === 'input' || phase === 'error';
    input.classList.toggle('hidden', !showInput);
    $('#answerOkBtn').classList.toggle('hidden', !showInput);
    $('#answerWait').classList.toggle('hidden', !(phase === 'connecting' || phase === 'searching' || phase === 'applying'));
    if (phase === 'connecting') $('#answerWaitText').textContent = t('answerHintBusy');
    else if (phase === 'searching') $('#answerWaitText').textContent = t('answerSearching', { code: formatPairCode(answerJoin.code) });
    else if (phase === 'applying') $('#answerWaitText').textContent = t('answerFound');
    const err = $('#answerError');
    if (phase === 'error' && answerJoin.error) { err.textContent = answerJoin.error; err.classList.remove('hidden'); }
    else { err.textContent = ''; err.classList.add('hidden'); }
  }

  function openAnswerSheet() {
    if (state.role !== 'host' || !state.pc || state.pc.signalingState !== 'have-local-offer' || state.pairPhase !== 'show') return;
    stopAnswerJoin();
    answerJoin.active = true;
    answerJoin.phase = 'input';
    $('#answerInput').value = '';
    $('#answerSheet').classList.remove('hidden');
    renderAnswerSheet();
    setTimeout(() => { try { $('#answerInput').focus(); } catch {} }, 60);
  }

  function closeAnswerSheet() {
    stopAnswerJoin();
    const sheet = $('#answerSheet');
    if (sheet) sheet.classList.add('hidden');
  }

  async function startAnswerJoin(rawCode) {
    const code = String(rawCode || '').replace(/\D/g, '').slice(0, 6);
    if (!/^\d{6}$/.test(code)) {
      answerJoin.active = true;
      answerJoin.phase = 'error';
      answerJoin.error = t('codeInvalid');
      renderAnswerSheet();
      return;
    }
    if (state.role !== 'host' || !state.pc || state.pc.signalingState !== 'have-local-offer' || !state.token) {
      answerJoin.active = true;
      answerJoin.phase = 'error';
      answerJoin.error = t('codeTimeout');
      renderAnswerSheet();
      return;
    }
    stopAnswerJoin();
    answerJoin.active = true;
    answerJoin.code = code;
    answerJoin.sid = newId();
    answerJoin.phase = 'connecting';
    answerJoin.error = '';
    renderAnswerSheet();
    const pcRef = state.pc;
    const sid = answerJoin.sid;
    try {
      answerJoin.key = await answerCryptoKey(code);
      answerJoin.topic = await answerRoute(code);
      const client = await mqttConnect();
      if (!answerJoin.active || answerJoin.code !== code) { try { client.close(); } catch {} return; }
      answerJoin.client = client;
      answerJoin.phase = 'searching';
      renderAnswerSheet();
      diagEvent('answerCode');
      client.onmessage = async (topic, payload) => {
        if (!answerJoin.active || answerJoin.phase !== 'searching') return;
        const msg = await pairUnpack(payload, answerJoin.key);
        if (!msg || msg.from !== 'answer' || msg.t !== 'reply' || !msg.token || String(msg.sid || '') !== sid) return;
        if (state.pc !== pcRef || state.pc.signalingState !== 'have-local-offer') return;
        answerJoin.phase = 'applying';
        if (answerJoin.requestTimer) { clearInterval(answerJoin.requestTimer); answerJoin.requestTimer = 0; }
        if (answerJoin.timeoutTimer) { clearTimeout(answerJoin.timeoutTimer); answerJoin.timeoutTimer = 0; }
        renderAnswerSheet();
        const tok = String(msg.token);
        closeAnswerSheet();
        await applyAnswerToken(tok);
      };
      client.subscribe(answerJoin.topic);
      const sendRequest = async () => {
        if (!answerJoin.active || answerJoin.phase !== 'searching' || answerJoin.client !== client) return;
        try { client.publish(answerJoin.topic, await pairPack({ t: 'request', from: 'host', sid }, answerJoin.key)); } catch {}
      };
      await sendRequest();
      answerJoin.requestTimer = setInterval(sendRequest, 1200);
      answerJoin.timeoutTimer = setTimeout(() => {
        if (answerJoin.active && answerJoin.phase === 'searching') {
          if (answerJoin.requestTimer) { clearInterval(answerJoin.requestTimer); answerJoin.requestTimer = 0; }
          answerJoin.phase = 'error';
          answerJoin.error = t('answerNotFound', { code: formatPairCode(code) });
          renderAnswerSheet();
        }
      }, 12000);
    } catch {
      if (answerJoin.active) {
        answerJoin.phase = 'error';
        answerJoin.error = t('codeRelayFail');
        renderAnswerSheet();
      }
    }
  }

  // ---- join side: enter the code, look for the host, auto-exchange offer/answer
  function clearCodeTimers() {
    if (codeJoin.hello) { clearInterval(codeJoin.hello); codeJoin.hello = 0; }
    if (codeJoin.notFoundTimer) { clearTimeout(codeJoin.notFoundTimer); codeJoin.notFoundTimer = 0; }
    if (codeJoin.connectTimer) { clearTimeout(codeJoin.connectTimer); codeJoin.connectTimer = 0; }
  }

  function stopCodeJoin() {
    clearCodeTimers();
    if (codeJoin.client) { try { codeJoin.client.close(); } catch {} }
    codeJoin.client = null;
    codeJoin.active = false;
    codeJoin.phase = 'idle';
    codeJoin.error = '';
    codeJoin.relayCtx = null;
    codeJoin.code = '';
    codeJoin.direct = false;
  }

  function renderCodeSheet() {
    const phase = codeJoin.phase;
    $('#codeTitle').textContent = t('codeSheetTitle');
    $('#codeCloseBtn').textContent = t(phase === 'waiting' || phase === 'found' || phase === 'connecting' ? 'codeCancel' : 'close');
    $('#codeSheetHint').textContent = t('codeSheetHint');
    const input = $('#codeInput');
    input.placeholder = t('codePh');
    $('#codeOkBtn').textContent = t('codeConnect');
    const showInput = phase === 'input' || phase === 'error';
    input.classList.toggle('hidden', !showInput);
    $('#codeOkBtn').classList.toggle('hidden', !showInput);
    const busy = phase === 'connecting' || phase === 'waiting' || phase === 'found';
    $('#codeWait').classList.toggle('hidden', !busy);
    if (phase === 'connecting') $('#codeWaitText').textContent = t('codeHintBusy');
    else if (phase === 'waiting') $('#codeWaitText').textContent = codeJoin.direct ? t('codeDirectSearching') : t('codeSearching', { code: formatPairCode(codeJoin.code) });
    else if (phase === 'found') $('#codeWaitText').textContent = t('codeFound');
    const err = $('#codeError');
    if (phase === 'error' && codeJoin.error) { err.textContent = codeJoin.error; err.classList.remove('hidden'); }
    else { err.textContent = ''; err.classList.add('hidden'); }
  }

  function openCodeSheet() {
    stopCodeJoin();
    codeJoin.active = true;
    codeJoin.phase = 'input';
    $('#codeInput').value = '';
    $('#codeSheet').classList.remove('hidden');
    renderCodeSheet();
    setTimeout(() => { try { $('#codeInput').focus(); } catch {} }, 60);
  }

  function closeCodeSheet() {
    stopCodeJoin();
    const sheet = $('#codeSheet');
    if (sheet) sheet.classList.add('hidden');
  }

  // Starts the join handshake on the starter's 6-digit code channel.
  // If preOfferToken is given (scanned/copied starter link with "&c=" code), the answer is built from that
  // offer right away and pushed back on the code channel, so the joiner connects directly without a reverse scan.
  async function startCodeJoin(rawCode, preOfferToken) {
    const code = String(rawCode || '').replace(/\D/g, '').slice(0, 6);
    if (!/^\d{6}$/.test(code)) {
      codeJoin.active = true;
      codeJoin.phase = 'error';
      codeJoin.error = t('codeInvalid');
      renderCodeSheet();
      return;
    }
    if (preOfferToken) {
      let info = null;
      try { info = FDDirect.decodeToken(normalizeToken(preOfferToken)); } catch {}
      if (!info || info.type !== 'offer') preOfferToken = '';
    }
    stopCodeJoin();
    codeJoin.active = true;
    codeJoin.code = code;
    codeJoin.sid = newId();
    codeJoin.direct = !!preOfferToken;
    codeJoin.phase = 'connecting';
    codeJoin.error = '';
    renderCodeSheet();
    try {
      codeJoin.key = await pairCryptoKey(code);
      codeJoin.topic = await pairRoute(code);
      const client = await mqttConnect();
      if (!codeJoin.active || codeJoin.code !== code) { try { client.close(); } catch {} return; }
      codeJoin.client = client;
      codeJoin.phase = 'waiting';
      renderCodeSheet();
      const sid = codeJoin.sid;
      const clientRef = client;
      const makeRelayCtx = (sidVal, cRef) => ({
        publishAnswer: async (tok) => {
          const sendAnswer = async () => {
            if (!codeJoin.active || codeJoin.client !== cRef) return;
            try {
              cRef.publish(codeJoin.topic, await pairPack({ t: 'answer', from: 'join', sid: sidVal, token: tok }, codeJoin.key));
            } catch {}
          };
          await sendAnswer();
          for (const d of [1300, 2600, 4000]) {
            setTimeout(() => { if (codeJoin.active && !state.inChat && codeJoin.client === cRef) sendAnswer(); }, d);
          }
        },
      });
      if (preOfferToken) {
        diagEvent('directJoin');
        const offer = preOfferToken;
        codeJoin.connectTimer = setTimeout(() => {
          if (codeJoin.active && !state.inChat) {
            codeJoin.active = false;
            closeCodeSheet();
            toast(t('directFallback'));
            applyOfferToken(offer);
          }
        }, 11000);
        codeJoin.relayCtx = makeRelayCtx(sid, clientRef);
        await applyOfferToken(offer, codeJoin.relayCtx);
        return;
      }
      client.onmessage = async (topic, payload) => {
        if (!codeJoin.active || codeJoin.phase !== 'waiting') return;
        const msg = await pairUnpack(payload, codeJoin.key);
        if (!msg || msg.from !== 'host') return;
        if (msg.t !== 'offer' || !msg.token || String(msg.sid || '') !== codeJoin.sid) return;
        codeJoin.phase = 'found';
        if (codeJoin.hello) { clearInterval(codeJoin.hello); codeJoin.hello = 0; }
        if (codeJoin.notFoundTimer) { clearTimeout(codeJoin.notFoundTimer); codeJoin.notFoundTimer = 0; }
        renderCodeSheet();
        codeJoin.relayCtx = makeRelayCtx(sid, clientRef);
        codeJoin.connectTimer = setTimeout(() => {
          if (codeJoin.active && codeJoin.phase === 'found' && !state.inChat) {
            codeJoin.phase = 'error';
            codeJoin.error = t('codeTimeout');
            renderCodeSheet();
          }
        }, 15000);
        try { await applyOfferToken(String(msg.token), codeJoin.relayCtx); } catch {}
      };
      client.subscribe(codeJoin.topic);
      const sendHello = async () => {
        if (!codeJoin.active || codeJoin.phase !== 'waiting' || codeJoin.client !== client) return;
        try { client.publish(codeJoin.topic, await pairPack({ t: 'hello', from: 'join', sid: codeJoin.sid }, codeJoin.key)); } catch {}
      };
      await sendHello();
      codeJoin.hello = setInterval(sendHello, 1200);
      codeJoin.notFoundTimer = setTimeout(() => {
        if (codeJoin.active && codeJoin.phase === 'waiting') {
          if (codeJoin.hello) { clearInterval(codeJoin.hello); codeJoin.hello = 0; }
          codeJoin.phase = 'error';
          codeJoin.error = t('codeNotFound', { code: formatPairCode(code) });
          renderCodeSheet();
        }
      }, 12000);
    } catch {
      if (codeJoin.active) {
        if (preOfferToken) {
          codeJoin.active = false;
          if (codeJoin.connectTimer) { clearTimeout(codeJoin.connectTimer); codeJoin.connectTimer = 0; }
          closeCodeSheet();
          toast(t('directRelayFail'));
          applyOfferToken(preOfferToken);
        } else {
          codeJoin.phase = 'error';
          codeJoin.error = t('codeRelayFail');
          renderCodeSheet();
        }
      }
    }
  }

  // ------------------------------------------------------------------ PWA install
  const pwa = { deferred: null, installed: false };

  function isStandalone() {
    try {
      if (window.matchMedia && (window.matchMedia('(display-mode: standalone)').matches || window.matchMedia('(display-mode: minimal-ui)').matches)) return true;
      if (window.matchMedia && window.matchMedia('(display-mode: window-controls-overlay)').matches) return true;
      if (navigator.standalone === true) return true;
    } catch {}
    return false;
  }

  function installPlatform() {
    const ua = navigator.userAgent || '';
    const iOS = /iPhone|iPad|iPod/i.test(ua) || (/Macintosh/i.test(ua) && (navigator.maxTouchPoints || 0) > 1);
    const wechat = /MicroMessenger/i.test(ua);
    const android = /Android/i.test(ua);
    return { iOS, wechat, android, desktop: !iOS && !android && !wechat };
  }

  function renderInstallBtn() {
    const btn = $('#installBtn');
    if (!btn) return;
    const done = pwa.installed || isStandalone();
    btn.classList.toggle('hidden', done);
    const label = $('#installBtnLabel');
    if (label) label.textContent = t('installBtn');
    btn.setAttribute('aria-label', t('installTitle'));
  }

  function openInstallGuide() {
    const plat = installPlatform();
    let steps = ['installDesktop1', 'installDesktop2', 'installDesktop3'];
    let hint = 'installHintDesktop';
    if (plat.wechat) { steps = ['installWechat1', 'installWechat2', 'installWechat3']; hint = 'installHintWechat'; }
    else if (plat.iOS) { steps = ['installIos1', 'installIos2', 'installIos3']; hint = 'installHintIos'; }
    else if (plat.android) { steps = ['installAndroid1', 'installAndroid2', 'installAndroid3']; hint = 'installHintAndroid'; }
    $('#installTitle').textContent = t('installTitle');
    $('#installHint').textContent = t(hint);
    const ol = $('#installSteps');
    ol.textContent = '';
    for (const k of steps) {
      const li = document.createElement('li');
      li.textContent = t(k);
      ol.appendChild(li);
    }
    $('#installNote').textContent = t('installNote');
    $('#installGotBtn').textContent = t('installGot');
    $('#installSheet').classList.remove('hidden');
  }

  function closeInstallSheet() {
    const sheet = $('#installSheet');
    if (sheet) sheet.classList.add('hidden');
  }

  async function onInstallClick() {
    if (pwa.deferred) {
      const ev = pwa.deferred;
      pwa.deferred = null;
      try {
        ev.prompt();
        const res = await ev.userChoice;
        if (res && res.outcome === 'accepted') {
          pwa.installed = true;
          renderInstallBtn();
          toast(t('installAccepted'));
          return;
        }
      } catch {}
      renderInstallBtn();
      return;
    }
    openInstallGuide();
  }

  function initPwa() {
    renderInstallBtn();
    window.addEventListener('beforeinstallprompt', (e) => {
      try { e.preventDefault(); } catch {}
      pwa.deferred = e;
      renderInstallBtn();
    });
    window.addEventListener('appinstalled', () => {
      pwa.deferred = null;
      pwa.installed = true;
      renderInstallBtn();
      toast(t('installAccepted'));
    });
    try {
      if (window.matchMedia) {
        const mq = window.matchMedia('(display-mode: standalone)');
        if (mq.addEventListener) mq.addEventListener('change', renderInstallBtn);
      }
    } catch {}
    // Service worker: makes the installed app launchable offline (shell cached) and satisfies installability.
    try {
      if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
        const reg = () => { navigator.serviceWorker.register('./sw.js').catch(() => {}); };
        if (document.readyState === 'complete') reg();
        else window.addEventListener('load', reg);
      }
    } catch {}
  }

  // ------------------------------------------------------------------ scanner
  const scan = { active: false, stream: null, timer: 0, cb: null, expected: null, titleKey: 'scanTitle', canvas: null, ctx: null, detecting: false, detector: undefined, paused: false, lastCode: '' };

  function setScanMsg(msg) {
    const node = $('#scanMsg');
    node.textContent = msg;
    node.style.whiteSpace = 'normal';
    node.style.maxWidth = '86vw';
    node.style.textAlign = 'center';
    node.style.borderRadius = '14px';
  }

  function openScanner({ expectedType, titleKey, onToken }) {
    scan.cb = onToken;
    scan.expected = expectedType;
    scan.titleKey = titleKey || 'scanTitle';
    scan.paused = false;
    scan.lastCode = '';
    hideScanGuide();
    $('#scannerTitle').textContent = t(scan.titleKey);
    setScanMsg(t('scanHint'));
    const fi = $('#scanFileInput'); if (fi) fi.value = '';
    const pi = $('#scanPhotoInput'); if (pi) pi.value = '';
    $('#scanner').classList.remove('hidden');
    scan.active = true;
    startCamera();
  }

  async function startCamera() {
    const video = $('#scanVideo');
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setScanMsg(t('scanNoCam'));
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' } }, audio: false });
      if (!scan.active) {
        stream.getTracks().forEach((tr) => tr.stop());
        return;
      }
      scan.stream = stream;
      video.srcObject = stream;
      try { await video.play(); } catch {}
      scanTick();
    } catch (err) {
      setScanMsg(t('scanNoCam'));
    }
  }

  function stopCamera() {
    if (scan.stream) {
      scan.stream.getTracks().forEach((tr) => tr.stop());
      scan.stream = null;
    }
    const video = $('#scanVideo');
    try { video.pause(); } catch {}
    video.srcObject = null;
  }

  function closeScanner() {
    scan.active = false;
    scan.paused = false;
    clearTimeout(scan.timer);
    stopCamera();
    hideScanGuide();
    $('#scanner').classList.add('hidden');
    scan.cb = null;
  }

  // Native BarcodeDetector (Chrome on Android) is far more reliable than jsQR on live camera frames.
  function getDetector() {
    if (scan.detector !== undefined) return scan.detector;
    scan.detector = null;
    try {
      if (typeof window.BarcodeDetector === 'function') {
        scan.detector = new window.BarcodeDetector({ formats: ['qr_code'] });
      }
    } catch {
      scan.detector = null;
    }
    return scan.detector;
  }

  function scanTick() {
    if (!scan.active || scan.paused) return;
    const video = $('#scanVideo');
    if (video.readyState >= 2 && video.videoWidth && video.videoHeight) {
      // 1) native detector (async)
      const detector = getDetector();
      if (detector && !scan.detecting) {
        scan.detecting = true;
        try {
          detector.detect(video).then((codes) => {
            scan.detecting = false;
            if (!scan.active) return;
            const hit = codes && codes.find((c) => c && c.rawValue);
            if (hit) handleScanned(hit.rawValue, false);
          }).catch(() => { scan.detecting = false; });
        } catch {
          scan.detecting = false;
        }
      }
      // 2) jsQR fallback on a downscaled frame
      const vw = video.videoWidth;
      const vh = video.videoHeight;
      const scale = Math.min(1, 720 / Math.max(vw, vh));
      const w = Math.round(vw * scale);
      const h = Math.round(vh * scale);
      if (!scan.canvas) {
        scan.canvas = document.createElement('canvas');
        scan.ctx = scan.canvas.getContext('2d', { willReadFrequently: true });
      }
      if (scan.canvas.width !== w) scan.canvas.width = w;
      if (scan.canvas.height !== h) scan.canvas.height = h;
      scan.ctx.drawImage(video, 0, 0, w, h);
      try {
        const img = scan.ctx.getImageData(0, 0, w, h);
        const code = window.jsQR(img.data, w, h, { inversionAttempts: 'dontInvert' });
        if (code && code.data) {
          handleScanned(code.data, false);
          if (!scan.active) return;
        }
      } catch {}
    }
    scan.timer = setTimeout(scanTick, 110);
  }

  function handleScanned(raw, fromImage) {
    let info;
    try {
      info = FDDirect.decodeToken(normalizeToken(raw));
    } catch {
      if (fromImage) toast(t('scanInvalid'));
      return;
    }
    const code = info.type === 'offer' ? extractPairCode(raw) : '';
    scan.lastCode = code;
    if (scan.expected && info.type !== scan.expected) {
      showScanGuide(info, FDDirect.encodeToken(info));
      return;
    }
    const cb = scan.cb;
    closeScanner();
    if (info.type === 'offer' && code) {
      openCodeSheet();
      startCodeJoin(code, FDDirect.encodeToken(info));
      return;
    }
    if (cb) cb(FDDirect.encodeToken(info), info);
  }

  // Scanned the wrong kind of QR code (e.g. a start code while waiting for the reply code):
  // pause scanning (no toast spam) and show a clear panel explaining the right next step.
  function showScanGuide(info, token) {
    scan.paused = true;
    clearTimeout(scan.timer);
    scan.timer = 0;
    const expected = scan.expected || 'offer';
    let titleKey = 'guideOfferNotAnswerTitle';
    let bodyKey = 'guideOfferNotAnswerBody';
    let primaryKey = 'guideRescan';
    let primaryFn = resumeScan;
    let secondaryKey = 'close';
    let secondaryFn = () => closeScanner();

    if (expected === 'answer' && info.type === 'offer') {
      const ownOffer = state.role === 'host' && !!state.token && token === state.token;
      const canSwitch = !ownOffer && state.role === 'host' && state.pc && state.pc.signalingState === 'have-local-offer';
      if (ownOffer) {
        titleKey = 'guideOwnOfferTitle';
        bodyKey = 'guideOwnOfferBody';
        primaryKey = 'guideRescan';
        primaryFn = resumeScan;
      } else if (canSwitch) {
        titleKey = 'guideOtherOfferTitle';
        bodyKey = 'guideOtherOfferBody';
        primaryKey = 'guideSwitchJoin';
        primaryFn = () => {
          const code = scan.lastCode || '';
          closeScanner();
          toast(t('switchedToJoin'));
          if (code) {
            openCodeSheet();
            startCodeJoin(code, token);
          } else {
            applyOfferToken(token);
          }
        };
        secondaryKey = 'guideRescan';
        secondaryFn = resumeScan;
      }
    } else if (expected === 'offer' && info.type === 'answer') {
      titleKey = 'guideAnswerNotOfferTitle';
      bodyKey = 'guideAnswerNotOfferBody';
      primaryKey = 'guideRescan';
      primaryFn = resumeScan;
    }

    $('#scanGuideTitle').textContent = t(titleKey);
    $('#scanGuideBody').textContent = t(bodyKey);
    const pb = $('#scanGuidePrimary');
    const sb = $('#scanGuideSecondary');
    pb.textContent = t(primaryKey);
    pb.onclick = primaryFn;
    sb.textContent = t(secondaryKey);
    sb.onclick = secondaryFn;
    $('#scanGuide').classList.remove('hidden');
  }

  function hideScanGuide() {
    const g = $('#scanGuide');
    if (g) g.classList.add('hidden');
  }

  function resumeScan() {
    hideScanGuide();
    if (!scan.active) return;
    scan.paused = false;
    clearTimeout(scan.timer);
    scan.timer = 0;
    const live = scan.stream && scan.stream.getTracks && scan.stream.getTracks().some((tr) => tr.readyState === 'live');
    if (live) scanTick();
    else setScanMsg(t('scanNoCam'));
  }

  async function decodeImageFile(file) {
    const url = URL.createObjectURL(file);
    try {
      const img = new Image();
      await new Promise((res, rej) => {
        img.onload = res;
        img.onerror = rej;
        img.src = url;
      });
      const scale = Math.min(1, 1600 / Math.max(img.naturalWidth || 1, img.naturalHeight || 1));
      const w = Math.max(1, Math.round(img.naturalWidth * scale));
      const h = Math.max(1, Math.round(img.naturalHeight * scale));
      const c = document.createElement('canvas');
      c.width = w;
      c.height = h;
      const cx = c.getContext('2d', { willReadFrequently: true });
      cx.fillStyle = '#ffffff';
      cx.fillRect(0, 0, w, h);
      cx.drawImage(img, 0, 0, w, h);
      const detector = getDetector();
      if (detector) {
        try {
          const codes = await detector.detect(c);
          const hit = codes && codes.find((x) => x && x.rawValue);
          if (hit) return { data: hit.rawValue };
        } catch {}
      }
      const data = cx.getImageData(0, 0, w, h);
      return window.jsQR(data.data, w, h);
    } finally {
      try { URL.revokeObjectURL(url); } catch {}
    }
  }

  // ------------------------------------------------------------------ paste sheet / copy sheet
  function openPaste(expected, onToken) {
    state.pasteCtx = { expected, onToken };
    $('#pasteTitle').textContent = t('pasteTitle');
    $('#pasteHint').textContent = t('pasteHint');
    $('#pasteInput').value = '';
    $('#pasteSheet').classList.remove('hidden');
    setTimeout(() => { try { $('#pasteInput').focus(); } catch {} }, 60);
  }
  function closePaste() {
    $('#pasteSheet').classList.add('hidden');
    state.pasteCtx = null;
  }

  // Shown on a tab that was opened from a reply link (#a=…), to tell whether the waiting page got the answer.
  function showDeliverSheet(ok, token) {
    const sheet = el('div', { class: 'sheet', role: 'dialog', 'aria-modal': 'true' });
    const card = el('div', { class: 'sheet-card' });
    card.appendChild(el('div', { class: 'sheet-head' }, [
      el('h3', { text: t(ok ? 'deliverOkTitle' : 'deliverNoTitle') }),
      el('button', { class: 'btn text sm', type: 'button', text: t('close'), onclick: () => sheet.remove() }),
    ]));
    card.appendChild(el('p', { class: 'sheet-hint', text: t(ok ? 'deliverOkBody' : 'deliverNoBody') }));
    if (!ok) {
      const ta = el('textarea', { readonly: '', rows: '4' });
      ta.value = token;
      card.appendChild(ta);
      card.appendChild(el('button', { class: 'btn primary full', type: 'button', text: t('deliverCopy'), onclick: () => copyWithFallback(token, 'tokenCopied') }));
    }
    sheet.appendChild(card);
    sheet.addEventListener('click', (e) => { if (e.target === sheet) sheet.remove(); });
    document.body.appendChild(sheet);
    toast(t(ok ? 'deliverOkTitle' : 'deliverNoTitle'));
  }

  // A reply link was opened in this tab (system camera / chat link). Hand the answer token to the host tab
  // of the same browser (if any) through BroadcastChannel; otherwise show the token for manual paste.
  function deliverAnswerToken(token) {
    let info = null;
    try { info = FDDirect.decodeToken(token); } catch {}
    if (!info || info.type !== 'answer') { toast(t('scanInvalid')); return; }
    if (typeof BroadcastChannel === 'undefined') { showDeliverSheet(false, token); return; }
    let ch;
    try { ch = new BroadcastChannel(ANSWER_CHANNEL); } catch { showDeliverSheet(false, token); return; }
    let done = false;
    const finish = (ok) => {
      if (done) return;
      done = true;
      try { ch.close(); } catch {}
      showDeliverSheet(ok, token);
    };
    ch.onmessage = (ev) => {
      const msg = ev.data || {};
      if (msg.type === 'answer-ack') finish(true);
    };
    try { ch.postMessage({ type: 'answer-token', token }); } catch { finish(false); return; }
    setTimeout(() => { if (!done) { try { ch.postMessage({ type: 'answer-token', token }); } catch {} } }, 280);
    setTimeout(() => { if (!done) finish(false); }, 1100);
  }

  function showCopySheet(text) {
    const sheet = el('div', { class: 'sheet', role: 'dialog', 'aria-modal': 'true' }, [
      el('div', { class: 'sheet-card' }, [
        el('div', { class: 'sheet-head' }, [
          el('h3', { text: t('copySheetTitle') }),
          el('button', { class: 'btn text sm', type: 'button', text: t('close'), onclick: () => sheet.remove() }),
        ]),
        (() => {
          const ta = el('textarea', { readonly: '', rows: '6' });
          ta.value = text;
          sheet.__ta = ta;
          return ta;
        })(),
      ]),
    ]);
    sheet.addEventListener('click', (e) => { if (e.target === sheet) sheet.remove(); });
    document.body.appendChild(sheet);
    setTimeout(() => { try { sheet.__ta.focus(); sheet.__ta.select(); } catch {} }, 60);
  }

  // ------------------------------------------------------------------ lightbox
  function openLightbox(url) {
    $('#lightboxImg').src = url;
    $('#lightbox').classList.remove('hidden');
  }
  function closeLightbox() {
    $('#lightbox').classList.add('hidden');
    $('#lightboxImg').removeAttribute('src');
  }

  // ------------------------------------------------------------------ textarea
  function autoGrow() {
    const ta = $('#textInput');
    if (!ta) return;
    ta.style.height = 'auto';
    ta.style.height = Math.min(ta.scrollHeight, 132) + 'px';
  }

  // ------------------------------------------------------------------ language
  function applyLang() {
    const dict = I18N[state.lang] || I18N.zh;
    document.documentElement.lang = state.lang === 'zh' ? 'zh-CN' : 'en';
    document.title = dict.docTitle;
    $$('[data-i18n]').forEach((node) => {
      const k = node.getAttribute('data-i18n');
      if (dict[k] != null) node.textContent = dict[k];
    });
    $$('[data-i18n-ph]').forEach((node) => {
      const k = node.getAttribute('data-i18n-ph');
      if (dict[k] != null) node.setAttribute('placeholder', dict[k]);
    });
    $('#homeTitle').textContent = state.desktop ? t('homeTitlePc') : t('homeTitle');
    $('#langBtn').textContent = state.lang === 'zh' ? 'EN' : '中';
    $('#langBtn').setAttribute('aria-label', state.lang === 'zh' ? 'Switch to English' : '切换到中文');
    $('#pasteInput').setAttribute('placeholder', dict.pastePh);
    if (state.view === 'pair') renderPair();
    if (state.inChat) {
      updateConnBar();
      renderFeed();
    }
    if (scan.active) $('#scannerTitle').textContent = t(scan.titleKey);
    if (!$('#codeSheet').classList.contains('hidden')) renderCodeSheet();
    if (!$('#answerSheet').classList.contains('hidden')) renderAnswerSheet();
    renderInstallBtn();
    if (!$('#installSheet').classList.contains('hidden')) openInstallGuide();
  }

  // ------------------------------------------------------------------ events / init
  function bind() {
    $('#langBtn').addEventListener('click', () => {
      state.lang = state.lang === 'zh' ? 'en' : 'zh';
      try { localStorage.setItem('fd_lang', state.lang); } catch {}
      applyLang();
      if (state.view === 'home') return;
    });
    $('#startHostBtn').addEventListener('click', () => startHost());
    $('#startJoinBtn').addEventListener('click', () => {
      openScanner({ expectedType: 'offer', titleKey: 'scanOfferTitle', onToken: (tok) => applyOfferToken(tok) });
    });
    $('#homeCodeBtn').addEventListener('click', () => openCodeSheet());

    $('#scanAnswerBtn').addEventListener('click', () => {
      openScanner({ expectedType: 'answer', titleKey: 'scanAnswer', onToken: (tok) => applyAnswerToken(tok) });
    });
    $('#regenBtn').addEventListener('click', () => {
      if (state.role === 'host') startHost();
      else if (state.role === 'join' && state.offerToken) applyOfferToken(state.offerToken, codeJoin.active ? codeJoin.relayCtx : null);
    });
    $('#copyPairCodeBtn').addEventListener('click', () => {
      const code = state.role === 'host' ? state.pairCode : state.answerCode;
      if (code) copyWithFallback(code, 'codeCopied');
    });
    $('#diagBtn').addEventListener('click', () => openDiagSheet());
    $('#diagCloseBtn').addEventListener('click', () => closeDiagSheet());
    $('#diagSheet').addEventListener('click', (e) => { if (e.target === $('#diagSheet')) closeDiagSheet(); });
    $('#diagCopyBtn').addEventListener('click', () => {
      const text = buildDiagText();
      $('#diagText').textContent = text;
      copyWithFallback(text, 'diagCopied');
    });

    // numeric code pairing sheet
    $('#codeCloseBtn').addEventListener('click', () => closeCodeSheet());
    $('#codeSheet').addEventListener('click', (e) => { if (e.target === $('#codeSheet')) closeCodeSheet(); });
    $('#codeOkBtn').addEventListener('click', () => startCodeJoin($('#codeInput').value));
    $('#codeInput').addEventListener('input', (e) => {
      const v = String(e.target.value || '').replace(/\D/g, '').slice(0, 6);
      if (v !== e.target.value) e.target.value = v;
      if (codeJoin.phase === 'error') { codeJoin.phase = 'input'; codeJoin.error = ''; renderCodeSheet(); }
    });
    $('#codeInput').addEventListener('keydown', (e) => {
      if (e.key === 'Enter') { e.preventDefault(); startCodeJoin($('#codeInput').value); }
    });

    // reply-code sheet (host types the 6-digit code shown on the answer page)
    $('#enterAnswerCodeBtn').addEventListener('click', () => openAnswerSheet());
    $('#answerCloseBtn').addEventListener('click', () => closeAnswerSheet());
    $('#answerSheet').addEventListener('click', (e) => { if (e.target === $('#answerSheet')) closeAnswerSheet(); });
    $('#answerOkBtn').addEventListener('click', () => startAnswerJoin($('#answerInput').value));
    $('#answerInput').addEventListener('input', (e) => {
      const v = String(e.target.value || '').replace(/\D/g, '').slice(0, 6);
      if (v !== e.target.value) e.target.value = v;
      if (answerJoin.phase === 'error') { answerJoin.phase = 'input'; answerJoin.error = ''; renderAnswerSheet(); }
    });
    $('#answerInput').addEventListener('keydown', (e) => {
      if (e.key === 'Enter') { e.preventDefault(); startAnswerJoin($('#answerInput').value); }
    });
    $('#copyTokenBtn').addEventListener('click', () => {
      if (!state.token) return;
      const link = canUseLinkQr();
      if (state.role === 'host') copyWithFallback(hostPayload(state.token), link ? 'linkCopied' : 'tokenCopied');
      else copyWithFallback(answerPayload(state.token), link ? 'answerLinkCopied' : 'tokenCopied');
    });
    $('#pasteTokenBtn').addEventListener('click', () => {
      if (state.role === 'host') openPaste('answer', (tok) => applyAnswerToken(tok));
      else if (state.role === 'join') openPaste('offer', (tok) => applyOfferToken(tok));
    });
    $('#pairBackBtn').addEventListener('click', () => goHome());
    $('#disconnectBtn').addEventListener('click', () => { closePeer(); goHome(); });
    $('#lostHomeBtn').addEventListener('click', () => goHome());

    // install as app
    $('#installBtn').addEventListener('click', onInstallClick);
    $('#installCloseBtn').addEventListener('click', () => closeInstallSheet());
    $('#installGotBtn').addEventListener('click', () => closeInstallSheet());
    $('#installSheet').addEventListener('click', (e) => { if (e.target === $('#installSheet')) closeInstallSheet(); });

    // scanner controls
    $('#scannerClose').addEventListener('click', () => closeScanner());
    $('#scanPasteBtn').addEventListener('click', () => {
      const expected = scan.expected;
      const cb = scan.cb;
      closeScanner();
      if (cb) openPaste(expected, cb);
    });
    for (const id of ['#scanPhotoInput', '#scanFileInput']) {
      const input = $(id);
      if (!input) continue;
      input.addEventListener('change', async (e) => {
        const file = e.target.files && e.target.files[0];
        e.target.value = '';
        if (!file || !scan.active) return;
        try {
          const code = await decodeImageFile(file);
          if (code && code.data) handleScanned(code.data, true);
          else if (scan.active) toast(t('scanFailImg'));
        } catch {
          if (scan.active) toast(t('scanFailImg'));
        }
      });
    }

    // paste sheet
    $('#pasteCloseBtn').addEventListener('click', () => closePaste());
    $('#pasteSheet').addEventListener('click', (e) => { if (e.target === $('#pasteSheet')) closePaste(); });
    $('#pasteOkBtn').addEventListener('click', () => {
      const pastedText = $('#pasteInput').value;
      const raw = normalizeToken(pastedText);
      const pastedCode = extractPairCode(pastedText);
      let info;
      try {
        info = FDDirect.decodeToken(raw);
      } catch {
        toast(t('pasteInvalid'));
        return;
      }
      const ctx = state.pasteCtx;
      if (!ctx) return closePaste();
      if (ctx.expected && info.type !== ctx.expected) {
        toast(t(ctx.expected === 'answer' ? 'needAnswer' : 'needOffer'));
        return;
      }
      const canonical = FDDirect.encodeToken(info);
      closePaste();
      ctx.onToken(canonical, info, pastedCode);
    });

    // chat controls
    $('#pickFilesBtn').addEventListener('click', () => $('#fileInput').click());
    $('#pickAlbumBtn').addEventListener('click', () => $('#albumInput').click());
    $('#pickCameraBtn').addEventListener('click', () => $('#cameraInput').click());
    for (const id of ['#fileInput', '#albumInput', '#cameraInput']) {
      $(id).addEventListener('change', (e) => {
        const files = Array.from(e.target.files || []);
        e.target.value = '';
        if (files.length) queueFiles(files);
      });
    }
    $('#sendTextBtn').addEventListener('click', sendText);
    $('#textInput').addEventListener('input', autoGrow);
    $('#textInput').addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        sendText();
      }
    });

    $('#lightboxClose').addEventListener('click', closeLightbox);
    $('#lightbox').addEventListener('click', (e) => { if (e.target && e.target.id === 'lightbox') closeLightbox(); });

    // drag & drop files onto the chat view (handy on a computer)
    window.addEventListener('dragover', (e) => {
      if (state.view === 'chat' && !state.lost) e.preventDefault();
    });
    window.addEventListener('drop', (e) => {
      if (state.view !== 'chat' || state.lost) return;
      const files = e.dataTransfer && e.dataTransfer.files ? Array.from(e.dataTransfer.files) : [];
      if (!files.length) return;
      e.preventDefault();
      queueFiles(files);
      toast(t('dropFiles', { n: files.length }));
    });
    window.addEventListener('popstate', () => {
      if (state.view !== 'home') resetToHome();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape') return;
      if (!$('#lightbox').classList.contains('hidden')) closeLightbox();
      else if (!$('#installSheet').classList.contains('hidden')) closeInstallSheet();
      else if (!$('#diagSheet').classList.contains('hidden')) closeDiagSheet();
      else if (!$('#codeSheet').classList.contains('hidden')) closeCodeSheet();
      else if (typeof closeAnswerSheet === 'function' && !$('#answerSheet').classList.contains('hidden')) closeAnswerSheet();
      else if (!$('#pasteSheet').classList.contains('hidden')) closePaste();
      else if (scan.active) closeScanner();
    });
    window.addEventListener('pagehide', () => {
      try { closePeer(); } catch {}
      try { stopHostRelay(); } catch {}
      try { stopAnswerRelay(); } catch {}
      try { stopCodeJoin(); } catch {}
      try { stopAnswerJoin(); } catch {}
    });

    // Another tab in this browser (e.g. opened by scanning the reply QR with the system camera) can hand
    // over its answer token so the waiting host page connects without any typing or extra camera step.
    if (typeof BroadcastChannel !== 'undefined') {
      try {
        const ch = new BroadcastChannel(ANSWER_CHANNEL);
        ch.onmessage = (ev) => {
          const msg = ev.data || {};
          if (msg.type !== 'answer-token' || typeof msg.token !== 'string') return;
          if (state.role !== 'host' || !state.pc) return;
          let info = null;
          try { info = FDDirect.decodeToken(normalizeToken(msg.token)); } catch {}
          if (!info || info.type !== 'answer') return;
          try { ch.postMessage({ type: 'answer-ack' }); } catch {}
          if (!state.inChat && state.pairPhase !== 'connecting' && state.pc.signalingState === 'have-local-offer') {
            applyAnswerToken(FDDirect.encodeToken(info));
          }
        };
      } catch {}
    }
  }

  function init() {
    try {
      const saved = localStorage.getItem('fd_lang');
      if (saved === 'zh' || saved === 'en') state.lang = saved;
      else state.lang = /^zh/i.test(navigator.language || '') ? 'zh' : /^en/i.test(navigator.language || '') ? 'en' : 'zh';
    } catch {
      state.lang = 'zh';
    }
    bind();
    applyLang();
    initPwa();
    renderFeed();
    showView('home');
    try { window.history.replaceState({ fd: 'home' }, ''); } catch {}
    // Opened from a link: "#j=…" (join link) joins automatically; "#a=…" (reply link) hands the answer
    // to the waiting host page in this browser, or shows it for manual paste.
    const hp = takeHashPayload();
    if (hp) {
      let hashInfo = null;
      try { hashInfo = FDDirect.decodeToken(hp.token); } catch {}
      if (hashInfo && hashInfo.type === 'offer') {
        if (hp.code) { openCodeSheet(); startCodeJoin(hp.code, hp.token); }
        else applyOfferToken(hp.token);
      } else if (hashInfo && hashInfo.type === 'answer') deliverAnswerToken(hp.token);
      else if (hp.kind === 'answer') toast(t('answerNeedsHost'));
      else toast(t('scanInvalid'));
    }
  }

  init();
})();