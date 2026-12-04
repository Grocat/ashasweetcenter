'use strict';

(() => {
  const form = document.querySelector('#demo-login');
  if (!form) return;
  const identity = form.querySelector('#login-contact');
  const password = form.querySelector('#login-password');
  const message = form.querySelector('.login-status');
  const toggle = form.querySelector('.password-toggle');
  const setError = (field, text) => {
    field.setAttribute('aria-invalid', String(Boolean(text)));
    document.getElementById(field.id + '-error').textContent = text;
  };
  toggle.addEventListener('click', () => {
    const visible = password.type === 'password';
    password.type = visible ? 'text' : 'password';
    toggle.setAttribute('aria-label', visible ? 'Hide password' : 'Show password');
    toggle.setAttribute('aria-pressed', String(visible));
    toggle.querySelector('i').className = visible ? 'fa-solid fa-eye-slash' : 'fa-solid fa-eye';
  });
  [identity, password].forEach(field => field.addEventListener('input', () => {
    setError(field, '');
    message.textContent = '';
  }));
  form.addEventListener('submit', event => {
    event.preventDefault();
    const value = identity.value.trim();
    const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) || /^(?:\+91)?[6-9]\d{9}$/.test(value.replace(/[\s-]/g, ''));
    setError(identity, valid ? '' : 'Enter a valid email address or Indian mobile number.');
    setError(password, password.value ? '' : 'Enter a password for this demonstration.');
    if (!valid || !password.value) { (valid ? password : identity).focus(); return; }
    password.value = '';
    if (password.type === 'text') toggle.click();
    if (!form.elements.remember.checked) identity.value = '';
    message.textContent = 'Demo complete. To access your Asha account, continue on the official store.';
  });
  form.querySelector('[type=submit]').disabled = false;
})();
