/*
 * 360 Five Group site: routing only.
 * Page content lives in index.html, inside <template id="page-…"> blocks.
 * To change what a page looks like or says, edit index.html / styles.css, not this file.
 *
 * ROUTES maps every URL hash to a page template, an optional section to scroll to,
 * and the browser tab title. Old URLs from earlier versions are kept here as
 * redirects so shared links keep working. Unknown hashes fall back to Home.
 */
const ROUTES = {
  // Pages
  home:     { page: 'home',     title: 'Home' },
  services: { page: 'services', title: 'Services' },
  team:     { page: 'team',     title: 'Our Team' },
  contact:  { page: 'contact',  title: 'Contact Us' },

  // Sections (links in the menu and footer)
  about:                   { page: 'home',     section: '#about',                     title: 'About Us' },
  'market-entry':          { page: 'services', section: '#svc-market-entry',          title: 'Services' },
  'investment-advisory':   { page: 'services', section: '#svc-investment-advisory',   title: 'Services' },
  'gateway-to-asean':      { page: 'services', section: '#svc-gateway-to-asean',      title: 'Services' },
  'gateway-to-india':      { page: 'services', section: '#svc-gateway-to-india',      title: 'Services' },
  compliance:              { page: 'services', section: '#svc-compliance',            title: 'Services' },
  'cfo-advisory':          { page: 'services', section: '#svc-cfo-advisory',          title: 'Services' },
  'management-consulting': { page: 'services', section: '#svc-management-consulting', title: 'Services' },

  // Redirects for pages removed in earlier versions
  presence:            { redirect: 'home', section: '#regional-stage' },
  'regional-presence': { redirect: 'home', section: '#regional-stage' },
  privacy:             { redirect: 'home' }, // add a page + route when the Privacy Policy exists
  terms:               { redirect: 'home' }, // add a page + route when the Terms exist
};
const DEFAULT_ROUTE = 'home';
const SITE_NAME = '360 Five Group';

const main = document.querySelector('main');
const nav = document.querySelector('nav');
const toggle = document.querySelector('.mobile');
const serviceMenu = document.querySelector('.menu');
let revealObserver;

function bindCountrySelector() {
  const details = main.querySelector('#country-info');
  main.querySelectorAll('[data-country]').forEach((button) => {
    button.addEventListener('click', () => {
      main.querySelectorAll('[data-country]').forEach((item) => item.setAttribute('aria-pressed', String(item === button)));
      if (!details) return;
      details.hidden = false;
      details.textContent = button.dataset.address || '';
    });
  });
}

function updateCurrentNavigation(key, page) {
  // Highlight the exact link if the menu has one, otherwise the page it belongs to.
  if (!nav.querySelector(`a[href="#${key}"]`)) key = page;
  nav.querySelectorAll('a[href^="#"]').forEach((link) => {
    if (link.getAttribute('href') === `#${key}`) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
  const summary = serviceMenu.querySelector('summary');
  if (page === 'services') summary.setAttribute('aria-current', 'page');
  else summary.removeAttribute('aria-current');
}

function observeSections() {
  if (revealObserver) revealObserver.disconnect();
  if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  document.body.classList.add('has-motion');
  revealObserver = new IntersectionObserver((entries) => entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add('is-visible');
      revealObserver.unobserve(entry.target);
    }
  }), { threshold: 0.04, rootMargin: '0px' });
  main.querySelectorAll('.section').forEach((section) => {
    section.classList.add('reveal');
    revealObserver.observe(section);
  });
}

function closeMobileMenu() {
  nav.classList.remove('open');
  toggle.setAttribute('aria-expanded', 'false');
  toggle.setAttribute('aria-label', 'Open menu');
}

function resolveRoute() {
  const requested = location.hash.slice(1) || DEFAULT_ROUTE;
  let key = Object.hasOwn(ROUTES, requested) ? requested : DEFAULT_ROUTE;
  let route = ROUTES[key];
  if (route.redirect) {
    // Old URL: show the new page and rewrite the address bar without adding history.
    const section = route.section;
    key = route.redirect;
    route = { ...ROUTES[key], section };
    history.replaceState(null, '', `#${key}`);
  } else if (key !== requested && location.hash) {
    history.replaceState(null, '', `#${key}`);
  }
  return { key, route };
}

function render() {
  const { key, route } = resolveRoute();
  const template = document.getElementById(`page-${route.page}`);
  main.dataset.page = route.page;
  main.replaceChildren(template.content.cloneNode(true));
  document.title = `${SITE_NAME} | ${route.title}`;
  updateCurrentNavigation(key, route.page);
  closeMobileMenu();
  serviceMenu.open = false;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const target = route.section ? main.querySelector(route.section) : null;
  if (target) target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });
  else window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
  bindCountrySelector();
  observeSections();
}

toggle.addEventListener('click', () => {
  const open = nav.classList.toggle('open');
  toggle.setAttribute('aria-expanded', String(open));
  toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    const focused = document.activeElement;
    const focusTarget = nav.classList.contains('open') && nav.contains(focused)
      ? toggle
      : serviceMenu.open && serviceMenu.contains(focused)
        ? serviceMenu.querySelector('summary')
        : null;
    serviceMenu.open = false;
    closeMobileMenu();
    focusTarget?.focus({ preventScroll: true });
  }
});
nav.addEventListener('click', (event) => { if (event.target.closest('a')) closeMobileMenu(); });
document.querySelector('.skip').addEventListener('click', (event) => {
  event.preventDefault();
  serviceMenu.open = false;
  closeMobileMenu();
  main.focus({ preventScroll: true });
  main.scrollIntoView();
});
// Footer back-to-top: jump straight to the top (no smooth scroll) and move focus to the header logo.
document.querySelector('[data-back-to-top]')?.addEventListener('click', () => {
  window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  document.querySelector('.site-header .logo')?.focus({ preventScroll: true });
});
document.querySelectorAll('[data-year]').forEach((node) => { node.textContent = String(new Date().getFullYear()); });
window.addEventListener('hashchange', render);
render();
