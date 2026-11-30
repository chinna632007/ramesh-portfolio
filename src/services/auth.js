const PASSCODE_HASH_KEY = 'ramesh_admin_passcode_hash_v1';
const SESSION_KEY = 'ramesh_admin_session_v1';
const HASH_SALT = 'ramesh.dev::local-dashboard::v1::';

async function hashPasscode(passcode) {
  const input = `${HASH_SALT}${passcode}`;
  if (typeof window !== 'undefined' && window.crypto?.subtle) {
    const encoded = new TextEncoder().encode(input);
    const digest = await window.crypto.subtle.digest('SHA-256', encoded);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  // Fallback deterministic hash for non-HTTPS local IP previews
  let h1 = 0xdeadbeef;
  let h2 = 0x41c6ce57;
  for (let i = 0; i < input.length; i += 1) {
    const ch = input.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return `${(h2 >>> 0).toString(16).padStart(8, '0')}${(h1 >>> 0).toString(16).padStart(8, '0')}`;
}

export function hasPasscodeConfigured() {
  try {
    return Boolean(window.localStorage.getItem(PASSCODE_HASH_KEY));
  } catch {
    return false;
  }
}

export async function setupPasscode(passcode) {
  const trimmed = String(passcode || '').trim();
  if (trimmed.length < 4) {
    return { ok: false, error: 'Passcode must be at least 4 characters long.' };
  }
  const hashed = await hashPasscode(trimmed);
  window.localStorage.setItem(PASSCODE_HASH_KEY, hashed);
  window.sessionStorage.setItem(SESSION_KEY, 'authenticated');
  return { ok: true };
}

export async function verifyPasscode(passcode) {
  const stored = window.localStorage.getItem(PASSCODE_HASH_KEY);
  if (!stored) {
    return { ok: false, error: 'No local passcode configured yet.' };
  }
  const hashed = await hashPasscode(String(passcode || '').trim());
  if (hashed === stored) {
    window.sessionStorage.setItem(SESSION_KEY, 'authenticated');
    return { ok: true };
  }
  return { ok: false, error: 'Incorrect passcode. Please try again.' };
}

export async function changePasscode(currentPasscode, newPasscode) {
  const verifyResult = await verifyPasscode(currentPasscode);
  if (!verifyResult.ok) {
    return { ok: false, error: 'Current passcode is incorrect.' };
  }
  return setupPasscode(newPasscode);
}

export function isAdminAuthenticated() {
  try {
    return (
      hasPasscodeConfigured() &&
      window.sessionStorage.getItem(SESSION_KEY) === 'authenticated'
    );
  } catch {
    return false;
  }
}

export function logoutAdmin() {
  try {
    window.sessionStorage.removeItem(SESSION_KEY);
  } catch {
    // ignore
  }
}

export function resetLocalPasscode() {
  try {
    window.localStorage.removeItem(PASSCODE_HASH_KEY);
    window.sessionStorage.removeItem(SESSION_KEY);
  } catch {
    // ignore
  }
}
