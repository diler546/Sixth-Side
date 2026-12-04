import { DEFAULT_BRAND } from './data.js';
import { replaceState, subscribe } from './state.js';

const STORAGE_KEY = 'brandbook-draft';
let storageAvailable = true;
let notified = false;

function notifyStorageProblem() {
  if (notified) return;
  notified = true;
  window.dispatchEvent(new CustomEvent('brandbook:storage-warning'));
}

function notifyDraftReset() {
  window.dispatchEvent(new CustomEvent('brandbook:draft-reset'));
}

function discardDraft() {
  try {
    localStorage.removeItem(STORAGE_KEY);
    notifyDraftReset();
  } catch {
    storageAvailable = false;
    notifyStorageProblem();
  }
  return replaceState(DEFAULT_BRAND);
}

export function loadDraft() {
  let raw;
  try {
    raw = localStorage.getItem(STORAGE_KEY);
  } catch {
    storageAvailable = false;
    notifyStorageProblem();
    return replaceState(DEFAULT_BRAND);
  }
  if (!raw) return replaceState(DEFAULT_BRAND);

  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return discardDraft();
  }
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return discardDraft();

  storageAvailable = true;
  return replaceState({ ...DEFAULT_BRAND, ...parsed, colors: { ...DEFAULT_BRAND.colors, ...(parsed.colors || {}) } });
}

export function saveDraft(state) {
  if (!storageAvailable) return false;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    storageAvailable = false;
    notifyStorageProblem();
    return false;
  }
}

export function clearDraft() {
  try { localStorage.removeItem(STORAGE_KEY); storageAvailable = true; return true; }
  catch { storageAvailable = false; notifyStorageProblem(); return false; }
}

export function initPersistence() {
  loadDraft();
  subscribe((state) => saveDraft(state));
}

export function canPersist() { return storageAvailable; }
