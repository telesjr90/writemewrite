import {
  PaletteMode,
  Theme as MuiTheme,
  type ThemeOptions,
} from '@mui/material';
import { createTheme } from '@mui/material/styles';
import { createContext } from 'react';

export interface Theme extends MuiTheme {
  isDark?: boolean;
}

export interface ThemeContextType {
  theme: Theme;
  setTheme: (theme: Theme) => void;
}

// Common theme settings
const commonTheme: Partial<ThemeOptions> = {
  typography: {
    fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
    h1: {
      fontSize: '2.5rem',
      fontWeight: 600,
    },
    h2: {
      fontSize: '2rem',
      fontWeight: 600,
    },
    h3: {
      fontSize: '1.75rem',
      fontWeight: 600,
    },
    h4: {
      fontSize: '1.5rem',
      fontWeight: 500,
    },
    h5: {
      fontSize: '1.25rem',
      fontWeight: 500,
    },
    h6: {
      fontSize: '1rem',
      fontWeight: 500,
    },
    body1: {
      fontSize: '1rem',
      lineHeight: 1.5,
    },
    body2: {
      fontSize: '0.875rem',
      lineHeight: 1.43,
    },
  },
  shape: {
    borderRadius: 8,
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          fontWeight: 500,
        },
      },
    },
    MuiTextField: {
      defaultProps: {
        variant: 'outlined',
        size: 'small',
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 12,
        },
      },
    },
  },
};

// Create themes
export const getTheme = (mode: PaletteMode): Theme => {
  const themeOptions: ThemeOptions = {
    ...commonTheme,
    palette:
      mode === 'dark'
        ? {
            mode: 'dark' as PaletteMode,
            primary: {
              main: '#60a5fa',
              light: '#93c5fd',
              dark: '#2563eb',
              contrastText: '#ffffff',
            },
            secondary: {
              main: '#a78bfa',
              light: '#c4b5fd',
              dark: '#7c3aed',
              contrastText: '#ffffff',
            },
            error: {
              main: '#ef4444',
              light: '#f87171',
              dark: '#dc2626',
              contrastText: '#ffffff',
            },
            warning: {
              main: '#f59e0b',
              light: '#fbbf24',
              dark: '#d97706',
              contrastText: '#ffffff',
            },
            info: {
              main: '#06b6d4',
              light: '#22d3ee',
              dark: '#0891b2',
              contrastText: '#ffffff',
            },
            success: {
              main: '#10b981',
              light: '#34d399',
              dark: '#059669',
              contrastText: '#ffffff',
            },
            grey: {
              50: '#111827',
              100: '#1f2937',
              200: '#374151',
              300: '#4b5563',
              400: '#6b7280',
              500: '#9ca3af',
              600: '#d1d5db',
              700: '#e5e7eb',
              800: '#f3f4f6',
              900: '#f9fafb',
            },
            background: {
              default: '#111827',
              paper: '#1f2937',
            },
            text: {
              primary: '#f9fafb',
              secondary: '#d1d5db',
              disabled: '#6b7280',
            },
            divider: '#374151',
          }
        : {
            mode: 'light' as PaletteMode,
            primary: {
              main: '#2563eb',
              light: '#60a5fa',
              dark: '#1d4ed8',
              contrastText: '#ffffff',
            },
            secondary: {
              main: '#7c3aed',
              light: '#a78bfa',
              dark: '#5b21b6',
              contrastText: '#ffffff',
            },
            error: {
              main: '#dc2626',
              light: '#ef4444',
              dark: '#b91c1c',
              contrastText: '#ffffff',
            },
            warning: {
              main: '#d97706',
              light: '#f59e0b',
              dark: '#b45309',
              contrastText: '#ffffff',
            },
            info: {
              main: '#0891b2',
              light: '#06b6d4',
              dark: '#0e7490',
              contrastText: '#ffffff',
            },
            success: {
              main: '#059669',
              light: '#10b981',
              dark: '#047857',
              contrastText: '#ffffff',
            },
            grey: {
              50: '#f9fafb',
              100: '#f3f4f6',
              200: '#e5e7eb',
              300: '#d1d5db',
              400: '#9ca3af',
              500: '#6b7280',
              600: '#4b5563',
              700: '#374151',
              800: '#1f2937',
              900: '#111827',
            },
            background: {
              default: '#ffffff',
              paper: '#f9fafb',
            },
            text: {
              primary: '#111827',
              secondary: '#4b5563',
              disabled: '#9ca3af',
            },
            divider: '#e5e7eb',
          },
  };

  return createTheme(themeOptions) as Theme;
};

export const defaultTheme = getTheme('light');

export const ThemeContext = createContext<ThemeContextType>({
  theme: defaultTheme,
  setTheme: () => {},
});
