import { getConfig } from '../_lib/config.js';
import { verifyOwnerSession } from '../_lib/auth.js';
import { getDbStatus } from '../_lib/db.js';
import { sendJson } from '../_lib/http.js';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return sendJson(res, 405, { ok: false, error: 'Method not allowed' });
  }

  const auth = verifyOwnerSession(req);
  if (!auth.authenticated) {
    return sendJson(res, 200, {
      ok: false,
      authenticated: false,
      error: auth.error,
    });
  }

  const config = getConfig();
  const dbStatus = await getDbStatus();

  return sendJson(res, 200, {
    ok: true,
    authenticated: true,
    user: auth.user,
    system: {
      dbConfigured: config.isDbConfigured,
      dbConnected: dbStatus.connected,
      dbMessage: dbStatus.message,
      blobConfigured: config.isBlobConfigured,
      isUsingDevPassword: config.isUsingDevPassword,
    },
  });
}
