const STORAGE_KEY = 'sqleazy:theme:v1';

export const THEMES = {
  classic: { id: 'classic', label: 'Classic' },
  modern_dark: { id: 'modern_dark', label: 'Modern Dark' }, // VS Code Default Dark Modern (approx)
};

export function getSavedThemeId() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return 'classic';
    const parsed = JSON.parse(raw);
    const id = String(parsed?.id ?? 'classic');
    return THEMES[id] ? id : 'classic';
  } catch {
    return 'classic';
  }
}

export function setSavedThemeId(id) {
  const themeId = THEMES[String(id)] ? String(id) : 'classic';
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ id: themeId, updatedAt: Date.now() }));
  } catch {
    // ignore quota/storage errors
  }
  return themeId;
}

export function applyThemeToDocument(id) {
  const themeId = THEMES[String(id)] ? String(id) : 'classic';
  if (typeof document !== 'undefined') {
    document.documentElement.dataset.theme = themeId;
  }
  return themeId;
}
