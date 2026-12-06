# netzwerk-frontend

React-Frontend der Netzwerk-App: interaktive Karte (Leaflet) mit Markern, Kategorie-Filter, Anlegen per Kartenklick, Bewertung (+1/−1),
Login/Registrierung/Gast-Modus. Daten aus dem .NET-Backend (Repo `netzwerk-net`, lokal `../netzwerk-backend`, dort steht das Rechtemodell in `CLAUDE.md`).

GitHub: `mohamad-almortada/netzwerk-frontend` (Hauptrepo-Account, nicht MoPlayground). Default-Branch `main`.

## Stack
- React 19 + react-dom (**beide direkt in `package.json`, gleiche Version halten**: sonst „Incompatible React versions“), Vite 8, react-router-dom 7
- MUI 6 (+ Emotion) für UI, Bootstrap-CSS global, Leaflet / react-leaflet 5 für die Karte, axios für die API
- ESLint 9 Flat Config (`eslint.config.js`), Prettier in `.prettierrc` (Single Quotes, Semikolons, Trailing Commas)

## Befehle
| Befehl | Zweck |
|---|---|
| `npm run dev` (oder `npm start`) | Dev-Server auf **http://localhost:3000** |
| `npm run build` | Produktions-Build nach `build/` |
| `npm run preview` | Build lokal ansehen |
| `npm run lint` | ESLint über `src/` – muss ohne Meldungen durchlaufen |
| `docker build -t netzwerk-web .` | nginx-Image (`--build-arg VITE_API_URL=...`); komplettes Setup: `docker compose` im Backend-Repo |

Es gibt keine automatischen Tests. UI-Check: Backend starten (`dotnet run` im Backend-Repo), dann im Browser anmelden (Dev-Seed: `dev` / `dev12345`).

## Struktur
- `src/index.jsx` – dunkles MUI-Theme, Router (`/` → `MainMap`, `*` → `NoPage`); ohne Token wird `Login` angezeigt
- `src/components/`
  - `Login` – Tabs Anmelden / Registrieren, Button „Als Gast ansehen“
  - `MainMap` – Karte; lädt nur Marker im **sichtbaren Ausschnitt** (entprellt, `GET /Marker?minLat…&pageSize=500`), Kategorie-Filter, Klick auf die Karte öffnet `CreateMarkerDialog`
  - `MarkerPopup` – Details, Status-Chip, Bewertung, Löschen (nur Besitzer/Admin); `CreateMarkerDialog` – Formular für neuen Marker
  - `AccountDialog` – Passwort ändern (`PUT /Auth/password`, speichert das neue Token-Paar) und „Überall abmelden“; geöffnet über „Profile“ in der Seitenleiste (nicht für Gäste)
  - `MiniDrawer` (Seitenleiste: Suche, Liste, Konto, Anpassen + unten „Abmelden“; meldet Klicks über `onSelect(id)`), `SidePanel` (schwebendes Panel neben der Leiste; `MainMap` hält `activePanel` = `search|list|customize|null`, „Konto“ öffnet den `AccountDialog`)
  - `CustomizePanel` – Karteneinstellungen pro Gerät (`src/services/settings.js`, `localStorage` Key `netzwerk.settings`, `version: 1`, jeder ungültige Wert fällt einzeln auf den Standard zurück): Kartenstil dunkel/hell (Klasse `map-light` am Wurzel-`div` schaltet den CSS-Filter ab), Status ein/aus, Marker pro Abfrage (100/250/500). Status werden **clientseitig** ausgeblendet (das Backend kennt nur einen einzelnen `status`-Filter); die Liste zeigt „(n ausgeblendet)“, die Suche bleibt davon unberührt
  - `ListPanel` – Marker des **Kartenausschnitts** (dieselben Daten wie die Karte, kein zweiter Request), Sortierung `newest|oldest|score|title`; `MainMap` hält `sort` und schickt es als `sort`-Parameter mit (bestimmt bei > `PAGE_SIZE` Markern, welche geladen werden). Die Liste sortiert zusätzlich clientseitig mit derselben Reihenfolge wie das Backend, damit sie nach Anlegen/Bewerten/Löschen sofort stimmt; `total` wird dort mitgeführt
  - `SearchPanel` – Textsuche (`GET /Marker?q=…&sort=newest`, ab 2 Zeichen, entprellt, „Mehr laden“ über `X-Total-Count`), Treffer als `MarkerResultList`; Klick ruft `MainMap.focusMarker` (flyTo, Marker ggf. nachladen, Popup öffnen; ist sein Status ausgeblendet, kommt stattdessen ein Hinweis). `src/markerMeta.js` hält Status-Texte und -Farben für Karte, Popup und Listen
- `src/services/authService.js` – Token-Speicher (`localStorage` Key `netzwerk.auth`), Login/Registrierung/Gast, **Refresh (single-flight)**, `errorMessage()` für ProblemDetails
- `src/services/httpService.js` – axios-Client; Bearer-Token, bei 401 einmal Refresh + Wiederholung, sonst Abmelden
- `src/map.css` – dunkle Kacheln (CSS-Filter auf OSM-Kacheln)
- `public/` – nur `favicon.ico`, `manifest.json`, `robots.txt`

## Zusammenspiel mit dem Backend (`netzwerk-net`, lokal `../netzwerk-backend`)
Beide Repos werden **zusammen** betrachtet; der Vertrag steht im Backend-`CLAUDE.md` (Abschnitt „Zusammenspiel“):
- Das Frontend deutet **401 als abgelaufene Sitzung** (Refresh, sonst Abmelden). Fachliche Fehler müssen als 400/403/409 kommen, sonst wirft eine falsche Eingabe den Nutzer raus.
- Fehlertexte kommen aus ProblemDetails (`errors` bzw. `title`) über `errorMessage()`.
- Änderung an Routen, DTOs, Rollen oder Auth: Backend und Frontend im selben Zug anpassen, gleiche Branch-Namen, PRs gegenseitig verlinken.
- Lokal: Backend `dotnet run --launch-profile http` (:5094) + `npm run dev` (:3000), Logins `dev`/`dev12345` (Admin), `alice`/`alice12345`.

## Umgebung / Fallstricke
- Konfiguration über Vite-Variablen (siehe `.env.example`): `VITE_API_URL` (Standard `http://localhost:5094/api`), `VITE_TILE_URL` (Standard OSM). Sie werden **zur Build-Zeit** eingebacken.
- Das Backend erlaubt per CORS standardmäßig nur `http://localhost:3000` – darum ist der Port in `vite.config.js` fest (zusammen mit dem Ausgabeordner `build/`). Anderer Port/Host: im Backend `Cors:AllowedOrigins` anpassen.
- Marker-Farbe = Status: grün bestätigt, orange offen, grau abgelehnt. Gäste (`isGuest()`) sehen nur; ein Klick auf die Karte zeigt einen Hinweis statt des Dialogs.
- Marker pro Abfrage steht in den Einstellungen (nicht mehr als Konstante in `MainMap`); `SearchPanel` hat eine eigene Seitengröße (20).
- Kartenkacheln: Carto-Basemaps verlangen inzwischen einen API-Key („API KEY REQUIRED“-Wasserzeichen); deshalb OSM-Kacheln mit Attribution. Für Produktion ggf. eigenen Tile-Anbieter über `VITE_TILE_URL` setzen (OSM-Nutzungsrichtlinie beachten).
- `vite.config.js` teilt Vendor-Code in die Chunks `mui`, `map`, `react`, `vendor`, damit keine Größenwarnung (>500 kB) entsteht.
- ESLint bleibt auf Version 9 (`eslint-plugin-react` unterstützt ESLint 10 noch nicht), MUI bleibt auf 6 (Migration auf 9 ist ein eigener Schritt). Beides sperrt `.github/dependabot.yml` für Major-Updates.
- Kein GitHub Actions (bewusste Entscheidung); `npm run lint` und `npm run build` laufen lokal.
- Die Breite `calc(100vw-20px)` im `Container` von `MainMap` ist ungültiges CSS (Altlast, ohne Wirkung) – nicht „reparieren“, ohne das Layout zu prüfen.

## Arbeitsweise
- Änderungen über Branch + PR gegen `main`; vor dem Commit `npm run lint` und `npm run build` (beide warnungsfrei).
- `gh` braucht für diesen Repo den Account `mohamad-almortada` (`GH_TOKEN=$(gh auth token --user mohamad-almortada)`).
- Nach Änderungen an `package.json` immer `package-lock.json` mitcommitten und `npm audit` prüfen (Stand: 0).

## Bewusst entfernt (steht in der Git-Historie)
`react-scripts` (CRA), `keycloak-js` + `keycloackService.js` (Login läuft jetzt über das Backend-JWT), `@maptiler/sdk`, `styled-components`, `@mui/styled-engine-sc`,
`Protected.jsx`, `Logo.svg`, Carto-Tile-URL, das ziehbare Demo-Marker-Objekt in London.
