import { FONTS } from '../../core/data.js';
import { logoSVG } from '../brief/logo.js';

export function renderSocialCard(brand) {
  const logo = logoSVG(brand.logoId, 'social-logo-svg');
  const font = FONTS[brand.fontId]?.stack || FONTS.oswald.stack;
  const exp = brand.layoutId === 'experimental' ? ' layout-experimental' : '';
  return `<article class="social-art${exp}" style="--mock-bg:${brand.colors.bg};--mock-text:${brand.colors.text};--mock-accent:${brand.colors.accent};--mock-font:${font};--mock-size:${brand.fontSize}px;--mock-weight:${brand.fontWeight}">
    <div class="social-orbit social-orbit-a"></div><div class="social-orbit social-orbit-b"></div>
    <div class="social-topline"><span>THE SIXTH SIDE</span><span>PRIVATE / 006</span></div>
    <div class="social-center"><div class="social-emblem">${logo}</div><span class="social-label">YOUR TABLE IS WAITING</span><h3>${escapeHTML(brand.name || 'Название клуба')}</h3><p>${escapeHTML(brand.slogan || 'Ваш слоган')}</p></div>
    <div class="social-bottom"><span>BOARD GAME CLUB</span><span>✦ &nbsp; PLAY THE NIGHT</span></div>
  </article>`;
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
}
