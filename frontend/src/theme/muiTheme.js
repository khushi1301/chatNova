import { createTheme } from '@mui/material/styles';

// Central MUI theme — mirrors the CSS custom properties in index.css
// so plain-CSS components and MUI components stay visually consistent.
export const tokens = {
  ink: '#12142A',
  inkLight: '#1D2044',
  inkLighter: '#262A54',
  inkBorder: '#2E3260',
  paper: '#F7F6F2',
  paperDim: '#EDEBE4',
  paperCard: '#FFFFFF',
  accent: '#4C56F0',
  accentHover: '#3B44D6',
  accentSoft: '#E8E9FD',
  mint: '#21C99A',
  coral: '#FF6152',
  textDark: '#191B2A',
  textMuted: '#7B7E97',
  textInverse: '#F1F1F8',
};

const muiTheme = createTheme({
  palette: {
    mode: 'light',
    primary: { main: tokens.accent, dark: tokens.accentHover, contrastText: '#fff' },
    secondary: { main: tokens.mint },
    error: { main: tokens.coral },
    background: { default: tokens.paper, paper: tokens.paperCard },
    text: { primary: tokens.textDark, secondary: tokens.textMuted },
  },
  shape: { borderRadius: 12 },
  typography: {
    fontFamily: "'Inter', 'Segoe UI', sans-serif",
    h1: { fontFamily: "'Sora', sans-serif", fontWeight: 700 },
    h2: { fontFamily: "'Sora', sans-serif", fontWeight: 700 },
    h3: { fontFamily: "'Sora', sans-serif", fontWeight: 600 },
    h4: { fontFamily: "'Sora', sans-serif", fontWeight: 600 },
    h5: { fontFamily: "'Sora', sans-serif", fontWeight: 600 },
    h6: { fontFamily: "'Sora', sans-serif", fontWeight: 600 },
    button: { textTransform: 'none', fontWeight: 600 },
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: { borderRadius: 10, paddingInline: 18 },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: { backgroundImage: 'none' },
      },
    },
    MuiTextField: {
      defaultProps: { size: 'small' },
    },
  },
});

export default muiTheme;
