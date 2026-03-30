import { MD3DarkTheme, MD3LightTheme } from 'react-native-paper';
import { useSettingsStore } from '../stores/settingsStore';

// ─── Light Colors (Tangio-style: white + mint green accents) ──────────────────
const lightColors = {
    ...MD3LightTheme.colors,
    primary: '#3CC78A',
    primaryContainer: '#E4F7EE',
    secondary: '#3CC78A',
    secondaryContainer: '#E4F7EE',
    background: '#F5F7F6',
    surface: '#FFFFFF',
    surfaceVariant: '#F2F4F3',
    error: '#E74C3C',
    errorContainer: '#FADBD8',
    onPrimary: '#FFFFFF',
    onSecondary: '#FFFFFF',
    onBackground: '#1B1B1B',
    onSurface: '#1B1B1B',
    onSurfaceVariant: '#8E8E93',
    outline: '#E5E5EA',
};

// ─── Dark Colors (green-accented dark) ────────────────────────────────────────
const darkColors = {
    ...MD3DarkTheme.colors,
    primary: '#3CC78A',
    primaryContainer: '#1A5C3E',
    secondary: '#3CC78A',
    secondaryContainer: '#1A5C3E',
    background: '#0F1512',
    surface: '#1A201C',
    surfaceVariant: '#222A25',
    error: '#E74C3C',
    errorContainer: '#4A1A14',
    onPrimary: '#FFFFFF',
    onSecondary: '#FFFFFF',
    onBackground: '#E8EBE9',
    onSurface: '#E8EBE9',
    onSurfaceVariant: '#8A9990',
    outline: '#2E3A33',
};

// ─── Paper Themes ─────────────────────────────────────────────────────────────
export const lightTheme = {
    ...MD3LightTheme,
    colors: lightColors,
    roundness: 12,
};

export const darkTheme = {
    ...MD3DarkTheme,
    colors: darkColors,
    roundness: 12,
};

// ─── Spacing ──────────────────────────────────────────────────────────────────
export const spacing = {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
    xxl: 48,
};

// ─── Hook: get current colors reactively ──────────────────────────────────────
export function useAppTheme() {
    const isDark = useSettingsStore((s) => s.isDark);
    return {
        isDark,
        colors: isDark ? darkColors : lightColors,
        paperTheme: isDark ? darkTheme : lightTheme,
    };
}

// ─── Static fallback (for non-component code like services) ───────────────────
export const colors = lightColors;
export const theme = lightTheme;
