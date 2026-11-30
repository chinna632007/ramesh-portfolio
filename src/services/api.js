function notifyUnauthorized(res) {
  if (res.status === 401 && typeof window !== 'undefined') {
    window.dispatchEvent(new Event('owner-session-expired'));
  }
}

export async function fetchPortfolio() {
  try {
    const res = await fetch('/api/portfolio', { credentials: 'include' });
    const data = await res.json();
    if (res.ok && data.ok) {
      return { ok: true, data: data.data, meta: data.meta };
    }
    notifyUnauthorized(res);
    return { ok: false, error: data.error || 'Failed to fetch portfolio data' };
  } catch (err) {
    return { ok: false, error: err.message };
  }
}

export async function savePortfolio(portfolioData) {
  try {
    const res = await fetch('/api/portfolio', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(portfolioData),
    });
    const data = await res.json();
    if (res.ok && data.ok) {
      return { ok: true, data: data.data, meta: data.meta };
    }
    notifyUnauthorized(res);
    return {
      ok: false,
      error: data.error || data.meta?.error || 'Failed to save portfolio data',
    };
  } catch (err) {
    return { ok: false, error: err.message };
  }
}

export async function loginAdmin(arg1, arg2) {
  const credentials =
    typeof arg1 === 'object' && arg1 !== null
      ? arg1
      : { username: arg1, password: arg2 };
  try {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({
        username: typeof credentials.username === 'string' ? credentials.username.trim() : '',
        password: credentials.password || '',
      }),
    });
    const data = await res.json();
    if (res.ok && data.ok) {
      return { ok: true, user: data.user, warning: data.warning };
    }
    return { ok: false, error: data.error || 'Login failed' };
  } catch (err) {
    return { ok: false, error: err.message };
  }
}

export async function logoutAdmin() {
  try {
    const res = await fetch('/api/auth/logout', {
      method: 'POST',
      credentials: 'include',
    });
    const data = await res.json();
    return { ok: res.ok && data.ok };
  } catch {
    return { ok: false };
  }
}

export async function checkAdminAuth() {
  try {
    const res = await fetch('/api/auth/me', { credentials: 'include' });
    const data = await res.json();
    if (res.ok && data.authenticated) {
      return {
        authenticated: true,
        user: data.user,
        system: data.system,
      };
    }
    return { authenticated: false, error: data.error };
  } catch {
    return { authenticated: false };
  }
}

export async function uploadProfilePhoto({ imageBase64, mimeType, filename }) {
  try {
    const res = await fetch('/api/upload', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ imageBase64, mimeType, filename }),
    });
    const data = await res.json();
    if (res.ok && data.ok) {
      return { ok: true, url: data.url, storage: data.storage, warning: data.warning };
    }
    notifyUnauthorized(res);
    return { ok: false, error: data.error || 'Upload failed' };
  } catch (err) {
    return { ok: false, error: err.message };
  }
}

export async function removeProfilePhoto(url) {
  let parsedUrl;
  try {
    parsedUrl = new URL(url);
  } catch {
    return { ok: true };
  }

  if (
    !parsedUrl.hostname.endsWith('.blob.vercel-storage.com') ||
    !/^\/(?:images|documents|avatars|resumes)\/[^/]+$/.test(parsedUrl.pathname)
  ) {
    return { ok: true };
  }

  try {
    const res = await fetch('/api/upload', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ url }),
    });
    const data = await res.json();
    notifyUnauthorized(res);
    return { ok: res.ok && data.ok, error: data.error };
  } catch (err) {
    return { ok: false, error: err.message };
  }
}
