// Coin zoom domain. One factor drives both the CSS coin size (SVG fallback,
// hit area and shadow) and the WebGL camera zoom via the onChange callback.
// Zoom is visual only: it never touches the flip state or its outcome.

import {
  ZOOM_DEFAULT,
  ZOOM_MAX,
  ZOOM_MIN,
  ZOOM_SNAP,
  ZOOM_STEP,
  ZOOM_WHEEL_STEP,
} from './config.js';

let zoom = ZOOM_DEFAULT;
let onChange: ((value: number) => void) | null = null;

/** Snap to the gesture grid and keep the factor inside the allowed band. */
export function clampZoom(value: number): number {
  if (!Number.isFinite(value)) return ZOOM_DEFAULT;
  const snapped = Math.round(value / ZOOM_SNAP) * ZOOM_SNAP;
  return Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, Number(snapped.toFixed(2))));
}

/** Discrete step for the +/− buttons. */
export function stepZoom(current: number, direction: 1 | -1): number {
  return clampZoom(current + direction * ZOOM_STEP);
}

/** Wheel: negative deltaY zooms in, positive zooms out. */
export function wheelZoom(current: number, deltaY: number): number {
  return clampZoom(current - Math.sign(deltaY) * ZOOM_WHEEL_STEP);
}

/** Pinch: scale from the zoom and finger distance at gesture start. */
export function pinchZoom(startZoom: number, startDistance: number, distance: number): number {
  if (startDistance <= 0) return clampZoom(startZoom);
  return clampZoom(startZoom * (distance / startDistance));
}

/** Compact readout, e.g. '1×' or '1.25×'. */
export function formatZoom(value: number): string {
  return `${Number(clampZoom(value).toFixed(2))}×`;
}

/** Active zoom factor. */
export function getZoom(): number {
  return zoom;
}

/** Publish a factor to --coin-zoom, the controls and the 3D scene. */
export function applyZoom(value: number): void {
  zoom = clampZoom(value);
  document.documentElement.style.setProperty('--coin-zoom', String(zoom));

  const readout = document.getElementById('zoomReadout');
  if (readout) readout.textContent = formatZoom(zoom);

  const out = document.getElementById('zoomOut') as HTMLButtonElement | null;
  const inc = document.getElementById('zoomIn') as HTMLButtonElement | null;
  const reset = document.getElementById('zoomReset') as HTMLButtonElement | null;
  if (out) out.disabled = zoom <= ZOOM_MIN;
  if (inc) inc.disabled = zoom >= ZOOM_MAX;
  if (reset) reset.disabled = zoom <= ZOOM_DEFAULT;

  onChange?.(zoom);
}

/** Wire buttons, wheel and two-finger pinch, then apply the default zoom. */
export function initZoom(sceneCallback?: (value: number) => void): void {
  onChange = sceneCallback ?? null;

  const coin = document.getElementById('coin');
  const zoomIn = document.getElementById('zoomIn');
  const zoomOut = document.getElementById('zoomOut');
  const zoomReset = document.getElementById('zoomReset');

  zoomIn?.addEventListener('click', () => applyZoom(stepZoom(zoom, 1)));
  zoomOut?.addEventListener('click', () => applyZoom(stepZoom(zoom, -1)));
  zoomReset?.addEventListener('click', () => applyZoom(ZOOM_DEFAULT));

  // Gestures live on .coin-area so they also cover the enlarged coin, whose
  // visual size grows with --coin-zoom beyond the base button box.
  const area = coin?.parentElement ?? null;
  if (coin && area) {
    area.addEventListener(
      'wheel',
      (event) => {
        // Leave ctrl+wheel to the browser's own page zoom.
        if (event.ctrlKey) return;
        event.preventDefault();
        applyZoom(wheelZoom(zoom, event.deltaY));
      },
      { passive: false },
    );

    const pointers = new Map<number, { x: number; y: number }>();
    let gesture: { startZoom: number; startDistance: number } | null = null;
    let suppressClick = false;

    area.addEventListener('pointerdown', (event) => {
      if (pointers.size === 0) suppressClick = false;
      pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
      if (pointers.size === 2) {
        const [a, b] = [...pointers.values()];
        gesture = {
          startZoom: zoom,
          startDistance: Math.hypot(a.x - b.x, a.y - b.y),
        };
        suppressClick = true;
      }
    });

    area.addEventListener('pointermove', (event) => {
      if (!pointers.has(event.pointerId)) return;
      pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
      if (pointers.size === 2 && gesture) {
        const [a, b] = [...pointers.values()];
        applyZoom(
          pinchZoom(gesture.startZoom, gesture.startDistance, Math.hypot(a.x - b.x, a.y - b.y)),
        );
      }
    });

    const endPointer = (event: PointerEvent): void => {
      pointers.delete(event.pointerId);
      if (pointers.size < 2) gesture = null;
    };
    area.addEventListener('pointerup', endPointer);
    area.addEventListener('pointercancel', endPointer);

    // A pinch ends with a click on some browsers. Catching it on the ancestor
    // in the capture phase keeps that click from tossing the coin.
    area.addEventListener(
      'click',
      (event) => {
        if (!suppressClick) return;
        suppressClick = false;
        event.preventDefault();
        event.stopPropagation();
      },
      { capture: true },
    );
  }

  applyZoom(zoom);
}
