import { getConfig } from '../_lib/config.js';
import { buildClearSessionCookie } from '../_lib/cookies.js';
import { requireSameOrigin, sendJson } from '../_lib/http.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return sendJson(res, 405, { ok: false, error: 'Method not allowed' });
  }
  if (!requireSameOrigin(req, res)) return;

  const config = getConfig();
  const clearCookie = buildClearSessionCookie(config.isProd);

  return sendJson(
    res,
    200,
    { ok: true, message: 'Logged out successfully.' },
    { 'Set-Cookie': clearCookie }
  );
}
