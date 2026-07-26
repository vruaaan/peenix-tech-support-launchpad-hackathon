const STORAGE_KEY = 'sqleazy:suggestMode:v1';

export const SUGGEST_MODES = {
  lowEffort: 'low_effort',
  optimised: 'optimised',
  highEffort: 'high_effort',
};

export function getSavedSuggestMode() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === SUGGEST_MODES.lowEffort) return raw;
    if (raw === SUGGEST_MODES.highEffort) return raw;
    return SUGGEST_MODES.optimised;
  } catch {
    return SUGGEST_MODES.optimised;
  }
}

export function setSavedSuggestMode(mode) {
  const next =
    mode === SUGGEST_MODES.lowEffort || mode === SUGGEST_MODES.highEffort
      ? mode
      : SUGGEST_MODES.optimised;
  try {
    window.localStorage.setItem(STORAGE_KEY, next);
  } catch {
    // ignore
  }
  return next;
}

export function suggestModeStorageKey() {
  return STORAGE_KEY;
}

