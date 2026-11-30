import crypto from 'node:crypto';

export function hashPassword(plainText, salt = null) {
  const chosenSalt = salt || crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(plainText, chosenSalt, 64).toString('hex');
  return `${chosenSalt}:${hash}`;
}

export function verifyPassword(plainText, storedRecord) {
  if (!plainText || !storedRecord) return false;

  try {
    const [salt, expectedHash, extra] = storedRecord.split(':');
    if (
      extra ||
      !/^[a-f\d]{32}$/i.test(salt || '') ||
      !/^[a-f\d]{128}$/i.test(expectedHash || '')
    ) {
      return false;
    }

    const actualHash = crypto.scryptSync(plainText, salt, 64).toString('hex');
    const actualBuf = Buffer.from(actualHash, 'hex');
    const expectedBuf = Buffer.from(expectedHash, 'hex');
    if (actualBuf.length !== expectedBuf.length) return false;
    return crypto.timingSafeEqual(actualBuf, expectedBuf);
  } catch {
    return false;
  }
}

export function createSessionToken(payload, secret, expiresInSeconds = 7 * 24 * 60 * 60) {
  if (!secret) {
    throw new Error('SESSION_SECRET is not configured on the server.');
  }

  const now = Math.floor(Date.now() / 1000);
  const data = {
    ...payload,
    iat: now,
    exp: now + expiresInSeconds,
  };

  const encodedData = Buffer.from(JSON.stringify(data)).toString('base64url');
  const signature = crypto
    .createHmac('sha256', secret)
    .update(encodedData)
    .digest('base64url');

  return `${encodedData}.${signature}`;
}

export function verifySessionToken(token, secret) {
  if (!token || !secret || typeof token !== 'string') return null;

  const parts = token.split('.');
  if (parts.length !== 2) return null;

  const [encodedData, signature] = parts;
  try {
    const expectedSig = crypto
      .createHmac('sha256', secret)
      .update(encodedData)
      .digest('base64url');

    const sigBuf = Buffer.from(signature, 'utf8');
    const expBuf = Buffer.from(expectedSig, 'utf8');
    if (sigBuf.length !== expBuf.length) return null;
    if (!crypto.timingSafeEqual(sigBuf, expBuf)) return null;

    const data = JSON.parse(Buffer.from(encodedData, 'base64url').toString('utf8'));
    const now = Math.floor(Date.now() / 1000);
    if (!data.exp || data.exp < now) {
      return null;
    }

    return data;
  } catch {
    return null;
  }
}
