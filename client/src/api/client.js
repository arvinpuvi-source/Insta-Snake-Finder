const TOKEN_KEY = 'isf_token';
const API_BASE_URL = import.meta.env.VITE_API_URL || '';

export function getStoredToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setStoredToken(token) {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
}

async function request(path, options = {}) {
  const token = getStoredToken();
  const headers = new Headers(options.headers || {});

  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  if (!(options.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const res = await fetch(`${API_BASE_URL}/api${path}`, {
    ...options,
    headers,
  });

  const contentType = res.headers.get('content-type') || '';
  const data = contentType.includes('application/json') ? await res.json() : await res.text();

  if (!res.ok) {
    const err = new Error(data?.error || 'Request failed');
    err.status = res.status;
    throw err;
  }

  return data;
}

export const api = {
  // Auth
  register: (payload) => request('/auth/register', { method: 'POST', body: JSON.stringify(payload) }),
  login: (payload) => request('/auth/login', { method: 'POST', body: JSON.stringify(payload) }),
  me: () => request('/auth/me'),

  // Guest Explore
  getGuestDemo: () => request('/guest/demo'),
  analyzeGuestFiles: (files) => {
    const formData = new FormData();
    files.forEach((f) => formData.append('files', f));
    return request('/guest/analyze', { method: 'POST', body: formData });
  },

  // Authorized IG Accounts & Whitelist
  getAccounts: () => request('/accounts'),
  createAccount: (payload) => request('/accounts', { method: 'POST', body: JSON.stringify(payload) }),
  deleteAccount: (accountId) => request(`/accounts/${accountId}`, { method: 'DELETE' }),
  getWhitelist: (accountId) => request(`/accounts/${accountId}/whitelist`),
  addWhitelist: (accountId, payload) =>
    request(`/accounts/${accountId}/whitelist`, { method: 'POST', body: JSON.stringify(payload) }),
  removeWhitelist: (accountId, username) =>
    request(`/accounts/${accountId}/whitelist/${encodeURIComponent(username)}`, { method: 'DELETE' }),

  // Manual Snapshots & Comparisons
  getSnapshots: (accountId) => request(`/snapshots?accountId=${encodeURIComponent(accountId)}`),
  uploadSnapshot: ({ accountId, label, notes, capturedAt, files }) => {
    const formData = new FormData();
    formData.append('accountId', accountId);
    formData.append('label', label);
    if (notes) formData.append('notes', notes);
    if (capturedAt) formData.append('capturedAt', capturedAt);
    files.forEach((f) => formData.append('files', f));
    return request('/snapshots', { method: 'POST', body: formData });
  },
  getSnapshotAnalysis: (snapshotId) => request(`/snapshots/${snapshotId}`),
  compareSnapshots: ({ accountId, baselineId, currentId }) =>
    request(
      `/snapshots/compare?accountId=${encodeURIComponent(accountId)}&baselineId=${encodeURIComponent(
        baselineId
      )}&currentId=${encodeURIComponent(currentId)}`
    ),
  deleteSnapshot: (snapshotId) => request(`/snapshots/${snapshotId}`, { method: 'DELETE' }),

  // Export download helper
  downloadExport: async (snapshotId, format = 'csv') => {
    const token = getStoredToken();
    const res = await fetch(`${API_BASE_URL}/api/snapshots/${snapshotId}/export?format=${format}`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
    if (!res.ok) {
      const errBody = await res.json().catch(() => ({}));
      const err = new Error(errBody.error || 'Export failed');
      throw err;
    }
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `snake-report-${snapshotId}.${format}`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  },
};
