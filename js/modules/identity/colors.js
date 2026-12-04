import { PALETTES, ACCENT_NAMES } from '../../core/data.js';
import { getState, updateState } from '../../core/state.js';

const COLOR_FIELDS = ['bg', 'text', 'accent'];

function luminance(hex) {
  const rgb = [1, 3, 5].map((index) => parseInt(hex.slice(index, index + 2), 16) / 255);
  const linear = rgb.map((value) => value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4);
  return linear[0] * 0.2126 + linear[1] * 0.7152 + linear[2] * 0.0722;
}

function contrastRatio(a, b) {
  const first = luminance(a);
  const second = luminance(b);
  return (Math.max(first, second) + 0.05) / (Math.min(first, second) + 0.05);
}

function syncColorControls(colors) {
  COLOR_FIELDS.forEach((key) => {
    const input = document.getElementById(`custom-${key}`);
    const hex = document.getElementById(`custom-${key}-hex`);
    if (input && input.value.toUpperCase() !== colors[key].toUpperCase()) input.value = colors[key];
    if (hex) hex.textContent = colors[key].toUpperCase();
  });
}

export function initColors() {
  const list = document.getElementById('palette-list');
  list?.addEventListener('click', (event) => {
    const button = event.target.closest('[data-palette]');
    const palette = button && PALETTES[button.dataset.palette];
    if (!palette) return;
    updateState({ paletteId: palette.id, accentName: ACCENT_NAMES[palette.id], colors: { ...palette.colors } });
  });

  COLOR_FIELDS.forEach((key) => {
    document.getElementById(`custom-${key}`)?.addEventListener('input', (event) => {
      const next = { ...getState().colors };
      next[key] = event.target.value.toUpperCase();
      updateState({ paletteId: 'custom', ...(key === 'accent' ? { accentName: 'Авторский цвет' } : {}), colors: next });
    });
  });
}

export function syncPaletteUI(state) {
  const list = document.getElementById('palette-list');
  list?.querySelectorAll('[data-palette]').forEach((button) => {
    const active = button.dataset.palette === state.paletteId;
    button.classList.toggle('selected', active);
    button.setAttribute('aria-pressed', String(active));
  });
  syncColorControls(state.colors);
  document.documentElement.dataset.brandColors = JSON.stringify(state.colors);
  const warning = document.getElementById('contrast-warning');
  if (warning) {
    const lowTextContrast = contrastRatio(state.colors.bg, state.colors.text) < 4.5;
    const lowAccentContrast = contrastRatio(state.colors.bg, state.colors.accent) < 3;
    warning.hidden = !(lowTextContrast || lowAccentContrast);
    warning.textContent = lowTextContrast
      ? 'Контраст основного текста ниже рекомендуемого. Выберите более светлый или тёмный цвет текста.'
      : 'Контраст акцентного цвета низкий. Используйте его для крупных деталей, а не для мелкого текста.';
  }
}
