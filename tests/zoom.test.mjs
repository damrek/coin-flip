import test from 'node:test';
import assert from 'node:assert/strict';
import { ZOOM_DEFAULT, ZOOM_MAX, ZOOM_MIN, ZOOM_STEP } from '../src/config.ts';
import {
  clampZoom,
  formatZoom,
  getZoom,
  initZoom,
  pinchZoom,
  stepZoom,
  wheelZoom,
} from '../src/zoom.ts';

function makeElement() {
  const listeners = new Map();
  return {
    listeners,
    disabled: false,
    textContent: '',
    style: {
      props: {},
      setProperty(key, value) {
        this.props[key] = String(value);
      },
    },
    addEventListener(type, handler, options) {
      const list = listeners.get(type) ?? [];
      list.push({ handler, options });
      listeners.set(type, list);
    },
    emit(type, event = {}) {
      const e = {
        defaultPrevented: false,
        propagationStopped: false,
        preventDefault() {
          e.defaultPrevented = true;
        },
        stopPropagation() {
          e.propagationStopped = true;
        },
        ...event,
      };
      for (const { handler } of listeners.get(type) ?? []) handler(e);
      return e;
    },
  };
}

const els = new Map([
  ['coin', makeElement()],
  ['zoomIn', makeElement()],
  ['zoomOut', makeElement()],
  ['zoomReset', makeElement()],
  ['zoomReadout', makeElement()],
]);
const coin = els.get('coin');
const area = makeElement();
coin.parentElement = area;
const root = makeElement();

globalThis.document = {
  documentElement: root,
  getElementById: (id) => els.get(id) ?? null,
};

// The app's flip listener lives on the coin; a zoom gesture must never reach it.
let flips = 0;
coin.addEventListener('click', () => {
  flips += 1;
});

let zoomChanges = [];
initZoom((value) => zoomChanges.push(value));

function clickCoin() {
  const event = {
    defaultPrevented: false,
    propagationStopped: false,
    preventDefault() {
      event.defaultPrevented = true;
    },
    stopPropagation() {
      event.propagationStopped = true;
    },
  };
  for (const { handler } of area.listeners.get('click') ?? []) handler(event);
  if (!event.propagationStopped) {
    for (const { handler } of coin.listeners.get('click') ?? []) handler(event);
  }
  return event;
}

function reset() {
  els.get('zoomReset').emit('click');
  zoomChanges = [];
  flips = 0;
}

test('clampZoom keeps the factor inside the allowed band and snaps gesture input', () => {
  assert.equal(clampZoom(-3), ZOOM_MIN);
  assert.equal(clampZoom(99), ZOOM_MAX);
  assert.equal(clampZoom(Number.NaN), ZOOM_DEFAULT);
  assert.equal(clampZoom(1.234), 1.25);
});

test('stepZoom and wheelZoom move in the expected direction and respect bounds', () => {
  assert.equal(stepZoom(ZOOM_DEFAULT, 1), 1 + ZOOM_STEP);
  assert.equal(stepZoom(ZOOM_MIN, -1), ZOOM_MIN);
  assert.equal(stepZoom(ZOOM_MAX, 1), ZOOM_MAX);
  assert.equal(wheelZoom(1.5, -100), 1.65);
  assert.equal(wheelZoom(1.5, 100), 1.35);
  assert.equal(wheelZoom(ZOOM_MIN, 100), ZOOM_MIN);
  assert.equal(wheelZoom(ZOOM_MAX, -100), ZOOM_MAX);
});

test('pinchZoom scales from the gesture distance and clamps', () => {
  assert.equal(pinchZoom(1, 100, 150), 1.5);
  assert.equal(pinchZoom(1.5, 150, 50), ZOOM_MIN);
  assert.equal(pinchZoom(1, 50, 500), ZOOM_MAX);
  assert.equal(pinchZoom(1, 0, 100), ZOOM_DEFAULT);
});

test('formatZoom renders a compact factor', () => {
  assert.equal(formatZoom(1), '1×');
  assert.equal(formatZoom(1.25), '1.25×');
  assert.equal(formatZoom(2), '2×');
});

test('zoom buttons publish the CSS variable, readout and disabled bounds; reset returns to 1×', () => {
  reset();
  assert.equal(root.style.props['--coin-zoom'], '1');
  assert.equal(els.get('zoomReadout').textContent, '1×');
  assert.equal(els.get('zoomOut').disabled, true);
  assert.equal(els.get('zoomReset').disabled, true);
  assert.equal(els.get('zoomIn').disabled, false);

  els.get('zoomIn').emit('click');
  assert.equal(getZoom(), 1.25);
  assert.equal(root.style.props['--coin-zoom'], '1.25');
  assert.equal(els.get('zoomReadout').textContent, '1.25×');
  assert.equal(els.get('zoomOut').disabled, false);
  assert.equal(els.get('zoomReset').disabled, false);
  assert.deepEqual(zoomChanges, [1.25]);

  for (let i = 0; i < 10; i += 1) els.get('zoomIn').emit('click');
  assert.equal(getZoom(), ZOOM_MAX);
  assert.equal(els.get('zoomIn').disabled, true);

  els.get('zoomReset').emit('click');
  assert.equal(getZoom(), ZOOM_DEFAULT);
  assert.equal(root.style.props['--coin-zoom'], '1');
  assert.equal(els.get('zoomReadout').textContent, '1×');
});

test('wheel over the coin zooms without blocking browser ctrl+zoom', () => {
  reset();
  const up = area.emit('wheel', { deltaY: -100, ctrlKey: false });
  assert.equal(up.defaultPrevented, true);
  assert.equal(getZoom(), 1.15);

  const ctrl = area.emit('wheel', { deltaY: -100, ctrlKey: true });
  assert.equal(ctrl.defaultPrevented, false);
  assert.equal(getZoom(), 1.15);

  const down = area.emit('wheel', { deltaY: 100, ctrlKey: false });
  assert.equal(getZoom(), 1);
  assert.equal(down.defaultPrevented, true);
});

test('single tap still flips; pinch zooms without flipping', () => {
  reset();
  clickCoin();
  assert.equal(flips, 1);
  assert.equal(getZoom(), ZOOM_DEFAULT);

  area.emit('pointerdown', { pointerId: 1, clientX: 100, clientY: 100 });
  area.emit('pointerdown', { pointerId: 2, clientX: 200, clientY: 100 });
  area.emit('pointermove', { pointerId: 2, clientX: 260, clientY: 100 });
  assert.equal(getZoom(), 1.6);
  area.emit('pointerup', { pointerId: 1 });
  area.emit('pointerup', { pointerId: 2 });
  clickCoin();
  assert.equal(flips, 1); // suppressed click from the pinch

  clickCoin();
  assert.equal(flips, 2); // next real tap works normally
});
