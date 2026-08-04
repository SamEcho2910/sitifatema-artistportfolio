/**
 * admin/auth.js — Admin Login Handler
 * Manages login form, token storage, and auth-guard redirect.
 */

import { login } from '../api.js';

const TOKEN_KEY = 'token';

// ── Auth guard ───────────────────────────────────────────────────────────────

function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function requireAuth() {
  if (!getToken()) {
    window.location.replace('/admin/login.html');
  }
}

export function redirectIfAuthed() {
  if (getToken()) {
    window.location.replace('/admin/dashboard.html');
  }
}

// ── Error display ────────────────────────────────────────────────────────────

function showError(formEl, message) {
  // Use the pre-rendered .admin-login-error element if present;
  // fall back to creating one (plain, no inline styles)
  let errorEl = formEl.querySelector('[data-js-login-error]');
  if (!errorEl) {
    errorEl = document.createElement('div');
    errorEl.dataset.jsLoginError = '';
    errorEl.className = 'admin-login-error';
    errorEl.setAttribute('role', 'alert');
    formEl.insertBefore(errorEl, formEl.querySelector('[data-js-login-submit]'));
  }
  errorEl.innerHTML = `<span aria-hidden="true">⚠</span><span>${message}</span>`;
  errorEl.hidden = false;
}

function clearError(formEl) {
  const errorEl = formEl.querySelector('[data-js-login-error]');
  if (errorEl) errorEl.hidden = true;
}

// ── Loading state ────────────────────────────────────────────────────────────

function setLoading(btn, isLoading) {
  btn.disabled = isLoading;
  btn.setAttribute('aria-busy', String(isLoading));
  if (isLoading) {
    btn.innerHTML = '<span class="admin-spinner" aria-hidden="true"></span> Logging in…';
  } else {
    btn.textContent = 'Login';
  }
}

// ── Login handler ────────────────────────────────────────────────────────────

export async function handleLogin(e) {
  e.preventDefault();

  const form     = e.currentTarget;
  const username = form.querySelector('[data-js-username]')?.value.trim() ?? '';
  const password = form.querySelector('[data-js-password]')?.value ?? '';
  const submitBtn = form.querySelector('[data-js-login-submit]');

  clearError(form);

  if (!username || !password) {
    showError(form, 'Please enter both username and password.');
    return;
  }

  setLoading(submitBtn, true);

  const { success, data, message } = await login(username, password);

  setLoading(submitBtn, false);

  if (!success || !data?.token) {
    showError(form, message ?? 'Invalid credentials. Please try again.');
    form.querySelector('[data-js-password]')?.focus();
    return;
  }

  localStorage.setItem(TOKEN_KEY, data.token);
  window.location.replace('/admin/dashboard.html');
}

// ── Password show/hide toggle ─────────────────────────────────────────────────

function initPasswordToggle(form) {
  const toggle  = form.querySelector('[data-js-pw-toggle]');
  const pwInput = form.querySelector('[data-js-password]');
  if (!toggle || !pwInput) return;

  const eyeOpen   = toggle.querySelector('[data-js-eye-open]');
  const eyeClosed = toggle.querySelector('[data-js-eye-closed]');

  toggle.addEventListener('click', () => {
    const isPassword = pwInput.type === 'password';
    pwInput.type = isPassword ? 'text' : 'password';
    toggle.setAttribute('aria-pressed', String(isPassword));
    toggle.setAttribute('aria-label', isPassword ? 'Hide password' : 'Show password');
    if (eyeOpen)   eyeOpen.hidden   =  isPassword;
    if (eyeClosed) eyeClosed.hidden = !isPassword;
  });
}

// ── Page bootstrap ───────────────────────────────────────────────────────────

function initLoginPage() {
  const form = document.querySelector('[data-js-login-form]');
  if (!form) return;

  redirectIfAuthed();

  form.addEventListener('submit', handleLogin);
  initPasswordToggle(form);

  // Restore focus to username on load
  form.querySelector('[data-js-username]')?.focus();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initLoginPage);
} else {
  initLoginPage();
}
