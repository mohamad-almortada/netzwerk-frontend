# netzwerk-frontend

React-Frontend der Netzwerk-App: interaktive Karte (Leaflet) mit Adress-Markern, Login über Keycloak,
Daten aus dem .NET-Backend (Repo `netzwerk-net`).

GitHub: `mohamad-almortada/netzwerk-frontend` (Hauptrepo-Account, nicht MoPlayground). Default-Branch `main`.

## Stack
- React 19, Vite 8 (`@vitejs/plugin-react`), react-router-dom 7
- MUI 6 (+ Emotion) für UI, Bootstrap-CSS global, Leaflet / react-leaflet 5 für die Karte
- keycloak-js 26 (Login), axios (API)
- ESLint 9 Flat Config (`eslint.config.js`), Prettier-Settings in `.prettierrc` (Single Quotes, Semikolons, Trailing Commas)

## Befehle
| Befehl | Zweck |
|---|---|
| `npm run dev` (oder `npm start`) | Dev-Server auf **http://localhost:3000** |
| `npm run build` | Produktions-Build nach `build/` |
| `npm run preview` | Build lokal ansehen |
| `npm run lint` | ESLint über `src/` – muss ohne Meldungen durchlaufen |

Es gibt keine Tests (der CRA-Boilerplate-Test wurde entfernt).

## Struktur
- `index.html` – Vite-Einstieg (Root, nicht `public/`), lädt `src/index.jsx`
- `src/index.jsx` – Keycloak-Init, dunkles MUI-Theme, Router (`/` → `MainMap`, `*` → `NoPage`)
- `src/components/` – `MainMap` (Karte, Marker, lädt Adressen), `MiniDrawer` (Seitenleiste), `NoPage` (404)
- `src/services/` – `keycloackService.js` (Dateiname so geschrieben!), `httpService.js` (axios + Bearer-Token)
- `public/` – nur `favicon.ico`, `manifest.json`, `robots.txt`

## Umgebung / Fallstricke
- **Alles hartkodiert, keine `.env`:** Keycloak `http://localhost:8080/` (Realm `netzwerk`, Client `react-client`),
  API `http://localhost:5094/api`. Für Deployment müsste das auf `import.meta.env.VITE_*` umgestellt werden.
- Port **3000** und Ausgabeordner **`build/`** sind in `vite.config.js` bewusst wie bei Create React App gesetzt
  (Keycloak-Redirect-URIs, Deploy). Nicht ändern, ohne Keycloak-Client anzupassen.
- Login ist `login-required`: Ohne laufendes Keycloak zeigt die App nur „Loading...“. Zum Testen werden
  Keycloak (:8080) und das Backend (:5094) gebraucht.
- `MainMap.jsx` ruft `/GeoLocation` mit absoluter URL auf, `handleMarkerClick` nutzt dagegen die `baseURL`
  (`User/{lat}/{lng}`) – uneinheitlich, funktioniert aber.
- `vite.config.js` teilt Vendor-Code in die Chunks `mui`, `map`, `vendor`, damit Vite keine Größenwarnung
  (>500 kB) ausgibt.
- ESLint bleibt auf Version 9: `eslint-plugin-react` unterstützt ESLint 10 noch nicht.

## Arbeitsweise
- Änderungen über Branch + PR gegen `main`; vor dem Commit `npm run lint` und `npm run build` (beide warnungsfrei).
- `gh` braucht für diesen Repo den Account `mohamad-almortada` (`GH_TOKEN=$(gh auth token --user mohamad-almortada)`).
- Keine Dependabot-Altlasten ansammeln: nach Änderungen an `package.json` immer `package-lock.json` mitcommitten
  (war der Grund für 400 Alerts) und `npm audit` prüfen (Stand: 0).

## Bewusst entfernt (steht in der Git-Historie)
`react-scripts` (CRA), `@maptiler/sdk`, `styled-components`, `@mui/styled-engine-sc`, `Protected.jsx`
(Route-Guard, durch `login-required` überflüssig), `Logo.svg`, leere CSS-Dateien, CDN-Links für Leaflet-CSS
(kommt per npm).
