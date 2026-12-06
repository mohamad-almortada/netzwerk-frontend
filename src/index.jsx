import { useState } from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';

import MainMap from './components/MainMap';
import NoPage from './components/NoPage';
import Login from './components/Login';
import { isAuthenticated } from './services/authService';
import 'bootstrap/dist/css/bootstrap.min.css';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
const root = ReactDOM.createRoot(document.getElementById('root'));
const darkTheme = createTheme({
  palette: {
    mode: 'dark',
  },
});
const App = () => {
  const [loggedIn, setLoggedIn] = useState(isAuthenticated());

  return (
    <ThemeProvider theme={darkTheme}>
      <CssBaseline />
      {!loggedIn ? (
        <Login onSuccess={() => setLoggedIn(true)} />
      ) : (
        <Router>
          <Routes>
            <Route path="/" element={<MainMap />} />
            <Route path="*" element={<NoPage />} />
          </Routes>
        </Router>
      )}
    </ThemeProvider>
  );
};

root.render(<App />);
