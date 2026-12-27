#!/usr/bin/env node
'use strict';

const path = require('path');
const os = require('os');
const { spawn } = require('child_process');
const { createFlashDock } = require('../src/server');
const qr = require('../src/qr');
const pkg = require('../package.json');

const HELP = `
闪渡 FlashDock v${pkg.version} — 扫码即连的局域网互传工具

用法：
  flashdock [选项]

选项：
  -p, --port <端口>      指定端口（默认 4321，被占用时自动顺延）
  -d, --dir <目录>       收到的文件保存到该目录（默认 ~/Downloads/FlashDock）
      --name <名称>      这台电脑显示给手机的名称（默认主机名）
      --max-size <MB>    单个文件大小上限（默认不限）
      --no-open          不自动打开电脑端页面
      --no-qr            不在终端打印二维码（只显示链接）
  -h, --help             显示帮助
  -v, --version          显示版本号

示例：
  flashdock                         # 启动并在浏览器打开电脑端面板
  flashdock --dir ~/Desktop/收件    # 自定义保存位置
  flashdock --port 5000            # 指定端口
`;

function parseArgs(argv) {
  const opts = {
    port: 4321,
    dir: null,
    name: null,
    maxSize: 0,
    open: true,
    printQr: true,
  };
  const need = (i, flag) => {
    if (i + 1 >= argv.length) {
      console.error(`缺少参数：${flag}`);
      process.exit(1);
    }
    return argv[i + 1];
  };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '-h' || a === '--help') {
      console.log(HELP.trim());
      process.exit(0);
    } else if (a === '-v' || a === '--version') {
      console.log(pkg.version);
      process.exit(0);
    } else if (a === '-p' || a === '--port') {
      const v = Number(need(i, a));
      if (!Number.isInteger(v) || v < 1 || v > 65535) {
        console.error('端口必须是 1–65535 的整数');
        process.exit(1);
      }
      opts.port = v;
      i++;
    } else if (a === '-d' || a === '--dir') {
      opts.dir = path.resolve(need(i, a).replace(/^~(?=$|\/|\\)/, os.homedir()));
      i++;
    } else if (a === '--name') {
      opts.name = need(i, a);
      i++;
    } else if (a === '--max-size') {
      const mb = Number(need(i, a));
      if (!(mb > 0)) {
        console.error('--max-size 需要一个大于 0 的数字（单位 MB）');
        process.exit(1);
      }
      opts.maxSize = Math.floor(mb * 1024 * 1024);
      i++;
    } else if (a === '--no-open') {
      opts.open = false;
    } else if (a === '--no-qr') {
      opts.printQr = false;
    } else {
      console.error(`未知选项：${a}\n运行 flashdock --help 查看用法`);
      process.exit(1);
    }
  }
  return opts;
}

function openBrowser(url) {
  let cmd;
  let args;
  if (process.platform === 'darwin') {
    cmd = 'open';
    args = [url];
  } else if (process.platform === 'win32') {
    cmd = 'cmd';
    args = ['/c', 'start', '', url];
  } else {
    if (!process.env.DISPLAY && !process.env.WAYLAND_DISPLAY) return; // headless / SSH
    cmd = 'xdg-open';
    args = [url];
  }
  try {
    const child = spawn(cmd, args, { stdio: 'ignore', detached: true });
    child.on('error', () => {});
    child.unref();
  } catch {
    /* opening the browser is best-effort */
  }
}

const useColor = process.stdout.isTTY;
const c = (code, s) => (useColor ? `\x1b[${code}m${s}\x1b[0m` : s);
const bold = (s) => c('1', s);
const dim = (s) => c('2', s);
const cyan = (s) => c('36', s);
const green = (s) => c('32', s);

function printQrBlock(app, opts) {
  const info = app.info();
  const lan = info.interfaces[0];
  if (!lan) {
    console.log(bold('\n未检测到局域网地址：请先连接 Wi‑Fi 或网线。'));
    console.log('仍可在本机打开电脑端页面：' + cyan(`http://localhost:${info.port}/#t=${app.getToken()}`));
    return;
  }
  if (opts.printQr) {
    try {
      console.log('\n' + qr.toTerminal(lan.url, { margin: 2 }));
    } catch {
      /* ignore */
    }
  }
  console.log('  手机扫码打开： ' + bold(cyan(lan.url)));
  console.log('  电脑端面板：   ' + cyan(`http://localhost:${info.port}/#t=${app.getToken()}`));
  console.log('  文件保存到：   ' + info.saveDir);
  if (info.interfaces.length > 1) {
    const others = info.interfaces.slice(1).map((i) => i.address + (i.virtual ? '(虚拟网卡)' : '')).join('、');
    console.log('  其他网卡地址： ' + dim(others + '（如果扫不开，可在电脑端页面切换网络）'));
  }
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));

  const app = createFlashDock({
    port: opts.port,
    saveDir: opts.dir || undefined,
    deviceName: opts.name || undefined,
    maxSize: opts.maxSize,
    onTokenChange: () => {
      console.log('\n' + bold('二维码已刷新，旧链接已失效。'));
      printQrBlock(app, opts);
    },
  });

  let port;
  try {
    port = await app.listen(opts.port, '0.0.0.0');
  } catch (err) {
    console.error(`启动失败：${err.message}`);
    process.exit(1);
  }

  console.log('');
  console.log('  ' + bold('闪渡 FlashDock') + dim(` v${pkg.version}`) + '  ' + dim('扫码即连 · 文件与文字秒到'));
  console.log('  ' + dim('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━'));
  printQrBlock(app, opts);
  console.log('');
  console.log('  ' + green('●') + ' 让手机连接和电脑相同的 Wi‑Fi，用相机或微信「扫一扫」');
  console.log('  ' + green('●') + ' 传输只在本机与手机之间直连，不经过云端，不装手机 App');
  console.log('  ' + dim(`按 Ctrl+C 退出${port !== opts.port ? `（端口 ${opts.port} 被占用，已改用 ${port}）` : ''}`));
  console.log('');

  const localUrl = `http://localhost:${port}/#t=${app.getToken()}`;
  if (opts.open) {
    setTimeout(() => openBrowser(localUrl), 250);
  }

  let closing = false;
  const shutdown = async () => {
    if (closing) return;
    closing = true;
    console.log('\n' + dim('正在关闭闪渡…'));
    await app.close().catch(() => {});
    process.exit(0);
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

main().catch((err) => {
  console.error(err && err.stack ? err.stack : err);
  process.exit(1);
});