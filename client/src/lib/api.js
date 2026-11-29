const TOKEN_KEY = 'vibedine_token';

// Use sessionStorage first so multiple tabs (e.g. Kitchen + POS + Rider + Admin)
// in the same browser maintain independent role sessions without overwriting each other.
export const getToken = () => sessionStorage.getItem(TOKEN_KEY) || localStorage.getItem(TOKEN_KEY);

export const lockTabToken = (t) => {
  if (t) sessionStorage.setItem(TOKEN_KEY, t);
};

export const setToken = (t) => {
  if (t) {
    sessionStorage.setItem(TOKEN_KEY, t);
    localStorage.setItem(TOKEN_KEY, t);
  } else {
    const prev = sessionStorage.getItem(TOKEN_KEY);
    sessionStorage.removeItem(TOKEN_KEY);
    if (!prev || localStorage.getItem(TOKEN_KEY) === prev) {
      localStorage.removeItem(TOKEN_KEY);
    }
  }
};

async function request(method, url, body) {
  const headers = { 'Content-Type': 'application/json' };
  const token = getToken();
  if (token && !url.startsWith('/public')) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(`/api${url}`, { method, headers, body: body ? JSON.stringify(body) : undefined });
  let data = null;
  try { data = await res.json(); } catch { /* empty */ }
  if (!res.ok) {
    const err = new Error(data?.error || `Request failed (${res.status})`);
    err.status = res.status;
    throw err;
  }
  return data;
}

export const api = {
  get: (u) => request('GET', u),
  post: (u, b) => request('POST', u, b || {}),
  patch: (u, b) => request('PATCH', u, b || {}),
  del: (u) => request('DELETE', u),
};
