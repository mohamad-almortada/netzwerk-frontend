import { useState } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import Alert from '@mui/material/Alert';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import Divider from '@mui/material/Divider';
import {
  login,
  register,
  loginAsGuest,
  errorMessage,
} from '../services/authService';

const Login = ({ onSuccess }) => {
  const [mode, setMode] = useState('login');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const run = async (action) => {
    setBusy(true);
    setError('');
    try {
      await action();
      onSuccess();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const submit = (e) => {
    e.preventDefault();
    run(() =>
      mode === 'login'
        ? login(username, password)
        : register(username, email, password),
    );
  };

  return (
    <Box sx={{ maxWidth: 360, mx: 'auto', mt: 10, display: 'grid', gap: 2 }}>
      <Typography variant="h5">Netzwerk</Typography>
      <Tabs
        value={mode}
        onChange={(_, value) => setMode(value)}
        variant="fullWidth"
      >
        <Tab value="login" label="Anmelden" />
        <Tab value="register" label="Registrieren" />
      </Tabs>
      <Box component="form" onSubmit={submit} sx={{ display: 'grid', gap: 2 }}>
        {error && <Alert severity="error">{error}</Alert>}
        <TextField
          label={mode === 'login' ? 'Benutzername oder E-Mail' : 'Benutzername'}
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          autoFocus
          required
        />
        {mode === 'register' && (
          <TextField
            label="E-Mail"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        )}
        <TextField
          label="Passwort"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          helperText={mode === 'register' ? 'Mindestens 8 Zeichen' : undefined}
          required
        />
        <Button type="submit" variant="contained" disabled={busy}>
          {mode === 'login' ? 'Anmelden' : 'Konto erstellen'}
        </Button>
      </Box>
      <Divider>oder</Divider>
      <Button disabled={busy} onClick={() => run(loginAsGuest)}>
        Als Gast ansehen (nur lesen)
      </Button>
    </Box>
  );
};

export default Login;
