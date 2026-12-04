import test from 'node:test';
import assert from 'node:assert/strict';
import { renderStats } from '../src/stats.ts';

function makeElement(tag = '') {
  return {
    tag,
    children: [],
    attrs: {},
    textContent: '',
    setAttribute(key, value) {
      this.attrs[key] = String(value);
    },
    getAttribute(key) {
      return this.attrs[key];
    },
    append(...elements) {
      this.children.push(...elements);
    },
    replaceChildren(...elements) {
      this.children = elements;
    },
  };
}

const ids = [
  'statsHeadsPct',
  'statsStreak',
  'statsBest',
  'statsChart',
  'statsFairness',
  'statsWindowCount',
];
const nodes = new Map(ids.map((id) => [id, makeElement()]));

globalThis.document = {
  getElementById: (id) => nodes.get(id) ?? null,
  createElementNS: (_namespace, tag) => makeElement(tag),
};

const tosses = (sides) => sides.map((side, index) => ({ side, at: index + 1 }));

test('renderStats draws the timeline and labels the fairness verdict', () => {
  renderStats(tosses(['heads', 'tails']), 'en');
  assert.equal(nodes.get('statsHeadsPct').textContent, '50%');
  assert.equal(nodes.get('statsWindowCount').textContent, '2');
  assert.equal(nodes.get('statsFairness').textContent, 'Not enough data');

  const chart = nodes.get('statsChart');
  assert.equal(chart.children[0].tag, 'svg');
  assert.match(chart.getAttribute('aria-label'), /Heads share over time/);

  renderStats(tosses(Array(20).fill('heads')), 'en');
  assert.equal(nodes.get('statsFairness').textContent, 'Heads bias');
});

test('renderStats clears the chart and uses neutral text with no history', () => {
  renderStats([], 'es');
  assert.deepEqual(nodes.get('statsChart').children, []);
  assert.equal(nodes.get('statsFairness').textContent, 'Datos insuficientes');
  assert.equal(nodes.get('statsWindowCount').textContent, '0');
  assert.equal(nodes.get('statsHeadsPct').textContent, '–');
});
