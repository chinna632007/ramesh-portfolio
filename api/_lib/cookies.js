import { parseCookie, stringifySetCookie } from 'cookie';

const SESSION_COOKIE_NAME = 'admin_session';

export function parseCookies(req) {
  const header = req.headers?.cookie || req.headers?.Cookie || '';
  if (!header) return {};
  try {
    return parseCookie(header);
  } catch {
    return {};
  }
}

export function getSessionCookie(req) {
  const cookies = parseCookies(req);
  return cookies[SESSION_COOKIE_NAME] || null;
}

export function buildSessionCookie(token, isProduction) {
  return stringifySetCookie({
    name: SESSION_COOKIE_NAME,
    value: token,
    httpOnly: true,
    secure: isProduction,
    sameSite: 'Lax',
    path: '/',
    maxAge: 7 * 24 * 60 * 60, // 7 days
  });
}

export function buildClearSessionCookie(isProduction) {
  return stringifySetCookie({
    name: SESSION_COOKIE_NAME,
    value: '',
    httpOnly: true,
    secure: isProduction,
    sameSite: 'Lax',
    path: '/',
    maxAge: 0,
    expires: new Date(0),
  });
}
