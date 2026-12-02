/* =====================================================================
   The brief form (home S12 and Contact).
   Two submit buttons carry the intent: "retainer" (Set it in motion) or
   "project" (Start with one sphere). Posts JSON to CONFIG.FORM_ENDPOINT;
   with no endpoint set, it opens the visitor's email app instead.
   On success it fires "mmag:sent" so the 3D can set the visitor's universe in motion.
   ===================================================================== */
import { CONFIG } from './config.js';
import { track } from './ui.js';

const MESSAGES = {
  brief: 'Tell us a little about your brand.',
  name: 'Please add your name.',
  email: 'Please add a work email we can reply to.',
};

export function initForms() {
  document.querySelectorAll('[data-brief]').forEach((form) => {
    const done = form.parentElement.querySelector('.brief__done');
    const error = form.querySelector('.brief__error');
    // Momentum page links here with ?intent=retainer: make that the first button in focus order
    const intent = new URLSearchParams(location.search).get('intent');
    if (intent === 'retainer') form.querySelector('textarea').setAttribute('autofocus', '');

    function check() {
      let ok = true;
      ['brief', 'name', 'email'].forEach((name) => {
        const input = form.elements[name];
        const field = input.closest('.field');
        const msg = form.querySelector(`[data-err-for="${name}"]`);
        const bad = !input.value.trim() || (name === 'email' && !input.checkValidity());
        field.classList.toggle('is-bad', bad);
        input.setAttribute('aria-invalid', String(bad));
        msg.textContent = bad ? MESSAGES[name] : '';
        if (bad && ok) { input.focus(); ok = false; }
      });
      return ok;
    }

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      error.hidden = true;
      if (form.elements.company_fax.value) return; // a bot filled the hidden field
      if (!check()) return;
      const data = {
        intent: (e.submitter && e.submitter.value) || 'project',
        brief: form.elements.brief.value.trim(),
        name: form.elements.name.value.trim(),
        email: form.elements.email.value.trim(),
        website: form.elements.website.value.trim(),
        page: location.pathname,
      };
      track('form_submit', { intent: data.intent });

      if (!CONFIG.FORM_ENDPOINT) {
        const subject = `${data.intent === 'retainer' ? 'Retainer' : 'Project'} enquiry from ${data.name}`;
        const body = `${data.brief}\n\nName: ${data.name}\nEmail: ${data.email}\nWebsite: ${data.website || '-'}\nIntent: ${data.intent}`;
        location.href = `mailto:${CONFIG.EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
        return;
      }
      form.classList.add('is-sending');
      try {
        const res = await fetch(CONFIG.FORM_ENDPOINT, {
          method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(data),
        });
        if (!res.ok) throw new Error(String(res.status));
        form.hidden = true;
        done.hidden = false;
        done.focus();
        document.dispatchEvent(new CustomEvent('mmag:sent', { detail: data }));
      } catch (err) {
        error.hidden = false;
      } finally {
        form.classList.remove('is-sending');
      }
    });
  });
}
