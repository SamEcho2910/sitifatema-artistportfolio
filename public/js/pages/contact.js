/**
 * js/pages/contact.js — Contact Form Handler
 * Validates, submits, and shows success/error feedback without page reload.
 */

import { getSettings } from '../api.js';

// ── DOM refs ──────────────────────────────────────────────────────────────────

const form    = () => document.querySelector('[data-js-contact-form]');
const nameEl  = () => form()?.querySelector('[data-js-name]');
const emailEl = () => form()?.querySelector('[data-js-email]');
const msgEl   = () => form()?.querySelector('[data-js-message]');
const submitBtn = () => form()?.querySelector('[data-js-submit]');
const errorEl = () => form()?.querySelector('[data-js-form-error]');

// ── Inline validation helpers ─────────────────────────────────────────────────

function setError(inputEl, message) {
  inputEl.setAttribute('aria-invalid', 'true');
  const desc = document.getElementById(inputEl.getAttribute('aria-describedby') ?? '');
  if (desc) desc.textContent = message;
}

function clearError(inputEl) {
  inputEl.removeAttribute('aria-invalid');
  const desc = document.getElementById(inputEl.getAttribute('aria-describedby') ?? '');
  if (desc) desc.textContent = '';
}

function isValidEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function validate() {
  let ok = true;

  const name  = nameEl()?.value.trim()  ?? '';
  const email = emailEl()?.value.trim() ?? '';
  const msg   = msgEl()?.value.trim()   ?? '';

  if (!name)              { setError(nameEl(),  'Please enter your name.');          ok = false; }
  else                    { clearError(nameEl()); }

  if (!isValidEmail(email)) { setError(emailEl(), 'Please enter a valid email address.'); ok = false; }
  else                      { clearError(emailEl()); }

  if (!msg)               { setError(msgEl(),   'Please enter a message.');          ok = false; }
  else                    { clearError(msgEl()); }

  return ok;
}

// ── Sending state ─────────────────────────────────────────────────────────────

function setSending(isSending) {
  const f   = form();
  const btn = submitBtn();
  if (!f || !btn) return;

  if (isSending) {
    f.dataset.jsSending    = '';
    btn.disabled           = true;
    btn.textContent        = 'Sending…';
    btn.setAttribute('aria-busy', 'true');
  } else {
    delete f.dataset.jsSending;
    btn.disabled           = false;
    btn.textContent        = 'Send Message';
    btn.setAttribute('aria-busy', 'false');
  }
}

// ── Success state ─────────────────────────────────────────────────────────────

function showSuccess() {
  const f = form();
  if (!f) return;

  const success = document.createElement('div');
  success.className = 'form-success animate-on-scroll';
  success.setAttribute('role', 'status');
  success.setAttribute('aria-live', 'polite');
  success.innerHTML = `
    <div class="form-success__icon" aria-hidden="true">✉️</div>
    <h2 class="form-success__title">Message sent!</h2>
    <p class="form-success__body">
      Thank you for reaching out. Siti Fatima will get back to you soon.
    </p>`;

  f.replaceWith(success);

  // Trigger entry animation
  requestAnimationFrame(() => {
    requestAnimationFrame(() => success.classList.add('visible'));
  });
}

// ── Global error banner ───────────────────────────────────────────────────────

function showFormError(message) {
  const el = errorEl();
  if (!el) return;
  el.textContent = message;
  el.hidden      = false;
  el.setAttribute('role', 'alert');
}

function hideFormError() {
  const el = errorEl();
  if (el) el.hidden = true;
}

// ── Submit handler ────────────────────────────────────────────────────────────

async function handleSubmit(e) {
  e.preventDefault();
  hideFormError();

  if (!validate()) return;

  setSending(true);

  const payload = {
    name:    nameEl()?.value.trim(),
    email:   emailEl()?.value.trim(),
    message: msgEl()?.value.trim(),
  };

  try {
    const res = await fetch('/api/contact', {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify(payload),
    });

    if (res.ok) {
      showSuccess();
    } else {
      const data = await res.json().catch(() => ({}));
      setSending(false);
      showFormError(data.message ?? 'Something went wrong. Please try again.');
    }
  } catch {
    setSending(false);
    showFormError('Unable to send — please check your connection and try again.');
  }
}

// ── Sending state ─────────────────────────────────────────────────────────────

async function loadContactInfo() {
  const res = await getSettings();
  if (res.success && res.data) {
    const data = res.data;
    
    // Update email link
    const emailLink = document.querySelector('.contact-details a[href^="mailto:"]');
    if (emailLink && data.contact_email) {
      emailLink.setAttribute('href', `mailto:${data.contact_email}`);
      emailLink.textContent = data.contact_email;
    }

    // Update phone link
    const phoneLink = document.querySelector('.contact-details a[href^="tel:"]');
    if (phoneLink && data.contact_phone) {
      phoneLink.setAttribute('href', `tel:${data.contact_phone.replace(/\s+/g, '')}`);
      phoneLink.textContent = data.contact_phone;
    }

    // Update social links
    const instaLink = document.querySelector('.contact-details a[aria-label*="Instagram"]');
    if (instaLink && data.contact_instagram) {
      instaLink.setAttribute('href', data.contact_instagram);
    }
    const fbLink = document.querySelector('.contact-details a[aria-label*="Facebook"]');
    if (fbLink && data.contact_facebook) {
      fbLink.setAttribute('href', data.contact_facebook);
    }
  }
}

// ── Bootstrap ─────────────────────────────────────────────────────────────────

function init() {
  loadContactInfo();
  
  const f = form();
  if (!f) return;
  f.addEventListener('submit', handleSubmit);

  // Parse enquiry param if present
  const params = new URLSearchParams(window.location.search);
  const enquiry = params.get('enquiry');
  if (enquiry) {
    const msgInput = msgEl();
    if (msgInput) {
      msgInput.value = `Hello, I would like to inquire about your artwork "${enquiry}".`;
    }
  }

  // Live validation on blur
  [nameEl(), emailEl(), msgEl()].forEach(el => {
    el?.addEventListener('blur', () => validate());
    el?.addEventListener('input', () => {
      if (el.getAttribute('aria-invalid') === 'true') validate();
    });
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
