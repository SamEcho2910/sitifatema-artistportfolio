/**
 * admin/toast.js — Toast Notification System
 * Singleton toast container. Imported by dashboard modules.
 */

let container = null;

function ensureContainer() {
  if (container) return container;
  container = document.createElement('div');
  container.className = 'admin-toast-container';
  container.setAttribute('aria-live', 'polite');
  container.setAttribute('aria-atomic', 'false');
  document.body.appendChild(container);
  return container;
}

const ICONS = {
  success: '✓',
  error:   '✕',
  warning: '⚠',
  info:    'ℹ',
};

/**
 * show(message, type, durationMs)
 * type: 'success' | 'error' | 'warning' | 'info'
 */
export function show(message, type = 'info', durationMs = 3000) {
  const c     = ensureContainer();
  const toast = document.createElement('div');
  toast.className = `admin-toast ${type}`;
  toast.setAttribute('role', 'status');
  toast.innerHTML = `
    <span class="admin-toast__icon" aria-hidden="true">${ICONS[type] ?? 'ℹ'}</span>
    <span class="admin-toast__body">
      <span class="admin-toast__message">${message}</span>
    </span>
    <button class="admin-toast__close" aria-label="Dismiss notification">×</button>
  `;

  const dismiss = () => {
    toast.classList.add('dismissing');
    toast.addEventListener('animationend', () => toast.remove(), { once: true });
  };

  toast.querySelector('.admin-toast__close').addEventListener('click', dismiss);

  c.appendChild(toast);
  setTimeout(dismiss, durationMs);
  return toast;
}

export const toast = { show };
