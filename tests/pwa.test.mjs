import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (file) => readFileSync(resolve(root, file), 'utf8');

test('manifest is installable and every icon exists', () => {
  const manifest = JSON.parse(read('manifest.webmanifest'));
  assert.equal(manifest.display, 'standalone');
  assert.equal(manifest.start_url, './');
  assert.equal(manifest.scope, './');
  assert.ok(manifest.icons.length > 0);
  for (const icon of manifest.icons) {
    assert.ok(existsSync(resolve(root, icon.src.replace(/^\.\//, ''))));
  }
});

test('service worker precaches the shell and the whole 3D model', () => {
  const worker = read('sw.js');
  const required = [
    './index.html',
    './style.css',
    './dist/main.iife.js',
    './manifest.webmanifest',
    './assets/icon.svg',
    './assets/models/aureus/scene.gltf',
    './assets/models/aureus/scene.bin',
    './assets/models/aureus/textures/material_0_baseColor.jpeg',
    './assets/models/aureus/textures/material_0_metallicRoughness.jpeg',
    './assets/models/aureus/textures/material_0_normal.jpeg',
  ];
  for (const path of required) {
    assert.ok(worker.includes(`'${path}'`), `worker does not precache ${path}`);
    if (!path.includes('dist/')) {
      assert.ok(existsSync(resolve(root, path.replace(/^\.\//, ''))), `${path} is missing`);
    }
  }
  assert.match(worker, /caches\.delete\(key\)/);
});

test('the page links the manifest and the bundle registers the worker', () => {
  assert.match(read('index.html'), /rel="manifest"/);
  assert.match(read('src/main.ts'), /serviceWorker\.register\('\.\/sw\.js'\)/);
});
