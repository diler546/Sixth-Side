import { CUBE_SECTIONS } from './data.js';

let activeSection = 'home';
const nav = document.getElementById('section-nav');
const pages = [...document.querySelectorAll('.page-section')];

export function getActiveSection() { return activeSection; }

export function navigateTo(sectionId, { fromCube = false } = {}) {
  const target = document.getElementById(sectionId);
  if (!target || !target.classList.contains('page-section')) return false;
  activeSection = sectionId;
  pages.forEach((page) => {
    const active = page.id === sectionId;
    page.hidden = !active;
    page.classList.toggle('is-active', active);
  });
  nav?.querySelectorAll('[data-target]').forEach((button) => {
    const active = button.dataset.target === sectionId;
    button.classList.toggle('active', active);
    if (active) button.setAttribute('aria-current', 'page');
    else button.removeAttribute('aria-current');
  });
  document.querySelectorAll('[data-next]').forEach((button) => {
    button.disabled = false;
  });
  if (fromCube && CUBE_SECTIONS.includes(sectionId)) {
    document.dispatchEvent(new CustomEvent('brandbook:cube-target', { detail: CUBE_SECTIONS.indexOf(sectionId) }));
  }
  document.getElementById('main-content')?.focus({ preventScroll: true });
  window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  return true;
}

export function initNavigation() {
  nav?.addEventListener('click', (event) => {
    const button = event.target.closest('[data-target]');
    if (button) navigateTo(button.dataset.target);
  });
  document.addEventListener('click', (event) => {
    const next = event.target.closest('[data-next]');
    if (next) navigateTo(next.dataset.next);
  });
  document.querySelector('.wordmark')?.addEventListener('click', (event) => {
    event.preventDefault();
    navigateTo('home');
  });
}
