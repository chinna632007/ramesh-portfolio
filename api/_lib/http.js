export async function readJsonBody(req) {
  if (req.body && typeof req.body === 'object') {
    return req.body;
  }

  return new Promise((resolve) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
    });
    req.on('end', () => {
      if (!raw.trim()) {
        resolve({});
        return;
      }
      try {
        resolve(JSON.parse(raw));
      } catch {
        resolve({});
      }
    });
  });
}

export function sendJson(res, statusCode, data, headers = {}) {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json');
  for (const [k, v] of Object.entries(headers)) {
    res.setHeader(k, v);
  }
  res.end(JSON.stringify(data));
}

export function requireSameOrigin(req, res) {
  const origin = req.headers?.origin;
  const host = req.headers?.['x-forwarded-host'] || req.headers?.host;
  const forwardedProtocol = req.headers?.['x-forwarded-proto'];
  const protocol =
    (typeof forwardedProtocol === 'string' && forwardedProtocol.split(',')[0].trim()) ||
    (req.socket?.encrypted ? 'https' : 'http');
  let sameOrigin = false;

  if (typeof origin === 'string' && typeof host === 'string') {
    try {
      const parsedOrigin = new URL(origin);
      sameOrigin =
        parsedOrigin.protocol === `${protocol.toLowerCase()}:` &&
        parsedOrigin.host.toLowerCase() === String(host).split(',')[0].trim().toLowerCase();
    } catch {
      sameOrigin = false;
    }
  }

  if (!sameOrigin) {
    sendJson(res, 403, { ok: false, error: 'Cross-origin request rejected.' });
    return false;
  }

  return true;
}
