import { FONTS, PALETTES } from '../../core/data.js';
import { logoSVG } from '../brief/logo.js';
import { renderPoster } from './poster.js';
import { renderSocialCard } from './social-card.js';

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
}

export function renderFinalBrandbook(brand) {
  document.getElementById('final-logo').innerHTML = logoSVG(brand.logoId, 'final-emblem-svg');
  document.getElementById('final-logo-small').innerHTML = logoSVG(brand.logoId, 'final-emblem-svg');
  document.getElementById('final-name').textContent = (brand.name || 'Название клуба').toLocaleUpperCase('ru-RU');
  document.getElementById('final-slogan').textContent = (brand.slogan || 'Ваш слоган').toLocaleUpperCase('ru-RU');
  document.getElementById('final-goal').textContent = brand.goal;
  document.getElementById('final-audience').textContent = brand.audience;
  document.getElementById('final-character').textContent = brand.character;
  document.getElementById('final-swatches').innerHTML = ['bg', 'text', 'accent'].map((key) => `<div class="final-swatch"><i style="background:${brand.colors[key]}"></i><span>${key === 'bg' ? 'ФОН' : key === 'text' ? 'ТЕКСТ' : 'АКЦЕНТ'}</span><code>${brand.colors[key].toUpperCase()}</code></div>`).join('');
  document.getElementById('final-palette-name').textContent = PALETTES[brand.paletteId]?.name || 'Авторская палитра';
  document.getElementById('final-font-name').textContent = FONTS[brand.fontId]?.name || 'Oswald';
  const sample = document.getElementById('final-type-sample');
  sample.textContent = brand.previewText || 'Ваш текст для предпросмотра';
  sample.style.fontFamily = FONTS[brand.fontId]?.stack || FONTS.oswald.stack;
  sample.style.fontSize = `${Math.max(28, Math.min(brand.fontSize, 64))}px`;
  sample.style.fontWeight = brand.fontWeight;
  document.getElementById('final-font-size').textContent = `${brand.fontSize} PX`;
  document.getElementById('final-font-weight').textContent = String(brand.fontWeight);
  document.getElementById('final-poster').innerHTML = renderPoster(brand);
  document.getElementById('final-social').innerHTML = renderSocialCard(brand);
  document.getElementById('final-layout-name').textContent = brand.layoutId === 'classic' ? 'Классическая' : 'Экспериментальная';
}
