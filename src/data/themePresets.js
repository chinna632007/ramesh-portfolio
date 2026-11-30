export const THEME_PRESETS = {
  violet: {
    id: 'violet',
    name: 'Amethyst Violet',
    accent: '#8b5cf6',
    accentLight: '#a78bfa',
    accentSoft: '#c4b5fd',
    accentDark: '#6d28d9',
    accentBg: 'rgba(139, 92, 246, 0.12)',
    accentBorder: 'rgba(139, 92, 246, 0.35)',
    shadowAccent: '0 10px 28px -10px rgba(139, 92, 246, 0.35)',
  },
  cyan: {
    id: 'cyan',
    name: 'Electric Cyan',
    accent: '#06b6d4',
    accentLight: '#22d3ee',
    accentSoft: '#67e8f9',
    accentDark: '#0891b2',
    accentBg: 'rgba(6, 182, 212, 0.12)',
    accentBorder: 'rgba(6, 182, 212, 0.35)',
    shadowAccent: '0 10px 28px -10px rgba(6, 182, 212, 0.35)',
  },
  emerald: {
    id: 'emerald',
    name: 'Cyber Emerald',
    accent: '#10b981',
    accentLight: '#34d399',
    accentSoft: '#6ee7b7',
    accentDark: '#059669',
    accentBg: 'rgba(16, 185, 129, 0.12)',
    accentBorder: 'rgba(16, 185, 129, 0.35)',
    shadowAccent: '0 10px 28px -10px rgba(16, 185, 129, 0.35)',
  },
  indigo: {
    id: 'indigo',
    name: 'Royal Indigo',
    accent: '#6366f1',
    accentLight: '#818cf8',
    accentSoft: '#a5b4fc',
    accentDark: '#4f46e5',
    accentBg: 'rgba(99, 102, 241, 0.12)',
    accentBorder: 'rgba(99, 102, 241, 0.35)',
    shadowAccent: '0 10px 28px -10px rgba(99, 102, 241, 0.35)',
  },
  rose: {
    id: 'rose',
    name: 'Hyper Rose',
    accent: '#f43f5e',
    accentLight: '#fb7185',
    accentSoft: '#fda4af',
    accentDark: '#e11d48',
    accentBg: 'rgba(244, 63, 94, 0.12)',
    accentBorder: 'rgba(244, 63, 94, 0.35)',
    shadowAccent: '0 10px 28px -10px rgba(244, 63, 94, 0.35)',
  },
  amber: {
    id: 'amber',
    name: 'Solar Amber',
    accent: '#f59e0b',
    accentLight: '#fbbf24',
    accentSoft: '#fcd34d',
    accentDark: '#d97706',
    accentBg: 'rgba(245, 158, 11, 0.12)',
    accentBorder: 'rgba(245, 158, 11, 0.35)',
    shadowAccent: '0 10px 28px -10px rgba(245, 158, 11, 0.35)',
  },
};

export const THEME_LIST = Object.values(THEME_PRESETS);

export function applyThemePreset(presetId) {
  const preset = THEME_PRESETS[presetId] || THEME_PRESETS.violet;
  if (typeof document === 'undefined') return preset;

  const root = document.documentElement;
  root.style.setProperty('--accent', preset.accent);
  root.style.setProperty('--accent-light', preset.accentLight);
  root.style.setProperty('--accent-soft', preset.accentSoft);
  root.style.setProperty('--accent-dark', preset.accentDark);
  root.style.setProperty('--accent-bg', preset.accentBg);
  root.style.setProperty('--accent-border', preset.accentBorder);
  root.style.setProperty('--shadow-accent', preset.shadowAccent);

  try {
    localStorage.setItem('ramesh_theme_accent', preset.id);
  } catch {
    // ignore in restricted mode
  }
  return preset;
}
