import List from '@mui/material/List';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemText from '@mui/material/ListItemText';
import Chip from '@mui/material/Chip';
import Box from '@mui/material/Box';
import { STATUS_LABEL, STATUS_CHIP_COLOR } from '../markerMeta';

/** Marker als anklickbare Liste (Suche und Liste). */
const MarkerResultList = ({ markers, categories, onSelect }) => (
  <List dense disablePadding>
    {markers.map((m) => {
      const names = m.categoryIds
        .map((id) => categories.find((c) => c.id === id)?.name)
        .filter(Boolean);
      return (
        <ListItemButton key={m.id} onClick={() => onSelect(m)} divider>
          <ListItemText
            primary={m.title}
            secondary={
              <>
                von {m.ownerUsername ?? 'unbekannt'} · Bewertung {m.score}
                <Box
                  component="span"
                  sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap', mt: 0.5 }}
                >
                  <Chip
                    size="small"
                    label={STATUS_LABEL[m.status] ?? m.status}
                    color={STATUS_CHIP_COLOR[m.status] ?? 'default'}
                  />
                  {names.map((n) => (
                    <Chip key={n} size="small" variant="outlined" label={n} />
                  ))}
                </Box>
              </>
            }
            slotProps={{ secondary: { component: 'div' } }}
          />
        </ListItemButton>
      );
    })}
  </List>
);

export default MarkerResultList;
