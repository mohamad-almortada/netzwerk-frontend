import { useState } from 'react';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import Alert from '@mui/material/Alert';
import Typography from '@mui/material/Typography';
import Divider from '@mui/material/Divider';
import apiClient from '../services/httpService';
import { errorMessage, storeSession } from '../services/authService';

/** Konto: Passwort ändern und auf allen Geräten abmelden. */
const AccountDialog = ({ user, onClose, onLoggedOut, onNotify }) => {
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const changePassword = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const res = await apiClient.put('Auth/password', {
        currentPassword: current,
        newPassword: next,
      });
      // Das Backend beendet alle Sitzungen und liefert für dieses Gerät ein neues Token-Paar.
      storeSession(res.data);
      onNotify(
        'Passwort geändert. Andere Geräte wurden abgemeldet.',
        'success',
      );
      onClose();
    } catch (err) {
      setError(errorMessage(err));
      setBusy(false);
    }
  };

  const logoutEverywhere = async () => {
    setBusy(true);
    try {
      await apiClient.post('Auth/logout-all');
    } catch (err) {
      setError(errorMessage(err));
      setBusy(false);
      return;
    }
    onLoggedOut();
  };

  return (
    <Dialog open onClose={onClose} fullWidth maxWidth="xs">
      <form onSubmit={changePassword}>
        <DialogTitle>Konto: {user.username}</DialogTitle>
        <DialogContent sx={{ display: 'grid', gap: 2, pt: '8px !important' }}>
          {error && <Alert severity="error">{error}</Alert>}
          <Typography variant="subtitle2">Passwort ändern</Typography>
          <TextField
            label="Aktuelles Passwort"
            type="password"
            autoComplete="current-password"
            value={current}
            onChange={(e) => setCurrent(e.target.value)}
            required
          />
          <TextField
            label="Neues Passwort"
            type="password"
            autoComplete="new-password"
            helperText="8–72 Zeichen"
            value={next}
            onChange={(e) => setNext(e.target.value)}
            slotProps={{ htmlInput: { minLength: 8, maxLength: 72 } }}
            required
          />
          <Divider />
          <Typography variant="body2">
            Beendet die Sitzung auf allen Geräten, auch auf diesem.
          </Typography>
          <Button color="warning" onClick={logoutEverywhere} disabled={busy}>
            Überall abmelden
          </Button>
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose}>Abbrechen</Button>
          <Button type="submit" variant="contained" disabled={busy}>
            Passwort ändern
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};

export default AccountDialog;
