import loginHandler from '../auth/login.js';
import logoutHandler from '../auth/logout.js';
import meHandler from '../auth/me.js';
import portfolioHandler from '../portfolio.js';
import uploadHandler from '../upload.js';

export async function handleApiRequest(req, res) {
  const urlPath = req.url.split('?')[0];

  try {
    if (urlPath === '/api/auth/login') {
      return await loginHandler(req, res);
    }
    if (urlPath === '/api/auth/logout') {
      return await logoutHandler(req, res);
    }
    if (urlPath === '/api/auth/me') {
      return await meHandler(req, res);
    }
    if (urlPath === '/api/portfolio') {
      return await portfolioHandler(req, res);
    }
    if (urlPath === '/api/upload') {
      return await uploadHandler(req, res);
    }

    res.statusCode = 404;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ ok: false, error: 'Endpoint not found' }));
  } catch (err) {
    console.error('API Error in dev router:', err);
    res.statusCode = 500;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ ok: false, error: err.message || 'Internal server error' }));
  }
}
