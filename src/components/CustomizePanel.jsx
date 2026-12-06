import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import FormGroup from '@mui/material/FormGroup';
import FormControlLabel from '@mui/material/FormControlLabel';
import Checkbox from '@mui/material/Checkbox';
import TextField from '@mui/material/TextField';
import MenuItem from '@mui/material/MenuItem';
import Button from '@mui/material/Button';
import { PAGE_SIZES, STATUSES, DEFAULT_SETTINGS } from '../services/settings';
import { STATUS_LABEL } from '../markerMeta';

/** Karteneinstellungen; gelten pro Gerät und sofort. */
const CustomizePanel = ({ settings, onChange }) => (
  <Box sx={{ display: 'grid', gap: 2 }}>
    <Box>
      <Typography variant="subtitle2" gutterBottom>
        Kartenstil
      </Typography>
      <ToggleButtonGroup
        exclusive
        size="small"
        fullWidth
        value={settings.mapStyle}
        onChange={(_, value) => value && onChange({ mapStyle: value })}
      >
        <ToggleButton value="dark">Dunkel</ToggleButton>
        <ToggleButton value="light">Hell</ToggleButton>
      </ToggleButtonGroup>
    </Box>

    <Box>
      <Typography variant="subtitle2">Marker anzeigen</Typography>
      <FormGroup>
        {STATUSES.map((status) => (
          <FormControlLabel
            key={status}
            label={STATUS_LABEL[status]}
            control={
              <Checkbox
                checked={settings.statuses[status]}
                onChange={(e) =>
                  onChange({
                    statuses: {
                      ...settings.statuses,
                      [status]: e.target.checked,
                    },
                  })
                }
              />
            }
          />
        ))}
      </FormGroup>
    </Box>

    <TextField
      select
      size="small"
      label="Marker pro Abfrage"
      helperText="Mehr Marker brauchen mehr Zeit beim Laden."
      value={settings.pageSize}
      onChange={(e) => onChange({ pageSize: Number(e.target.value) })}
    >
      {PAGE_SIZES.map((n) => (
        <MenuItem key={n} value={n}>
          {n}
        </MenuItem>
      ))}
    </TextField>

    <Button onClick={() => onChange(structuredClone(DEFAULT_SETTINGS))}>
      Zurücksetzen
    </Button>
  </Box>
);

export default CustomizePanel;
