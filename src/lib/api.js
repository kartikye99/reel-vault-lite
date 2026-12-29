const TOKEN_KEY = 'rvl_admin_token';

export function getToken() {
  try {
    return localStorage.getItem(TOKEN_KEY) || '';
  } catch {
    return '';
  }
}

export function setToken(token) {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    else localStorage.removeItem(TOKEN_KEY);
  } catch {}
}

export async function apiFetch(endpoint, { method = 'GET', body, headers = {} } = {}) {
  const url = `/api${endpoint.startsWith('/') ? endpoint : `/${endpoint}`}`;
  const finalHeaders = { ...headers };
  const token = getToken();
  if (token && !finalHeaders.Authorization) finalHeaders.Authorization = `Bearer ${token}`;

  let fetchBody;
  if (body !== undefined && body !== null) {
    finalHeaders['Content-Type'] = 'application/json';
    fetchBody = JSON.stringify(body);
  }

  const res = await fetch(url, { method, headers: finalHeaders, body: fetchBody });
  let json = null;
  try {
    json = await res.json();
  } catch {}

  if (!res.ok || (json && json.success === false)) {
    throw new Error(json?.error?.message || `Request failed (${res.status})`);
  }
  return json?.data !== undefined ? json.data : json;
}
