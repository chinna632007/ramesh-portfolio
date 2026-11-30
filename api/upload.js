import { requireOwner } from './_lib/auth.js';
import { uploadMediaAsset, deleteMediaAsset } from './_lib/storage.js';
import { readJsonBody, requireSameOrigin, sendJson } from './_lib/http.js';

export const config = {
  api: {
    bodyParser: {
      sizeLimit: '4.5mb',
    },
  },
};

export default async function handler(req, res) {
  if (req.method === 'POST') {
    if (!requireSameOrigin(req, res)) return;
    const owner = requireOwner(req, res);
    if (!owner) return; // 401 sent

    const body = await readJsonBody(req);
    const { imageBase64, mimeType, filename } = body || {};

    if (typeof imageBase64 !== 'string' || !imageBase64 || !mimeType) {
      return sendJson(res, 400, {
        ok: false,
        error: 'Missing required imageBase64 or mimeType.',
      });
    }

    try {
      const cleanBase64 = imageBase64.replace(/^data:[a-zA-Z0-9/+-]+;base64,/, '');
      if (
        !/^[A-Za-z0-9+/]*={0,2}$/.test(cleanBase64) ||
        cleanBase64.length % 4 === 1
      ) {
        return sendJson(res, 400, { ok: false, error: 'Invalid base64 file data.' });
      }
      const buffer = Buffer.from(cleanBase64, 'base64');
      if (buffer.toString('base64').replace(/=+$/, '') !== cleanBase64.replace(/=+$/, '')) {
        return sendJson(res, 400, { ok: false, error: 'Invalid base64 file data.' });
      }

      const result = await uploadMediaAsset({
        buffer,
        mimeType: String(mimeType).toLowerCase(),
        filename: typeof filename === 'string' ? filename : 'asset',
      });

      return sendJson(res, 200, {
        ok: true,
        url: result.url,
        storage: result.storage,
        warning: result.warning,
      });
    } catch (err) {
      return sendJson(res, err.code === 'STORAGE_NOT_CONFIGURED' ? 503 : 400, {
        ok: false,
        error: err.message || 'Asset upload failed.',
      });
    }
  }

  if (req.method === 'DELETE') {
    if (!requireSameOrigin(req, res)) return;
    const owner = requireOwner(req, res);
    if (!owner) return;

    const body = await readJsonBody(req);
    const { url } = body || {};

    if (url) {
      try {
        await deleteMediaAsset(url);
      } catch (err) {
        return sendJson(res, err.code === 'STORAGE_NOT_CONFIGURED' ? 503 : 400, {
          ok: false,
          error: err.message || 'Asset removal failed.',
        });
      }
    }

    return sendJson(res, 200, { ok: true, message: 'Asset removed.' });
  }

  return sendJson(res, 405, { ok: false, error: 'Method not allowed' });
}
