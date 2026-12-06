import { useEffect, useState } from 'react';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import TextField from '@mui/material/TextField';
import MenuItem from '@mui/material/MenuItem';
import Button from '@mui/material/Button';
import Alert from '@mui/material/Alert';
import Typography from '@mui/material/Typography';
import apiClient from '../services/httpService';
import { errorMessage } from '../services/authService';

/** Legt an der angeklickten Position einen Marker auf einer eigenen Karte an. */
const CreateMarkerDialog = ({ position, categories, onClose, onCreated }) => {
  const [maps, setMaps] = useState([]);
  const [mapId, setMapId] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [categoryIds, setCategoryIds] = useState([]);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;
    apiClient
      .get('Map', { params: { mine: true } })
      .then((res) => {
        if (!active) return;
        setMaps(res.data);
        setMapId(res.data[0]?.id ?? '');
      })
      .catch((err) => active && setError(errorMessage(err)));
    return () => {
      active = false;
    };
  }, []);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const res = await apiClient.post('Marker', {
        title,
        description,
        lat: position.lat,
        lon: position.lng,
        mapId,
        categoryIds,
      });
      onCreated(res.data);
    } catch (err) {
      setError(errorMessage(err));
      setBusy(false);
    }
  };

  return (
    <Dialog open onClose={onClose} fullWidth maxWidth="xs">
      <form onSubmit={submit}>
        <DialogTitle>Neuer Marker</DialogTitle>
        <DialogContent sx={{ display: 'grid', gap: 2, pt: '8px !important' }}>
          <Typography variant="caption">
            {position.lat.toFixed(5)}, {position.lng.toFixed(5)}
          </Typography>
          {error && <Alert severity="error">{error}</Alert>}
          <TextField
            label="Titel"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            inputProps={{ maxLength: 64 }}
            autoFocus
            required
          />
          <TextField
            label="Beschreibung"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            inputProps={{ maxLength: 256 }}
            multiline
            minRows={2}
          />
          <TextField
            select
            label="Karte"
            value={mapId}
            onChange={(e) => setMapId(e.target.value)}
            required
          >
            {maps.map((m) => (
              <MenuItem key={m.id} value={m.id}>
                {m.title}
                {m.isPublic ? '' : ' (privat)'}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            select
            label="Kategorien"
            value={categoryIds}
            onChange={(e) => setCategoryIds(e.target.value)}
            slotProps={{ select: { multiple: true } }}
          >
            {categories.map((c) => (
              <MenuItem key={c.id} value={c.id}>
                {c.name}
              </MenuItem>
            ))}
          </TextField>
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose}>Abbrechen</Button>
          <Button type="submit" variant="contained" disabled={busy || !mapId}>
            Anlegen
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};

export default CreateMarkerDialog;
