# netzwerk-frontend

Frontend der Netzwerk-App: eine interaktive Karte mit Adress-Markern. Ein Klick auf einen Marker zeigt
die zugehörigen Benutzer. Die Daten kommen aus dem Backend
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
src/index.jsx         App, Theme, Routing
src/components/       MainMap (Karte), MiniDrawer (Seitenleiste), NoPage
src/services/         API-Client und Anmeldung
```

## Konfiguration
Die API-Adresse und die Anmeldung werden in `src/services/` festgelegt. Port 3000 und der Ausgabeordner
`build/` sind in `vite.config.js` gesetzt.

## Abhängigkeiten
Dependabot prüft wöchentlich auf Updates (`.github/dependabot.yml`). Nach Änderungen an `package.json`
immer auch `package-lock.json` mit committen.
