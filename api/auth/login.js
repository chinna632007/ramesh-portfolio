import { getConfig } from '../_lib/config.js';
import { checkRateLimit, clearRateLimit, getClientIp } from '../_lib/auth.js';
import { createSessionToken, verifyPassword } from '../_lib/crypto.js';
import { buildSessionCookie } from '../_lib/cookies.js';
import { readJsonBody, requireSameOrigin, sendJson } from '../_lib/http.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return sendJson(res, 405, { ok: false, error: 'Method not allowed' });
  }
  if (!requireSameOrigin(req, res)) return;

  const ip = getClientIp(req);
  const rateLimit = checkRateLimit(ip);
  if (!rateLimit.allowed) {
    return sendJson(res, 429, { ok: false, error: rateLimit.error });
  }

  const body = await readJsonBody(req);
  const { username, password } = body || {};

  if (!username || !password) {
    return sendJson(res, 400, {
      ok: false,
      error: 'Username and password are required.',
    });
  }

  const config = getConfig();

  if (!config.isAuthConfigured) {
    return sendJson(res, 503, {
      ok: false,
      error:
        'Owner sign-in is unavailable. Configure OWNER_USERNAME or OWNER_EMAIL, OWNER_PASSWORD_HASH, and a SESSION_SECRET of at least 32 characters.',
    });
  }

  // Check username against owner allowlist
  const cleanUser = String(username).trim().toLowerCase();
  const allowed = [config.ownerUsername, config.ownerEmail]
    .filter(Boolean)
    .map((value) => value.toLowerCase());

  if (!allowed.includes(cleanUser)) {
    return sendJson(res, 401, {
      ok: false,
      error: 'Invalid credentials.',
    });
  }

  // Verify password with constant-time scrypt/timingSafeEqual
  const isValid = verifyPassword(String(password), config.passwordRecord);
  if (!isValid) {
    return sendJson(res, 401, {
      ok: false,
      error: 'Invalid credentials.',
    });
  }

  clearRateLimit(ip);

  try {
    const sessionToken = createSessionToken(
      { username: cleanUser },
      config.sessionSecret
    );
    const cookieHeader = buildSessionCookie(sessionToken, config.isProd);

    return sendJson(
      res,
      200,
      {
        ok: true,
        user: { username: cleanUser, role: 'owner' },
        warning: config.isUsingDevPassword
          ? 'OWNER_PASSWORD is for local development only. Use OWNER_PASSWORD_HASH in production.'
          : undefined,
      },
      { 'Set-Cookie': cookieHeader }
    );
  } catch (err) {
    return sendJson(res, 500, {
      ok: false,
      error: `Failed to issue session: ${err.message}`,
    });
  }
}
