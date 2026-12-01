import { api, T, h, setHtml, applyI18n, $, $$ } from './common.js';

/* ==========================================================================
   RÉGLAGES À PERSONNALISER — tout est ici, en un seul endroit.
   ========================================================================== */
// Ton numéro WhatsApp professionnel, SANS le +, ni espaces (indicatif Bénin = 229).
const WHATSAPP_NUMBER = '2290151793875'; // ⚠️ à remplacer par ton vrai numéro avant publication
const WHATSAPP_MESSAGE = T(
  "Bonjour, je m'intéresse au Portail Scolaire pour mon établissement. Pouvez-vous m'en dire plus ?",
  "Hello, I'm interested in the School Portal for my school. Could you tell me more?"
);

// Les tarifs affichés sur la page. Gardés cohérents avec src/routes/platform.js (const PLANS).
const PLANS = [
  {
    key: 'starter',
    name: 'Starter',
    limit: 150,
    monthly: 12900,
    features: [
      T('Jusqu\\u2019à 150 élèves', 'Up to 150 students'),
      T('Notes, bulletins PDF, absences', 'Grades, PDF report cards, attendance'),
      T('Cahier de texte & portail parents', 'Class log & parents portal'),
      T('Page publique & actualités', 'Public page & news')
    ]
  },
  {
    key: 'school',
    name: T('École', 'School'),
    limit: 400,
    monthly: 20900,
    featured: true,
    features: [
      T('Jusqu\\u2019à 400 élèves', 'Up to 400 students'),
      T('Tout Starter, plus :', 'Everything in Starter, plus:'),
      T('Alertes aux parents (WhatsApp prévu)', 'Parent alerts (WhatsApp planned)'),
      T('Logo & bulletin personnalisés', 'Custom logo & report card'),
      T('Plusieurs administrateurs', 'Multiple administrators')
    ]
  },
  {
    key: 'plus',
    name: T('Établissement+', 'School+'),
    limit: 800,
    monthly: 40900,
    features: [
      T('Jusqu\\u2019à 800 élèves', 'Up to 800 students'),
      T('Tout École, plus :', 'Everything in School, plus:'),
      T('Suivi de la scolarité', 'Tuition tracking'),
      T('Support prioritaire', 'Priority support')
    ]
  },
  {
    key: 'network',
    name: T('Réseau', 'Network'),
    limit: null,
    monthly: null,
    features: [
      T('Plusieurs sites / plus de 800 élèves', 'Multiple sites / 800+ students'),
      T('Accompagnement dédié', 'Dedicated onboarding'),
      T('Sur devis', 'Custom quote')
    ]
  }
];

/* ==========================================================================
   Initialisation i18n
   ========================================================================== */
applyI18n();
document.addEventListener('langchange', () => { applyI18n(); renderPlans(); });

/* ==========================================================================
   Session existante (code établissement)
   ========================================================================== */
const codeForm = $('#code-form');
if (codeForm) {
  codeForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const code = $('#code').value.trim().toLowerCase();
    $('#msg').textContent = '';
    try {
      const s = await api('/public/school/' + encodeURIComponent(code), { noRedirect: true });
      location.href = '/e/' + encodeURIComponent(s.code);
    } catch (err) {
      $('#msg').textContent = err.status === 404
        ? T("Code introuvable. Vérifiez auprès de votre établissement.", 'Code not found. Please check with your school.')
        : err.message;
    }
  });
}

api('/auth/me', { noRedirect: true }).then((r) => {
  if (r.user) {
    const cont = $('#continue');
/* ==========================================================================
   Menu mobile (burger + scrim)
   ========================================================================== */
const menuBtn = $('#menu-toggle');
const navLinks = $('#nav-links');
const scrim = $('#scrim');
function closeMenu() {
  if (navLinks) navLinks.classList.remove('open');
  if (scrim) scrim.classList.remove('open');
  if (menuBtn) menuBtn.setAttribute('aria-expanded', 'false');
}
if (menuBtn && navLinks) {
  menuBtn.addEventListener('click', () => {
    const open = !navLinks.classList.contains('open');
    navLinks.classList.toggle('open');
    if (scrim) scrim.classList.toggle('open');
    menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
  $$('a', navLinks).forEach((a) => a.addEventListener('click', closeMenu));
}
if (scrim) scrim.addEventListener('click', closeMenu);

/* ==========================================================================
   Liens WhatsApp (hero, CTA final, bouton flottant)
   ========================================================================== */
const waLink = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(WHATSAPP_MESSAGE)}`;
['#wa-hero', '#wa-final', '#wa-float'].forEach((sel) => { const el = $(sel); if (el) el.href = waLink; });

/* ==========================================================================
   Tarifs : rendu à partir de PLANS (pas de bascule mensuel/annuel sur le nouveau HTML)
   ========================================================================== */
function priceLine(p) {
  if (p.monthly === null) return h`<div class="price">${T('Sur devis', 'Custom')}</div>`;
  const fcfa = new Intl.NumberFormat('fr-FR').format(p.monthly);
  return h`<div class="price">${fcfa} F<small> / mois</small></div>`;
}
function renderPlans() {
  const box = $('#lp-plans');
  if (!box) return;
  setHtml(box, h`${PLANS.map((p) => h`
    <div class="plan ${p.featured ? 'featured' : ''}">
      ${p.featured ? h`<span class="popular-tag">${T('Populaire', 'Popular')}</span>` : ''}
      <h3>${p.name}</h3>
      ${priceLine(p)}
      ${p.limit ? h`<div class="desc" style="margin-bottom:1.5rem;font-size:0.9rem;color:var(--color-muted);">${T(`Jusqu'à ${p.limit} élèves`, `Up to ${p.limit} students`)}</div>` : ''}
      <ul>${p.features.map((f) => h`<li><span class="check">✓</span>${f}</li>`)}</ul>
      <a class="btn ${p.featured ? 'btn-primary' : 'btn-outline'}" href="${waLink}" target="_blank" rel="noopener">${T('Choisir', 'Choose')} ${p.name}</a>
    </div>`)}`);
/* ==========================================================================
   FAQ : accordéon (nouveaux sélecteurs .faq-item / .faq-q)
   ========================================================================== */
$$('.faq-item').forEach((item) => {
  const btn = $('.faq-q', item);
  btn.addEventListener('click', () => {
    const open = item.classList.toggle('open');
    const icon = $('.icon', btn);
    if (icon) icon.textContent = open ? '−' : '+';
  });
  const icon = $('.icon', btn);
  if (icon) icon.textContent = '+';
});

/* ==========================================================================
   Compteurs animés dans le hero
   ========================================================================== */
function animateCounter(el, target, duration = 1400) {
  let start = 0;
  const startTime = performance.now();
  const step = (now) => {
    const elapsed = now - startTime;
    const p = Math.min(elapsed / duration, 1);
    const ease = 1 - Math.pow(1 - p, 3);
    el.textContent = Math.floor(ease * target).toLocaleString('fr-FR');
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
const counters = [
  { id: 'stat-schools', target: 128 },
  { id: 'stat-students', target: 24500 },
  { id: 'stat-bulletins', target: 86000 }
];
const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    const conf = counters.find((c) => c.id === entry.target.id);
    if (conf && !entry.target.dataset.done) {
      entry.target.dataset.done = '1';
      animateCounter(entry.target, conf.target);
    }
  });
}, { threshold: 0.5 });
counters.forEach((c) => { const el = $(`#${c.id}`); if (el) observer.observe(el); });

/* ==========================================================================
   Année du copyright
   ========================================================================== */
const yearEl = $('#year');
if (yearEl) yearEl.textContent = new Date().getFullYear();

}
renderPlans();

    if (cont) cont.classList.remove('hidden');
    const link = $('#continue-link');
    if (link) link.href = r.user.role === 'superadmin' ? '/platform.html' : '/app.html';
  }
}).catch(() => {});
