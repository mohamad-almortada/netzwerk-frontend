import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  ZoomControl,
  useMap,
  useMapEvents,
} from 'react-leaflet';
import MiniDrawer from './MiniDrawer';
import MarkerPopup from './MarkerPopup';
import CreateMarkerDialog from './CreateMarkerDialog';
import AccountDialog from './AccountDialog';
import SidePanel, { PANEL_LEFT, PANEL_WIDTH } from './SidePanel';
import SearchPanel from './SearchPanel';
import ListPanel from './ListPanel';
import CustomizePanel from './CustomizePanel';
import { loadSettings, saveSettings } from '../services/settings';
import { STATUS_COLORS, STATUS_LABEL } from '../markerMeta';
import 'leaflet/dist/leaflet.css';
import '../map.css';
import DirectionsTransitFilledIcon from '@mui/icons-material/DirectionsTransitFilled';
import L from 'leaflet';
import axios from 'axios';
import 'leaflet/dist/images/marker-shadow.png';
import 'leaflet/dist/images/marker-icon.png';
import { renderToStaticMarkup } from 'react-dom/server';
import { useState, useEffect, useCallback, useRef } from 'react';
import apiClient from '../services/httpService';
import {
  getUser,
  isGuest,
  logout,
  errorMessage,
} from '../services/authService';

import CssBaseline from '@mui/material/CssBaseline';
import Container from '@mui/material/Container';
import Paper from '@mui/material/Paper';
import TextField from '@mui/material/TextField';
import MenuItem from '@mui/material/MenuItem';
import Snackbar from '@mui/material/Snackbar';
import Alert from '@mui/material/Alert';

const PANEL_TITLES = {
  search: 'Suche',
  list: 'Liste',
  customize: 'Anpassen',
};
// Carto-Basemaps verlangen inzwischen einen API-Key; OSM-Kacheln sind frei (Nutzungsrichtlinie beachten).
const TILE_URL =
  import.meta.env.VITE_TILE_URL ??
  'https://tile.openstreetmap.org/{z}/{x}/{y}.png';

const createCustomIcon = (ReactIconComponent, backgroundColor) => {
  const iconHTML = renderToStaticMarkup(
    <div
      style={{
        backgroundColor,
        borderRadius: '50%',
        padding: '10px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <ReactIconComponent style={{ color: 'white' }} />
    </div>,
  );

  return L.divIcon({
    html: iconHTML,
    className: 'custom-div-icon',
    iconSize: [40, 40],
    iconAnchor: [20, 40],
  });
};

const icons = Object.fromEntries(
  Object.entries(STATUS_COLORS).map(([status, color]) => [
    status,
    createCustomIcon(DirectionsTransitFilledIcon, color),
  ]),
);

// Meldet den sichtbaren Kartenausschnitt (Backend verlangt Lat ±90, Lon ±180) und Klicks.
const MapEvents = ({ onBoundsChange, onMapClick }) => {
  const map = useMap();
  const report = useCallback(() => {
    const b = map.getBounds();
    onBoundsChange({
      minLat: Math.max(-90, b.getSouth()),
      maxLat: Math.min(90, b.getNorth()),
      minLon: Math.max(-180, b.getWest()),
      maxLon: Math.min(180, b.getEast()),
    });
  }, [map, onBoundsChange]);

  useMapEvents({ moveend: report, click: (e) => onMapClick(e.latlng) });
  useEffect(() => {
    report();
  }, [report]);
  return null;
};

const MainMap = () => {
  const user = getUser();
  const guest = isGuest();

  const [markers, setMarkers] = useState([]);
  const [total, setTotal] = useState(0);
  const [bounds, setBounds] = useState(null);
  const [categories, setCategories] = useState([]);
  const [categoryId, setCategoryId] = useState('');
  // Sortierung der Liste; bestimmt auch, welche Marker bei Überfüllung (> pageSize) geladen werden.
  const [sort, setSort] = useState('newest');
  const [settings, setSettings] = useState(loadSettings);
  const pageSize = settings.pageSize;
  const [myVotes, setMyVotes] = useState({});
  const [createAt, setCreateAt] = useState(null);
  const [notice, setNotice] = useState(null);
  const [accountOpen, setAccountOpen] = useState(false);
  // Welches Seitenpanel offen ist: 'search' | 'list' | 'customize' | null
  const [activePanel, setActivePanel] = useState(null);
  const [map, setMap] = useState(null);
  const markerRefs = useRef({});

  const notify = (message, severity = 'info') =>
    setNotice({ message, severity });

  // Kategorien und eigene Stimmen einmalig laden
  useEffect(() => {
    apiClient
      .get('Category')
      .then((res) => setCategories(res.data))
      .catch((err) => console.error('Kategorien:', errorMessage(err)));
    if (!guest) {
      apiClient
        .get('Vote')
        .then((res) =>
          setMyVotes(Object.fromEntries(res.data.map((v) => [v.markerId, v]))),
        )
        .catch((err) => console.error('Stimmen:', errorMessage(err)));
    }
  }, [guest]);

  // Marker nur für den sichtbaren Ausschnitt laden (entprellt, laufende Anfrage wird abgebrochen)
  useEffect(() => {
    if (!bounds) return undefined;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const res = await apiClient.get('Marker', {
          params: {
            ...bounds,
            categoryId: categoryId || undefined,
            sort,
            pageSize,
          },
          signal: controller.signal,
        });
        setMarkers(res.data);
        setTotal(Number(res.headers['x-total-count'] ?? res.data.length));
      } catch (err) {
        if (!axios.isCancel(err))
          notify(`Marker laden: ${errorMessage(err)}`, 'error');
      }
    }, 300);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [bounds, categoryId, sort, pageSize]);

  const updateSettings = (patch) =>
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      saveSettings(next);
      return next;
    });

  // Ausgeblendete Status werden clientseitig gefiltert: das Backend kennt nur einen einzelnen status-Filter.
  const shownMarkers = markers.filter(
    (m) => settings.statuses[m.status] ?? true,
  );

  const handleMapClick = (latlng) => {
    if (guest) {
      notify(
        'Als Gast kannst du nur ansehen. Melde dich an, um Marker anzulegen.',
      );
      return;
    }
    setCreateAt(latlng);
  };

  const handleCreated = (marker) => {
    setMarkers((prev) => [...prev, marker]);
    setTotal((t) => t + 1);
    setCreateAt(null);
    notify('Marker angelegt (wartet auf Bestätigung).', 'success');
  };

  const handleVote = async (marker, value) => {
    try {
      const existing = myVotes[marker.id];
      // Gleiche Stimme nochmal = zurückziehen
      const res =
        existing?.voteValue === value
          ? await apiClient.delete(`Vote/${existing.id}`)
          : await apiClient.post('Vote', {
              markerId: marker.id,
              voteValue: value,
            });
      const { vote, score, markerStatus } = res.data;
      setMyVotes((prev) => {
        const next = { ...prev };
        if (existing?.voteValue === value) delete next[marker.id];
        else next[marker.id] = vote;
        return next;
      });
      setMarkers((prev) =>
        prev.map((m) =>
          m.id === marker.id ? { ...m, score, status: markerStatus } : m,
        ),
      );
    } catch (err) {
      notify(errorMessage(err), 'error');
    }
  };

  const handleDelete = async (marker) => {
    if (!window.confirm(`Marker „${marker.title}“ löschen?`)) return;
    try {
      await apiClient.delete(`Marker/${marker.id}`);
      setMarkers((prev) => prev.filter((m) => m.id !== marker.id));
      setTotal((t) => Math.max(0, t - 1));
    } catch (err) {
      notify(errorMessage(err), 'error');
    }
  };

  // Aus Suche/Liste: Karte fliegt zum Marker, der Marker wird ggf. ergänzt und sein Popup geöffnet.
  const focusMarker = (marker) => {
    if (!map) return;
    if (!(settings.statuses[marker.status] ?? true)) {
      notify(
        `Dieser Marker ist ausgeblendet (${STATUS_LABEL[marker.status]}). Unter „Anpassen“ einblenden.`,
      );
      return;
    }
    setMarkers((prev) =>
      prev.some((m) => m.id === marker.id) ? prev : [...prev, marker],
    );
    map.flyTo([marker.lat, marker.lon], Math.max(map.getZoom(), 14), {
      duration: 0.8,
    });
    setTimeout(() => markerRefs.current[marker.id]?.openPopup(), 1000);
  };

  const handleSelect = (id) => {
    if (id === 'account') setAccountOpen(true);
    else setActivePanel((current) => (current === id ? null : id));
  };

  const handleLogout = async () => {
    await logout();
    window.location.reload();
  };

  return (
    <div
      className={settings.mapStyle === 'light' ? 'map-light' : undefined}
      style={{
        height: '100vh',
        width: '100vw',
        padding: '0',
        margin: '0',
        position: 'relative',
      }}
    >
      <MiniDrawer
        userLabel={user?.username ?? 'Gast'}
        onLogout={handleLogout}
        activeId={activePanel}
        disabledIds={user ? [] : ['account']}
        onSelect={handleSelect}
      />
      {activePanel && (
        <SidePanel
          title={PANEL_TITLES[activePanel]}
          onClose={() => setActivePanel(null)}
        >
          {activePanel === 'search' ? (
            <SearchPanel categories={categories} onSelect={focusMarker} />
          ) : activePanel === 'list' ? (
            <ListPanel
              markers={shownMarkers}
              hidden={markers.length - shownMarkers.length}
              total={total}
              limit={pageSize}
              sort={sort}
              onSortChange={setSort}
              categories={categories}
              onSelect={focusMarker}
            />
          ) : (
            <CustomizePanel settings={settings} onChange={updateSettings} />
          )}
        </SidePanel>
      )}
      {accountOpen && (
        <AccountDialog
          user={user}
          onClose={() => setAccountOpen(false)}
          onLoggedOut={handleLogout}
          onNotify={notify}
        />
      )}

      <CssBaseline />
      <Paper
        elevation={4}
        sx={{
          position: 'absolute',
          top: 12,
          left: activePanel ? PANEL_LEFT + PANEL_WIDTH + 12 : 88,
          zIndex: 1000,
          p: 1,
        }}
      >
        <TextField
          select
          size="small"
          label="Kategorie"
          value={categoryId}
          onChange={(e) => setCategoryId(e.target.value)}
          sx={{ minWidth: 180 }}
        >
          <MenuItem value="">Alle</MenuItem>
          {categories.map((c) => (
            <MenuItem key={c.id} value={c.id}>
              {c.name}
            </MenuItem>
          ))}
        </TextField>
      </Paper>
      <Container
        maxWidth="xl"
        style={{
          height: '100%',
          width: 'calc(100vw-20px)',
          padding: '0',
          margin: '0',
        }}
      >
        <MapContainer
          className=""
          center={[51.2562, 7.15]}
          zoom={6}
          attributionControl
          zoomControl={false}
          ref={setMap}
          style={{ height: '100%', width: '100vw', padding: '0', margin: '0' }}
        >
          <TileLayer
            url={TILE_URL}
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>-Mitwirkende'
            className="dark-tiles"
          />
          <MapEvents onBoundsChange={setBounds} onMapClick={handleMapClick} />
          <div className="my-zoom-control">
            <ZoomControl position="topright" />
          </div>
          {shownMarkers.map((marker) => (
            <Marker
              position={[marker.lat, marker.lon]}
              key={marker.id}
              ref={(ref) => {
                if (ref) markerRefs.current[marker.id] = ref;
                else delete markerRefs.current[marker.id];
              }}
              icon={icons[marker.status] ?? icons.pending}
            >
              <Popup>
                <MarkerPopup
                  marker={marker}
                  categories={categories}
                  user={user}
                  myVote={myVotes[marker.id]}
                  onVote={handleVote}
                  onDelete={handleDelete}
                />
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </Container>

      {createAt && (
        <CreateMarkerDialog
          position={createAt}
          categories={categories}
          onClose={() => setCreateAt(null)}
          onCreated={handleCreated}
        />
      )}

      <Snackbar
        open={Boolean(notice)}
        autoHideDuration={5000}
        onClose={(_, reason) => reason !== 'clickaway' && setNotice(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        {notice && <Alert severity={notice.severity}>{notice.message}</Alert>}
      </Snackbar>
      {total > pageSize && (
        <Alert
          severity="warning"
          sx={{ position: 'absolute', bottom: 12, left: 88, zIndex: 1000 }}
        >
          {total} Marker im Ausschnitt, angezeigt werden {pageSize}. Zoom näher
          heran.
        </Alert>
      )}
    </div>
  );
};

export default MainMap;
