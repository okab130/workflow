import { createTheme } from '@mui/material/styles';

export const theme = createTheme({
  palette: {
    primary: { main: '#1976d2' },
    secondary: { main: '#dc004e' },
    background: { default: '#f5f5f5' },
  },
  typography: { fontFamily: '"Noto Sans JP", "Roboto", sans-serif' },
  components: {
    MuiDrawer: { styleOverrides: { paper: { width: 240 } } },
  },
});
