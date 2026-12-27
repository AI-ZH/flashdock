/* 闪渡 FlashDock — web client (served from the computer, opened on PC & phone) */
(() => {
  'use strict';

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  // ------------------------------------------------------------------ icons
  const ICONS = {
    file: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M13.5 3.5H7.5A2 2 0 0 0 5.5 5.5v13a2 2 0 0 0 2 2h9a2 2 0 0 0 2-2V8.5z"/><path d="M13.5 3.5v5h5"/></svg>',
    image: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="4.5" width="17" height="15" rx="3"/><circle cx="9" cy="10" r="1.6"/><path d="m4.5 17 4.7-4.4a1.6 1.6 0 0 1 2.2 0l3 2.8 1.8-1.6a1.6 1.6 0 0 1 2.1 0l2.2 2"/></svg>',
    video: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5.5" width="13" height="13" rx="3"/><path d="m16 10.2 4.2-2.4a.6.6 0 0 1 .8.5v7.4a.6.6 0 0 1-.8.5L16 13.8"/></svg>',
    audio: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V6.2l10-2v11.6"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="15.8" r="2.5"/></svg>',
    pdf: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M13.5 3.5H7.5A2 2 0 0 0 5.5 5.5v13a2 2 0 0 0 2 2h9a2 2 0 0 0 2-2V8.5z"/><path d="M13.5 3.5v5h5"/><path d="M8.8 16.6c1.6-2 .4-5.4-.4-4.4s.8 3.8 3 3.8 3-1.4 2.5-2.1-1.7.4-2.6 1.5"/></svg>',
    archive: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7.5 12 3.5l8 4v9l-8 4-8-4z"/><path d="m4 7.5 8 4 8-4M12 11.5v9"/><path d="M8 5.5v3M16 5.5v3"/></svg>',
    doc: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M13.5 3.5H7.5A2 2 0 0 0 5.5 5.5v13a2 2 0 0 0 2 2h9a2 2 0 0 0 2-2V8.5z"/><path d="M13.5 3.5v5h5M8.5 13h7M8.5 16.3h5"/></svg>',
    sheet: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="4" width="16" height="16" rx="2.5"/><path d="M4 9.5h16M4 14.7h16M10 4v16"/></svg>',
    code: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="m8.5 8-4.3 4 4.3 4M15.5 8l4.3 4-4.3 4M13.5 5.5l-3 13"/></svg>',
    apk: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8.5 5.5 7h13L20 8.5v10L18.5 20h-13L4 18.5z"/><path d="M4 8.5h16M9 12.5h6"/></svg>',
    text: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9.5 7.5c-2.4.6-3.8 2.4-3.8 4.8V17h4.6v-4.6H7.6c0-1.4.7-2.4 2.2-2.9zM18 7.5c-2.4.6-3.8 2.4-3.8 4.8V17h4.6v-4.6h-2.7c0-1.4.7-2.4 2.2-2.9z"/></svg>',
    upload: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 15.5V5"/><path d="m7.5 9.5 4.5-4.5 4.5 4.5"/><path d="M4.5 15v2A2.5 2.5 0 0 0 7 19.5h10a2.5 2.5 0 0 0 2.5-2.5v-2"/></svg>',
    download: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4.5V15"/><path d="m7.5 10.5 4.5 4.5 4.5-4.5"/><path d="M4.5 16.5v1A2.5 2.5 0 0 0 7 20h10a2.5 2.5 0 0 0 2.5-2.5v-1"/></svg>',
    copy: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="11" height="11" rx="2.5"/><path d="M5 15V6.5A2.5 2.5 0 0 1 7.5 4H15"/></svg>',
    trash: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 7h15M9.5 7V5.2a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1V7M6.5 7l.8 11.2a1.8 1.8 0 0 0 1.8 1.6h5.8a1.8 1.8 0 0 0 1.8-1.6L17.5 7"/><path d="M10 11v5.5M14 11v5.5"/></svg>',
    folder: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 7.5A2.5 2.5 0 0 1 6 5h3.2l2 2.5H18a2.5 2.5 0 0 1 2.5 2.5v6.5A2.5 2.5 0 0 1 18 19H6a2.5 2.5 0 0 1-2.5-2.5z"/></svg>',
    eye: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M2.8 12s3.3-6.2 9.2-6.2S21.2 12 21.2 12s-3.3 6.2-9.2 6.2S2.8 12 2.8 12z"/><circle cx="12" cy="12" r="2.7"/></svg>',
    x: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"><path d="m6.5 6.5 11 11M17.5 6.5l-11 11"/></svg>',
    checkSm: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
    alertSm: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7.5v5.5"/><circle cx="12" cy="16.4" r=".7" fill="currentColor"/></svg>',
    laptop: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="4.5" y="5" width="15" height="10.5" rx="2"/><path d="M2.5 18.5h19"/></svg>',
    phone: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="7" y="2.8" width="10" height="18.4" rx="2.6"/><path d="M10.8 18.3h2.4"/></svg>',
    gateQr: '<svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="3.5" width="6.5" height="6.5" rx="1.4"/><rect x="14" y="3.5" width="6.5" height="6.5" rx="1.4"/><rect x="3.5" y="14" width="6.5" height="6.5" rx="1.4"/><path d="M14 14h2.8v2.8H14zM17.7 17.7h2.8v2.8h-2.8zM14 20.5h1.5M20.5 14v1.5"/></svg>',
    gateExpired: '<svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M9.5 14.5 14.5 9.5"/><path d="M11 6.2 12.8 4.4a4.2 4.2 0 0 1 5.9 5.9L17 12M7 12l-1.7 1.7a4.2 4.2 0 0 0 5.9 5.9l1.8-1.8"/></svg>',
    gateOffline: '<svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 4.5 20.5 19.5"/><path d="M5 10.2a12.5 12.5 0 0 1 4.2-2.4M12.2 6.4c2.6.1 5 1.2 6.8 3"/><path d="M8 13.6a7.6 7.6 0 0 1 2.2-1.4M14.2 12.6c.9.6 1.7 1.4 2.3 2.3"/><circle cx="12" cy="18" r="1" fill="currentColor"/></svg>',
  };

  // ------------------------------------------------------------------ i18n
  const I18N = {
    zh: {
      docTitle: '闪渡 FlashDock',
      brandName: '闪渡', brandEn: 'FlashDock',
      qrTitle: '手机扫码，即刻连接', qrSub: '设备连接同一个 Wi‑Fi；多台手机扫同一个码就能互相传输',
      copyLink: '复制链接', refreshQr: '刷新二维码', netLabel: '网络', virtualNet: '（虚拟）',
      onlineDevices: '在线设备', sideFoot: '数据只在局域网内传输，不经过云端', directLink: '不用电脑？两台手机互扫直传 →', saveTo: '保存位置', openFolder: '打开文件夹',
      thisDevice: '本机', phoneOnline: '已连接', noDevices: '暂无设备',
      linkCopied: '链接已复制', qrRefreshed: '二维码已刷新', noLan: '未检测到局域网，请先连接 Wi‑Fi 或网线',
      connectedTo: '已连接至', heroSub: '局域网直连 · 不经过云端', heroSubPeers: '局域网直连 · 共 {n} 台设备在线，可互相传输',
      invite: '邀请', inviteTitle: '邀请另一台手机',
      inviteDesc: '同一 Wi‑Fi 下的另一台手机，扫这个码或打开链接，就能和这台手机直接互传文件与文字。',
      inviteQrHint: '用另一台手机扫描', share: '分享…', shareText: '在同一 Wi‑Fi 下打开这个链接，我们就能互传文件了',
      myDeviceName: '本机名称', namePh: '例如：小明的 iPhone', save: '保存', nameSaved: '名称已更新',
      disconnectedBanner: '连接已断开，正在重试…请确认手机和电脑仍在同一 Wi‑Fi',
      wechatTip: '微信内无法直接下载文件，请点右上角「···」选择「在浏览器打开」',
      pickFiles: '发送文件', pickAlbum: '相册', pickCamera: '拍照', pickFolder: '选择文件夹',
      dropTitle: '拖拽文件到此处，或点击选择', dropSub: '支持多选、文件夹、Ctrl+V 粘贴截图',
      composerPh: '输入文字或链接…', send: '发送',
      feedTitle: '传输记录', clear: '清空', itemCount: '{n} 条',
      emptyTitle: '还没有传输记录', emptySub: '从任意设备发送文件或文字，其他设备立刻就能收到',
      dropOverlayText: '松开即可发送', cancel: '取消', confirm: '确定', close: '关闭',
      copySheetTitle: '长按全选并复制',
      statusConnected: '已连接', statusConnecting: '重连中', statusOffline: '已断开',
      fromPc: '来自电脑', fromDevice: '来自 {device}', fromMe: '我发出的', timeNow: '刚刚',
      savedToPc: '已存到电脑', sharedToPhone: '手机可下载', sentToAll: '已发给所有设备',
      saveToPhone: '保存到手机', preview: '预览', openLocation: '打开位置', copy: '复制', copied: '已复制',
      delete: '删除', expand: '展开全文', collapse: '收起',
      deleteFileTitle: '删除这个文件？', deleteFileText: '记录和电脑保存目录里的这个文件都会被删除。', deleteFailed: '删除失败，请重试',
      clearTitle: '清空传输记录？', clearText: '已保存到电脑的文件会保留，只清空列表。',
      refreshQrTitle: '刷新二维码？', refreshQrText: '已连接的手机需要重新扫描新二维码才能继续传输。', confirmRefresh: '刷新',
      toastGotFile: '收到文件：{name}', toastGotText: '收到一条文字', toastPasted: '已添加 {n} 个文件',
      toastReveal: '已打开所在文件夹', sendFailed: '操作失败，请重试',
      trayUploading: '正在发送', trayQueued: '等待中', trayWaiting: '准备发送…', trayFailed: '发送失败', trayRetry: '重试', trayCancel: '取消发送',
      trayReceiving: '{device} 正在发送', devicePhone: '手机', devicePc: '电脑',
      gateNoTokenTitle: '等待扫码连接',
      gateNoTokenText: '请用手机扫描电脑端「闪渡」页面上的二维码。在电脑上启动后，也可以直接打开终端里显示的电脑端链接。',
      gateExpiredTitle: '配对已失效', gateExpiredText: '电脑端刷新了二维码，请重新扫描电脑屏幕上最新的二维码。',
      gateExpiredPcText: '闪渡可能已经重新启动。请回到电脑终端，打开终端里显示的最新电脑端链接（或重新运行 flashdock）。',
      gateOfflineTitle: '连接不上电脑', gateOfflineText: '请确认电脑上的闪渡仍在运行，并且手机和电脑连接的是同一个 Wi‑Fi。',
      gateReload: '重新连接',
      itemFile: '文件', untitled: '未命名文件',
    },
    en: {
      docTitle: 'FlashDock',
      brandName: 'FlashDock', brandEn: 'LAN Transfer',
      qrTitle: 'Scan to connect', qrSub: 'Same Wi‑Fi for every device — scan the same code on several phones to share between them',
      copyLink: 'Copy link', refreshQr: 'New QR code', netLabel: 'Network', virtualNet: ' (virtual)',
      onlineDevices: 'Online devices', sideFoot: 'Transfers stay on your local network — never in the cloud', directLink: 'No computer? Transfer phone-to-phone →', saveTo: 'Saving to', openFolder: 'Open folder',
      thisDevice: 'This computer', phoneOnline: 'Connected', noDevices: 'No devices yet',
      linkCopied: 'Link copied', qrRefreshed: 'QR code refreshed', noLan: 'No local network found — connect to Wi‑Fi first',
      connectedTo: 'Connected to', heroSub: 'Direct over local network · no cloud', heroSubPeers: 'Direct over LAN · {n} devices online, ready to share',
      invite: 'Invite', inviteTitle: 'Invite another phone',
      inviteDesc: 'On the same Wi‑Fi, another phone can scan this code or open the link to exchange files and text directly with this phone.',
      inviteQrHint: 'Scan with the other phone', share: 'Share…', shareText: 'Open this link on the same Wi‑Fi and we can send files to each other',
      myDeviceName: 'This device’s name', namePh: 'e.g. Ming’s iPhone', save: 'Save', nameSaved: 'Device name updated',
      disconnectedBanner: 'Disconnected — retrying… Make sure your phone and computer are still on the same Wi‑Fi',
      wechatTip: 'Downloads are blocked inside WeChat. Tap ··· at the top right and choose “Open in Browser”.',
      pickFiles: 'Send files', pickAlbum: 'Photos', pickCamera: 'Camera', pickFolder: 'Choose folder',
      dropTitle: 'Drop files here, or click to choose', dropSub: 'Multiple files, folders, and Ctrl+V screenshots',
      composerPh: 'Type text or a link…', send: 'Send',
      feedTitle: 'Transfers', clear: 'Clear', itemCount: '{n} items',
      emptyTitle: 'No transfers yet', emptySub: 'Send a file or text from any device — every other device gets it instantly',
      dropOverlayText: 'Release to send', cancel: 'Cancel', confirm: 'OK', close: 'Close',
      copySheetTitle: 'Long-press to select all & copy',
      statusConnected: 'Connected', statusConnecting: 'Reconnecting', statusOffline: 'Offline',
      fromPc: 'From computer', fromDevice: 'From {device}', fromMe: 'Sent by me', timeNow: 'just now',
      savedToPc: 'Saved on PC', sharedToPhone: 'Ready for phones', sentToAll: 'Sent to all devices',
      saveToPhone: 'Save to phone', preview: 'Preview', openLocation: 'Show in folder', copy: 'Copy', copied: 'Copied',
      delete: 'Delete', expand: 'Show more', collapse: 'Show less',
      deleteFileTitle: 'Delete this file?', deleteFileText: 'The list entry and the file in the computer’s save folder will both be removed.', deleteFailed: 'Delete failed, please try again',
      clearTitle: 'Clear transfer history?', clearText: 'Files already saved on the computer will be kept.', 
      refreshQrTitle: 'Create a new QR code?', refreshQrText: 'Connected phones will need to scan the new QR code to continue.', confirmRefresh: 'Refresh',
      toastGotFile: 'File received: {name}', toastGotText: 'Text received', toastPasted: '{n} file(s) added',
      toastReveal: 'Opened the folder', sendFailed: 'Something went wrong, please retry',
      trayUploading: 'Sending', trayQueued: 'Queued', trayWaiting: 'Preparing…', trayFailed: 'Failed', trayRetry: 'Retry', trayCancel: 'Cancel upload',
      trayReceiving: '{device} is sending', devicePhone: 'Phone', devicePc: 'Computer',
      gateNoTokenTitle: 'Waiting for scan',
      gateNoTokenText: 'Scan the QR code on the FlashDock page on your computer. On the computer itself, open the panel link printed in the terminal.',
      gateExpiredTitle: 'Pairing expired', gateExpiredText: 'The QR code was refreshed on the computer. Please scan the latest QR code on screen.',
      gateExpiredPcText: 'FlashDock was probably restarted. Go back to the terminal and open the panel link shown there (or run flashdock again).',
      gateOfflineTitle: 'Can’t reach the computer', gateOfflineText: 'Make sure FlashDock is still running on the computer and both devices are on the same Wi‑Fi.',
      gateReload: 'Reconnect',
      itemFile: 'File', untitled: 'Untitled',
    },
  };

  let lang = localStorage.getItem('fd_lang') || ((navigator.language || 'zh').toLowerCase().startsWith('zh') ? 'zh' : 'en');
  if (!I18N[lang]) lang = 'zh';

  function t(key, vars) {
    let s = (I18N[lang] && I18N[lang][key]) || I18N.zh[key] || key;
    if (vars) for (const k of Object.keys(vars)) s = s.split('{' + k + '}').join(vars[k]);
    return s;
  }

  // ------------------------------------------------------------------ state
  const state = {
    token: '',
    role: 'pc',
    clientId: '',
    deviceName: '',
    info: null,
    items: [],
    clients: [],
    selectedAddress: null,
    currentUrl: '',
    uploads: [],
    receiving: new Map(),
    active: 0,
    status: 'connecting',
    unread: 0,
    gateKind: null,
    es: null,
    rotating: false,
    hadDisconnect: false,
    everConnected: false,
    lastAuthProbe: 0,
    probeTimer: null,
    offlineTimer: null,
  };

  const MAX_PARALLEL = 2;
  const MAX_ITEMS = 300;
  const isTouch = window.matchMedia && window.matchMedia('(hover: none)').matches;

  // ------------------------------------------------------------------ small utils
  function fmtSize(bytes) {
    const n = Number(bytes) || 0;
    if (n < 1024) return n + ' B';
    const units = ['KB', 'MB', 'GB', 'TB'];
    let v = n / 1024;
    let i = 0;
    while (v >= 1024 && i < units.length - 1) {
      v /= 1024;
      i++;
    }
    return (v >= 100 ? v.toFixed(0) : v.toFixed(1)) + ' ' + units[i];
  }

  function fmtTime(ts) {
    const d = new Date(ts);
    const now = new Date();
    const pad = (x) => String(x).padStart(2, '0');
    const hm = pad(d.getHours()) + ':' + pad(d.getMinutes());
    if (d.toDateString() === now.toDateString()) return hm;
    const sameYear = d.getFullYear() === now.getFullYear();
    if (lang === 'zh') return (sameYear ? '' : d.getFullYear() + '年') + (d.getMonth() + 1) + '月' + d.getDate() + '日 ' + hm;
    return d.toLocaleDateString('en-US', sameYear ? { month: 'short', day: 'numeric' } : { year: 'numeric', month: 'short', day: 'numeric' }) + ' ' + hm;
  }

  function randId() {
    return 'u' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  }

  function phoneDeviceName() {
    const ua = navigator.userAgent || '';
    if (/iPhone/.test(ua)) return 'iPhone';
    if (/iPad/.test(ua)) return 'iPad';
    if (/Android/i.test(ua)) return 'Android 手机';
    return '手机';
  }

  // Stable id for this browser/device, so it can tell its own messages apart from
  // those of other phones and keep one entry in the presence list across reconnects.
  function genClientId() {
    const bytes = new Uint8Array(9);
    if (window.crypto && crypto.getRandomValues) crypto.getRandomValues(bytes);
    else for (let i = 0; i < bytes.length; i++) bytes[i] = Math.floor(Math.random() * 256);
    return 'c' + Array.from(bytes, (b) => b.toString(36).padStart(2, '0')).join('').slice(0, 16);
  }

  function initIdentity() {
    try {
      state.clientId = localStorage.getItem('fd_cid') || '';
      if (!state.clientId) {
        state.clientId = genClientId();
        localStorage.setItem('fd_cid', state.clientId);
      }
      state.deviceName = localStorage.getItem('fd_device_name') || '';
    } catch { /* private mode: fall back to a per-page id */ }
    if (!state.clientId) state.clientId = genClientId();
    if (!state.deviceName) state.deviceName = phoneDeviceName();
  }

  function deviceLabel() {
    if (state.role === 'pc') return (state.info && state.info.device && state.info.device.name) || '电脑';
    return state.deviceName || phoneDeviceName();
  }

  function isMine(item) {
    if (!item) return false;
    if (state.role === 'pc') return item.from === 'pc' || (!!state.clientId && item.senderId === state.clientId);
    if (item.senderId && state.clientId) return item.senderId === state.clientId;
    return item.from === 'phone' && item.device === deviceLabel();
  }

  function uniqueClients() {
    const seen = new Set();
    const out = [];
    for (const c of state.clients || []) {
      const key = c.id || ((c.role || '') + '|' + (c.device || ''));
      if (seen.has(key)) continue;
      seen.add(key);
      out.push(c);
    }
    return out;
  }

  const EXT_KINDS = {
    image: ['jpg', 'jpeg', 'png', 'gif', 'webp', 'avif', 'bmp', 'heic', 'heif', 'svg', 'tif', 'tiff', 'ico'],
    video: ['mp4', 'mov', 'm4v', 'webm', 'mkv', 'avi', '3gp', 'ts'],
    audio: ['mp3', 'm4a', 'aac', 'wav', 'flac', 'ogg', 'opus', 'amr'],
    pdf: ['pdf'],
    archive: ['zip', 'rar', '7z', 'tar', 'gz', 'bz2', 'xz', 'tgz'],
    sheet: ['xls', 'xlsx', 'csv', 'numbers', 'et'],
    doc: ['doc', 'docx', 'rtf', 'pages', 'wps', 'odt', 'txt', 'md', 'log'],
    code: ['js', 'ts', 'tsx', 'jsx', 'json', 'html', 'css', 'py', 'java', 'go', 'rs', 'c', 'cpp', 'h', 'sh', 'yml', 'yaml', 'xml', 'sql', 'php', 'rb', 'swift', 'kt', 'vue'],
    apk: ['apk', 'ipa', 'exe', 'msi', 'dmg', 'pkg', 'deb', 'rpm', 'appimage'],
  };

  function extOf(name) {
    const m = /\.([a-z0-9]+)$/i.exec(String(name || ''));
    return m ? m[1].toLowerCase() : '';
  }

  function fileKind(name, mime) {
    mime = String(mime || '').toLowerCase();
    if (mime.startsWith('image/')) return 'image';
    if (mime.startsWith('video/')) return 'video';
    if (mime.startsWith('audio/')) return 'audio';
    if (mime === 'application/pdf') return 'pdf';
    if (mime.startsWith('text/')) return 'doc';
    if (mime.includes('zip') || mime.includes('compressed') || mime.includes('tar')) return 'archive';
    const ext = extOf(name);
    for (const kind of Object.keys(EXT_KINDS)) if (EXT_KINDS[kind].includes(ext)) return kind;
    return 'file';
  }

  const THUMB_MIME = new Set(['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/avif', 'image/bmp']);
  function thumbable(item) {
    if (item.type !== 'file') return false;
    if (THUMB_MIME.has(item.mime)) return true;
    const ext = extOf(item.name);
    return (!item.mime || item.mime === 'application/octet-stream') && ['jpg', 'jpeg', 'png', 'gif', 'webp', 'avif', 'bmp'].includes(ext);
  }

  function previewable(item) {
    if (item.type !== 'file') return false;
    const m = item.mime || '';
    return /^(image\/(jpeg|png|gif|webp|avif|bmp)|video\/(mp4|webm|quicktime|ogg)|audio\/|application\/pdf)/.test(m);
  }

  // ------------------------------------------------------------------ toast / modal / lightbox / sheet
  function toast(msg, type) {
    const box = $('#toasts');
    if (!box) return;
    const el = document.createElement('div');
    el.className = 'toast';
    if (type === 'success' || type === 'error') {
      const ic = document.createElement('span');
      ic.style.display = 'inline-flex';
      ic.innerHTML = type === 'success' ? ICONS.checkSm : ICONS.alertSm;
      el.appendChild(ic);
    }
    const span = document.createElement('span');
    span.textContent = msg;
    el.appendChild(span);
    box.appendChild(el);
    while (box.children.length > 3) box.firstElementChild.remove();
    const ms = type === 'error' || msg.length > 26 ? 3200 : 2300;
    setTimeout(() => {
      el.classList.add('out');
      setTimeout(() => el.remove(), 230);
    }, ms);
  }

  let modalResolve = null;
  function showConfirm(opts) {
    return new Promise((resolve) => {
      modalResolve = resolve;
      $('#modalTitle').textContent = opts.title;
      $('#modalText').textContent = opts.text || '';
      const ok = $('#modalOk');
      ok.textContent = opts.okText || t('confirm');
      ok.className = 'btn ' + (opts.danger ? 'danger' : 'primary');
      $('#modalCancel').textContent = t('cancel');
      $('#modal').classList.remove('hidden');
      setTimeout(() => ok.focus(), 30);
    });
  }
  function closeModal(val) {
    const m = $('#modal');
    if (m.classList.contains('hidden')) return;
    m.classList.add('hidden');
    if (modalResolve) {
      const r = modalResolve;
      modalResolve = null;
      r(val);
    }
  }

  function openLightbox(src) {
    const lb = $('#lightbox');
    $('#lightboxImg').src = src;
    lb.classList.remove('hidden');
  }
  function closeLightbox() {
    $('#lightbox').classList.add('hidden');
    $('#lightboxImg').removeAttribute('src');
  }

  function showCopySheet(text) {
    const sheet = $('#copySheet');
    const ta = $('#copySheetText');
    ta.value = text;
    sheet.classList.remove('hidden');
    setTimeout(() => {
      try {
        ta.focus();
        ta.select();
        ta.setSelectionRange(0, ta.value.length);
      } catch { /* ignore */ }
    }, 60);
  }
  function closeCopySheet() {
    $('#copySheet').classList.add('hidden');
    $('#copySheetText').value = '';
  }

  async function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch { /* fall through to legacy path (LAN http is not a secure context) */ }
    }
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.cssText = 'position:fixed;left:-9999px;top:0;font-size:16px;opacity:0;';
      document.body.appendChild(ta);
      ta.focus();
      ta.select();
      try { ta.setSelectionRange(0, text.length); } catch { /* ignore */ }
      const ok = document.execCommand('copy');
      document.body.removeChild(ta);
      if (ok) return true;
    } catch { /* ignore */ }
    showCopySheet(text);
    return false;
  }

  async function copyWithToast(text) {
    const ok = await copyText(text);
    if (ok) toast(t('copied'), 'success');
  }

  // ------------------------------------------------------------------ auth / token
  function resolveToken() {
    const m = /^\/j\/([a-f0-9]{32})\/?$/.exec(location.pathname);
    if (m) {
      state.token = m[1];
      state.role = 'phone';
      try {
        sessionStorage.setItem('fd_token', state.token);
        sessionStorage.setItem('fd_role', 'phone');
      } catch { /* private mode */ }
      history.replaceState(null, '', '/');
      return;
    }
    const hash = new URLSearchParams(location.hash.replace(/^#/, ''));
    const ht = hash.get('t');
    if (ht) {
      state.token = ht;
      try {
        const saved = sessionStorage.getItem('fd_role');
        state.role = saved === 'phone' ? 'phone' : 'pc';
        sessionStorage.setItem('fd_token', ht);
        sessionStorage.setItem('fd_role', state.role);
      } catch { state.role = 'pc'; }
      history.replaceState(null, '', location.pathname + location.search);
      return;
    }
    try {
      state.token = sessionStorage.getItem('fd_token') || '';
      state.role = sessionStorage.getItem('fd_role') === 'phone' ? 'phone' : 'pc';
    } catch { /* ignore */ }
  }

  function setToken(token) {
    state.token = token;
    try { sessionStorage.setItem('fd_token', token); } catch { /* ignore */ }
  }

  function handleUnauthorized() {
    if (state.rotating) return;
    if (state.probeTimer) {
      clearTimeout(state.probeTimer);
      state.probeTimer = null;
    }
    if (state.offlineTimer) {
      clearTimeout(state.offlineTimer);
      state.offlineTimer = null;
    }
    if (state.es) {
      try { state.es.close(); } catch { /* ignore */ }
      state.es = null;
    }
    showGate('expired');
  }

  async function api(path, opts = {}) {
    const headers = Object.assign(
      {
        Authorization: 'Bearer ' + state.token,
        'X-FD-Role': state.role,
        'X-FD-Device': encodeURIComponent(deviceLabel()),
        'X-FD-Cid': state.clientId,
      },
      opts.headers || {}
    );
    const res = await fetch(path, { method: opts.method || 'GET', headers, body: opts.body, cache: 'no-store' });
    if (res.status === 401) {
      handleUnauthorized();
      throw new Error('unauthorized');
    }
    if (!res.ok) {
      let msg = 'HTTP ' + res.status;
      try { msg = (await res.json()).error || msg; } catch { /* ignore */ }
      throw new Error(msg);
    }
    try { return await res.json(); } catch { return null; }
  }

  // ------------------------------------------------------------------ gate
  function showGate(kind) {
    state.gateKind = kind;
    $('#app').classList.add('hidden');
    $('#gate').classList.remove('hidden');
    renderGate();
  }

  function renderGate() {
    if (!state.gateKind) return;
    const expiredText = state.role === 'pc' ? 'gateExpiredPcText' : 'gateExpiredText';
    const map = {
      noToken: { icon: 'gateQr', title: 'gateNoTokenTitle', text: 'gateNoTokenText', btn: false },
      expired: { icon: 'gateExpired', title: 'gateExpiredTitle', text: expiredText, btn: true },
      offline: { icon: 'gateOffline', title: 'gateOfflineTitle', text: 'gateOfflineText', btn: true },
    }[state.gateKind];
    if (!map) return;
    $('#gateIcon').innerHTML = ICONS[map.icon];
    $('#gateTitle').textContent = t(map.title);
    $('#gateText').textContent = t(map.text);
    const btn = $('#gateRetry');
    btn.classList.toggle('hidden', !map.btn);
    btn.textContent = t('gateReload');
  }

  // ------------------------------------------------------------------ SSE
  function connectSSE() {
    if (state.es) {
      try { state.es.close(); } catch { /* ignore */ }
    }
    const url = `/api/events?t=${encodeURIComponent(state.token)}&role=${state.role}&device=${encodeURIComponent(deviceLabel())}&cid=${encodeURIComponent(state.clientId)}`;
    let es;
    try {
      es = new EventSource(url);
    } catch {
      setStatus('offline');
      return;
    }
    state.es = es;

    es.onopen = () => {
      if (state.es !== es) return;
      setStatus('connected');
      state.hadDisconnect = false;
      if (state.probeTimer) {
        clearTimeout(state.probeTimer);
        state.probeTimer = null;
      }
      if (state.everConnected) refreshInfo();
      state.everConnected = true;
    };
    es.onerror = () => {
      if (state.es !== es) return;
      state.hadDisconnect = true;
      if (es.readyState === 2) setStatus('offline');
      else setStatus('connecting');
      // The browser retries EventSource by itself, but it stops on HTTP 401.
      // Probe the token ourselves: if the computer restarted or refreshed its QR,
      // show the gate; if the server is back, reopen the stream.
      scheduleAuthProbe();
    };

    es.addEventListener('sync', (e) => {
      if (state.es !== es) return;
      try { applyInfo(JSON.parse(e.data)); } catch { /* ignore */ }
    });
    es.addEventListener('presence', (e) => {
      if (state.es !== es) return;
      try {
        state.clients = JSON.parse(e.data).clients || [];
        renderClients();
      } catch { /* ignore */ }
    });
    es.addEventListener('item', (e) => {
      if (state.es !== es) return;
      try { addItem(JSON.parse(e.data)); } catch { /* ignore */ }
    });
    es.addEventListener('remove', (e) => {
      if (state.es !== es) return;
      try { removeItemLocal(JSON.parse(e.data).id); } catch { /* ignore */ }
    });
    es.addEventListener('clear', () => {
      if (state.es !== es) return;
      state.items = [];
      renderFeed();
    });
    es.addEventListener('up', (e) => {
      if (state.es !== es) return;
      try {
        const ev = JSON.parse(e.data);
        if (state.uploads.some((u) => u.id === ev.uploadId)) return;
        state.receiving.set(ev.uploadId, ev);
        updateTray();
      } catch { /* ignore */ }
    });
    es.addEventListener('up-end', (e) => {
      if (state.es !== es) return;
      try {
        const ev = JSON.parse(e.data);
        if (state.receiving.delete(ev.uploadId)) updateTray();
      } catch { /* ignore */ }
    });
    es.addEventListener('revoked', () => {
      if (state.es !== es) return;
      if (state.rotating) {
        state.rotating = false;
        return;
      }
      handleUnauthorized();
    });
  }

  function scheduleAuthProbe(delay = 1500) {
    if (state.rotating || state.probeTimer) return;
    state.probeTimer = setTimeout(async () => {
      state.probeTimer = null;
      if (state.rotating || state.status === 'connected') return;
      try {
        const r = await fetch('/api/info', {
          headers: { Authorization: 'Bearer ' + state.token },
          cache: 'no-store',
        });
        if (r.status === 401) {
          handleUnauthorized();
          return;
        }
        if (state.es && state.es.readyState === 2) connectSSE();
        if (state.status !== 'connected') scheduleAuthProbe(1500);
      } catch {
        scheduleAuthProbe(1500);
      }
    }, delay);
  }

  async function refreshInfo() {
    try {
      const info = await api('/api/info');
      applyInfo(info);
    } catch { /* gate or retry handles it */ }
  }

  function applyInfo(info) {
    if (!info) return;
    state.info = info;
    state.items = Array.isArray(info.items) ? info.items : [];
    state.clients = Array.isArray(info.clients) ? info.clients : [];
    const addrs = (info.interfaces || []).map((i) => i.address);
    let saved = null;
    try { saved = localStorage.getItem('fd_net'); } catch { /* ignore */ }
    if (!state.selectedAddress || !addrs.includes(state.selectedAddress)) {
      state.selectedAddress = (saved && addrs.includes(saved) ? saved : addrs[0]) || null;
    }
    renderAll();
  }

  // ------------------------------------------------------------------ render
  function renderAll() {
    if (!state.info) return;
    const ver = $('#verSide');
    if (ver) ver.textContent = state.info.version || '';
    const pc = $('#pcName');
    if (pc) pc.textContent = (state.info.device && state.info.device.name) || 'PC';
    const sd = $('#saveDirText');
    if (sd) {
      sd.textContent = state.info.saveDir || '';
      sd.title = state.info.saveDir || '';
    }
    renderQr();
    renderClients();
    renderFeed();
    updateTray();
    setStatus(state.status);
  }

  function renderQr() {
    if (!state.info) return;
    const list = state.info.interfaces || [];
    const img = $('#qrImg');
    const skel = $('#qrSkeleton');
    const row = $('#netRow');
    const select = $('#netSelect');
    const sel = list.find((i) => i.address === state.selectedAddress) || list[0] || null;
    const frame = img.parentElement;
    if (!sel) {
      state.currentUrl = '';
      img.style.visibility = 'hidden';
      skel.classList.add('done');
      frame.classList.add('empty');
      $('#addrText').textContent = t('noLan');
      row.classList.add('hidden');
      return;
    }
    frame.classList.remove('empty');
    state.currentUrl = sel.url;
    img.style.visibility = '';
    img.onload = () => skel.classList.add('done');
    img.onerror = () => skel.classList.remove('done');
    img.src = `/api/qr.svg?t=${encodeURIComponent(state.token)}&u=${encodeURIComponent(sel.url)}`;
    $('#addrText').textContent = `${sel.address}:${state.info.port}`;
    row.classList.toggle('hidden', list.length < 2);
    if (list.length >= 2) {
      select.replaceChildren(
        ...list.map((i) => {
          const o = document.createElement('option');
          o.value = i.address;
          o.textContent = `${i.name} · ${i.address}${i.virtual ? t('virtualNet') : ''}`;
          return o;
        })
      );
      select.value = sel.address;
    }
  }

  function renderClients() {
    const list = uniqueClients();
    const count = $('#clientCount');
    if (count) count.textContent = String(list.length);
    const sub = $('#heroSub');
    if (sub) sub.textContent = list.length >= 2 ? t('heroSubPeers', { n: list.length }) : t('heroSub');
    const ul = $('#clientList');
    if (!ul) return;
    ul.replaceChildren();
    if (!list.length) {
      const li = document.createElement('li');
      li.className = 'dev-empty';
      li.textContent = t('noDevices');
      ul.appendChild(li);
      return;
    }
    for (const c of list) {
      const li = document.createElement('li');
      const isSelf = (state.clientId && c.id === state.clientId) || (c.role === 'pc' && state.role === 'pc');
      const ico = document.createElement('span');
      ico.className = 'dev-ico' + (c.role === 'phone' ? ' phone' : '');
      ico.innerHTML = c.role === 'phone' ? ICONS.phone : ICONS.laptop;
      const name = document.createElement('span');
      name.className = 'dev-name';
      name.textContent = c.device || (c.role === 'pc' ? t('devicePc') : t('devicePhone'));
      name.title = name.textContent;
      const tag = document.createElement('span');
      tag.className = 'dev-tag';
      tag.textContent = isSelf ? t('thisDevice') : c.role === 'pc' ? t('devicePc') : t('phoneOnline');
      li.append(ico, name, tag);
      ul.appendChild(li);
    }
  }

  function setStatus(s) {
    state.status = s;
    const key = s === 'connected' ? 'statusConnected' : s === 'offline' ? 'statusOffline' : 'statusConnecting';
    for (const id of ['#statusSide', '#statusMobile']) {
      const el = $(id);
      if (!el) continue;
      el.dataset.state = s === 'connected' ? 'connected' : s === 'offline' ? 'offline' : 'connecting';
      const label = el.querySelector('.status-label');
      if (label) label.textContent = t(key);
    }
    const banner = $('#offlineBanner');
    if (banner) banner.classList.toggle('hidden', s === 'connected');
  }

  function updateTitle() {
    document.title = state.unread > 0 ? `(${state.unread}) ${t('docTitle')}` : t('docTitle');
  }

  function updateFeedMeta() {
    const n = state.items.length;
    const count = $('#feedCount');
    if (count) count.textContent = n ? t('itemCount', { n }) : '';
    const clear = $('#clearBtn');
    if (clear) clear.classList.toggle('hidden', n === 0);
    $('#empty').classList.toggle('hidden', n > 0);
    $('#feed').classList.toggle('hidden', n === 0);
  }

  // ------------------------------------------------------------------ feed item builder
  function metaSpan(text) {
    const s = document.createElement('span');
    s.textContent = text;
    return s;
  }

  function buildItemEl(item, isNew) {
    const li = document.createElement('li');
    li.className = 'item' + (isNew ? ' new' : '');
    li.dataset.id = item.id;
    li.dataset.from = item.from || '';
    const mine = isMine(item);
    const senderLabel = item.from === 'pc' ? t('fromPc') : mine ? t('fromMe') : t('fromDevice', { device: item.device || t('devicePhone') });

    // icon tile
    const tile = document.createElement('div');
    tile.className = 'tile';
    const kind = item.type === 'text' ? 'text' : fileKind(item.name, item.mime);
    tile.dataset.kind = kind;
    tile.innerHTML = ICONS[kind] || ICONS.file;
    if (item.type === 'file' && thumbable(item)) {
      const img = document.createElement('img');
      img.className = 'thumb';
      img.loading = 'lazy';
      img.decoding = 'async';
      img.alt = '';
      img.src = `/api/download/${item.id}?inline=1&t=${encodeURIComponent(state.token)}`;
      img.addEventListener('click', (e) => {
        e.stopPropagation();
        openLightbox(img.src);
      });
      img.addEventListener('error', () => img.remove());
      tile.appendChild(img);
    }

    const body = document.createElement('div');
    body.className = 'item-body';

    if (item.type === 'file') {
      const title = document.createElement('div');
      title.className = 'item-title';
      title.textContent = item.relPath || item.name || t('untitled');
      title.title = item.relPath || item.name || '';

      const meta = document.createElement('div');
      meta.className = 'item-meta';
      meta.appendChild(metaSpan(fmtSize(item.size)));
      const sep1 = document.createElement('span'); sep1.className = 'sep'; sep1.textContent = '·'; meta.appendChild(sep1);
      meta.appendChild(metaSpan(senderLabel));
      const sep2 = document.createElement('span'); sep2.className = 'sep'; sep2.textContent = '·'; meta.appendChild(sep2);
      meta.appendChild(metaSpan(fmtTime(item.createdAt)));

      if (item.from === 'phone' && state.role === 'pc') {
        const b = document.createElement('span'); b.className = 'badge ok'; b.textContent = t('savedToPc'); meta.appendChild(b);
      } else if (item.from === 'pc' && state.role === 'pc') {
        const b = document.createElement('span'); b.className = 'badge soft'; b.textContent = t('sharedToPhone'); meta.appendChild(b);
      } else if (state.role === 'phone' && mine) {
        const b = document.createElement('span'); b.className = 'badge ok'; b.textContent = t('sentToAll'); meta.appendChild(b);
      }
      body.append(title, meta);
    } else {
      const meta = document.createElement('div');
      meta.className = 'item-meta';
      meta.appendChild(metaSpan(senderLabel));
      const sep = document.createElement('span'); sep.className = 'sep'; sep.textContent = '·'; meta.appendChild(sep);
      meta.appendChild(metaSpan(fmtTime(item.createdAt)));
      const bubble = document.createElement('div');
      bubble.className = 'item-text';
      bubble.textContent = item.text || '';
      body.append(meta, bubble);
      const longText = (item.text || '').length > 240 || (item.text || '').split('\n').length > 5;
      if (longText) {
        bubble.classList.add('clamp');
        const more = document.createElement('button');
        more.type = 'button';
        more.className = 'more-btn';
        more.textContent = t('expand');
        more.addEventListener('click', () => {
          const collapsed = bubble.classList.toggle('clamp');
          bubble.classList.toggle('expanded', !collapsed);
          more.textContent = collapsed ? t('expand') : t('collapse');
        });
        body.appendChild(more);
      }
    }

    // actions
    const actions = document.createElement('div');
    actions.className = 'item-actions';

    if (item.type === 'text') {
      const copy = document.createElement('button');
      copy.type = 'button';
      copy.className = 'btn subtle';
      copy.innerHTML = ICONS.copy + '<span></span>';
      copy.querySelector('span').textContent = t('copy');
      copy.addEventListener('click', () => copyWithToast(item.text || ''));
      const del = document.createElement('button');
      del.type = 'button';
      del.className = 'icon-btn';
      del.title = t('delete');
      del.setAttribute('aria-label', t('delete'));
      del.innerHTML = ICONS.trash;
      del.addEventListener('click', () => deleteItem(item));
      actions.append(copy, del);
    } else if (state.role === 'pc') {
      const reveal = document.createElement('button');
      reveal.type = 'button';
      reveal.className = 'btn subtle';
      reveal.innerHTML = ICONS.folder + '<span></span>';
      reveal.querySelector('span').textContent = t('openLocation');
      reveal.addEventListener('click', () => revealItem(item));
      const del = document.createElement('button');
      del.type = 'button';
      del.className = 'icon-btn';
      del.title = t('delete');
      del.setAttribute('aria-label', t('delete'));
      del.innerHTML = ICONS.trash;
      del.addEventListener('click', () => deleteItem(item));
      actions.append(reveal, del);
    } else {
      // phone role: anything that came from another device (PC or another phone) can be saved
      if (!mine) {
        if (previewable(item) && !thumbable(item)) {
          const pv = document.createElement('a');
          pv.className = 'btn subtle';
          pv.href = `/api/download/${item.id}?inline=1&t=${encodeURIComponent(state.token)}`;
          pv.target = '_blank';
          pv.rel = 'noopener';
          pv.innerHTML = ICONS.eye + '<span></span>';
          pv.querySelector('span').textContent = t('preview');
          actions.appendChild(pv);
        }
        const save = document.createElement('a');
        save.className = 'btn primary';
        save.href = `/api/download/${item.id}?t=${encodeURIComponent(state.token)}`;
        save.setAttribute('download', item.name || 'file');
        save.innerHTML = ICONS.download + '<span></span>';
        save.querySelector('span').textContent = t('saveToPhone');
        save.addEventListener('click', () => {
          if (/MicroMessenger/i.test(navigator.userAgent)) {
            toast(t('wechatTip'), 'error');
          }
        });
        actions.appendChild(save);
      }
      const del = document.createElement('button');
      del.type = 'button';
      del.className = 'icon-btn';
      del.title = t('delete');
      del.setAttribute('aria-label', t('delete'));
      del.innerHTML = ICONS.trash;
      del.addEventListener('click', () => deleteItem(item));
      actions.appendChild(del);
    }

    if (state.role === 'phone' && item.type === 'file' && mine) li.classList.add('compact');
    li.append(tile, body, actions);
    return li;
  }

  function renderFeed() {
    const feed = $('#feed');
    feed.replaceChildren();
    const frag = document.createDocumentFragment();
    for (const it of state.items) frag.appendChild(buildItemEl(it, false));
    feed.appendChild(frag);
    updateFeedMeta();
  }

  function addItem(item, opts = {}) {
    if (!item || !item.id) return;
    // finish receiving tray entry as soon as the real item lands
    for (const [k, r] of state.receiving) {
      if (r.name === item.name && r.size && item.size === r.size) {
        state.receiving.delete(k);
        updateTray();
      }
    }
    if (state.items.some((x) => x.id === item.id)) return;
    state.items.unshift(item);
    if (state.items.length > MAX_ITEMS) state.items.pop();

    const feed = $('#feed');
    feed.classList.remove('hidden');
    $('#empty').classList.add('hidden');
    const node = buildItemEl(item, true);
    feed.prepend(node);
    setTimeout(() => node.classList.remove('new'), 600);
    updateFeedMeta();

    const mine = isMine(item);
    if (!opts.local && !mine) {
      toast(item.type === 'text' ? t('toastGotText') : t('toastGotFile', { name: item.name || '' }), 'success');
    }
    if (document.hidden) {
      state.unread++;
      updateTitle();
    }
  }

  function removeItemLocal(id) {
    const before = state.items.length;
    state.items = state.items.filter((x) => x.id !== id);
    const node = $(`.item[data-id="${id}"]`);
    if (node) node.remove();
    if (state.items.length !== before) updateFeedMeta();
  }

  // ------------------------------------------------------------------ tray
  function ensureTrayRow(row, icon) {
    if (row.dataset.built) return;
    row.dataset.built = '1';
    row.innerHTML =
      `<div class="tray-ico">${icon}</div>` +
      '<div class="tray-main">' +
      '<div class="tray-top"><span class="tray-name"></span><span class="tray-pct"></span></div>' +
      '<div class="tray-meta"></div>' +
      '<div class="tray-bar"><i></i></div>' +
      '</div><div class="tray-act"></div>';
  }

  function updateTray() {
    const tray = $('#tray');
    if (!tray) return;
    const seen = new Set();
    const upsert = (key, cls, icon) => {
      let row = tray.querySelector(`[data-tray="${key}"]`);
      if (!row) {
        row = document.createElement('div');
        row.dataset.tray = key;
        tray.appendChild(row);
      }
      row.className = 'tray-item ' + cls;
      ensureTrayRow(row, icon);
      return row;
    };

    for (const u of state.uploads) {
      seen.add(u.id);
      const row = upsert(u.id, u.status === 'error' ? 'error' : 'send', ICONS.upload);
      const pct = u.status === 'error' ? t('trayFailed') : u.status === 'queued' ? t('trayQueued') : Math.round((u.progress || 0) * 100) + '%';
      row.querySelector('.tray-name').textContent = u.name;
      row.querySelector('.tray-pct').textContent = pct;
      let meta;
      if (u.status === 'uploading') {
        meta = `${fmtSize(u.loaded)} / ${fmtSize(u.size)}` + (u.speed ? ' · ' + fmtSize(u.speed) + '/s' : '');
      } else if (u.status === 'error') {
        meta = u.error || t('trayFailed');
      } else {
        meta = t('trayWaiting');
      }
      row.querySelector('.tray-meta').textContent = meta;
      const bar = row.querySelector('.tray-bar i');
      bar.style.width = (u.status === 'error' ? 100 : u.status === 'queued' ? 3 : Math.max(3, (u.progress || 0) * 100)) + '%';
      const act = row.querySelector('.tray-act');
      act.replaceChildren();
      if (u.status === 'error') {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'btn text sm';
        b.textContent = t('trayRetry');
        b.addEventListener('click', () => {
          u.status = 'queued';
          u.progress = 0;
          u.loaded = 0;
          u.speed = 0;
          u._t = 0;
          u._l = 0;
          updateTray();
          pump();
        });
        act.appendChild(b);
      } else {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'icon-btn';
        b.title = t('trayCancel');
        b.setAttribute('aria-label', t('trayCancel'));
        b.innerHTML = ICONS.x;
        b.addEventListener('click', () => cancelUpload(u));
        act.appendChild(b);
      }
    }

    for (const r of state.receiving.values()) {
      const key = 'r_' + r.uploadId;
      seen.add(key);
      const row = upsert(key, 'recv', ICONS.download);
      const total = r.size || 0;
      const pct = total ? Math.min(100, Math.round((r.received / total) * 100)) : 0;
      row.querySelector('.tray-name').textContent = r.name || t('itemFile');
      row.querySelector('.tray-pct').textContent = pct + '%';
      row.querySelector('.tray-meta').textContent =
        t('trayReceiving', { device: r.device || t('devicePhone') }) + ' · ' + fmtSize(r.received) + (total ? ' / ' + fmtSize(total) : '');
      row.querySelector('.tray-bar i').style.width = Math.max(3, pct) + '%';
      row.querySelector('.tray-act').replaceChildren();
    }

    for (const row of Array.from(tray.children)) {
      if (!seen.has(row.dataset.tray)) row.remove();
    }
  }

  // ------------------------------------------------------------------ uploads
  function collectInputEntries(input) {
    const out = [];
    for (const f of Array.from(input.files || [])) {
      out.push({ file: f, name: f.webkitRelativePath || f.name || 'file' });
    }
    return out;
  }

  function addFiles(entries) {
    if (!entries || !entries.length) return;
    let n = 0;
    for (const e of entries) {
      const f = e && e.file;
      if (!f) continue;
      state.uploads.push({
        id: randId(),
        file: f,
        name: e.name || f.name || 'file',
        size: f.size,
        loaded: 0,
        progress: 0,
        speed: 0,
        status: 'queued',
        _t: 0,
        _l: 0,
      });
      n++;
    }
    if (!n) return;
    updateTray();
    pump();
  }

  function pump() {
    while (state.active < MAX_PARALLEL) {
      const next = state.uploads.find((u) => u.status === 'queued');
      if (!next) break;
      startUpload(next);
    }
  }

  function cancelUpload(u) {
    if (u.status === 'uploading' && u.xhr) {
      try { u.xhr.abort(); } catch { /* ignore */ }
    } else {
      state.uploads = state.uploads.filter((x) => x !== u);
      updateTray();
      pump();
    }
  }

  function removeUpload(u) {
    state.uploads = state.uploads.filter((x) => x !== u);
    updateTray();
  }

  function startUpload(u) {
    u.status = 'uploading';
    state.active++;
    const xhr = new XMLHttpRequest();
    u.xhr = xhr;
    const qs = `name=${encodeURIComponent(u.name)}&size=${u.size}&type=${encodeURIComponent(u.file.type || '')}`;
    xhr.open('POST', '/api/upload?' + qs);
    xhr.setRequestHeader('Authorization', 'Bearer ' + state.token);
    xhr.setRequestHeader('X-FD-Role', state.role);
    xhr.setRequestHeader('X-FD-Device', encodeURIComponent(deviceLabel()));
    xhr.setRequestHeader('X-FD-Cid', state.clientId);
    xhr.setRequestHeader('X-FD-Upload', u.id);
    if (u.file.type) xhr.setRequestHeader('Content-Type', 'application/octet-stream');

    xhr.upload.onprogress = (e) => {
      const now = performance.now();
      if (!u._t) {
        u._t = now;
        u._l = e.loaded;
      } else if (now - u._t > 400) {
        const inst = Math.max(0, (e.loaded - u._l) / ((now - u._t) / 1000));
        u.speed = u.speed ? u.speed * 0.55 + inst * 0.45 : inst;
        u._t = now;
        u._l = e.loaded;
      }
      u.loaded = e.loaded;
      u.progress = u.size ? Math.min(0.999, e.loaded / u.size) : 0.99;
      updateTray();
    };

    xhr.onload = () => {
      state.active = Math.max(0, state.active - 1);
      if (xhr.status === 200) {
        try {
          const data = JSON.parse(xhr.responseText || '{}');
          if (data.item) addItem(data.item, { local: true });
        } catch { /* SSE will deliver the item */ }
        removeUpload(u);
        pump();
      } else if (xhr.status === 401) {
        removeUpload(u);
        handleUnauthorized();
      } else {
        u.status = 'error';
        u.error = t('trayFailed');
        updateTray();
        pump();
      }
    };
    xhr.onerror = () => {
      state.active = Math.max(0, state.active - 1);
      u.status = 'error';
      u.error = t('trayFailed');
      updateTray();
      pump();
    };
    xhr.onabort = () => {
      state.active = Math.max(0, state.active - 1);
      removeUpload(u);
      pump();
    };
    updateTray();
    xhr.send(u.file);
  }

  // drag & drop with folder support
  function hasFiles(e) {
    const dt = e.dataTransfer;
    if (!dt) return false;
    return Array.from(dt.types || []).includes('Files');
  }

  async function walkEntry(entry, out, prefix, depth) {
    if (depth > 8 || out.length > 3000) return;
    if (entry.isFile) {
      try {
        const file = await new Promise((res, rej) => entry.file(res, rej));
        out.push({ file, name: prefix + entry.name });
      } catch { /* skip unreadable file */ }
    } else if (entry.isDirectory) {
      try {
        const reader = entry.createReader();
        for (;;) {
          const batch = await new Promise((res, rej) => reader.readEntries(res, rej));
          if (!batch.length) break;
          for (const e of batch) await walkEntry(e, out, prefix + entry.name + '/', depth + 1);
        }
      } catch { /* skip unreadable folder */ }
    }
  }

  function collectDropped(dt) {
    // Must grab entries synchronously, before the event handler yields.
    const items = dt.items ? Array.from(dt.items) : [];
    const entries = items.map((it) => (it.kind === 'file' && it.webkitGetAsEntry ? it.webkitGetAsEntry() : null));
    const plain = Array.from(dt.files || []);
    return (async () => {
      const out = [];
      if (entries.some(Boolean)) {
        for (const en of entries) if (en) await walkEntry(en, out, '', 0);
      } else {
        for (const f of plain) out.push({ file: f, name: f.name });
      }
      return out;
    })();
  }

  // ------------------------------------------------------------------ actions
  async function sendText() {
    const ta = $('#textInput');
    const val = ta.value;
    if (!val.trim() || sendText.busy) return;
    sendText.busy = true;
    const btn = $('#sendTextBtn');
    btn.disabled = true;
    try {
      const r = await api('/api/text', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: val }),
      });
      ta.value = '';
      autoGrow();
      if (r && r.item) addItem(r.item, { local: true });
    } catch (e) {
      if (e.message !== 'unauthorized') toast(t('sendFailed'), 'error');
    } finally {
      sendText.busy = false;
      btn.disabled = false;
      if (state.role === 'pc') ta.focus();
    }
  }

  function autoGrow() {
    const ta = $('#textInput');
    ta.style.height = 'auto';
    ta.style.height = Math.min(ta.scrollHeight, 168) + 'px';
  }

  async function deleteItem(item) {
    if (item.type === 'file') {
      const ok = await showConfirm({
        title: t('deleteFileTitle'),
        text: t('deleteFileText'),
        okText: t('delete'),
        danger: true,
      });
      if (!ok) return;
    }
    try {
      await api('/api/items/' + encodeURIComponent(item.id), { method: 'DELETE' });
      removeItemLocal(item.id);
    } catch (e) {
      if (e.message !== 'unauthorized') toast(t('deleteFailed'), 'error');
    }
  }

  async function clearAll() {
    if (!state.items.length) return;
    const ok = await showConfirm({ title: t('clearTitle'), text: t('clearText'), okText: t('clear'), danger: true });
    if (!ok) return;
    try {
      await api('/api/clear', { method: 'POST' });
      state.items = [];
      renderFeed();
    } catch (e) {
      if (e.message !== 'unauthorized') toast(t('sendFailed'), 'error');
    }
  }

  async function rotateQr() {
    const ok = await showConfirm({
      title: t('refreshQrTitle'),
      text: t('refreshQrText'),
      okText: t('confirmRefresh'),
      danger: true,
    });
    if (!ok) return;
    state.rotating = true;
    try {
      const r = await api('/api/rotate-token', { method: 'POST' });
      if (!r || !r.token) throw new Error('bad response');
      setToken(r.token);
      history.replaceState(null, '', location.pathname + '#t=' + r.token);
      setStatus('connecting');
      connectSSE();
      await refreshInfo();
      toast(t('qrRefreshed'), 'success');
    } catch (e) {
      if (e.message !== 'unauthorized') toast(t('sendFailed'), 'error');
    } finally {
      state.rotating = false;
    }
  }

  async function revealItem(item) {
    try {
      await api('/api/reveal', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(item ? { id: item.id } : {}),
      });
      toast(t('toastReveal'));
    } catch (e) {
      if (e.message !== 'unauthorized') toast(t('sendFailed'), 'error');
    }
  }

  // ------------------------------------------------------------------ invite / identity
  function inviteUrl() {
    return `${location.origin}/j/${state.token}`;
  }

  function openInviteSheet() {
    const url = inviteUrl();
    const img = $('#inviteQrImg');
    img.onload = () => img.classList.add('ready');
    img.src = `/api/qr.svg?t=${encodeURIComponent(state.token)}&u=${encodeURIComponent(url)}`;
    $('#inviteLink').textContent = url;
    $('#inviteShareBtn').classList.toggle('hidden', typeof navigator.share !== 'function');
    $('#deviceNameInput').value = state.deviceName;
    $('#inviteSheet').classList.remove('hidden');
  }

  function closeInviteSheet() {
    $('#inviteSheet').classList.add('hidden');
  }

  function reconnectSSE() {
    if (state.es) {
      const old = state.es;
      state.es = null;
      try { old.close(); } catch { /* ignore */ }
    }
    setStatus('connecting');
    connectSSE();
  }

  function saveDeviceName() {
    const input = $('#deviceNameInput');
    const val = input.value.trim().replace(/\s+/g, ' ').slice(0, 24);
    if (!val) {
      input.value = state.deviceName;
      return;
    }
    if (val === state.deviceName) {
      closeInviteSheet();
      return;
    }
    state.deviceName = val;
    try { localStorage.setItem('fd_device_name', val); } catch { /* ignore */ }
    closeInviteSheet();
    reconnectSSE();
    toast(t('nameSaved'), 'success');
  }

  function toggleLang() {
    lang = lang === 'zh' ? 'en' : 'zh';
    try { localStorage.setItem('fd_lang', lang); } catch { /* ignore */ }
    applyI18n();
  }

  function applyI18n() {
    document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';
    updateTitle();
    $$('[data-i18n]').forEach((el) => {
      const key = el.dataset.i18n;
      const val = I18N[lang][key];
      if (val == null) return;
      el.textContent = val;
    });
    $$('[data-i18n-ph]').forEach((el) => {
      const val = I18N[lang][el.dataset.i18nPh];
      if (val != null) el.placeholder = val;
    });
    $$('[data-i18n-title]').forEach((el) => {
      const val = I18N[lang][el.dataset.i18nTitle];
      if (val != null) {
        el.title = val;
        el.setAttribute('aria-label', val);
      }
    });
    $$('.lang-btn').forEach((b) => {
      b.textContent = lang === 'zh' ? 'EN' : '中文';
    });
    if (state.info) renderAll();
    if (state.gateKind) renderGate();
  }

  // ------------------------------------------------------------------ events
  function bindEvents() {
    const input = (id, cb) => {
      const el = $(id);
      el.addEventListener('change', () => {
        const entries = collectInputEntries(el);
        if (entries.length) addFiles(entries);
        el.value = '';
      });
    };
    input('#fileInput');
    input('#albumInput');
    input('#cameraInput');
    input('#folderInput');

    $('#pickFilesBtn').addEventListener('click', () => $('#fileInput').click());
    $('#pickAlbumBtn').addEventListener('click', () => $('#albumInput').click());
    $('#pickCameraBtn').addEventListener('click', () => $('#cameraInput').click());

    const dropzone = $('#dropzone');
    dropzone.addEventListener('click', (e) => {
      if (e.target && e.target.closest && e.target.closest('#pickFolderBtn')) return;
      $('#fileInput').click();
    });
    dropzone.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        $('#fileInput').click();
      }
    });
    $('#pickFolderBtn').addEventListener('click', (e) => {
      e.stopPropagation();
      $('#folderInput').click();
    });

    // global drag & drop
    let dragDepth = 0;
    window.addEventListener('dragenter', (e) => {
      if (!hasFiles(e)) return;
      e.preventDefault();
      dragDepth++;
      $('#dropOverlay').classList.remove('hidden');
      dropzone.classList.add('dragover');
    });
    window.addEventListener('dragover', (e) => {
      if (!hasFiles(e)) return;
      e.preventDefault();
      e.dataTransfer.dropEffect = 'copy';
    });
    window.addEventListener('dragleave', (e) => {
      if (!hasFiles(e)) return;
      dragDepth = Math.max(0, dragDepth - 1);
      if (dragDepth === 0) {
        $('#dropOverlay').classList.add('hidden');
        dropzone.classList.remove('dragover');
      }
    });
    window.addEventListener('drop', (e) => {
      if (!hasFiles(e)) return;
      e.preventDefault();
      dragDepth = 0;
      $('#dropOverlay').classList.add('hidden');
      dropzone.classList.remove('dragover');
      collectDropped(e.dataTransfer).then((entries) => {
        if (entries.length) addFiles(entries);
      });
    });

    // paste files / screenshots
    document.addEventListener('paste', (e) => {
      const files = e.clipboardData && e.clipboardData.files ? Array.from(e.clipboardData.files) : [];
      if (!files.length) return;
      e.preventDefault();
      const entries = files.map((f) => {
        const isImg = (f.type || '').startsWith('image/');
        const name = isImg && (!f.name || f.name === 'image.png') ? `paste-${Date.now()}.${(f.type.split('/')[1] || 'png').replace('jpeg', 'jpg')}` : f.name;
        return { file: f, name };
      });
      addFiles(entries);
      toast(t('toastPasted', { n: entries.length }), 'success');
    });

    // composer
    const ta = $('#textInput');
    ta.addEventListener('input', autoGrow);
    ta.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter') return;
      if (e.isComposing || e.keyCode === 229) return; // IME candidate confirmation
      if (e.metaKey || e.ctrlKey || (!e.shiftKey && !isTouch)) {
        e.preventDefault();
        sendText();
      }
    });
    $('#sendTextBtn').addEventListener('click', sendText);

    // sidebar actions
    $('#refreshQrBtn').addEventListener('click', rotateQr);
    $('#copyLinkBtn').addEventListener('click', () => {
      if (state.currentUrl) copyWithToast(state.currentUrl);
    });
    $('#netSelect').addEventListener('change', (e) => {
      state.selectedAddress = e.target.value;
      try { localStorage.setItem('fd_net', state.selectedAddress); } catch { /* ignore */ }
      renderQr();
    });
    $('#openFolderBtn').addEventListener('click', () => revealItem(null));
    $('#clearBtn').addEventListener('click', clearAll);

    // invite another phone / rename this device
    $('#inviteBtn').addEventListener('click', openInviteSheet);
    $('#inviteClose').addEventListener('click', closeInviteSheet);
    $('#inviteSheet').addEventListener('click', (e) => {
      if (e.target && e.target.id === 'inviteSheet') closeInviteSheet();
    });
    $('#inviteCopyBtn').addEventListener('click', () => {
      if (state.token) copyWithToast(inviteUrl());
    });
    $('#inviteShareBtn').addEventListener('click', () => {
      try {
        const p = navigator.share({ title: t('docTitle'), text: t('shareText'), url: inviteUrl() });
        if (p && p.catch) p.catch(() => {});
      } catch { /* unsupported */ }
    });
    $('#deviceNameSave').addEventListener('click', saveDeviceName);
    $('#deviceNameInput').addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.isComposing && e.keyCode !== 229) {
        e.preventDefault();
        saveDeviceName();
      }
    });

    $$('.lang-btn').forEach((b) => b.addEventListener('click', toggleLang));

    // gate
    $('#gateRetry').addEventListener('click', () => {
      if (state.gateKind === 'offline') {
        location.reload();
      } else {
        try {
          sessionStorage.removeItem('fd_token');
          sessionStorage.removeItem('fd_role');
        } catch { /* ignore */ }
        location.href = '/';
      }
    });

    // lightbox
    $('#lightboxClose').addEventListener('click', closeLightbox);
    $('#lightbox').addEventListener('click', (e) => {
      if (e.target && e.target.id === 'lightbox') closeLightbox();
    });

    // modal
    $('#modalOk').addEventListener('click', () => closeModal(true));
    $('#modalCancel').addEventListener('click', () => closeModal(false));
    $('#modal').addEventListener('click', (e) => {
      if (e.target && e.target.id === 'modal') closeModal(false);
    });

    // copy sheet
    $('#copySheetClose').addEventListener('click', closeCopySheet);
    $('#copySheet').addEventListener('click', (e) => {
      if (e.target && e.target.id === 'copySheet') closeCopySheet();
    });

    document.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape') return;
      if (!$('#lightbox').classList.contains('hidden')) closeLightbox();
      else if (!$('#modal').classList.contains('hidden')) closeModal(false);
      else if (!$('#copySheet').classList.contains('hidden')) closeCopySheet();
      else if (!$('#inviteSheet').classList.contains('hidden')) closeInviteSheet();
    });

    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) {
        state.unread = 0;
        updateTitle();
      }
    });
  }

  // ------------------------------------------------------------------ boot
  async function start() {
    if (state.offlineTimer) {
      clearTimeout(state.offlineTimer);
      state.offlineTimer = null;
    }
    try {
      const info = await api('/api/info');
      applyInfo(info);
      state.gateKind = null;
      $('#gate').classList.add('hidden');
      $('#app').classList.remove('hidden');
      setStatus('connecting');
      connectSSE();
    } catch (e) {
      if (e.message === 'unauthorized') return;
      showGate('offline');
      // Keep trying in the background: the computer app may just be starting up.
      state.offlineTimer = setTimeout(() => {
        state.offlineTimer = null;
        if (state.gateKind === 'offline') start();
      }, 3000);
    }
  }

  function init() {
    initIdentity();
    resolveToken();
    document.body.dataset.role = state.role;
    if (state.role === 'phone' && /MicroMessenger/i.test(navigator.userAgent || '')) {
      $('#wechatBanner').classList.remove('hidden');
    }
    bindEvents();
    applyI18n();
    if (!state.token) {
      showGate('noToken');
      return;
    }
    start();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();