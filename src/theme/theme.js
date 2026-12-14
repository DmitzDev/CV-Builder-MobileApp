export const LIGHT_THEME = {
  mode: 'light',
  bgApp: '#f4f4f5',
  bgSurface: '#ffffff',
  bgSubtle: '#f8fafc',
  bgInput: '#ffffff',
  ink: '#09090b',
  inkBody: '#27272a',
  inkMuted: '#71717a',
  border: '#e4e4e7',
  borderStrong: '#d4d4d8',
  primaryBg: '#09090b',
  primaryText: '#ffffff',
  danger: '#dc2626',
  dangerSoft: '#fef2f2',
  success: '#15803d',
  successSoft: '#f0fdf4',
  badgeBg: '#f4f4f5',
  shadow: '#09090b',
};

export const DARK_THEME = {
  mode: 'dark',
  bgApp: '#09090b',
  bgSurface: '#18181b',
  bgSubtle: '#111113',
  bgInput: '#09090b',
  ink: '#fafafa',
  inkBody: '#d4d4d8',
  inkMuted: '#a1a1aa',
  border: '#27272a',
  borderStrong: '#3f3f46',
  primaryBg: '#fafafa',
  primaryText: '#09090b',
  danger: '#f87171',
  dangerSoft: '#2a1215',
  success: '#4ade80',
  successSoft: '#0d2617',
  badgeBg: '#27272a',
  shadow: '#000000',
};

export function getTheme(mode) {
  return mode === 'dark' ? DARK_THEME : LIGHT_THEME;
}
