import axios from 'axios';

export const API_URL =
  import.meta.env.VITE_API_URL ?? 'http://localhost:5094/api';

const STORAGE_KEY = 'netzwerk.auth';

// Eigener Client ohne Interceptor, damit Auth-Aufrufe sich nicht selbst in die 401-Logik verheddern.
const plain = axios.create({ baseURL: API_URL });

export const getAuth = () => {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY));
  } catch {
    return null;
  }
};

export const getToken = () => getAuth()?.token ?? null;
export const isAuthenticated = () => Boolean(getToken());
// Gäste haben weder Nutzerprofil noch Refresh-Token und dürfen nur lesen.
export const isGuest = () => isAuthenticated() && !getAuth()?.user;
export const getUser = () => getAuth()?.user ?? null;

const store = (data) => {
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify({
      token: data.token,
      expiresAt: data.expiresAt,
      refreshToken: data.refreshToken ?? null,
      user: data.user ?? null,
    }),
  );
  return data;
};

// Nach Aufrufen, die ein neues Token-Paar liefern (z. B. Passwort ändern).
export const storeSession = store;

export const clearSession = () => localStorage.removeItem(STORAGE_KEY);

export const login = async (username, password) =>
  store((await plain.post('/Auth/login', { username, password })).data);

export const register = async (username, email, password) =>
  store(
    (await plain.post('/Auth/register', { username, email, password })).data,
  );

export const loginAsGuest = async () =>
  store((await plain.post('/Auth/guest')).data);

// Mehrere gleichzeitige 401er sollen nur einen Refresh auslösen (Refresh-Tokens sind Einmal-Tokens).
let refreshing = null;

export const refreshSession = () => {
  refreshing ??= doRefresh().finally(() => {
    refreshing = null;
  });
  return refreshing;
};

const doRefresh = async () => {
  const refreshToken = getAuth()?.refreshToken;
  const res = refreshToken
    ? await plain.post('/Auth/refresh', { refreshToken })
    : await plain.post('/Auth/guest'); // Gast-Token läuft nach 1 h ab: einfach neues holen
  return store(res.data);
};

export const logout = async () => {
  const refreshToken = getAuth()?.refreshToken;
  clearSession();
  if (refreshToken) {
    try {
      await plain.post('/Auth/logout', { refreshToken });
    } catch {
      // Abmelden darf nie am Netzwerk scheitern; das Token läuft ohnehin ab.
    }
  }
};

/** Liest eine verständliche Meldung aus Backend-Fehlern (ProblemDetails / Validierung). */
export const errorMessage = (err) => {
  const data = err.response?.data;
  if (data?.errors) return Object.values(data.errors).flat()[0];
  if (data?.title) return data.title;
  if (err.response?.status === 429)
    return 'Zu viele Anfragen, bitte kurz warten.';
  if (err.response) return `Fehler ${err.response.status}`;
  return 'Backend nicht erreichbar.';
};
