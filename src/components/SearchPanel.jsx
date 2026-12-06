import { useEffect, useState } from 'react';
import axios from 'axios';
import Box from '@mui/material/Box';
import TextField from '@mui/material/TextField';
import MenuItem from '@mui/material/MenuItem';
import Button from '@mui/material/Button';
import Alert from '@mui/material/Alert';
import Typography from '@mui/material/Typography';
import apiClient from '../services/httpService';
import { errorMessage } from '../services/authService';
import MarkerResultList from './MarkerResultList';

const PAGE_SIZE = 20;
const MIN_LENGTH = 2;

/** Textsuche über alle sichtbaren Marker (nicht nur den Kartenausschnitt). */
const SearchPanel = ({ categories, onSelect }) => {
  const [text, setText] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [results, setResults] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const query = text.trim();
  const active = query.length >= MIN_LENGTH;

  // Neue Suche (entprellt); veraltete Antworten werden per Abbruch verworfen.
  useEffect(() => {
    if (!active) return undefined;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setLoading(true);
      setError('');
      try {
        const res = await apiClient.get('Marker', {
          params: {
            q: query,
            categoryId: categoryId || undefined,
            sort: 'newest',
            pageSize: PAGE_SIZE,
          },
          signal: controller.signal,
        });
        setResults(res.data);
        setTotal(Number(res.headers['x-total-count'] ?? res.data.length));
        setPage(1);
        setLoading(false);
      } catch (err) {
        if (axios.isCancel(err)) return;
        setError(errorMessage(err));
        setLoading(false);
      }
    }, 300);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [active, query, categoryId]);

  const loadMore = async () => {
    setLoading(true);
    try {
      const res = await apiClient.get('Marker', {
        params: {
          q: query,
          categoryId: categoryId || undefined,
          sort: 'newest',
          pageSize: PAGE_SIZE,
          page: page + 1,
        },
      });
      setResults((prev) => [...prev, ...res.data]);
      setPage(page + 1);
    } catch (err) {
      setError(errorMessage(err));
    }
    setLoading(false);
  };

  return (
    <Box sx={{ display: 'grid', gap: 1.5 }}>
      <TextField
        autoFocus
        size="small"
        label="Suchen"
        placeholder="Titel oder Beschreibung"
        value={text}
        onChange={(e) => setText(e.target.value)}
        slotProps={{ htmlInput: { maxLength: 100 } }}
      />
      <TextField
        select
        size="small"
        label="Kategorie"
        value={categoryId}
        onChange={(e) => setCategoryId(e.target.value)}
      >
        <MenuItem value="">Alle</MenuItem>
        {categories.map((c) => (
          <MenuItem key={c.id} value={c.id}>
            {c.name}
          </MenuItem>
        ))}
      </TextField>

      {error && <Alert severity="error">{error}</Alert>}
      {!active && (
        <Typography variant="body2" color="text.secondary">
          Mindestens {MIN_LENGTH} Zeichen eingeben.
        </Typography>
      )}
      {active && !loading && !error && results.length === 0 && (
        <Typography variant="body2" color="text.secondary">
          Keine Treffer.
        </Typography>
      )}
      {active && results.length > 0 && (
        <>
          <Typography variant="caption" color="text.secondary">
            {total} Treffer
          </Typography>
          <MarkerResultList
            markers={results}
            categories={categories}
            onSelect={onSelect}
          />
          {results.length < total && (
            <Button onClick={loadMore} disabled={loading}>
              Mehr laden
            </Button>
          )}
        </>
      )}
    </Box>
  );
};

export default SearchPanel;
