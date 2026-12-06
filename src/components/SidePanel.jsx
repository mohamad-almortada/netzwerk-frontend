import Paper from '@mui/material/Paper';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import IconButton from '@mui/material/IconButton';
import CloseIcon from '@mui/icons-material/Close';

export const PANEL_WIDTH = 340;
// Breite der eingeklappten Seitenleiste (MiniDrawer) plus Abstand.
export const PANEL_LEFT = 72;

/** Schwebendes Panel neben der Seitenleiste; liegt über der Karte, unter der aufgeklappten Leiste. */
const SidePanel = ({ title, onClose, children }) => (
  <Paper
    elevation={6}
    role="region"
    aria-label={title}
    sx={{
      position: 'absolute',
      top: 12,
      bottom: 12,
      left: PANEL_LEFT,
      width: PANEL_WIDTH,
      zIndex: 1100,
      display: 'flex',
      flexDirection: 'column',
      overflow: 'hidden',
    }}
  >
    <Box sx={{ display: 'flex', alignItems: 'center', px: 2, py: 1 }}>
      <Typography variant="h6" sx={{ flexGrow: 1 }}>
        {title}
      </Typography>
      <IconButton size="small" onClick={onClose} aria-label="Panel schließen">
        <CloseIcon />
      </IconButton>
    </Box>
    <Box sx={{ flexGrow: 1, overflowY: 'auto', px: 2, pb: 2 }}>{children}</Box>
  </Paper>
);

export default SidePanel;
