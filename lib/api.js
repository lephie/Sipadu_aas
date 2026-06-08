const BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

// ─── Core fetch wrapper ───────────────────────────────────────────────
async function apiFetch(endpoint, options = {}) {
  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;

  const config = {
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
      ...options.headers,
    },
    ...options,
  };

  // Remove Content-Type for FormData (multipart)
  if (options.body instanceof FormData) {
    delete config.headers['Content-Type'];
  }

  const res = await fetch(`${BASE_URL}${endpoint}`, config);
  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.message || 'Something went wrong.');
  }

  return data;
}

// ─── AUTH ─────────────────────────────────────────────────────────────
export const authApi = {
  register: (body) => apiFetch('/auth/register', { method: 'POST', body: JSON.stringify(body) }),
  login:    (body) => apiFetch('/auth/login',    { method: 'POST', body: JSON.stringify(body) }),
  me:       ()     => apiFetch('/auth/me'),
};

// ─── REPORTS ──────────────────────────────────────────────────────────
export const reportApi = {
  create:       (formData)       => apiFetch('/reports',            { method: 'POST', body: formData }),
  getMy:        (params = '')    => apiFetch(`/reports/my${params}`),
  getAll:       (params = '')    => apiFetch(`/reports${params}`),
  getById:      (id)             => apiFetch(`/reports/${id}`),
  updateStatus: (id, body)       => apiFetch(`/reports/${id}/status`, { method: 'PATCH', body: JSON.stringify(body) }),
  delete:       (id)             => apiFetch(`/reports/${id}`,        { method: 'DELETE' }),
  getStats:     ()               => apiFetch('/reports/stats'),
};

// ─── CATEGORIES ───────────────────────────────────────────────────────
export const categoryApi = {
  getAll:  ()        => apiFetch('/categories'),
  create:  (body)    => apiFetch('/categories',     { method: 'POST',   body: JSON.stringify(body) }),
  update:  (id, body)=> apiFetch(`/categories/${id}`,{ method: 'PUT',   body: JSON.stringify(body) }),
  delete:  (id)      => apiFetch(`/categories/${id}`,{ method: 'DELETE' }),
};

// ─── USERS ────────────────────────────────────────────────────────────
export const userApi = {
  getAll:       (params = '') => apiFetch(`/users${params}`),
  getStats:     ()            => apiFetch('/users/stats'),
  updateRole:   (id, role)    => apiFetch(`/users/${id}/role`,   { method: 'PATCH', body: JSON.stringify({ role }) }),
  updateStatus: (id, is_active) => apiFetch(`/users/${id}/status`, { method: 'PATCH', body: JSON.stringify({ is_active }) }),
  updateProfile:(body)        => apiFetch('/profile',            { method: 'PUT',   body: JSON.stringify(body) }),
};

// ─── NOTIFICATIONS ────────────────────────────────────────────────────
export const notifApi = {
  getAll:      () => apiFetch('/notifications'),
  markRead:    (id) => apiFetch(`/notifications/${id}/read`, { method: 'PATCH' }),
  markAllRead: () => apiFetch('/notifications/read-all',     { method: 'PATCH' }),
};
