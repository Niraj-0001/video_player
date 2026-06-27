import { createTheme } from '@mui/material';
import type { PaletteMode } from '@mui/material';


export const getTheme = (mode: PaletteMode) => {
  const isDark = mode === 'dark';

  return createTheme({
    palette: {
      mode,
      primary: {
        main: isDark ? '#d0bcff' : '#6750a4',
        contrastText: isDark ? '#381e72' : '#ffffff',
      },
      secondary: {
        main: isDark ? '#ccc2dc' : '#625b71',
        contrastText: isDark ? '#332d41' : '#ffffff',
      },
      background: {
        default: isDark ? '#141218' : '#fef7ff',
        paper: isDark ? '#1d1b20' : '#f7f2fa',
      },
      text: {
        primary: isDark ? '#e6e1e5' : '#1c1b1f',
        secondary: isDark ? '#cac4d0' : '#49454f',
      },
      divider: isDark ? '#49454f' : '#cac4d0',
    },
    typography: {
      fontFamily: '"Outfit", "Roboto", "Helvetica", "Arial", sans-serif',
      h6: {
        fontWeight: 600,
        letterSpacing: '0.15px',
      },
      button: {
        textTransform: 'none',
        fontWeight: 500,
      },
    },
    shape: {
      borderRadius: 16,
    },
    components: {
      MuiButton: {
        styleOverrides: {
          root: {
            borderRadius: 100, // MD3 pills
            padding: '10px 24px',
            fontSize: '0.9rem',
          },
        },
      },
      MuiIconButton: {
        styleOverrides: {
          root: {
            color: 'inherit',
            transition: 'all 0.2s cubic-bezier(0.2, 0, 0, 1)',
            '&:hover': {
              backgroundColor: isDark ? 'rgba(208, 188, 255, 0.08)' : 'rgba(103, 80, 164, 0.08)',
            },
          },
        },
      },
      MuiSlider: {
        styleOverrides: {
          root: {
            height: 4,
            padding: '13px 0',
            transition: 'height 0.1s',
            '&:hover': {
              height: 6,
            },
          },
          thumb: {
            width: 12,
            height: 12,
            transition: 'all 0.1s cubic-bezier(0.2, 0, 0, 1)',
            '&:hover, &.Mui-focusVisible': {
              boxShadow: 'none',
              width: 16,
              height: 16,
            },
            '&.Mui-active': {
              width: 16,
              height: 16,
            },
          },
          track: {
            border: 'none',
          },
          rail: {
            opacity: 0.28,
          },
        },
      },
      MuiDialog: {
        styleOverrides: {
          paper: {
            borderRadius: 28, // MD3 full dialog roundness
            padding: 16,
            backgroundImage: 'none',
            boxShadow: '0px 4px 30px rgba(0, 0, 0, 0.4)',
          },
        },
      },
      MuiMenu: {
        styleOverrides: {
          paper: {
            borderRadius: 16,
            backgroundImage: 'none',
            boxShadow: '0px 4px 20px rgba(0, 0, 0, 0.25)',
          },
        },
      },
    },
  });
};
