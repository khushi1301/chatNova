// Thin fetch wrapper around the real backend REST API. Handles attaching the
// JWT access token, persisting tokens/user to localStorage across reloads,
// and transparently refreshing the access token once on a 401 before
// retrying the original request.

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';
const STORAGE_KEY = 'chatnova_auth';

function getTokens() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
  } catch {
    return {};
  }
}

function saveTokens(partial) {
  const current = getTokens();
  const next = { ...current, ...partial };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  return next;
}

function clearTokens() {
  localStorage.removeItem(STORAGE_KEY);
}

let refreshingPromise = null;

async function refreshAccessToken() {
  const { refreshToken } = getTokens();
  if (!refreshToken) throw new Error('No refresh token available');

  if (!refreshingPromise) {
    refreshingPromise = fetch(`${API_URL}/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken }),
    })
      .then(async (res) => {
        if (!res.ok) throw new Error('Refresh failed');
        const data = await res.json();
        saveTokens({ accessToken: data.accessToken });
        return data.accessToken;
      })
      .finally(() => {
        refreshingPromise = null;
      });
  }
  return refreshingPromise;
}

async function request(path, { method = 'GET', body, isForm = false, retry = true } = {}) {
  const { accessToken } = getTokens();
  const headers = {};
  if (!isForm) headers['Content-Type'] = 'application/json';
  if (accessToken) headers.Authorization = `Bearer ${accessToken}`;

  const res = await fetch(`${API_URL}${path}`, {
    method,
    headers,
    body: body ? (isForm ? body : JSON.stringify(body)) : undefined,
  });

  if (res.status === 401 && retry && accessToken) {
    try {
      await refreshAccessToken();
      return request(path, { method, body, isForm, retry: false });
    } catch {
      clearTokens();
      if (typeof window !== 'undefined' && window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
      throw new Error('Session expired — please sign in again');
    }
  }

  let data = null;
  try {
    data = await res.json();
  } catch {
    // no JSON body
  }

  if (!res.ok) {
    const message = data?.message || `Request failed (${res.status})`;
    const error = new Error(message);
    error.status = res.status;
    error.errors = data?.errors;
    throw error;
  }

  return data;
}

export const api = { request, getTokens, saveTokens, clearTokens, API_URL };

export const authApi = {
  register: (payload) => request('/auth/register', { method: 'POST', body: payload }),
  login: (payload) => request('/auth/login', { method: 'POST', body: payload }),
  logout: () => request('/auth/logout', { method: 'POST' }),
};

export const usersApi = {
  search: (q) => request(`/users/search?q=${encodeURIComponent(q || '')}`),
};

export const conversationsApi = {
  list: () => request('/conversations'),
  create: (otherUserId) => request('/conversations', { method: 'POST', body: { otherUserId } }),
  messages: (id, params = {}) => {
    const clean = Object.fromEntries(Object.entries(params).filter(([, v]) => v !== undefined));
    const qs = new URLSearchParams(clean).toString();
    return request(`/conversations/${id}/messages${qs ? `?${qs}` : ''}`);
  },
  markRead: (id) => request(`/conversations/${id}/read`, { method: 'PATCH' }),
  pin: (id) => request(`/conversations/${id}/pin`, { method: 'PATCH' }),
  mute: (id) => request(`/conversations/${id}/mute`, { method: 'PATCH' }),
  uploadAttachment: (file) => {
    const form = new FormData();
    form.append('file', file);
    return request('/conversations/attachments', { method: 'POST', body: form, isForm: true });
  },
};
