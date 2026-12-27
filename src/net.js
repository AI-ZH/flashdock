'use strict';

const os = require('os');

const VIRTUAL_IFACE =
  /(docker|^br-|^veth|vmnet|vmware|vbox|virtualbox|hyper-v|vethernet|loopback|utun|^tun\d|^tap|tailscale|wintun|zerotier|^zt|radmin|hamachi|clash|mihomo|sing-?box|wireguard|^wg\d|^llw|awdl|^bridge\d|anpi|ap\d)/i;

function isPrivate(a, b) {
  return a === 10 || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168);
}

/**
 * List candidate LAN IPv4 addresses for the QR link, best first.
 * Virtual adapters (Docker, VM, VPN…) are kept but ranked last so users can switch.
 */
function getLanAddresses() {
  const out = [];
  const ifaces = os.networkInterfaces();
  for (const [name, list] of Object.entries(ifaces)) {
    for (const info of list || []) {
      const fam = typeof info.family === 'string' ? info.family : info.family === 4 ? 'IPv4' : '';
      if (fam !== 'IPv4' || info.internal) continue;
      const address = info.address;
      if (!address || address.startsWith('169.254.')) continue;
      const octets = address.split('.').map(Number);
      let score = 0;
      if (octets[0] === 192 && octets[1] === 168) score += 30;
      else if (octets[0] === 10) score += 22;
      else if (octets[0] === 172 && octets[1] >= 16 && octets[1] <= 31) score += 20;
      else if (octets[0] === 100 && octets[1] >= 64 && octets[1] <= 127) score += 5;
      const virtual = VIRTUAL_IFACE.test(name);
      if (virtual) score -= 40;
      out.push({ name, address, virtual, score });
    }
  }
  out.sort((a, b) => b.score - a.score || a.name.localeCompare(b.name));
  return out.map(({ name, address, virtual }) => ({ name, address, virtual }));
}

function platformLabel() {
  switch (process.platform) {
    case 'darwin': return 'macOS';
    case 'win32': return 'Windows';
    case 'linux': return 'Linux';
    default: return process.platform;
  }
}

function deviceName() {
  let host = '我的电脑';
  try {
    host = os.hostname().replace(/\.local$/i, '') || host;
  } catch {
    /* ignore */
  }
  return host;
}

module.exports = { getLanAddresses, platformLabel, deviceName, isPrivate };