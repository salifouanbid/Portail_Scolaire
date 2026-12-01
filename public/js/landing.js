import { api, T, h, setHtml, applyI18n, $, $$ } from './common.js';

/* ==========================================================================
   R├ëGLAGES ├Ç PERSONNALISER ÔÇö tout est ici, en un seul endroit.
   ========================================================================== */
// Ton num├®ro WhatsApp professionnel, SANS le +, ni espaces (indicatif B├®nin = 229).
const WHATSAPP_NUMBER = '2290151793875'; // ÔÜá´©Å ├á remplacer par ton vrai num├®ro avant publication
const WHATSAPP_MESSAGE = T(
  "Bonjour, je m'int├®resse au Portail Scolaire pour mon ├®tablissement. Pouvez-vous m'en dire plus ?",
  "Hello, I'm interested in the School Portal for my school. Could you tell me more?"
);

// Les tarifs affich├®s sur la page. Ce sont EXACTEMENT ceux cod├®s c├┤t├® serveur
// dans src/routes/platform.js (const PLANS). Si tu changes un prix l├á-bas,
// change-le ICI aussi pour que la page publique reste coh├®rente.
const PLANS = [
  { key: 'starter', name: 'Starter', limit: 150, monthly: 12900,
    features: [T('Jusqu\u2019├á 150 ├®l├¿ves', 'Up to 150 students'), T('Notes, bulletins PDF, absences', 'Grades, PDF report cards, attendance'),
      T('Cahier de texte & portail parents', 'Class log & parents portal'), T('Page publique & actualit├®s', 'Public page & news')] },
  { key: 'school', name: T('├ëcole', 'School'), limit: 400, monthly: 29900, featured: true,
    features: [T('Jusqu\u2019├á 400 ├®l├¿ves', 'Up to 400 students'), T('Tout Starter, plus :', 'Everything in Starter, plus:'),
      T('Alertes aux parents (WhatsApp prevu pas encore effectif)', 'Parent alerts (WhatsApp not done yet)'), T('Logo & bulletin personnalis├®s en developpement ', 'Custom logo & report card not done yet'),
      T('Plusieurs administrateurs', 'Multiple administrators')] },
  { key: 'plus', name: T('├ëtablissement+', 'School+'), limit: 800, monthly: 54900,
    features: [T('Jusqu\u2019├á 800 ├®l├¿ves', 'Up to 800 students'), T('Tout ├ëcole, plus :', 'Everything in School, plus:'),
      T('Suivi de la scolarit├®', 'Tuition tracking'), T('Support prioritaire', 'Priority support')] },
  { key: 'network', name: T('R├®seau', 'Network'), limit: null, monthly: null,
    features: [T('Plusieurs sites / plus de 800 ├®l├¿ves', 'Multiple sites / 800+ students'), T('Accompagnement d├®di├®', 'Dedicated onboarding'), T('Sur devis', 'Custom quote')] },
];

/* ==========================================================================
   Session existante (code ├®tablissement) ÔÇö logique inchang├®e depuis l'origine.
   ========================================================================== */
applyI18n();
document.addEventListener('langchange', () => { applyI18n(); renderPlans(); });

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
        ? T("Code introuvable. V├®rifiez aupr├¿s de votre ├®tablissement.", 'Code not found. Please check with your school.')
        : err.message;
    }
  });
}

api('/auth/me', { noRedirect: true }).then((r) => {
  if (r.user) {
    $('#continue').classList.remove('hidden');
    $('#continue-link').href = r.user.role === 'superadmin' ? '/platform.html' : '/app.html';
  }
}).catch(() => {});

/* ==========================================================================
   Menu mobile (burger)
   ========================================================================== */
const menuBtn = $('#menu-toggle');
const navMenu = $('#nav-menu');
if (menuBtn && navMenu) {
  menuBtn.addEventListener('click', () => {
    const open = navMenu.classList.toggle('open');
    menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
  // Referme le menu apr├¿s un clic sur un lien (ancre de la page)
  $$('a', navMenu).forEach((a) => a.addEventListener('click', () => navMenu.classList.remove('open')));
}

/* ==========================================================================
   Liens WhatsApp (nav, hero, CTA final, bouton flottant) ÔÇö un seul endroit ├á modifier.
   ========================================================================== */
const waLink = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(WHATSAPP_MESSAGE)}`;
['#wa-nav', '#wa-hero', '#wa-final', '#wa-float'].forEach((sel) => { const el = $(sel); if (el) el.href = waLink; });

/* ==========================================================================
   Calculateur : temps gagn├® estim├® (indicatif, hypoth├¿se affich├®e ├á l'├®cran)
   ========================================================================== */
const MIN_PER_STUDENT_PER_TERM = 4; // ÔÜá´©Å hypoth├¿se ; voir la note affich├®e sous le curseur
const calcInput = $('#calc-students');
if (calcInput) {
  const update = () => {
    const n = parseInt(calcInput.value, 10);
    $('#calc-students-val').textContent = n;
    const hours = Math.round((n * MIN_PER_STUDENT_PER_TERM) / 60);
    $('#calc-hours').textContent = hours;
  };
  calcInput.addEventListener('input', update);
  update();
}

/* ==========================================================================
   Tarifs : rendu ├á partir de la liste PLANS, avec bascule mensuel / annuel.
   ========================================================================== */
let annual = false;
function priceLine(p) {
  if (p.monthly === null) return h`<div class="price">${T('Sur devis', 'Custom')}</div>`;
  const amount = annual ? p.monthly * 10 : p.monthly; // 2 mois offerts ├á l'ann├®e
  const fcfa = new Intl.NumberFormat('fr-FR').format(amount);
  return h`<div class="price">${fcfa} F<small> / ${annual ? T('an', 'year') : T('mois', 'month')}</small></div>`;
}
function renderPlans() {
  const box = $('#lp-plans');
  if (!box) return;
  setHtml(box, h`${PLANS.map((p) => h`
    <div class="lp-plan card ${p.featured ? 'feat' : ''}">
      ${p.featured ? h`<span class="tag">${T('Populaire', 'Popular')}</span>` : ''}
      <h3>${p.name}</h3>
      ${priceLine(p)}
      <div class="cap">${p.limit ? T(`Jusqu'├á ${p.limit} ├®l├¿ves`, `Up to ${p.limit} students`) : ''}</div>
      <ul>${p.features.map((f) => h`<li>${f}</li>`)}</ul>
      <a class="btn ${p.featured ? 'btn-primary' : ''}" href="${waLink}" target="_blank" rel="noopener">${T('Choisir', 'Choose')} ${p.name}</a>
    </div>`)}`);
}
const bMonthly = $('#bill-monthly'), bAnnual = $('#bill-annual');
if (bMonthly && bAnnual) {
  bMonthly.addEventListener('click', () => { annual = false; bMonthly.classList.add('on'); bAnnual.classList.remove('on'); renderPlans(); });
  bAnnual.addEventListener('click', () => { annual = true; bAnnual.classList.add('on'); bMonthly.classList.remove('on'); renderPlans(); });
}
renderPlans();

/* ==========================================================================
   FAQ : accord├®on simple (un clic ouvre/ferme, sans rien casser au clavier)
   ========================================================================== */
$$('.lp-faq-item').forEach((item) => {
  const btn = $('.lp-faq-q', item);
  btn.addEventListener('click', () => item.classList.toggle('open'));
});

/* Ann├®e du copyright, sans y penser chaque janvier */
const yearEl = $('#year');
if (yearEl) yearEl.textContent = new Date().getFullYear();
