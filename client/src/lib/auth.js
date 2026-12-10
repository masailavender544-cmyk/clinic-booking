const TOKEN_KEY = 'token';
export const API_URL = import.meta.env.VITE_API_URL;

export const getToken = () => {
  const t = localStorage.getItem(TOKEN_KEY);
  return t && t.split('.').length === 3 ? t : null;
};

export function setToken(token) {
  if (typeof token !== 'string' || token.split('.').length !== 3) {
    throw new Error('Login did not return a valid token');
  }
  localStorage.setItem(TOKEN_KEY, token);
  window.dispatchEvent(new Event('auth-changed'));
}

export function clearToken() {
  localStorage.removeItem(TOKEN_KEY);
  window.dispatchEvent(new Event('auth-changed'));
}

// Finds the JWT in a response object whatever the field is called
export function extractToken(data) {
  return (
    Object.values(data ?? {}).find(
      (v) => typeof v === 'string' && v.split('.').length === 3,
    ) ?? null
  );
}

// Reads the user id ("sub") from the JWT payload. Returns null if absent/invalid.
export function getUserId() {
  const token = getToken();
  if (!token) return null;
  try {
    const payload = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
    return payload.sub ?? payload.id ?? null;
  } catch {
    return null;
  }
}

export async function postJson(path, body, token) {
  const res = await fetch(`${API_URL}${path}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const msg = Array.isArray(data.message) ? data.message.join(', ') : data.message;
    throw new Error(msg || `Request failed (${res.status})`);
  }
  return data;
}