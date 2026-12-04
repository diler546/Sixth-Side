import { FONTS } from '../../core/data.js';
import { logoSVG } from '../brief/logo.js';

export function renderPoster(brand) {
  const logo = logoSVG(brand.logoId, 'poster-logo-svg');
  const font = FONTS[brand.fontId]?.stack || FONTS.oswald.stack;
  const exp = brand.layoutId === 'experimental' ? ' layout-experimental' : '';
  return `<article class="poster-art${exp}" style="--mock-bg:${brand.colors.bg};--mock-text:${brand.colors.text};--mock-accent:${brand.colors.accent};--mock-font:${font};--mock-size:${brand.fontSize}px;--mock-weight:${brand.fontWeight}">
    <div class="poster-topline"><span>PRIVATE BOARD GAME CLUB</span><span>№ 006 / EST. MMXXVI</span></div>
    <div class="poster-decoration poster-decoration-one"></div><div class="poster-decoration poster-decoration-two"></div>
    <div class="poster-content"><div class="poster-emblem">${logo}</div><div class="poster-overline">THE SIXTH SIDE PRESENTS</div><h3 class="poster-name">${escapeHTML(brand.name || 'Название клуба')}</h3><p class="poster-slogan">${escapeHTML(brand.slogan || 'Ваш слоган')}</p><span class="poster-divider"></span><p class="poster-secondary">Каждый вечер — новая партия.</p></div>
    <div class="poster-footer"><span>YOUR MOVE. YOUR RULES.</span><span>♜ &nbsp; SIX SIDES / ONE TABLE</span></div>
  </article>`;
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
}
