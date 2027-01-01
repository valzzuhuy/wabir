export const API_BASE_URL =
  import.meta.env.VITE_API_URL ||
  (import.meta.env.PROD ? '/api' : 'http://localhost:5000/api');
export const SESSION_STORAGE_KEY = 'wabir_session_v1';

export function getStoredSession() {
  try {
    const raw = sessionStorage.getItem(SESSION_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export async function apiFetch(path, options = {}) {
  const session = getStoredSession();
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };

  if (session?.role) {
    headers['x-user-role'] = session.role;
  }
  if (session?.id) {
    headers['x-user-id'] = String(session.id);
  }

  try {
    const res = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      return {
        ok: false,
        status: res.status,
        message: data.message || `Permintaan gagal (${res.status}).`,
      };
    }
    return data;
  } catch {
    return {
      ok: false,
      message:
        'Tidak dapat terhubung ke server API (http://localhost:5000). Pastikan backend Express & MySQL XAMPP aktif.',
    };
  }
}
