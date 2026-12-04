import { FONTS } from '../../core/data.js';
import { updateState } from '../../core/state.js';

export function initTypography() {
  document.getElementById('font-deck')?.addEventListener('click', (event) => {
    const button = event.target.closest('[data-font]');
    if (button && FONTS[button.dataset.font]) updateState({ fontId: button.dataset.font });
  });
  document.getElementById('preview-text')?.addEventListener('input', (event) => updateState({ previewText: event.target.value }));
  document.getElementById('font-size')?.addEventListener('input', (event) => updateState({ fontSize: Number(event.target.value) }));
  document.getElementById('font-weight')?.addEventListener('input', (event) => updateState({ fontWeight: Number(event.target.value) }));
}

export function syncTypographyUI(state) {
  document.querySelectorAll('[data-font]').forEach((button) => {
    const active = button.dataset.font === state.fontId;
    button.classList.toggle('chosen', active);
    button.setAttribute('aria-pressed', String(active));
  });
  const text = document.getElementById('preview-text');
  if (text && text.value !== state.previewText) text.value = state.previewText;
  const size = document.getElementById('font-size');
  const weight = document.getElementById('font-weight');
  if (size) size.value = state.fontSize;
  if (weight) weight.value = state.fontWeight;
  document.getElementById('font-size-output').textContent = `${state.fontSize} px`;
  document.getElementById('font-weight-output').textContent = String(state.fontWeight);
  const preview = document.getElementById('type-live-preview');
  preview.textContent = state.previewText || 'Ваш текст появится здесь';
  preview.style.fontFamily = FONTS[state.fontId]?.stack || FONTS.oswald.stack;
  preview.style.fontSize = `${state.fontSize}px`;
  preview.style.fontWeight = state.fontWeight;
}
