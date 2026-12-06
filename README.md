# netzwerk-frontend

Frontend der Netzwerk-App: eine interaktive Karte mit Markern (Kategorie-Filter, Anlegen per Kartenklick,
Bewertung). Anmeldung, Registrierung oder Gast-Zugang. Die Daten kommen aus dem Backend
[`netzwerk-net`](https://github.com/mohamad-almortada/netzwerk-net) (.NET).

## Stack
React 19 · Vite · MUI · Leaflet / react-leaflet · axios · React Router

## Voraussetzungen
- Node.js 20.19 oder neuer (oder 22.12+)
- Laufendes Backend `netzwerk-net` (Standard: `http://localhost:5094/api`)

## Start
```bash
npm install
npm run dev      # http://localhost:3000
```

| Befehl | Zweck |
|---|---|
| `npm run dev` | Dev-Server (Port 3000) |
| `npm run build` | Produktions-Build nach `build/` |
| `npm run preview` | Build lokal ansehen |
| `npm run lint` | ESLint über `src/` |

## Struktur
```
index.html            Vite-Einstieg
src/index.jsx         App, Theme, Routing (ohne Token: Login)
src/components/       Login, MainMap, MarkerPopup, CreateMarkerDialog, MiniDrawer, NoPage
src/services/         authService (Token, Refresh) und httpService (axios)
```

## Konfiguration
Über Vite-Variablen, siehe `.env.example` (werden beim Build eingebacken):

| Variable | Standard |
|---|---|
| `VITE_API_URL` | `http://localhost:5094/api` |
| `VITE_TILE_URL` | OpenStreetMap-Kacheln |

Port 3000 und der Ausgabeordner `build/` sind in `vite.config.js` gesetzt. Das Backend erlaubt per CORS
standardmäßig nur `http://localhost:3000`.

## Abhängigkeiten
Dependabot prüft wöchentlich auf Updates (`.github/dependabot.yml`). Nach Änderungen an `package.json`
immer auch `package-lock.json` mit committen.
