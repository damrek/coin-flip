// Language domain: supported locales and the translatable string keys.
// History stores language-neutral keys ('heads' / 'tails') and translates
// them at render time, so switching language re-labels existing history.

export type Lang = 'es' | 'en';

export type StringKey =
  | 'docTitle'
  | 'metaDescription'
  | 'heading'
  | 'subtitle'
  | 'hint'
  | 'heads'
  | 'tails'
  | 'historyTitle'
  | 'clear'
  | 'empty'
  | 'coinLabel'
  | 'langLabel'
  | 'historyLabel'
  | 'statsHeadsPct'
  | 'streakNow'
  | 'bestStreaks'
  | 'insightsTitle'
  | 'chartLabel'
  | 'fairness'
  | 'fairnessUnknown'
  | 'fairnessBalanced'
  | 'fairnessHeads'
  | 'fairnessTails'
  | 'statsWindow'
  | 'soundOn'
  | 'soundOff'
  | 'collapse'
  | 'expand'
  | 'speed'
  | 'zoomGroup'
  | 'zoomIn'
  | 'zoomOut'
  | 'zoomReset';

export type StringTable = Record<StringKey, string>;

export const STRINGS: Record<Lang, StringTable> = {
  es: {
    docTitle: 'Moneda',
    metaDescription: 'Lanza la moneda y deja que decida.',
    heading: 'Moneda',
    subtitle: 'Toca la moneda y deja que decida.',
    hint: 'Pulsa la moneda',
    heads: 'Cara',
    tails: 'Cruz',
    historyTitle: 'Histórico',
    clear: 'Limpiar',
    empty: 'Aún no hay lanzamientos.',
    coinLabel: 'Lanzar la moneda',
    langLabel: 'Idioma',
    historyLabel: 'Histórico de lanzamientos',
    statsHeadsPct: 'Cara %',
    streakNow: 'Racha actual',
    bestStreaks: 'Mejor racha',
    insightsTitle: 'Análisis',
    chartLabel: 'Evolución de caras',
    fairness: 'Equidad',
    fairnessUnknown: 'Datos insuficientes',
    fairnessBalanced: 'Equilibrada',
    fairnessHeads: 'Sesgo a cara',
    fairnessTails: 'Sesgo a cruz',
    statsWindow: 'Últimos lanzamientos guardados',
    soundOn: 'Activar sonido',
    soundOff: 'Desactivar sonido',
    collapse: 'Ocultar',
    expand: 'Mostrar',
    speed: 'Vel',
    zoomGroup: 'Zoom de la moneda',
    zoomIn: 'Acercar la moneda',
    zoomOut: 'Alejar la moneda',
    zoomReset: 'Restablecer zoom',
  },
  en: {
    docTitle: 'Coin Toss',
    metaDescription: 'Toss the coin and let it decide.',
    heading: 'Coin Toss',
    subtitle: 'Toss the coin and let it decide.',
    hint: 'Toss the coin',
    heads: 'Heads',
    tails: 'Tails',
    historyTitle: 'History',
    clear: 'Clear',
    empty: 'No tosses yet.',
    coinLabel: 'Toss the coin',
    langLabel: 'Language',
    historyLabel: 'Toss history',
    statsHeadsPct: 'Heads %',
    streakNow: 'Current streak',
    bestStreaks: 'Best streaks',
    insightsTitle: 'Insights',
    chartLabel: 'Heads share over time',
    fairness: 'Fairness',
    fairnessUnknown: 'Not enough data',
    fairnessBalanced: 'Balanced',
    fairnessHeads: 'Heads bias',
    fairnessTails: 'Tails bias',
    statsWindow: 'Recent saved tosses',
    soundOn: 'Turn sound on',
    soundOff: 'Turn sound off',
    collapse: 'Hide',
    expand: 'Show',
    speed: 'Speed',
    zoomGroup: 'Coin zoom',
    zoomIn: 'Zoom in on the coin',
    zoomOut: 'Zoom out of the coin',
    zoomReset: 'Reset zoom',
  },
};

export const DEFAULT_LANG: Lang = 'es';

/** Translate a key for the active language, falling back to Spanish. */
export function t(lang: Lang, key: StringKey): string {
  return STRINGS[lang][key] ?? STRINGS[DEFAULT_LANG][key] ?? key;
}

/** Runtime guard for language values arriving from storage or the DOM. */
export function isLang(value: unknown): value is Lang {
  return value === 'es' || value === 'en';
}
