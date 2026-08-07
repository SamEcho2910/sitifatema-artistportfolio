/**
 * api.js — Centralized API Client Module
 * All network requests originate here. Never import fetch directly in other modules.
 */

const API_BASE = '/api';

// ── Auth helpers ─────────────────────────────────────────────────────────────

function getAuthHeaders() {
  const token = localStorage.getItem('token');
  return token ? { Authorization: `Bearer ${token}` } : {};
}

// ── Core request wrapper ─────────────────────────────────────────────────────

async function request(endpoint, options = {}) {
  const { body, isFormData = false, bypassCache = false, ...rest } = options;
  const method = (rest.method || 'GET').toUpperCase();
  const sep = endpoint.includes('?') ? '&' : '?';
  const url = (method === 'GET' && bypassCache) ? `${API_BASE}${endpoint}${sep}_t=${Date.now()}` : `${API_BASE}${endpoint}`;

  const headers = {
    ...getAuthHeaders(),
    ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
    ...(options.headers ?? {}),
  };

  const config = {
    ...rest,
    headers,
    ...(body !== undefined ? { body: isFormData ? body : JSON.stringify(body) } : {}),
  };

  try {
    const response = await fetch(url, config);
    const contentType = response.headers.get('content-type') ?? '';
    const data = contentType.includes('application/json')
      ? await response.json()
      : await response.text();

    if (!response.ok) {
      const message = (data && typeof data === 'object' && (data.error || data.message))
        ? (data.error || data.message)
        : `Request failed (${response.status})`;

      // If token expired or unauthorized in admin panel, redirect to login
      if ((response.status === 401 || response.status === 403) && window.location.pathname.includes('/admin/') && !window.location.pathname.includes('login.html')) {
        localStorage.removeItem('token');
        window.location.replace('/admin/login.html');
      }

      return { success: false, data: null, message };
    }

    return { success: true, data, message: null };
  } catch (err) {
    const message = err instanceof TypeError
      ? 'Network error — please check your connection.'
      : 'An unexpected error occurred.';
    return { success: false, data: null, message };
  }
}

// ── Artwork endpoints ────────────────────────────────────────────────────────

export async function getArtworks() {
  return request('/artworks');
}

export async function getArtwork(id) {
  return request(`/artworks/${id}`);
}

export async function getArtworksByCategory(cat) {
  return request(`/artworks/category/${encodeURIComponent(cat)}`);
}

export async function createArtwork(formData) {
  return request('/artworks', {
    method: 'POST',
    body: formData,
    isFormData: true,
  });
}

export async function updateArtwork(id, formData) {
  return request(`/artworks/${id}`, {
    method: 'PUT',
    body: formData,
    isFormData: true,
  });
}

export async function deleteArtwork(id) {
  return request(`/artworks/${id}`, { method: 'DELETE' });
}

export async function reorderArtworks(items) {
  return request('/artworks/reorder', {
    method: 'PUT',
    body: { items },
  });
}

// ── Auth endpoints ───────────────────────────────────────────────────────────

export async function login(username, password) {
  return request('/auth/login', {
    method: 'POST',
    body: { username, password },
  });
}

export async function changePassword(oldPw, newPw) {
  return request('/auth/change-password', {
    method: 'PUT',
    body: { oldPassword: oldPw, newPassword: newPw },
  });
}

// ── Settings endpoints ───────────────────────────────────────────────────────

export async function getSettings() {
  return request('/settings');
}

export async function updateSettings(formData) {
  return request('/settings', {
    method: 'PUT',
    body: formData,
    isFormData: true,
  });
}

// ── Series endpoints ─────────────────────────────────────────────────────────

export async function getSeriesList() {
  return request('/series');
}

export async function getSeries(id) {
  return request(`/series/${id}`);
}

export async function createSeries(data) {
  return request('/series', {
    method: 'POST',
    body: data,
  });
}

export async function updateSeries(id, data) {
  return request(`/series/${id}`, {
    method: 'PUT',
    body: data,
  });
}

export async function deleteSeries(id) {
  return request(`/series/${id}`, { method: 'DELETE' });
}

// ── Exhibitions endpoints ─────────────────────────────────────────────────────

export async function getExhibitions() {
  return request('/exhibitions');
}

export async function getExhibition(id) {
  return request(`/exhibitions/${id}`);
}

export async function createExhibition(data) {
  return request('/exhibitions', {
    method: 'POST',
    body: data,
  });
}

export async function updateExhibition(id, data) {
  return request(`/exhibitions/${id}`, {
    method: 'PUT',
    body: data,
  });
}

export async function deleteExhibition(id) {
  return request(`/exhibitions/${id}`, { method: 'DELETE' });
}

// ── Journals endpoints ────────────────────────────────────────────────────────

export async function getJournals() {
  return request('/journals');
}

export async function getAllJournals() {
  return request('/journals/all');
}

export async function getJournal(id) {
  return request(`/journals/${id}`);
}

export async function createJournal(formData) {
  return request('/journals', {
    method: 'POST',
    body: formData,
    isFormData: true,
  });
}

export async function updateJournal(id, formData) {
  return request(`/journals/${id}`, {
    method: 'PUT',
    body: formData,
    isFormData: true,
  });
}

export async function deleteJournal(id) {
  return request(`/journals/${id}`, { method: 'DELETE' });
}

