/* Shared by the pet profile dialogs: closing them, and checking a form field by field. */
import { $$, $ } from '../../core/layout.js';

// ×, Hủy and backdrop click close them (the browser handles Esc)
$$('.pp-dialog').forEach((dlg) => {
  dlg.addEventListener('click', (e) => { if (e.target === dlg || e.target.closest('[data-close]')) dlg.close(); });
});
// A field with an error is re-checked as the user types
export function dialogForm(form, prefix, rules) {
  const F = form.elements;
  const setErr = (k, msg) => {
    $(`#${prefix}-err-${k}`).textContent = msg;
    F[k].setAttribute('aria-invalid', msg ? 'true' : 'false');
  };
  form.addEventListener('input', (e) => {
    const k = e.target.name;
    if (rules[k] && e.target.getAttribute('aria-invalid') === 'true') setErr(k, rules[k]());
  });
  return {
    F,
    clear: () => Object.keys(rules).forEach((k) => setErr(k, '')),
    ok: () => {   // check all, focus the first error
      let first = null;
      Object.keys(rules).forEach((k) => { const m = rules[k](); setErr(k, m); if (m && !first) first = k; });
      if (first) F[first].focus();
      return !first;
    }
  };
}
