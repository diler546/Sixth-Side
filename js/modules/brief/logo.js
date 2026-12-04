const MARKUP = {
  dice: `<svg viewBox="0 0 120 120" role="img" aria-label="Шестигранник с шестью точками"><path d="M60 7 105 33v54L60 113 15 87V33Z" fill="none" stroke="currentColor" stroke-width="3"/><path d="M60 7v106M15 33l90 54M105 33 15 87" fill="none" stroke="currentColor" stroke-opacity=".2" stroke-width="1"/><g fill="currentColor"><circle cx="39" cy="43" r="4.6"/><circle cx="81" cy="43" r="4.6"/><circle cx="39" cy="77" r="4.6"/><circle cx="81" cy="77" r="4.6"/><circle cx="60" cy="60" r="4.6"/><circle cx="60" cy="25" r="4.6"/></g></svg>`,
  chip: `<svg viewBox="0 0 120 120" role="img" aria-label="Круглая игровая фишка"><circle cx="60" cy="60" r="49" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="60" cy="60" r="39" fill="none" stroke="currentColor" stroke-width="1.5" stroke-dasharray="3 4"/><circle cx="60" cy="60" r="22" fill="none" stroke="currentColor" stroke-width="2"/><path d="M60 28v13m0 38v13M28 60h13m38 0h13M37 37l9 9m28 28 9 9m0-46-9 9M46 74l-9 9" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><circle cx="60" cy="60" r="5" fill="currentColor"/></svg>`,
  orbit: `<svg viewBox="0 0 120 120" role="img" aria-label="Геометрический знак из шести элементов"><g fill="none" stroke="currentColor" stroke-width="2.5"><path d="M60 13 91 31v36L60 85 29 67V31Z"/><path d="M60 13v36m31-18L60 49 29 31m62 36L60 49 29 67m31 18V49" opacity=".55"/></g><g fill="currentColor"><circle cx="60" cy="13" r="6"/><circle cx="91" cy="31" r="6"/><circle cx="91" cy="67" r="6"/><circle cx="60" cy="85" r="6"/><circle cx="29" cy="67" r="6"/><circle cx="29" cy="31" r="6"/></g></svg>`
};

export function logoSVG(id = 'dice', className = '') {
  const safeId = Object.hasOwn(MARKUP, id) ? id : 'dice';
  return MARKUP[safeId].replace('<svg ', `<svg class="${className}" `);
}

export function renderLogo(id, target, className = '') {
  if (target) target.innerHTML = logoSVG(id, className);
}

export function initLogoPicker(onPick) {
  document.getElementById('logo-options')?.addEventListener('click', (event) => {
    const button = event.target.closest('[data-logo]');
    if (!button) return;
    onPick(button.dataset.logo);
  });
}
