import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { ThemeProvider, createTheme, responsiveFontSizes } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import App from './App.jsx';
import './styles.css';

// responsiveFontSizes réduit les titres (h4…) sur petit écran
const theme = responsiveFontSizes(createTheme({
  palette: {
    primary: { main: '#7b4b2a' },   // brun "cuisine"
    secondary: { main: '#5c8a3a' }, // vert herbes
    background: { default: '#faf6f0' },
  },
  shape: { borderRadius: 10 },
}));

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </ThemeProvider>
  </React.StrictMode>
);
