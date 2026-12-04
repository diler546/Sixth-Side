import { CUBE_SECTIONS } from '../../core/data.js';
import { navigateTo } from '../../core/navigation.js';
import { updateState } from '../../core/state.js';

const ROTATIONS = [
  { x: 0, y: 0 },
  { x: 0, y: -90 },
  { x: 0, y: -180 },
  { x: 0, y: 90 },
  { x: -90, y: 0 },
  { x: 90, y: 0 }
];
let currentFace = 0;
let rotationX = 0;
let rotationY = 0;
let dragging = false;
let moved = false;
let startX = 0;
let startY = 0;
let startRotationX = 0;
let startRotationY = 0;
let pressedFace = null;
let suppressClick = false;
const cube = document.getElementById('brand-cube');
const stage = document.getElementById('cube-stage');

function setRotation(x, y, duration = 850) {
  rotationX = x;
  rotationY = y;
  cube.style.transitionDuration = `${duration}ms`;
  cube.style.transform = `rotateX(${x}deg) rotateY(${y}deg)`;
}

export function showCubeFace(index, { open = false, roll = false } = {}) {
  currentFace = ((index % 6) + 6) % 6;
  const selectedFace = currentFace;
  const target = ROTATIONS[selectedFace];
  const extraX = roll ? 720 : 360;
  const extraY = roll ? 1080 : 360;
  if (roll) {
    setRotation(rotationX + extraX, rotationY + extraY, 560);
    window.setTimeout(() => setRotation(target.x, target.y, 680), 570);
  } else setRotation(target.x, target.y, 720);
  if (open) window.setTimeout(() => navigateTo(CUBE_SECTIONS[selectedFace]), roll ? 1260 : 740);
}

export function initCube() {
  stage?.addEventListener('click', (event) => {
    const faceButton = pressedFace || event.target.closest('[data-face]');
    pressedFace = null;
    if (suppressClick) {
      event.preventDefault();
      suppressClick = false;
      return;
    }
    if (!faceButton) return;
    updateState({});
    showCubeFace(Number(faceButton.dataset.face), { open: true });
  });
  document.getElementById('roll-cube-button')?.addEventListener('click', () => {
    const randomFace = Math.floor(Math.random() * 6);
    updateState({});
    showCubeFace(randomFace, { open: true, roll: true });
    document.dispatchEvent(new CustomEvent('brandbook:move-toast', { detail: 'Кубик выбрал вашу следующую грань.' }));
  });
  document.addEventListener('brandbook:cube-target', (event) => showCubeFace(event.detail));

  stage?.addEventListener('pointerdown', (event) => {
    dragging = true; moved = false; suppressClick = false;
    pressedFace = event.target.closest('[data-face]');
    startX = event.clientX; startY = event.clientY;
    startRotationX = rotationX; startRotationY = rotationY;
    stage.setPointerCapture(event.pointerId);
    cube.style.transitionDuration = '0ms';
  });
  stage?.addEventListener('pointermove', (event) => {
    if (!dragging) return;
    const dx = event.clientX - startX;
    const dy = event.clientY - startY;
    if (Math.abs(dx) + Math.abs(dy) > 5) moved = true;
    setRotation(startRotationX - dy * .65, startRotationY + dx * .65, 0);
  });
  const endDrag = () => { if (!dragging) return; dragging = false; suppressClick = moved; cube.style.transitionDuration = '350ms'; };
  stage?.addEventListener('pointerup', endDrag);
  stage?.addEventListener('pointercancel', endDrag);
  stage?.addEventListener('lostpointercapture', endDrag);
}
