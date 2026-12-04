import { renderPoster } from './poster.js';
import { renderSocialCard } from './social-card.js';
import { initCompositionPicker, syncCompositionUI } from './compositions.js';
import { renderFinalBrandbook } from './final-brandbook.js';
import { updateState } from '../../core/state.js';

export function initLayouts() {
  initCompositionPicker((layoutId) => {
    if (layoutId === 'classic' || layoutId === 'experimental') updateState({ layoutId });
  });
}

export function renderLayouts(state) {
  document.getElementById('poster-preview').innerHTML = renderPoster(state);
  document.getElementById('social-preview').innerHTML = renderSocialCard(state);
  syncCompositionUI(state.layoutId);
  renderFinalBrandbook(state);
}
