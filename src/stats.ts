import type { Lang } from './i18n.js';
import { t } from './i18n.js';
import type { Entry } from './store.js';
import type { Side } from './game.js';

/** Leading run of the newest-first history, or empty when no tosses yet. */
export interface CurrentStreak {
  side: Side | null;
  length: number;
}

/** Outcome of the 95% two-sided check of heads against a fair 50%. */
export type FairnessVerdict = 'unknown' | 'balanced' | 'heads-bias' | 'tails-bias';

export interface Fairness {
  verdict: FairnessVerdict;
  heads: number;
  tails: number;
  z: number;
}

/** Stats derived from history (newest-first). */
export interface Stats {
  headsPct: number;
  current: CurrentStreak;
  bestHeads: number;
  bestTails: number;
  total: number;
  timeline: number[];
  fairness: Fairness;
}

/**
 * Cumulative heads percentage after each toss, oldest first. Input is the
 * stored newest-first list, so the result reads left-to-right in time.
 */
export function headsTimeline(entries: Entry[]): number[] {
  let heads = 0;
  return [...entries].reverse().map((entry, index) => {
    if (entry.side === 'heads') heads += 1;
    return Math.round((heads / (index + 1)) * 100);
  });
}

/**
 * Two-sided normal approximation of the binomial test against p = 0.5.
 * Fewer than ten tosses cannot support a verdict, so it stays unknown.
 */
export function assessFairness(entries: Entry[]): Fairness {
  const total = entries.length;
  const heads = entries.filter((e) => e.side === 'heads').length;
  const tails = total - heads;
  if (total < 10) return { verdict: 'unknown', heads, tails, z: 0 };

  const z = (heads - total / 2) / (Math.sqrt(total) / 2);
  const verdict: FairnessVerdict =
    Math.abs(z) < 1.96 ? 'balanced' : heads > tails ? 'heads-bias' : 'tails-bias';
  return { verdict, heads, tails, z };
}

/**
 * Derive heads %, the current streak, the longest run per side, and the
 * insights timeline and fairness check. Entries are newest-first, so the
 * current streak is the leading run.
 */
export function computeStats(entries: Entry[]): Stats {
  const total = entries.length;
  if (total === 0) {
    return {
      headsPct: 0,
      current: { side: null, length: 0 },
      bestHeads: 0,
      bestTails: 0,
      total: 0,
      timeline: [],
      fairness: { verdict: 'unknown', heads: 0, tails: 0, z: 0 },
    };
  }

  let heads = 0;
  for (const e of entries) if (e.side === 'heads') heads += 1;

  // Current streak: leading run.
  const firstSide: Side = entries[0].side;
  let length = 0;
  while (length < total && entries[length].side === firstSide) length += 1;

  // Longest run per side.
  let bestHeads = 0;
  let bestTails = 0;
  let runSide: Side | null = null;
  let runLen = 0;
  for (const e of entries) {
    if (e.side === runSide) {
      runLen += 1;
    } else {
      runSide = e.side;
      runLen = 1;
    }
    if (runSide === 'heads' && runLen > bestHeads) bestHeads = runLen;
    if (runSide === 'tails' && runLen > bestTails) bestTails = runLen;
  }

  return {
    headsPct: Math.round((heads / total) * 100),
    current: { side: firstSide, length },
    bestHeads,
    bestTails,
    total,
    timeline: headsTimeline(entries),
    fairness: assessFairness(entries),
  };
}

const SVG_NS = 'http://www.w3.org/2000/svg';

/** Draw the heads-% timeline as a small area chart; 50% is the guide line. */
function renderTimeline(host: HTMLElement, timeline: number[], lang: Lang): void {
  host.replaceChildren();
  if (timeline.length === 0) {
    host.setAttribute('aria-label', t(lang, 'chartLabel'));
    return;
  }

  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', '0 0 100 40');
  svg.setAttribute('preserveAspectRatio', 'none');
  svg.setAttribute('aria-hidden', 'true');

  const guide = document.createElementNS(SVG_NS, 'line');
  guide.setAttribute('class', 'insights__guide');
  guide.setAttribute('x1', '0');
  guide.setAttribute('y1', '20');
  guide.setAttribute('x2', '100');
  guide.setAttribute('y2', '20');
  svg.append(guide);

  const points = timeline.map(
    (value, index) =>
      `${timeline.length === 1 ? 0 : (index / (timeline.length - 1)) * 100},${38 - value * 0.36}`,
  );
  if (points.length === 1) points.push(`100,${38 - timeline[0] * 0.36}`);

  const area = document.createElementNS(SVG_NS, 'polygon');
  area.setAttribute('class', 'insights__area');
  area.setAttribute('points', `${points.join(' ')} 100,40 0,40`);
  const line = document.createElementNS(SVG_NS, 'polyline');
  line.setAttribute('class', 'insights__line');
  line.setAttribute('points', points.join(' '));
  svg.append(area, line);

  host.append(svg);
  host.setAttribute(
    'aria-label',
    `${t(lang, 'chartLabel')} ${timeline[0]}% – ${timeline[timeline.length - 1]}%`,
  );
}

export function renderStats(entries: Entry[], lang: Lang): void {
  const headsPct = document.getElementById('statsHeadsPct');
  const streak = document.getElementById('statsStreak');
  const best = document.getElementById('statsBest');
  const chart = document.getElementById('statsChart');
  const fairness = document.getElementById('statsFairness');
  const windowCount = document.getElementById('statsWindowCount');
  if (!headsPct || !streak || !best || !chart || !fairness || !windowCount) return;
  const stats = computeStats(entries);
  renderTimeline(chart, stats.timeline, lang);
  windowCount.textContent = String(stats.total);

  if (entries.length === 0) {
    headsPct.textContent = '–';
    streak.textContent = '–';
    best.textContent = '–';
    fairness.textContent = t(lang, 'fairnessUnknown');
    return;
  }
  headsPct.textContent = `${stats.headsPct}%`;
  const currentSide: Side = stats.current.side ?? 'heads';
  streak.textContent = `${t(lang, currentSide)} ×${stats.current.length}`;
  best.textContent = `${t(lang, 'heads')} ${stats.bestHeads} · ${t(lang, 'tails')} ${stats.bestTails}`;

  const verdictKey = {
    unknown: 'fairnessUnknown',
    balanced: 'fairnessBalanced',
    'heads-bias': 'fairnessHeads',
    'tails-bias': 'fairnessTails',
  } as const;
  fairness.textContent = t(lang, verdictKey[stats.fairness.verdict]);
}
