// In development:  BASE = '/api'  →  Vite proxy forwards to http://localhost:8080
// In production:   BASE = VITE_API_BASE_URL  (set in Vercel env vars)
const BASE: string = import.meta.env.VITE_API_BASE_URL || '/api';

async function req<T>(path: string, opts?: RequestInit, token?: string): Promise<T> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const res = await fetch(`${BASE}${path}`, {
    ...opts,
    headers: { ...headers, ...(opts?.headers as Record<string, string> | undefined) },
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: 'Server error' }));
    throw new Error((err as any).error || `HTTP ${res.status}`);
  }
  if (res.status === 204) return undefined as T;
  return res.json() as Promise<T>;
}

export const api = {
  login: (username: string, password: string) =>
    req<any>('/auth/login', { method: 'POST', body: JSON.stringify({ username, password }) }),

  register: (username: string, password: string, name: string, role: string) =>
    req<any>('/auth/register', { method: 'POST', body: JSON.stringify({ username, password, name, role }) }),

  getMaps: (token: string) =>
    req<any[]>('/maps/my', {}, token),

  getActiveMaps: () =>
    req<any[]>('/maps/active'),

  getMap: (id: number, token?: string) =>
    req<any>(`/maps/${id}`, {}, token),

  createMap: (data: any, token: string) =>
    req<any>('/maps', { method: 'POST', body: JSON.stringify(data) }, token),

  deleteMap: (id: number, token: string) =>
    req<void>(`/maps/${id}`, { method: 'DELETE' }, token),

  submit: (data: any, token?: string) =>
    req<any>('/submissions', { method: 'POST', body: JSON.stringify(data) }, token),

  getAnalysis: (mapId: number, token: string) =>
    req<any>(`/analysis/${mapId}`, {}, token),

  downloadPdf: async (mapId: number, token: string): Promise<void> => {
    const res = await fetch(`${BASE}/analysis/${mapId}/pdf`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) throw new Error(`PDF download failed: HTTP ${res.status}`);
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `fog-report-map-${mapId}.pdf`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  },
};
