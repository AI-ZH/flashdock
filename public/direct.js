/* 闪渡 FlashDock Direct — phone-to-phone transfer via WebRTC DataChannel + QR handshake.
   No computer or signaling server involved: two phones trade session tokens by scanning QR codes. */
(() => {
  'use strict';

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  // ------------------------------------------------------------------ i18n
  const I18N = {
    zh: {
      docTitle: '闪渡直传 · 互扫二维码，设备直连互传',
      brandName: '闪渡', brandEn: '直传',
      badge: '点对点直传 · 端到端加密',
      homeTitle: '两台手机，互扫就能传',
      homeTitlePc: '扫一扫，直连互传',
      homeSub: '连接同一 Wi‑Fi 或一台开热点即可。手机、电脑都能打开本页，互扫二维码或互贴连接码即可直连；文件与文字端到端加密，不经过任何服务器中转。',
      hostTitle: '我来发起', hostSub: '生成二维码，让对方扫我（手机、电脑均可）',
      joinTitle: '扫码加入', joinSub: '扫描对方设备上的二维码或应答码',
      tip1: '两台设备连同一个 Wi‑Fi，或一台开热点给另一台连',
      tip2: '端到端加密直传（WebRTC），服务器只托管这个网页，看不到内容',
      tip3: '首次打开需要联网加载页面；连上后设备之间点对点直传，关掉网页即断开',
      homePaste: '已有连接码？粘贴连接码',
      pasteFallbackHint: '没摄像头也能连：点「复制连接码」把链接发给对方，再点「粘贴连接码」粘上对方返回的应答码。',
      pasteFallbackHintAnswer: '没摄像头也能连：点「复制连接码」把应答码链接发给对方，对方打开链接或粘贴即可。',
      pairOfferTitle: '让对方扫这个二维码',
      pairOfferSub: '用另一台设备扫它：本页「扫码加入」或系统相机都行，扫码打开链接会自动加入',
      pairOfferSubCode: '用另一台设备在本页点「扫码加入」扫它；连不上时互贴连接码',
      pairAnswerTitle: '让对方扫这个应答码',
      pairAnswerSub: '回到发起方设备，用「扫描对方的应答码」或系统相机扫它；也可以点「复制连接码」发给对方打开或粘贴',
      pcHostTip: '电脑没有摄像头：可让手机点「我来发起」，把链接发到电脑打开，再用手机扫电脑上的应答码。',
      step2Host: '然后扫对方的应答码',
      waitingScan: '等待对方扫码…',
      connecting: '正在建立直连…',
      connectFailed: '连接失败：请确认两台设备连的是同一个 Wi‑Fi（不要一台用流量），再重新生成二维码试一次',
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
    },
    en: {
      docTitle: 'FlashDock Direct — peer-to-peer file & text transfer for phones and computers',
      brandName: 'FlashDock', brandEn: 'Direct',
      badge: 'Peer-to-peer · End-to-end encrypted',
      homeTitle: 'Two phones. Scan. Transfer.',
      homeTitlePc: 'Scan. Connect. Transfer.',
      homeSub: 'Same Wi‑Fi or one phone as a hotspot. Phones and computers can both open this page — scan QR codes or exchange pairing codes to connect directly, end-to-end encrypted, never through a server.',
      hostTitle: 'Start here', hostSub: 'Show a QR code for the other device to scan (phone or computer)',
      joinTitle: 'Scan to join', joinSub: 'Scan the other device’s QR or reply code',
      tip1: 'Both devices on the same Wi‑Fi, or one sharing a hotspot',
      tip2: 'End-to-end encrypted (WebRTC). The server only hosts this page and never sees your data',
      tip3: 'Internet is needed once to load the page; after pairing devices talk peer-to-peer. Close the page to disconnect',
      homePaste: 'Have a pairing code? Paste it',
      pasteFallbackHint: 'No camera? Tap “Copy code” to send the link over, then paste the reply code back with “Paste code”.',
      pasteFallbackHintAnswer: 'No camera? Tap “Copy code” to send the reply link over — the other device can open it or paste it.',
      pairOfferTitle: 'Let the other device scan this',
      pairOfferSub: 'Scan it with the other device: “Scan to join” or the system camera — the link joins automatically',
      pairOfferSubCode: 'On the other device tap “Scan to join” and scan it; or exchange pairing codes',
      pairAnswerTitle: 'Let the first device scan this reply code',
      pairAnswerSub: 'On the first device scan it with “Scan the reply code” or the system camera; or tap “Copy code” and send the link over to open or paste',
      pcHostTip: 'No webcam on this computer? Let the phone tap “Start here”, send the link to the computer to open, then scan the reply code on the computer with the phone.',
      step2Host: 'Then scan the other phone’s reply code',
      waitingScan: 'Waiting for the other phone…',
      connecting: 'Connecting directly…',
      connectFailed: 'Connection failed — make sure both devices are on the same Wi‑Fi (not one on cellular), then generate a new QR code and try again',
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

  function joinLinkFor(token) {
    return location.origin + location.pathname + '#j=' + token;
  }

  // The answer (reply) code can also be a link: opening it on the device that started the session hands
  // the answer over to the waiting page in the same browser (BroadcastChannel), so a system-camera scan works.
  function answerLinkFor(token) {
    return location.origin + location.pathname + '#a=' + token;
  }

  // What the host QR encodes / copies: a real link when possible, otherwise the raw token.
  function hostPayload(token) {
    return canUseLinkQr() ? joinLinkFor(token) : token;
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
    return { kind, token: tok };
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

  // ------------------------------------------------------------------ WebRTC
  function newPeer() {
    const iceServers = navigator.onLine === false ? [] : [{ urls: ['stun:stun.cloudflare.com:3478', 'stun:stun.l.google.com:19302'] }];
    const pc = new RTCPeerConnection({ iceServers });
    pc.addEventListener('connectionstatechange', onPcState);
    return pc;
  }

  function waitIce(pc, { minHostWait = 900, minCompleteWait = 450, maxWait = 2800 } = {}) {
    return new Promise((resolve) => {
      const start = performance.now();
      let lastCount = -1;
      let stableSince = start;
      const check = () => {
        if (!state.pc || state.pc !== pc || !pc.localDescription) return resolve();
        const sdp = pc.localDescription.sdp || '';
        const now = performance.now();
        const elapsed = now - start;
        if (pc.iceGatheringState === 'complete') return resolve();
        const hasHost = / typ host /.test(sdp);
        const hasSrflx = / typ srflx /.test(sdp);
        const count = (sdp.match(/^a=candidate:/gm) || []).length;
        if (count !== lastCount) {
          lastCount = count;
          stableSince = now;
        }
        // Wait until the candidate list stops growing for a moment, so phones with Wi‑Fi + cellular + IPv6
        // put every local candidate into the token (the QR is static, nothing can trickle afterwards).
        const stable = now - stableSince >= 450;
        if (hasHost && hasSrflx && elapsed >= minCompleteWait) return resolve();
        if (hasHost && elapsed >= minHostWait && stable) return resolve();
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
    state.pairPhase = 'show';
    state.token = '';
    state.offerToken = '';
    state.inChat = false;
    state.lost = false;
    state.peerName = '';
    try {
      const pc = newPeer();
      state.pc = pc;
      const dc = pc.createDataChannel('flashdock', { ordered: true });
      attachDC(dc);
      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);
      await waitIce(pc);
      if (state.pc !== pc) return;
      const info = FDDirect.parseSdp(pc.localDescription.sdp, 'offer');
      state.token = FDDirect.encodeToken(info);
      showPairView();
      drawQr(hostPayload(state.token));
      renderPair();
    } catch (err) {
      toast(t('connectFailed'));
      if (state.view === 'pair') resetToHome();
    }
  }

  function showPairView() {
    if (state.view === 'home') pushInner();
    showView('pair');
  }

  // ---- join: scan offer → answer QR ----
  async function applyOfferToken(text) {
    let info;
    try { info = FDDirect.decodeToken(normalizeToken(text)); } catch { toast(t('scanInvalid')); return; }
    if (info.type !== 'offer') { toast(t('needOffer')); return; }
    const offerToken = FDDirect.encodeToken(info);
    closePeer();
    state.offerToken = offerToken;
    state.role = 'join';
    state.pairPhase = 'show';
    state.token = '';
    state.inChat = false;
    state.lost = false;
    state.peerName = '';
    try {
      const pc = newPeer();
      state.pc = pc;
      pc.ondatachannel = (e) => attachDC(e.channel);
      await pc.setRemoteDescription({ type: 'offer', sdp: FDDirect.buildSdp(info) });
      const answer = await pc.createAnswer();
      await pc.setLocalDescription(answer);
      await waitIce(pc);
      if (state.pc !== pc) return;
      const outInfo = FDDirect.parseSdp(pc.localDescription.sdp, 'answer');
      state.token = FDDirect.encodeToken(outInfo);
      showPairView();
      drawQr(answerPayload(state.token));
      renderPair();
    } catch (err) {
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
    state.pairPhase = 'failed';
    if (state.view === 'pair') renderPair();
  }

  function enterChat() {
    if (state.inChat) return;
    state.inChat = true;
    state.pairPhase = 'show';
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
    $('#step1Dot').textContent = '1';
    $('#step2Dot').textContent = '2';
    $('#step1Dot').className = 'step-dot' + (isHost && phase !== 'connecting' ? ' active' : ' done');
    $('#step2Dot').className = 'step-dot' + (phase === 'connecting' ? ' active' : isHost ? '' : ' active');
    $('#pairTitle').textContent = isHost ? t('pairOfferTitle') : t('pairAnswerTitle');
    $('#pairSub').textContent = isHost
      ? (phase === 'connecting' ? t('step2Host') : t(canUseLinkQr() ? 'pairOfferSub' : 'pairOfferSubCode'))
      : t('pairAnswerSub');
    const hint = $('#pairHint');
    if (hint) hint.textContent = t(isHost ? 'pasteFallbackHint' : 'pasteFallbackHintAnswer');
    const pcTip = $('#pcHostTip');
    if (pcTip) {
      pcTip.textContent = t('pcHostTip');
      pcTip.classList.toggle('hidden', !(state.desktop && isHost && phase !== 'connecting'));
    }

    const status = $('#pairStatus');
    const spinner = $('#pairSpinner');
    const text = $('#pairStatusText');
    status.classList.remove('error');
    if (phase === 'failed') {
      spinner.classList.add('hidden');
      status.classList.add('error');
      text.textContent = t('connectFailed');
    } else if (phase === 'connecting') {
      spinner.classList.remove('hidden');
      text.textContent = t('connecting');
    } else {
      spinner.classList.remove('hidden');
      text.textContent = t('waitingScan');
    }

    $('#scanAnswerBtn').classList.toggle('hidden', !(isHost && phase !== 'connecting'));
    $('#regenBtn').classList.toggle('hidden', phase !== 'failed');
    $('#regenLabel').textContent = isHost ? t('regen') : t('regenAnswer');
    $('#scanAnswerLabel').textContent = t('scanAnswer');
    $('#copyTokenBtn').textContent = t('copyToken');
    $('#pasteTokenBtn').textContent = t('pasteToken');
    $('#pairBackBtn').textContent = t('back');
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

  // ------------------------------------------------------------------ scanner
  const scan = { active: false, stream: null, timer: 0, cb: null, expected: null, titleKey: 'scanTitle', canvas: null, ctx: null, detecting: false, detector: undefined };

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
    clearTimeout(scan.timer);
    stopCamera();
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
    if (!scan.active) return;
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
    if (scan.expected && info.type !== scan.expected) {
      toast(t(scan.expected === 'answer' ? 'needAnswer' : 'needOffer'));
      return;
    }
    const cb = scan.cb;
    closeScanner();
    if (cb) cb(FDDirect.encodeToken(info), info);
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
  }

  // ------------------------------------------------------------------ events / init
  function bind() {
    $('#langBtn').addEventListener('click', () => {
      state.lang = state.lang === 'zh' ? 'en' : 'zh';
      try { localStorage.setItem('fd_lang', state.lang); } catch {}
      applyLang();
      if (state.view === 'home') return;
    });
    $('#homePasteBtn').addEventListener('click', () => {
      openPaste(null, (tok, info) => {
        if (info && info.type === 'offer') applyOfferToken(tok);
        else toast(t('answerNeedsHost'));
      });
    });
    $('#startHostBtn').addEventListener('click', () => startHost());
    $('#startJoinBtn').addEventListener('click', () => {
      openScanner({ expectedType: 'offer', titleKey: 'scanOfferTitle', onToken: (tok) => applyOfferToken(tok) });
    });

    $('#scanAnswerBtn').addEventListener('click', () => {
      openScanner({ expectedType: 'answer', titleKey: 'scanAnswer', onToken: (tok) => applyAnswerToken(tok) });
    });
    $('#regenBtn').addEventListener('click', () => {
      if (state.role === 'host') startHost();
      else if (state.role === 'join' && state.offerToken) applyOfferToken(state.offerToken);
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
      const raw = normalizeToken($('#pasteInput').value);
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
      ctx.onToken(canonical, info);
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
      else if (!$('#pasteSheet').classList.contains('hidden')) closePaste();
      else if (scan.active) closeScanner();
    });
    window.addEventListener('pagehide', () => {
      try { closePeer(); } catch {}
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
    renderFeed();
    showView('home');
    try { window.history.replaceState({ fd: 'home' }, ''); } catch {}
    // Opened from a link: "#j=…" (join link) joins automatically; "#a=…" (reply link) hands the answer
    // to the waiting host page in this browser, or shows it for manual paste.
    const hp = takeHashPayload();
    if (hp) {
      let hashInfo = null;
      try { hashInfo = FDDirect.decodeToken(hp.token); } catch {}
      if (hashInfo && hashInfo.type === 'offer') applyOfferToken(hp.token);
      else if (hashInfo && hashInfo.type === 'answer') deliverAnswerToken(hp.token);
      else if (hp.kind === 'answer') toast(t('answerNeedsHost'));
      else toast(t('scanInvalid'));
    }
  }

  init();
})();