import Box from '@mui/material/Box';
import TextField from '@mui/material/TextField';
import MenuItem from '@mui/material/MenuItem';
import Alert from '@mui/material/Alert';
import Typography from '@mui/material/Typography';
import MarkerResultList from './MarkerResultList';

export const SORT_OPTIONS = [
  { value: 'newest', label: 'Neueste zuerst' },
  { value: 'oldest', label: 'Älteste zuerst' },
  { value: 'score', label: 'Beste Bewertung' },
  { value: 'title', label: 'Titel (A–Z)' },
];

// Gleiche Reihenfolge wie das Backend (Id als letzter Schlüssel), damit die Liste nach
// Anlegen, Bewerten und Löschen sofort stimmt, ohne neu zu laden.
const COMPARERS = {
  oldest: (a, b) => a.id - b.id,
  newest: (a, b) =>
    new Date(b.createdAt) - new Date(a.createdAt) || b.id - a.id,
  score: (a, b) => b.score - a.score || a.id - b.id,
  title: (a, b) =>
    a.title.toLowerCase().localeCompare(b.title.toLowerCase()) || a.id - b.id,
};

/** Marker des sichtbaren Kartenausschnitts (dieselben Daten wie auf der Karte). */
const ListPanel = ({
  markers,
  hidden = 0,
  total,
  limit,
  sort,
  onSortChange,
  categories,
  onSelect,
}) => {
  const sorted = [...markers].sort(COMPARERS[sort] ?? COMPARERS.oldest);

  return (
    <Box sx={{ display: 'grid', gap: 1.5 }}>
      <TextField
        select
        size="small"
        label="Sortierung"
        value={sort}
        onChange={(e) => onSortChange(e.target.value)}
      >
        {SORT_OPTIONS.map((o) => (
          <MenuItem key={o.value} value={o.value}>
            {o.label}
          </MenuItem>
        ))}
      </TextField>

      <Typography variant="caption" color="text.secondary">
        {markers.length} von {total} im Kartenausschnitt
        {hidden > 0 && ` (${hidden} ausgeblendet, siehe Anpassen)`}
      </Typography>
      {total > limit && (
        <Alert severity="info">
          Es gibt mehr als {limit} Marker im Ausschnitt. Weiter hineinzoomen, um
          alle zu sehen.
        </Alert>
      )}
      {markers.length === 0 ? (
        <Typography variant="body2" color="text.secondary">
          Keine Marker in diesem Ausschnitt.
        </Typography>
      ) : (
        <MarkerResultList
          markers={sorted}
          categories={categories}
          onSelect={onSelect}
        />
      )}
    </Box>
  );
};

export default ListPanel;
