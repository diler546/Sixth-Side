export function initCompositionPicker(onPick) {
  document.querySelectorAll('[data-layout]').forEach((button) => {
    button.addEventListener('click', () => onPick(button.dataset.layout));
  });
}

export function syncCompositionUI(layoutId) {
  document.querySelectorAll('[data-layout]').forEach((button) => {
    const active = button.dataset.layout === layoutId;
    button.classList.toggle('active', active);
    button.setAttribute('aria-pressed', String(active));
  });
}
