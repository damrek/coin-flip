// Shared storage keys and limits. These exact strings are the persistence
// contract with stored user data and must not change.

export const HISTORY_KEY = 'coinflip.history.v1';
export const LANG_KEY = 'coinflip.lang';
export const SOUND_KEY = 'coinflip.sound.v1';

/** Persisted flight-speed factor. Stored as the plain decimal string, e.g. '1.25'. */
export const SPEED_KEY = 'coinflip.flip-speed.v1';

/**
 * Flight duration in ms at 1× speed. The default of --flip-duration in
 * style.css must stay in sync with this value; src/speed.ts overrides the
 * custom property at runtime from the saved factor.
 */
export const FLIP_BASE_MS = 1400;

/** Allowed speed band and slider grid. 1× is the default and the base duration. */
export const SPEED_MIN = 0.5;
export const SPEED_MAX = 2;
export const SPEED_STEP = 0.25;
export const SPEED_DEFAULT = 1;

/**
 * Coin zoom band. Buttons step by ZOOM_STEP; wheel and pinch snap to 0.05 so
 * gestures feel smooth while staying deterministic. Zoom is session-only.
 */
export const ZOOM_MIN = 1;
export const ZOOM_MAX = 2;
export const ZOOM_STEP = 0.25;
export const ZOOM_DEFAULT = 1;
export const ZOOM_WHEEL_STEP = 0.15;
export const ZOOM_SNAP = 0.05;

/**
 * Persistence contract for the collapsible history panel. Values are the
 * exact strings 'true' (collapsed) and 'false' (expanded); absence means no
 * saved preference and the layout falls back to the viewport default
 * (collapsed on narrow screens, expanded otherwise). Must not change.
 */
export const HISTORY_COLLAPSED_KEY = 'coinflip.history-collapsed.v1';

/** Maximum history entries kept, newest-first. */
export const MAX_ENTRIES = 50;

/** Photogrammetry scan of the aureus, served from assets/ as a static file. */
export const MODEL_URL = 'assets/models/aureus/scene.gltf';
