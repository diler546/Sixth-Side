import { ROULETTE_COLORS } from '../../core/data.js';
import { getState, updateState } from '../../core/state.js';

const STEP = 360 / ROULETTE_COLORS.length;
const AUTO_SPIN_TURNS = 5;
const SETTLE_MS = 480;
const SPIN_MS = 3600;

const ring = document.getElementById('roulette-ring');
const chambers = document.getElementById('roulette-chambers');
const spinButton = document.getElementById('spin-roulette-button');

let rotation = 0;
let spinning = false;
let dragging = null;
let selectedChamber = null;
let activeTransitionCleanup = null;

const mod = (value, divisor) => ((value % divisor) + divisor) % divisor;
const reducedMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

function renderChambers() {
  if (!chambers) return;
  // Chamber clicks intentionally do not select a color. Selection is derived only
  // from the chamber that ends up under the fixed pointer.
  chambers.innerHTML = ROULETTE_COLORS.map((item, index) => `
    <span class="roulette-chamber" data-chamber="${index}" aria-hidden="true" style="--chamber-color:${item.hex};--chamber-angle:${index * STEP}deg">
      <span>${String(index + 1).padStart(2, '0')}</span>
    </span>`).join('');
}

function setRotation(angle) {
  rotation = angle;
  ring?.style.setProperty('--roulette-angle', `${angle}deg`);
}

// CSS positive rotation is clockwise. Chamber 0 starts under the pointer at 12 o'clock.
function indexUnderPointer(angle) {
  return mod(Math.round(-angle / STEP), ROULETTE_COLORS.length);
}

function pointerAngle(event) {
  const rect = ring.getBoundingClientRect();
  const dx = event.clientX - (rect.left + rect.width / 2);
  const dy = event.clientY - (rect.top + rect.height / 2);
  return mod((Math.atan2(dy, dx) * 180 / Math.PI) + 90, 360);
}

function signedAngleDelta(next, previous) {
  return mod(next - previous + 180, 360) - 180;
}

function applyColorFromPointer() {
  const index = indexUnderPointer(rotation);
  const item = ROULETTE_COLORS[index];
  if (!item) return;

  // Set the visual selection before updateState synchronously refreshes the UI.
  selectedChamber = index;
  updateState({
    paletteId: 'custom',
    accentName: item.name,
    colors: { ...getState().colors, accent: item.hex }
  });
  document.dispatchEvent(new CustomEvent('brandbook:move-toast', {
    detail: `Выбран цвет «${item.name}» — ${item.hex}.`
  }));
}

function alignToMatchingColor(state) {
  if (spinning) return -1;
  const accent = state.colors.accent.toUpperCase();
  const matchingIndex = ROULETTE_COLORS.findIndex((item) => item.hex.toUpperCase() === accent);

  if (matchingIndex < 0) {
    selectedChamber = null;
    return -1;
  }

  selectedChamber = matchingIndex;
  if (!spinning && !dragging && !activeTransitionCleanup) {
    const desiredModulo = mod(-matchingIndex * STEP, 360);
    const currentModulo = mod(rotation, 360);
    const delta = signedAngleDelta(desiredModulo, currentModulo);
    if (Math.abs(delta) > 0.001) setRotation(rotation + delta);
  }
  return matchingIndex;
}

export function syncRouletteUI(state = getState()) {
  if (!ring || !chambers) return;
  const matchingIndex = alignToMatchingColor(state);
  const activeIndex = matchingIndex >= 0 ? matchingIndex : null;

  chambers.querySelectorAll('[data-chamber]').forEach((chamber) => {
    const active = Number(chamber.dataset.chamber) === activeIndex;
    chamber.classList.toggle('is-picked', active);
  });

  if (activeIndex !== null) ring.setAttribute('aria-valuenow', String(activeIndex));
  else ring.setAttribute('aria-valuenow', String(indexUnderPointer(rotation)));

  const activeItem = activeIndex === null ? null : ROULETTE_COLORS[activeIndex];
  ring.setAttribute('aria-valuetext', activeItem?.name || state.accentName || 'Текущий акцент');
  const name = document.getElementById('roulette-color-name');
  const hex = document.getElementById('roulette-color-hex');
  const swatch = document.getElementById('roulette-color-swatch');
  if (name) name.textContent = activeItem?.name || state.accentName || 'Авторский цвет';
  if (hex) hex.textContent = state.colors.accent.toUpperCase();
  if (swatch) swatch.style.background = state.colors.accent;
}

function clearTransition() {
  if (activeTransitionCleanup) {
    activeTransitionCleanup();
    activeTransitionCleanup = null;
  }
}

function animateTo(targetAngle, duration, onComplete, mode = 'settling') {
  clearTransition();
  if (!ring) return;

  const previousAngle = rotation;
  ring.classList.remove('is-dragging', 'is-spinning', 'is-settling');
  if (mode === 'spinning') ring.classList.add('is-spinning');
  else ring.classList.add('is-settling');

  let finished = false;
  const finish = () => {
    if (finished) return;
    finished = true;
    clearTimeout(fallbackTimer);
    ring.removeEventListener('transitionend', onTransitionEnd);
    if (activeTransitionCleanup === cleanup) activeTransitionCleanup = null;
    ring.classList.remove('is-settling', 'is-spinning');
    setRotation(targetAngle);
    onComplete?.();
  };
  const onTransitionEnd = (event) => {
    if (event.target === ring && event.propertyName === 'transform') finish();
  };
  const fallbackTimer = window.setTimeout(finish, duration + 180);
  const cleanup = () => {
    clearTimeout(fallbackTimer);
    ring.removeEventListener('transitionend', onTransitionEnd);
  };
  activeTransitionCleanup = cleanup;
  ring.addEventListener('transitionend', onTransitionEnd);
  setRotation(targetAngle);

  if (reducedMotion() || Math.abs(targetAngle - previousAngle) < 0.001) finish();
}

function finishManualTurn() {
  const target = Math.round(rotation / STEP) * STEP;
  animateTo(target, SETTLE_MS, () => {
    setRotation(target);
    applyColorFromPointer();
  });
}

function beginDrag(event) {
  if (!ring || spinning || dragging || activeTransitionCleanup) return;
  if (event.pointerType === 'mouse' && event.button !== 0) return;

  event.preventDefault();
  dragging = {
    pointerId: event.pointerId,
    lastPointerAngle: pointerAngle(event),
    totalTravel: 0
  };
  ring.classList.remove('is-settling');
  ring.classList.add('is-dragging');
  ring.setAttribute('aria-grabbed', 'true');
  try { ring.setPointerCapture(event.pointerId); } catch { /* Pointer capture may be unavailable in older browsers. */ }
}

function moveDrag(event) {
  if (!dragging || event.pointerId !== dragging.pointerId || spinning) return;
  const current = pointerAngle(event);
  const delta = signedAngleDelta(current, dragging.lastPointerAngle);
  dragging.lastPointerAngle = current;
  dragging.totalTravel += Math.abs(delta);
  setRotation(rotation + delta);
}

function endDrag(event) {
  if (!dragging || event.pointerId !== dragging.pointerId) return;
  const moved = dragging.totalTravel >= 2.5;
  const pointerId = dragging.pointerId;
  dragging = null;
  ring.classList.remove('is-dragging');
  ring.removeAttribute('aria-grabbed');
  try {
    if (ring.hasPointerCapture(pointerId)) ring.releasePointerCapture(pointerId);
  } catch { /* Capture may already have been released by the browser. */ }

  // A press/release without an actual rotational gesture is not a selection.
  if (moved) finishManualTurn();
}

function startAutomaticSpin() {
  if (!ring || spinning || dragging || activeTransitionCleanup) return;
  spinning = true;
  selectedChamber = null;
  chambers.querySelectorAll('[data-chamber]').forEach((chamber) => chamber.classList.remove('is-picked'));
  spinButton?.setAttribute('aria-busy', 'true');
  if (spinButton) spinButton.disabled = true;
  ring.setAttribute('aria-disabled', 'true');

  const targetIndex = Math.floor(Math.random() * ROULETTE_COLORS.length);
  const targetModulo = mod(-targetIndex * STEP, 360);
  const currentModulo = mod(rotation, 360);
  const direction = Math.random() < 0.5 ? 1 : -1;
  const distanceToTarget = direction > 0
    ? mod(targetModulo - currentModulo, 360)
    : mod(currentModulo - targetModulo, 360);
  const targetAngle = rotation + direction * (AUTO_SPIN_TURNS * 360 + distanceToTarget);

  animateTo(targetAngle, SPIN_MS, () => {
    spinning = false;
    spinButton?.removeAttribute('aria-busy');
    if (spinButton) spinButton.disabled = false;
    ring.removeAttribute('aria-disabled');
    // The target index is not used as the result: the final angle under the fixed pointer is.
    applyColorFromPointer();
  }, 'spinning');
}

function rotateByKeyboard(direction) {
  if (!ring || spinning || dragging || activeTransitionCleanup) return;
  const target = Math.round(rotation / STEP) * STEP + direction * STEP;
  animateTo(target, SETTLE_MS, () => {
    setRotation(target);
    applyColorFromPointer();
  });
}

export function initRoulette() {
  if (!ring || !chambers) return;
  renderChambers();

  const savedAccent = getState().colors.accent.toUpperCase();
  const initialMatch = ROULETTE_COLORS.findIndex((item) => item.hex.toUpperCase() === savedAccent);
  if (initialMatch >= 0) {
    selectedChamber = initialMatch;
    rotation = -initialMatch * STEP;
  }
  setRotation(rotation);
  syncRouletteUI(getState());

  ring.addEventListener('pointerdown', beginDrag);
  ring.addEventListener('pointermove', moveDrag);
  ring.addEventListener('pointerup', endDrag);
  ring.addEventListener('pointercancel', endDrag);
  ring.addEventListener('lostpointercapture', (event) => {
    if (dragging?.pointerId === event.pointerId) endDrag(event);
  });
  ring.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
      event.preventDefault();
      rotateByKeyboard(1);
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
      event.preventDefault();
      rotateByKeyboard(-1);
    }
  });
  spinButton?.addEventListener('click', startAutomaticSpin);
}
