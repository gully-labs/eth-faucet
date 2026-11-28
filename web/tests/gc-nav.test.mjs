// Guard (owner 2026-11-28: one Gully Chain navigation on every surface): the faucet renders the shared gc-nav header +
// footer (vendored byte-identical in src/vendor/gc-nav) and the built page passes the kit's own audit.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { auditNav } from '../src/vendor/gc-nav/gc-nav.js';

test('the faucet page carries the shared Gully Chain nav (auditNav clean on the prerendered page)', { skip: !existsSync(new URL('../dist/index.html', import.meta.url)) && 'build first' }, () => {
  const html = readFileSync(new URL('../dist/index.html', import.meta.url), 'utf8');
  assert.deepEqual(auditNav(html), []);
});
test('the source renders the kit, not its own header, footer, switcher or X bar', () => {
  const src = readFileSync(new URL('../src/Faucet.svelte', import.meta.url), 'utf8');
  assert.match(src, /\{@html GC_HEADER\}/);
  assert.match(src, /\{@html GC_FOOTER\}/);
  assert.doesNotMatch(src, /<gc-switcher [a-z]|<header class="nav"|<footer>\n/);
  assert.doesNotMatch(readFileSync(new URL('../index.html', import.meta.url), 'utf8'), /gully-x-banner\.js|gc-switcher\.js/);
});
