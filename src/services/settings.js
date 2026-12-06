// Karteneinstellungen pro Gerät (localStorage), unabhängig von Konto oder Gast.
const KEY = 'netzwerk.settings';
const VERSION = 1;

export const PAGE_SIZES = [100, 250, 500];
export const STATUSES = ['verified', 'pending', 'rejected'];

export const DEFAULT_SETTINGS = {
  mapStyle: 'dark', // 'dark' | 'light'
  statuses: { verified: true, pending: true, rejected: true },
  pageSize: 500,
};

/** Liest die Einstellungen; beschädigte oder unbekannte Werte fallen einzeln auf den Standard zurück. */
export const loadSettings = () => {
  let raw;
  try {
    raw = JSON.parse(localStorage.getItem(KEY));
  } catch {
    raw = null;
  }
  if (!raw || typeof raw !== 'object' || raw.version !== VERSION) {
    return structuredClone(DEFAULT_SETTINGS);
  }
  const statuses = Object.fromEntries(
    STATUSES.map((s) => [
      s,
      typeof raw.statuses?.[s] === 'boolean'
        ? raw.statuses[s]
        : DEFAULT_SETTINGS.statuses[s],
    ]),
  );
  return {
    mapStyle: ['dark', 'light'].includes(raw.mapStyle)
      ? raw.mapStyle
      : DEFAULT_SETTINGS.mapStyle,
    statuses,
    pageSize: PAGE_SIZES.includes(raw.pageSize)
      ? raw.pageSize
      : DEFAULT_SETTINGS.pageSize,
  };
};

export const saveSettings = (settings) => {
  try {
    localStorage.setItem(
      KEY,
      JSON.stringify({ version: VERSION, ...settings }),
    );
  } catch {
    // Speicher voll oder gesperrt: Einstellungen gelten dann nur bis zum Neuladen.
  }
};
