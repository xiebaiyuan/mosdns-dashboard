const net = require('net');

/**
 * Check if a hostname is a private/reserved IP address.
 * Allows: 10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16, 127.0.0.0/8,
 *         169.254.0.0/16, ::1, fe80::/10, fc00::/7, localhost
 */
function isPrivateIp(hostname) {
  // Allow localhost
  if (hostname === 'localhost' || hostname === '::1' || hostname === '0.0.0.0') return true;

  // If not a valid IP, reject (no DNS resolution to prevent rebinding)
  if (!net.isIP(hostname)) return false;

  // IPv6 loopback and link-local
  if (hostname.startsWith('::1') || hostname.startsWith('fe80:') || hostname.startsWith('fc') || hostname.startsWith('fd')) return true;

  // IPv4 checks
  const parts = hostname.split('.').map(Number);
  if (parts.length !== 4) return false;
  const [a, b] = parts;

  // 10.0.0.0/8
  if (a === 10) return true;
  // 172.16.0.0/12
  if (a === 172 && b >= 16 && b <= 31) return true;
  // 192.168.0.0/16
  if (a === 192 && b === 168) return true;
  // 127.0.0.0/8
  if (a === 127) return true;
  // 169.254.0.0/16 (link-local)
  if (a === 169 && b === 254) return true;

  return false;
}

module.exports = { isPrivateIp };
