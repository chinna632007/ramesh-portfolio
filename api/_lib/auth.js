import { getConfig } from './config.js';
import { getSessionCookie } from './cookies.js';
import { verifySessionToken } from './crypto.js';

// Sliding-window rate limiter for sensitive operations (login)
const attemptsMap = new Map();
const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const MAX_ATTEMPTS_PER_WINDOW = 10;

export function checkRateLimit(ip) {
  const cleanIp = ip || 'unknown';
  const now = Date.now();
  const entry = attemptsMap.get(cleanIp) || { count: 0, resetAt: now + RATE_LIMIT_WINDOW_MS };

  if (now > entry.resetAt) {
    entry.count = 0;
    entry.resetAt = now + RATE_LIMIT_WINDOW_MS;
  }

  if (entry.count >= MAX_ATTEMPTS_PER_WINDOW) {
    const minutesLeft = Math.ceil((entry.resetAt - now) / 60000);
    return {
      allowed: false,
      error: `Too many login attempts. Please wait ${minutesLeft} minute(s) before trying again.`,
    };
  }

  entry.count += 1;
  attemptsMap.set(cleanIp, entry);
  return { allowed: true };
}

export function clearRateLimit(ip) {
  if (ip) attemptsMap.delete(ip);
}

export function getClientIp(req) {
  const forwarded = req.headers?.['x-forwarded-for'];
  if (forwarded) {
    return String(forwarded).split(',')[0].trim();
  }
  return req.socket?.remoteAddress || '127.0.0.1';
}

export function verifyOwnerSession(req) {
  const config = getConfig();
  if (!config.isAuthConfigured) {
    return {
      authenticated: false,
      user: null,
      error: 'Owner authentication is not configured on the server. Access denied.',
    };
  }

  const token = getSessionCookie(req);
  if (!token) {
    return {
      authenticated: false,
      user: null,
      error: 'No active session found. Please sign in.',
    };
  }

  const payload = verifySessionToken(token, config.sessionSecret);
  if (!payload || !payload.username) {
    return {
      authenticated: false,
      user: null,
      error: 'Invalid or expired session. Please sign in again.',
    };
  }

  // Enforce server-side allowlist (default deny if username does not match owner)
  const allowedUsernames = [config.ownerUsername, config.ownerEmail]
    .filter(Boolean)
    .map((username) => username.toLowerCase());

  if (!allowedUsernames.includes(payload.username.toLowerCase())) {
    return {
      authenticated: false,
      user: null,
      error: 'Unauthorized. The signed-in account is not authorized as the portfolio owner.',
    };
  }

  return {
    authenticated: true,
    user: {
      username: payload.username,
      role: 'owner',
    },
    error: null,
  };
}

export function requireOwner(req, res) {
  const auth = verifyOwnerSession(req);
  if (!auth.authenticated) {
    res.statusCode = 401;
    res.setHeader('Content-Type', 'application/json');
    res.end(
      JSON.stringify({
        ok: false,
        error: auth.error || 'Authentication required',
      })
    );
    return null;
  }
  return auth.user;
}
