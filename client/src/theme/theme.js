import { createTheme, alpha } from '@mui/material/styles';

const colors = {
  background: { default: '#0a0e1a', paper: '#111827' },
  surfaceRaised: '#1e293b',
  primary: { main: '#6366f1', light: '#818cf8', dark: '#4f46e5' },
  secondary: { main: '#ec4899', light: '#f472b6', dark: '#db2777' },
  accent: '#06b6d4',
  success: { main: '#10b981', light: '#34d399', dark: '#059669' },
  warning: { main: '#f59e0b', light: '#fbbf24', dark: '#d97706' },
  error: { main: '#ef4444', light: '#f87171', dark: '#dc2626' },
  info: { main: '#06b6d4', light: '#22d3ee', dark: '#0891b2' },
  text: { primary: '#f1f5f9', secondary: '#94a3b8', disabled: '#475569' },
};

const theme = createTheme({
  palette: {
    mode: 'dark',
    background: colors.background,
    primary: colors.primary,
    secondary: colors.secondary,
    success: colors.success,
    warning: colors.warning,
    error: colors.error,
    info: colors.info,
    text: colors.text,
    divider: 'rgba(255,255,255,0.06)',
  },
  typography: {
    fontFamily: '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    h1: { fontFamily: '"Plus Jakarta Sans", sans-serif', fontWeight: 800, letterSpacing: '-0.02em' },
    h2: { fontFamily: '"Plus Jakarta Sans", sans-serif', fontWeight: 700, letterSpacing: '-0.01em' },
    h3: { fontFamily: '"Plus Jakarta Sans", sans-serif', fontWeight: 700, letterSpacing: '-0.01em' },
    h4: { fontFamily: '"Plus Jakarta Sans", sans-serif', fontWeight: 600 },
    h5: { fontFamily: '"Plus Jakarta Sans", sans-serif', fontWeight: 600 },
    h6: { fontFamily: '"Plus Jakarta Sans", sans-serif', fontWeight: 600 },
    subtitle1: { fontWeight: 500, color: colors.text.secondary },
    subtitle2: { fontWeight: 500, color: colors.text.secondary },
    body1: { fontSize: '0.938rem', lineHeight: 1.6 },
    body2: { fontSize: '0.875rem', lineHeight: 1.5, color: colors.text.secondary },
    button: { fontWeight: 600, textTransform: 'none', letterSpacing: '0.02em' },
  },
  shape: { borderRadius: 12 },
  shadows: [
    'none',
    `0 1px 3px ${alpha('#000', 0.3)}`,
    `0 4px 6px ${alpha('#000', 0.25)}`,
    `0 5px 15px ${alpha('#000', 0.3)}`,
    `0 8px 25px ${alpha('#000', 0.35)}`,
    `0 10px 30px ${alpha('#000', 0.4)}`,
    `0 15px 35px ${alpha('#000', 0.4)}`,
    `0 0 20px ${alpha(colors.primary.main, 0.15)}`,
    `0 0 30px ${alpha(colors.primary.main, 0.2)}`,
    `0 0 40px ${alpha(colors.primary.main, 0.25)}`,
    `0 0 50px ${alpha(colors.primary.main, 0.3)}`,
    ...Array(14).fill(`0 10px 40px ${alpha('#000', 0.5)}`),
  ],
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          backgroundColor: colors.background.default,
          backgroundImage: `radial-gradient(ellipse at 20% 50%, ${alpha(colors.primary.main, 0.06)} 0%, transparent 50%), radial-gradient(ellipse at 80% 20%, ${alpha(colors.secondary.main, 0.04)} 0%, transparent 50%)`,
          backgroundAttachment: 'fixed',
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          background: `rgba(17, 24, 39, 0.8)`,
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          border: '1px solid rgba(255, 255, 255, 0.08)',
          borderRadius: 16,
          transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
          '&:hover': {
            border: `1px solid ${alpha(colors.primary.main, 0.2)}`,
            boxShadow: `0 8px 32px ${alpha('#000', 0.3)}, 0 0 20px ${alpha(colors.primary.main, 0.1)}`,
          },
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: 'none',
          backgroundColor: alpha(colors.background.paper, 0.9),
          backdropFilter: 'blur(10px)',
          WebkitBackdropFilter: 'blur(10px)',
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 10,
          padding: '10px 24px',
          fontSize: '0.875rem',
          transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
          '&:active': { transform: 'scale(0.97)' },
        },
        containedPrimary: {
          background: `linear-gradient(135deg, ${colors.primary.main} 0%, ${colors.primary.light} 100%)`,
          boxShadow: `0 4px 15px ${alpha(colors.primary.main, 0.4)}`,
          '&:hover': {
            background: `linear-gradient(135deg, ${colors.primary.dark} 0%, ${colors.primary.main} 100%)`,
            boxShadow: `0 6px 25px ${alpha(colors.primary.main, 0.5)}`,
            transform: 'translateY(-1px)',
          },
        },
        containedSecondary: {
          background: `linear-gradient(135deg, ${colors.secondary.main} 0%, ${colors.secondary.light} 100%)`,
          boxShadow: `0 4px 15px ${alpha(colors.secondary.main, 0.4)}`,
          '&:hover': {
            background: `linear-gradient(135deg, ${colors.secondary.dark} 0%, ${colors.secondary.main} 100%)`,
            boxShadow: `0 6px 25px ${alpha(colors.secondary.main, 0.5)}`,
            transform: 'translateY(-1px)',
          },
        },
        outlined: {
          borderColor: alpha(colors.primary.main, 0.5),
          '&:hover': {
            borderColor: colors.primary.main,
            background: alpha(colors.primary.main, 0.08),
          },
        },
        text: {
          '&:hover': { background: alpha(colors.primary.main, 0.08) },
        },
      },
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            borderRadius: 10,
            backgroundColor: alpha(colors.surfaceRaised, 0.5),
            '& fieldset': { borderColor: 'rgba(255,255,255,0.08)' },
            '&:hover fieldset': { borderColor: alpha(colors.primary.main, 0.4) },
            '&.Mui-focused fieldset': { borderColor: colors.primary.main },
          },
          '& .MuiInputLabel-root': { color: colors.text.secondary },
        },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: 10,
          backgroundColor: alpha(colors.surfaceRaised, 0.5),
          '& fieldset': { borderColor: 'rgba(255,255,255,0.08)' },
          '&:hover fieldset': { borderColor: alpha(colors.primary.main, 0.4) },
          '&.Mui-focused fieldset': { borderColor: colors.primary.main },
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: { borderRadius: 8, fontWeight: 500 },
        filled: {
          backgroundColor: alpha(colors.primary.main, 0.15),
          color: colors.primary.light,
        },
      },
    },
    MuiDialog: {
      styleOverrides: {
        paper: {
          background: colors.background.paper,
          border: '1px solid rgba(255,255,255,0.08)',
          borderRadius: 16,
          boxShadow: `0 25px 50px ${alpha('#000', 0.5)}`,
        },
      },
    },
    MuiTooltip: {
      styleOverrides: {
        tooltip: {
          backgroundColor: colors.surfaceRaised,
          border: '1px solid rgba(255,255,255,0.1)',
          borderRadius: 8,
          fontSize: '0.75rem',
          boxShadow: `0 4px 20px ${alpha('#000', 0.4)}`,
        },
      },
    },
    MuiMenu: {
      styleOverrides: {
        paper: {
          background: colors.background.paper,
          border: '1px solid rgba(255,255,255,0.08)',
          borderRadius: 12,
          boxShadow: `0 10px 40px ${alpha('#000', 0.5)}`,
        },
      },
    },
    MuiMenuItem: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          margin: '2px 6px',
          '&:hover': { backgroundColor: alpha(colors.primary.main, 0.1) },
          '&.Mui-selected': {
            backgroundColor: alpha(colors.primary.main, 0.15),
            '&:hover': { backgroundColor: alpha(colors.primary.main, 0.2) },
          },
        },
      },
    },
    MuiLinearProgress: {
      styleOverrides: {
        root: { borderRadius: 8, height: 6, backgroundColor: alpha(colors.primary.main, 0.1) },
        bar: { borderRadius: 8, background: `linear-gradient(90deg, ${colors.primary.main}, ${colors.primary.light})` },
      },
    },
    MuiTabs: {
      styleOverrides: {
        indicator: {
          height: 3,
          borderRadius: 3,
          background: `linear-gradient(90deg, ${colors.primary.main}, ${colors.primary.light})`,
        },
      },
    },
    MuiTab: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          fontWeight: 500,
          fontSize: '0.9rem',
          '&.Mui-selected': { color: colors.primary.light },
        },
      },
    },
    MuiAvatar: {
      styleOverrides: {
        root: {
          border: `2px solid ${alpha(colors.primary.main, 0.3)}`,
        },
      },
    },
    MuiTableHead: {
      styleOverrides: {
        root: {
          '& .MuiTableCell-head': {
            backgroundColor: alpha(colors.surfaceRaised, 0.6),
            fontWeight: 600,
            color: colors.text.primary,
            borderBottom: `1px solid rgba(255,255,255,0.06)`,
          },
        },
      },
    },
    MuiTableCell: {
      styleOverrides: {
        root: {
          borderBottom: `1px solid rgba(255,255,255,0.04)`,
        },
      },
    },
    MuiSwitch: {
      styleOverrides: {
        switchBase: {
          '&.Mui-checked': {
            color: colors.primary.light,
            '& + .MuiSwitch-track': {
              backgroundColor: colors.primary.main,
            },
          },
        },
      },
    },
    MuiAlert: {
      styleOverrides: {
        root: { borderRadius: 12 },
        standardSuccess: { backgroundColor: alpha(colors.success.main, 0.1), color: colors.success.light },
        standardError: { backgroundColor: alpha(colors.error.main, 0.1), color: colors.error.light },
        standardWarning: { backgroundColor: alpha(colors.warning.main, 0.1), color: colors.warning.light },
        standardInfo: { backgroundColor: alpha(colors.info.main, 0.1), color: colors.info.light },
      },
    },
  },
});

export default theme;
export { colors };
