import { createTheme, Theme } from '@mui/material/styles';

export interface CustomThemeOptions {
  mode: 'light' | 'dark';
  primaryColor: string;
  secondaryColor: string;
  fontFamily: string;
  borderRadius: number;
  spacing: number;
}

const defaultThemeOptions: CustomThemeOptions = {
  mode: 'light',
  primaryColor: '#1976d2',
  secondaryColor: '#dc004e',
  fontFamily: '"Roboto", "Helvetica", "Arial", sans-serif',
  borderRadius: 4,
  spacing: 8,
};

export function createCustomTheme(options: Partial<CustomThemeOptions> = {}): Theme {
  const themeOptions = { ...defaultThemeOptions, ...options };

  return createTheme({
    palette: {
      mode: themeOptions.mode,
      primary: {
        main: themeOptions.primaryColor,
      },
      secondary: {
        main: themeOptions.secondaryColor,
      },
    },
    typography: {
      fontFamily: themeOptions.fontFamily,
    },
    shape: {
      borderRadius: themeOptions.borderRadius,
    },
    spacing: themeOptions.spacing,
    components: {
      MuiButton: {
        styleOverrides: {
          root: {
            textTransform: 'none',
            borderRadius: themeOptions.borderRadius,
          },
        },
      },
      MuiCard: {
        styleOverrides: {
          root: {
            borderRadius: themeOptions.borderRadius * 2,
          },
        },
      },
      MuiTextField: {
        defaultProps: {
          variant: 'outlined',
        },
        styleOverrides: {
          root: {
            borderRadius: themeOptions.borderRadius,
          },
        },
      },
    },
  });
}

export const lightTheme = createCustomTheme();
export const darkTheme = createCustomTheme({ mode: 'dark' }); 