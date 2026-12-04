import { DEFAULT_BRAND, FONTS, PALETTES, ACCENT_NAMES } from './data.js';

let state = structuredCloneSafe(DEFAULT_BRAND);
const listeners = new Set();
const HEX_COLOR = /^#[0-9a-f]{6}$/i;
const TEXT_FIELDS = ['name', 'slogan', 'audience', 'goal', 'character', 'previewText', 'accentName'];
const TEXT_LIMITS = { name: 42, slogan: 72, audience: 180, goal: 180, character: 120, previewText: 100, accentName: 40 };
const LOGO_IDS = ['dice', 'chip', 'orbit'];
const LAYOUT_IDS = ['classic', 'experimental'];

function structuredCloneSafe(value) {
  return JSON.parse(JSON.stringify(value));
}

function normalizeState(nextState = {}) {
  const input = nextState && typeof nextState === 'object' && !Array.isArray(nextState) ? nextState : {};
  const incomingColors = input.colors && typeof input.colors === 'object' && !Array.isArray(input.colors) ? input.colors : {};
  const colors = {};
  for (const key of ['bg', 'text', 'accent']) {
    const candidate = incomingColors[key];
    colors[key] = typeof candidate === 'string' && HEX_COLOR.test(candidate)
      ? candidate.toUpperCase()
      : DEFAULT_BRAND.colors[key];
  }
  const normalized = { ...structuredCloneSafe(DEFAULT_BRAND), ...input, colors };
  TEXT_FIELDS.forEach((key) => {
    const candidate = input[key];
    normalized[key] = typeof candidate === 'string' ? candidate.slice(0, TEXT_LIMITS[key]) : DEFAULT_BRAND[key];
  });
  normalized.paletteId = Object.hasOwn(PALETTES, input.paletteId) || input.paletteId === 'custom'
    ? input.paletteId : DEFAULT_BRAND.paletteId;
  if (typeof input.accentName !== 'string') normalized.accentName = ACCENT_NAMES[normalized.paletteId] || (normalized.paletteId === 'custom' ? 'Авторский цвет' : DEFAULT_BRAND.accentName);
  normalized.fontId = Object.hasOwn(FONTS, input.fontId) ? input.fontId : DEFAULT_BRAND.fontId;
  normalized.logoId = LOGO_IDS.includes(input.logoId) ? input.logoId : DEFAULT_BRAND.logoId;
  normalized.layoutId = LAYOUT_IDS.includes(input.layoutId) ? input.layoutId : DEFAULT_BRAND.layoutId;
  const fontSize = Number(input.fontSize);
  normalized.fontSize = Number.isFinite(fontSize) ? Math.min(72, Math.max(24, Math.round(fontSize))) : DEFAULT_BRAND.fontSize;
  const fontWeight = Number(input.fontWeight);
  normalized.fontWeight = [400, 500, 600, 700, 800].includes(fontWeight) ? fontWeight : DEFAULT_BRAND.fontWeight;
  const moves = Number(input.moves);
  normalized.moves = Number.isFinite(moves) ? Math.max(0, Math.floor(moves)) : DEFAULT_BRAND.moves;
  return normalized;
}

export function getState() {
  return state;
}

export function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function updateState(patch, { countMove = true } = {}) {
  const next = typeof patch === 'function' ? patch(state) : patch;
  if (!next || typeof next !== 'object') return state;
  state = { ...state, ...next };
  if (countMove) state.moves = (Number(state.moves) || 0) + 1;
  state.colors = { ...DEFAULT_BRAND.colors, ...(state.colors || {}) };
  listeners.forEach((listener) => listener(state));
  return state;
}

export function replaceState(nextState) {
  state = normalizeState(nextState);
  listeners.forEach((listener) => listener(state));
  return state;
}

export function resetState() {
  return replaceState(DEFAULT_BRAND);
}
