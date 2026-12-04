import { getState, subscribe, updateState, resetState } from './state.js';
import { initPersistence } from './storage.js';
import { initNavigation } from './navigation.js';
import { PALETTES, FONTS, ACCENT_NAMES } from './data.js';
import { initBrief } from '../modules/brief/brief.js';
import { initLogoPicker, renderLogo } from '../modules/brief/logo.js';
import { initCube } from '../modules/brief/cube.js';
import { initColors, syncPaletteUI } from '../modules/identity/colors.js';
import { initRoulette, syncRouletteUI } from '../modules/identity/roulette.js';
import { initTypography, syncTypographyUI } from '../modules/identity/typography.js';
import { initLayouts, renderLayouts } from '../modules/layouts/layouts.js';
import { initPrint } from '../modules/layouts/print.js';

const byId = (id) => document.getElementById(id);
let toastTimer;

function showToast(message) {
  const toast = byId('toast');
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add('visible');
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove('visible'), 2800);
}

function render(state) {
  const root = document.documentElement;
  root.style.setProperty('--brand-bg', state.colors.bg);
  root.style.setProperty('--brand-text', state.colors.text);
  root.style.setProperty('--brand-accent', state.colors.accent);
  root.style.setProperty('--brand-font', FONTS[state.fontId]?.stack || FONTS.oswald.stack);
  root.style.setProperty('--brand-weight', state.fontWeight);

  const previewMap = {
    'brand-name': state.name,
    'brand-slogan': state.slogan,
    'brand-audience': state.audience,
    'brand-goal': state.goal,
    'brand-character': state.character
  };
  Object.entries(previewMap).forEach(([id, value]) => {
    const input = byId(id);
    if (input && input.value !== value) input.value = value;
  });

  byId('passport-name').textContent = state.name || 'Название клуба';
  byId('passport-slogan').textContent = state.slogan || 'Ваш слоган';
  byId('passport-audience').textContent = state.audience;
  byId('passport-character').textContent = state.character;
  renderLogo(state.logoId, byId('passport-logo'), 'passport-logo-svg');
  renderLogo(state.logoId, byId('logo-showcase'), 'showcase-logo-svg');
  document.querySelectorAll('[data-logo]').forEach((button) => {
    const active = button.dataset.logo === state.logoId;
    button.classList.toggle('selected', active);
    button.setAttribute('aria-pressed', String(active));
  });
  document.querySelectorAll('[data-logo-art]').forEach((node) => {
    renderLogo(node.dataset.logoArt, node, 'logo-option-svg');
  });

  syncPaletteUI(state);
  syncRouletteUI(state);
  syncTypographyUI(state);
  renderLayouts(state);
  byId('move-counter').textContent = `ХОДОВ: ${state.moves}`;
}

function randomStyle() {
  const palettes = Object.keys(PALETTES);
  const fonts = Object.keys(FONTS);
  const logos = ['dice', 'chip', 'orbit'];
  const pick = (items) => items[Math.floor(Math.random() * items.length)];
  const paletteId = pick(palettes);
  updateState({ paletteId, accentName: ACCENT_NAMES[paletteId], colors: { ...PALETTES[paletteId].colors }, fontId: pick(fonts), logoId: pick(logos), layoutId: Math.random() > .5 ? 'classic' : 'experimental' });
  showToast('Случайная партия собрана. Ваш бренд обновлён.');
}

function initGlobalControls() {
  byId('reset-button')?.addEventListener('click', () => {
    resetState();
    showToast('Демонстрационная версия восстановлена.');
  });
  byId('random-style-button')?.addEventListener('click', randomStyle);
  document.addEventListener('brandbook:move-toast', (event) => showToast(event.detail));
  window.addEventListener('brandbook:storage-warning', () => showToast('Не удалось сохранить данные. Сайт продолжает работать в этой сессии.'));
  window.addEventListener('brandbook:draft-reset', () => showToast('Черновик повреждён. Загружены демонстрационные настройки.'));
}

initGlobalControls();
initPersistence();
initNavigation();
initBrief();
initLogoPicker((logoId) => updateState({ logoId }));
initCube();
initColors();
initRoulette();
initTypography();
initLayouts();
initPrint();
subscribe(render);
render(getState());
