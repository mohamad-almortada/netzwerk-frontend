import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import ThumbUpIcon from '@mui/icons-material/ThumbUp';
import ThumbDownIcon from '@mui/icons-material/ThumbDown';
import ThumbUpOutlinedIcon from '@mui/icons-material/ThumbUpOutlined';
import ThumbDownOutlinedIcon from '@mui/icons-material/ThumbDownOutlined';

const STATUS_LABEL = {
  verified: 'bestätigt',
  pending: 'unbestätigt',
  rejected: 'abgelehnt',
};
const STATUS_COLOR = {
  verified: 'success',
  pending: 'warning',
  rejected: 'default',
};

/** Inhalt des Marker-Popups: Details, Bewertung (+1/-1) und Löschen. */
const MarkerPopup = ({
  marker,
  categories,
  user,
  myVote,
  onVote,
  onDelete,
}) => {
  const own = user && marker.userId === user.id;
  const canVote = user && !own;
  const canDelete = user && (own || user.role === 'Admin');
  const names = marker.categoryIds
    .map((id) => categories.find((c) => c.id === id)?.name)
    .filter(Boolean);

  return (
    <Box sx={{ minWidth: 200 }}>
      <Typography variant="h6" component="h3" sx={{ color: 'black' }}>
        {marker.title}
      </Typography>
      {marker.description && (
        <Typography variant="body2" sx={{ color: 'black' }}>
          {marker.description}
        </Typography>
      )}
      <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap', my: 1 }}>
        <Chip
          size="small"
          label={STATUS_LABEL[marker.status] ?? marker.status}
          color={STATUS_COLOR[marker.status] ?? 'default'}
        />
        {names.map((n) => (
          <Chip key={n} size="small" variant="outlined" label={n} />
        ))}
      </Box>
      <Typography variant="caption" sx={{ color: 'black' }} display="block">
        von {marker.ownerUsername ?? 'unbekannt'} · Bewertung {marker.score}
      </Typography>
      {canVote && (
        <Box>
          <IconButton
            aria-label="bestätigen"
            color="success"
            onClick={() => onVote(marker, 1)}
          >
            {myVote?.voteValue === 1 ? (
              <ThumbUpIcon />
            ) : (
              <ThumbUpOutlinedIcon />
            )}
          </IconButton>
          <IconButton
            aria-label="ablehnen"
            color="error"
            onClick={() => onVote(marker, -1)}
          >
            {myVote?.voteValue === -1 ? (
              <ThumbDownIcon />
            ) : (
              <ThumbDownOutlinedIcon />
            )}
          </IconButton>
        </Box>
      )}
      {canDelete && (
        <Button size="small" color="error" onClick={() => onDelete(marker)}>
          Löschen
        </Button>
      )}
    </Box>
  );
};

export default MarkerPopup;
