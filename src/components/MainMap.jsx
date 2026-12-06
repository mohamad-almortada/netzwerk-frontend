import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  ZoomControl,
} from 'react-leaflet';
import MiniDrawer from './MiniDrawer';
import 'leaflet/dist/leaflet.css';
import DirectionsTransitFilledIcon from '@mui/icons-material/DirectionsTransitFilled';
import L from 'leaflet';
import 'leaflet/dist/images/marker-shadow.png';
import 'leaflet/dist/images/marker-icon.png';
import { renderToStaticMarkup } from 'react-dom/server';
import { useState, useEffect } from 'react';
import apiClient from '../services/httpService';

import CssBaseline from '@mui/material/CssBaseline';
import Container from '@mui/material/Container';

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

const homeIcon = createCustomIcon(DirectionsTransitFilledIcon, '#ffcccb');

const MainMap = () => {
  const [markers, setMarkers] = useState([]);
  const [toDisplayData, setToDisplayData] = useState({});

  useEffect(() => {
    const getAddresses = async () => {
      try {
        const res = await apiClient.get(
          'http://localhost:5094/api/GeoLocation',
        );
        setMarkers(res.data);
      } catch (err) {
        console.error('Error fetching addresses:', err.message);
      }
    };

    getAddresses();
  }, []);

  // Handle marker click: the popup content is tied to the clicked marker
  // (key), so a popup never shows data of a previously clicked marker.
  const handleMarkerClick = (marker, key) => {
    const base = { key, typ: marker.typ, address: marker.addressName };
    setToDisplayData({ ...base, loading: true });
    apiClient
      .get(`User/${marker.latitude}/${marker.longitude}`)
      .then((res) => {
        const users = Array.isArray(res.data) ? res.data : null;
        setToDisplayData((prev) =>
          prev.key === key ? { ...base, users } : prev,
        );
      })
      .catch((error) => {
        console.error('Error fetching user data:', error);
        setToDisplayData((prev) =>
          prev.key === key ? { ...base, error: true } : prev,
        );
      });
  };

  return (
    <div
      style={{
        height: '100vh',
        width: '100vw',
        padding: '0',
        margin: '0',
        position: 'relative',
      }}
    >
      <MiniDrawer />

      <CssBaseline />
      <Container
        maxWidth="xl"
        style={{
          height: '100%',
          padding: '0',
          margin: '0',
        }}
      >
        <MapContainer
          className=""
          center={[51.2562, 7.15]}
          zoom={6}
          zoomControl={false}
          style={{ height: '100%', width: '100vw', padding: '0', margin: '0' }}
        >
          <TileLayer
            url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
          />
          <div className="my-zoom-control">
            <ZoomControl position="topright" />
          </div>
          {markers &&
            markers.map((marker, index) => (
              <Marker
                position={[marker.latitude, marker.longitude]}
                key={index}
                icon={homeIcon}
                eventHandlers={{
                  click: () => handleMarkerClick(marker, index),
                }}
              >
                <Popup>
                  {toDisplayData.key === index && (
                    <div>
                      <h3>{toDisplayData.address}</h3>
                      <p>{toDisplayData.typ}</p>
                      {toDisplayData.loading ? (
                        <p>Loading...</p>
                      ) : toDisplayData.error ? (
                        <p>Users could not be loaded</p>
                      ) : toDisplayData.users && toDisplayData.users.length > 0 ? (
                        <ul>
                          {toDisplayData.users.map((user, i) => (
                            <li key={i}>{user.name}</li>
                          ))}
                        </ul>
                      ) : (
                        <p>No users found</p>
                      )}
                    </div>
                  )}
                </Popup>
              </Marker>
            ))}
        </MapContainer>
      </Container>
    </div>
  );
};

export default MainMap;
