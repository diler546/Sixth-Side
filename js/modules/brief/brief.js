import { updateState } from '../../core/state.js';

const FIELD_MAP = {
  'brand-name': 'name',
  'brand-slogan': 'slogan',
  'brand-audience': 'audience',
  'brand-goal': 'goal',
  'brand-character': 'character'
};

function validateRequired(id, errorId, message) {
  const input = document.getElementById(id);
  const error = document.getElementById(errorId);
  const invalid = !input.value.trim();
  input.setAttribute('aria-invalid', String(invalid));
  error.textContent = invalid ? message : '';
  return !invalid;
}

export function initBrief() {
  const form = document.getElementById('passport-form');
  form?.addEventListener('input', (event) => {
    const key = FIELD_MAP[event.target.id];
    if (!key) return;
    if (key === 'name') validateRequired('brand-name', 'name-error', 'Введите название клуба.');
    if (key === 'slogan') validateRequired('brand-slogan', 'slogan-error', 'Добавьте слоган — это обязательное поле.');
    updateState({ [key]: event.target.value });
  });
  form?.addEventListener('submit', (event) => {
    event.preventDefault();
    const validName = validateRequired('brand-name', 'name-error', 'Введите название клуба.');
    const validSlogan = validateRequired('brand-slogan', 'slogan-error', 'Добавьте слоган — это обязательное поле.');
    if (!validName) document.getElementById('brand-name').focus();
    else if (!validSlogan) document.getElementById('brand-slogan').focus();
  });
}
