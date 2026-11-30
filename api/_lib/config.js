import crypto from 'node:crypto';

function isValidPasswordRecord(record) {
  const [salt, hash, extra] = String(record || '').split(':');
  return (
    !extra &&
    /^[a-f\d]{32}$/i.test(salt || '') &&
    /^[a-f\d]{128}$/i.test(hash || '')
  );
}

export function getConfig() {
  const isProd = process.env.NODE_ENV === 'production' && Boolean(process.env.VERCEL);
  const ownerUsername = process.env.OWNER_USERNAME?.trim() || '';
  const ownerEmail = process.env.OWNER_EMAIL?.trim() || '';
  const configuredSecret = process.env.SESSION_SECRET?.trim() || '';
  const sessionSecret = configuredSecret.length >= 32 ? configuredSecret : '';

  let passwordRecord = process.env.OWNER_PASSWORD_HASH?.trim() || '';
  const isUsingDevPassword = !passwordRecord && Boolean(process.env.OWNER_PASSWORD);

  if (!passwordRecord && isUsingDevPassword) {
    const salt = crypto.randomBytes(16).toString('hex');
    const hash = crypto
      .scryptSync(process.env.OWNER_PASSWORD, salt, 64)
      .toString('hex');
    passwordRecord = `${salt}:${hash}`;
  }

  if (!isValidPasswordRecord(passwordRecord)) {
    passwordRecord = '';
  }

  const mongoUri = process.env.MONGODB_URI?.trim() || '';
  const mongoDbName = process.env.MONGODB_DB_NAME?.trim() || 'ramesh_portfolio';
  const blobToken = process.env.BLOB_READ_WRITE_TOKEN?.trim() || '';

  return {
    isProd,
    ownerUsername,
    ownerEmail,
    sessionSecret,
    passwordRecord,
    isUsingDevPassword,
    isAuthConfigured: Boolean(sessionSecret && passwordRecord && (ownerUsername || ownerEmail)),
    isSessionConfigured: Boolean(sessionSecret),
    mongoUri,
    mongoDbName,
    isDbConfigured: Boolean(mongoUri),
    blobToken,
    isBlobConfigured: Boolean(blobToken),
  };
}
