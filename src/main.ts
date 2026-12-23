// Bundle entry: query the DOM, wire the events, and apply the saved language.
// Loaded by index.html via dist/main.iife.js; init() auto-runs on import.

import { flip, getPending, settle } from './game.js';
import { applyLang, clearHistory, getLang, isCollapsed, setCollapsed } from './ui.js';
import { readCollapsed, readLang } from './store.js';
import { toggleSound } from './sound.js';
import { initSpeed, setSpeed } from './speed.js';
import { initCoin3d, setCoin3dZoom } from './coin3d.js';
import { initZoom } from './zoom.js';

export function init(): void {
  const coin = document.getElementById('coin');
  const lift = document.getElementById('coinLift');
  const clearBtn = document.getElementById('clearHistory');
  const toggleHistory = document.getElementById('toggleHistory');
  const soundToggle = document.getElementById('soundToggle');
  const speedRange = document.getElementById('speedRange') as HTMLInputElement | null;
  const langButtons = Array.from(document.querySelectorAll<HTMLButtonElement>('.lang__btn'));

  coin?.addEventListener('click', flip);

  lift?.addEventListener('animationend', () => {
    const pending = getPending();
    if (pending) settle(pending);
  });

  clearBtn?.addEventListener('click', () => {
    clearHistory();
  });

  toggleHistory?.addEventListener('click', () => {
    setCollapsed(!isCollapsed());
  });

  for (const btn of langButtons) {
    btn.addEventListener('click', () => {
      applyLang(btn.dataset.lang ?? '');
    });
  }

  soundToggle?.addEventListener('click', () => {
    toggleSound(getLang());
  });

  speedRange?.addEventListener('input', () => {
    setSpeed(Number(speedRange.value));
  });

  // Saved preference wins; with none, narrow screens start collapsed so the
  // panel never covers the coin, wide screens start expanded.
  setCollapsed(readCollapsed() ?? window.matchMedia('(max-width: 620px)').matches);

  initSpeed();
  applyLang(readLang());
  initZoom(setCoin3dZoom);

  // The 3D coin swaps in only when the browser can render it; the SVG coin is
  // already interactive, so a slow or failed load costs nothing.
  const canvasHost = document.getElementById('coinCanvas');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (canvasHost && !reduceMotion.matches) {
    void initCoin3d(canvasHost).then((ok) => {
      if (ok) document.documentElement.classList.add('is-3d');
    });
  }

  // Offline support is progressive: a failed registration costs nothing.
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      void navigator.serviceWorker.register('./sw.js').catch(() => {});
    });
  }
}

init();
