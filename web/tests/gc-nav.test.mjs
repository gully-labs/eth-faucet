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
  // gc-nav 1.0.8 compact phone bar (owner 2026-12-06): on phones the bar keeps the mark and the menu; the theme and the
  // builder links sit in the menu sheet
  assert.match(src, /GC_HEADER = headerHTML\(\{[^}]*compact: true, keep: 'app'/);
  assert.match(src, /\{@html GC_FOOTER\}/);
  assert.doesNotMatch(src, /<gc-switcher [a-z]|<header class="nav"|<footer>\n/);
  assert.doesNotMatch(readFileSync(new URL('../index.html', import.meta.url), 'utf8'), /gully-x-banner\.js|gc-switcher\.js/);
});

// gc-nav 1.0.7 (owner 2026-12-02: "old gullylabs logo why? make nav smaller also on footer"): the footer's Powered by
// Gully Labs badge is the Gully Labs kit file in both themes, never the retired flask badge, anywhere this repo serves files.
import { createHash } from 'node:crypto';
import { readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { headerHTML, footerHTML, LABS_BADGE_SHA256, RETIRED_LABS_BADGE_SHA256, X_MARK_SHA256 } from '../src/vendor/gc-nav/gc-nav.js';

const WEB = fileURLToPath(new URL('..', import.meta.url));
const sha = (p) => createHash('sha256').update(readFileSync(p)).digest('hex');
const walk = (dir) => (existsSync(dir) ? readdirSync(dir).flatMap((n) => { const p = join(dir, n); return statSync(p).isDirectory() ? walk(p) : [p]; }) : []);
const FOOTER_OPTS = () => {
  const src = readFileSync(join(WEB, 'src/Faucet.svelte'), 'utf8');
  const m = src.match(/const GC_FOOTER = footerHTML\(\{([^\n]*)\}\);/);
  assert.ok(m, 'Faucet.svelte builds GC_FOOTER with footerHTML({...})');
  const opt = (k) => (m[1].match(new RegExp(`\\b${k}: '([^']*)'`)) || [])[1];
  return { coreBadge: opt('coreBadge'), coreBadgeLight: opt('coreBadgeLight'), labsBadge: opt('labsBadge'), labsBadgeLight: opt('labsBadgeLight') };
};

test('the Powered by Gully Labs badges the footer shows are the Gully Labs kit files (dark and light)', () => {
  const o = FOOTER_OPTS();
  assert.ok(o.labsBadge && o.labsBadgeLight, 'both theme badges are passed');
  assert.equal(sha(join(WEB, 'public', o.labsBadge)), LABS_BADGE_SHA256.dark);
  assert.equal(sha(join(WEB, 'public', o.labsBadgeLight)), LABS_BADGE_SHA256.light);
  // every other place this repo shows the badge (404 page, README assets) is a kit file too
  for (const p of [...walk(join(WEB, 'public')), ...walk(join(WEB, '..', '.github', 'assets'))].filter((f) => /gully-labs[^/\\]*powered-by|powered-by-(dark|light)\.svg$/.test(f) && !/gully-core/.test(f))) {
    assert.ok(Object.values(LABS_BADGE_SHA256).includes(sha(p)), `${relative(WEB, p)} is not a Gully Labs kit badge`);
  }
});
test('no retired Gully Labs badge (the flask look) in any served folder, by hash or by name', () => {
  const served = [...walk(join(WEB, 'public')), ...walk(join(WEB, 'dist')), ...walk(join(WEB, '..', '.github', 'assets'))];
  assert.ok(served.length > 10);
  for (const p of served) {
    assert.doesNotMatch(p, /powered-by-gully-labs-/, `retired badge name: ${relative(WEB, p)}`);
    assert.ok(!RETIRED_LABS_BADGE_SHA256.includes(sha(p)), `retired badge bytes: ${relative(WEB, p)}`);
  }
  for (const f of ['src/Faucet.svelte', '404.html', 'index.html', 'scripts/sync-gullychain-night.mjs', 'night.lock.json']) {
    assert.doesNotMatch(readFileSync(join(WEB, f), 'utf8'), /powered-by-gully-labs-/, `${f} still names the retired badge`);
  }
});
test('the header and footer as the faucet renders them pass the kit audit at 1.0.12 (compact bar, 32 px badges, X = @Gully_Chain)', () => {
  const header = headerHTML({ active: null, logo: '/brand/logo/gc-icon.svg', live: true, app: true, theme: true, compact: true, keep: 'app' });
  const footer = footerHTML({ logo: '/brand/logo/gc-icon.svg', ...FOOTER_OPTS() });
  assert.deepEqual(auditNav(header + footer), []);
  assert.match(header, /data-gcn-version="1\.0\.12"/);
  assert.match(header, /<img[^>]*width="24" height="24"/, '24 px mark');
  assert.match(footer, /gully-labs-powered-by-dark\.svg/);
  assert.match(footer, /gully-labs-powered-by-light\.svg/);
  assert.match(footer, /height="32"/);
  assert.doesNotMatch(footer, /powered-by[^"]*\.png/); // the kit badges are SVGs; the only PNGs are X's official mark (1.0.12)
  assert.match(footer, /href="https:\/\/x\.com\/Gully_Chain"/);
  for (const [n, s] of [['x-white.png', X_MARK_SHA256.dark], ['x-black.png', X_MARK_SHA256.light]]) { assert.match(footer, new RegExp(`src="/brand/social/${n}"`)); assert.equal(sha(join(WEB, 'public/brand/social', n)), s, n); }
});

test('compact phone bar: the header carries data-gcn-compact, keeps Open the app and has the theme row of the menu sheet; no lone action icon rule', () => {
  const header = headerHTML({ active: null, logo: '/brand/logo/gc-icon.svg', live: true, app: true, theme: true, compact: true, keep: 'app' });
  assert.match(header, /<header[^>]*data-gcn-compact/);
  assert.match(header, /gcn-mtheme/);
  // the faucet header has no slot of its own, so its phone bar keeps ONE labelled action: Open the app
  assert.match(header, /<header[^>]*data-gcn-keep="app"/);
  const css = readFileSync(join(WEB, 'src/vendor/gc-nav/gc-nav.css'), 'utf8');
  assert.doesNotMatch(css, /gcn-btn-l \{ display: none/, 'an action keeps its label or leaves the bar (gc-nav 1.0.10)');
  const dist = new URL('../dist/index.html', import.meta.url);
  if (existsSync(dist)) assert.match(readFileSync(dist, 'utf8'), /<header[^>]*data-gcn-compact[^>]*data-gcn-keep="app"/);
});
