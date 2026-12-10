export type ThemeMode = 'dark' | 'light';

export interface SemanticThemeTokens {
  readonly background: string;
  readonly surface: string;
  readonly surfaceElevated: string;
  readonly textPrimary: string;
  readonly textSecondary: string;
  readonly textMuted: string;
  readonly accent: string;
  readonly accentForeground: string;
  readonly signal: string;
  readonly violet: string;
  readonly border: string;
  readonly borderStrong: string;
}

export const THEME_TOKENS: Record<ThemeMode, SemanticThemeTokens> = {
  dark: {
    background: '#080B12',
    surface: '#0D1321',
    surfaceElevated: '#191F2E',
    textPrimary: '#E2E8F0',
    textSecondary: '#C3C6D7',
    textMuted: '#8D90A0',
    accent: '#3B82F6',
    accentForeground: '#FFFFFF',
    signal: '#22D3EE',
    violet: '#A78BFA',
    border: 'rgba(180, 197, 255, 0.14)',
    borderStrong: 'rgba(180, 197, 255, 0.30)',
  },
  light: {
    background: '#FAF8FF',
    surface: '#FFFFFF',
    surfaceElevated: '#F1F3FF',
    textPrimary: '#151B29',
    textSecondary: '#434655',
    textMuted: '#737686',
    accent: '#2563EB',
    accentForeground: '#FFFFFF',
    signal: '#0891B2',
    violet: '#7C3AED',
    border: 'rgba(195, 198, 215, 0.55)',
    borderStrong: 'rgba(115, 118, 134, 0.48)',
  },
};
