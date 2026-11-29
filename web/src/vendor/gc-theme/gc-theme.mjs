// gc-theme: Light / Dark / System for the Gully Chain "terminal" surfaces (docs.gullychain.xyz, dev.gullychain.xyz,
// testnet.gullyscan.xyz, faucet.gullychain.xyz). Dark stays exactly as it was: themeize() wraps every colour of a
// stylesheet as var(--gt-..., <the original colour>), and the --gt-* names are defined ONLY under
// html[data-theme="light"] (gc-theme.css). With no light theme the fallback is the original value, so the dark page
// computes the same colours byte for byte. Light values = the approved Gully Chain hybrid light set (gullychain.xyz
// sites/_shared/chain-hybrid/h.css, gc-nav), AA-checked in gc-theme.test.mjs.
//   import { themeize, lightCss } from './gc-theme.mjs'
//   node sites/_shared/gc-theme/gc-theme.mjs --write            regenerate gc-theme.css from this table
//   node sites/_shared/gc-theme/gc-theme.mjs --rewrite <file>... themeize source files in place (explorer, faucet)
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const VERSION = '1.0.0';

// The approved hybrid light set (h.css [data-theme="light"], gc-nav light).
export const LIGHT = {
  bg: '#F3F6F5', surface: '#FFFFFF', surface2: '#EBF0EE', surface3: '#DEE6E3',
  line: '#D5DEDB', line2: '#B4C2BE',
  text: '#0A0F0E', text2: '#26302E', text3: '#52625E',
  link: '#00663F', accent: '#007A4B', tagBg: '#D6F7E8', tagFg: '#005B39',
  warnBg: '#FEF3C7', warnFg: '#8A4B00', err: '#B91C1C', up: '#047857', down: '#B91C1C',
};

// Role tokens of the stylesheet families these surfaces load (gullychain-night --gn-*, the Terminal kit --t-*, the
// Studio Light layer --sl-*, term-base --gc-* page roles). Overridden at html[data-theme="light"] (beats :root and
// [data-product] whatever the order).
export const ROLE_TOKENS = {
  '--gn-bg': LIGHT.bg, '--gn-night': LIGHT.bg, '--gn-black': LIGHT.bg,
  '--gn-surface': LIGHT.surface, '--gn-ink': LIGHT.surface, '--gn-surface-2': LIGHT.surface2, '--gn-surface-3': LIGHT.surface3,
  '--gn-line': LIGHT.line, '--gn-line-strong': LIGHT.line2, '--gn-line-accent': 'color-mix(in srgb, #00A464 45%, transparent)',
  '--gn-text': LIGHT.text, '--gn-white': LIGHT.text, '--gn-text-2': LIGHT.text2, '--gn-silver': LIGHT.text2,
  '--gn-text-3': LIGHT.text3, '--gn-muted': LIGHT.text3,
  '--gn-link': LIGHT.link, '--gn-link-hover': LIGHT.text,
  '--gn-blue': LIGHT.tagBg, '--gn-on-blue': LIGHT.tagFg, '--gn-badge-bg': LIGHT.tagBg, '--gn-badge-fg': LIGHT.tagFg,
  '--gn-ok': LIGHT.up, '--gn-ok-bg': LIGHT.tagBg, '--gn-info': LIGHT.link, '--gn-info-bg': LIGHT.tagBg,
  '--gn-warn': LIGHT.warnFg, '--gn-warn-bg': LIGHT.warnBg, '--gn-danger': LIGHT.err, '--gn-danger-bg': '#FDECEA',
  '--gn-live': '#00A464', '--gn-up': LIGHT.up, '--gn-down': LIGHT.down,
  '--gn-c1': '#00A464', '--gn-c2': '#3754A0', '--gn-c3': '#B45309', '--gn-c4': '#007A4B', '--gn-c5': LIGHT.text3,
  '--gn-c-highlight': '#007A4B', '--gn-grid': 'rgba(10,15,14,.08)', '--gn-area': 'color-mix(in srgb, #00C878 14%, transparent)',
  '--gn-disabled': '#8A9995',
  '--gn-btn-sec-fg': LIGHT.link, '--gn-btn-sec-bd': '#00A464', '--gn-btn-sec-hover': 'color-mix(in srgb, #00A464 10%, transparent)',
  '--gn-btn-ghost-hover': LIGHT.surface2, '--gn-btn-chip-bg': LIGHT.tagBg, '--gn-btn-chip-fg': LIGHT.tagFg,
  '--gn-shadow': '0 0 0 1px var(--gn-line), 0 10px 30px rgba(10,15,14,.10)', '--gn-shadow-pop': '0 0 0 1px var(--gn-line-strong), 0 16px 40px rgba(10,15,14,.14)',
  '--gn-focus': `0 0 0 2px #FFFFFF, 0 0 0 4px ${LIGHT.link}`,
  '--t-bg': LIGHT.bg, '--t-text': LIGHT.text, '--t-muted': LIGHT.text3, '--t-faint': '#6B7A76', '--t-idle': '#6B7A76',
  '--t-line': LIGHT.line, '--t-line-strong': LIGHT.line2, '--t-grid': 'rgba(10,15,14,.06)',
  '--t-surface': LIGHT.surface, '--t-surface-2': LIGHT.surface2, '--t-up': LIGHT.up, '--t-down': LIGHT.down, '--t-warn': LIGHT.warnFg,
  '--t-s3': LIGHT.text3, '--t-s4': '#3754A0', '--t-s5': '#8A9995',
  '--sl-bg': LIGHT.bg, '--sl-surface': LIGHT.surface, '--sl-hover': LIGHT.surface2, '--sl-text': LIGHT.text, '--sl-text-2': LIGHT.text2,
  '--sl-muted': LIGHT.text3, '--sl-border': LIGHT.line, '--sl-border-strong': LIGHT.line2, '--sl-divider': 'rgba(10,15,14,.06)',
  '--sl-ok': LIGHT.up, '--sl-danger': LIGHT.err, '--sl-info': LIGHT.link, '--sl-accent-soft': LIGHT.tagBg,
  '--gc-night': LIGHT.bg, '--gc-black': LIGHT.bg, '--gc-text': LIGHT.text, '--gc-line': LIGHT.line, '--grid': 'rgba(10,15,14,.06)',
  '--up': LIGHT.up, '--down': LIGHT.down, '--gc-up': LIGHT.up, '--gc-down': LIGHT.down,
  '--gn-gradient': 'linear-gradient(90deg, #00A464, #007A4B)', '--gc-chain-gradient': 'linear-gradient(90deg, #00A464, #007A4B)',
};

// Colour literals by where they are used (property class) -> light value. Keys: 6-digit lowercase hex, or "r,g,b"
// for rgb()/rgba(): only the triplet is swapped, rgba(var(--gt-..., r,g,b), alpha), so every alpha works. A colour not listed keeps its dark value in light (brand marks, logos, scrims).
const FG = {
  ffffff: LIGHT.text, f2f5f7: LIGHT.text, eef1f4: LIGHT.text, f6f7f9: LIGHT.text, f4f5f7: LIGHT.text,
  d0d5da: LIGHT.text2, c9d1da: LIGHT.text2, c5cdd7: LIGHT.text2, e6e8ec: LIGHT.text2,
  '8fa09c': LIGHT.text3, '8d96a3': LIGHT.text3, '8c93a0': LIGHT.text3, '8a97a8': LIGHT.text3, '8a9b98': LIGHT.text3,
  '667875': LIGHT.text3, '5d6672': '#5E6E6A', '5b6270': '#5E6E6A', '4f5965': '#5E6E6A',
  '2cf29a': LIGHT.link, '00c878': LIGHT.accent, '46fb04': LIGHT.up, '3ddc84': LIGHT.up, '34d399': LIGHT.up, '10b981': LIGHT.up, '16a34a': LIGHT.up,
  f59e0b: LIGHT.warnFg, f5b83d: LIGHT.warnFg, f5a524: LIGHT.warnFg, fbbf24: LIGHT.warnFg,
  ef4444: LIGHT.err, f87171: LIGHT.err, ff6b6b: LIGHT.err, ff7a7a: LIGHT.err, e5484d: LIGHT.err,
  '255,255,255': '10,15,14', '0,200,120': '0,122,75', '44,242,154': '0,102,63', '102,120,117': '82,98,94',
};
const BG = {
  '0a0f0e': LIGHT.bg, '05080d': LIGHT.bg, '0b0d12': LIGHT.bg, '07090c': LIGHT.bg, '0c0d0d': LIGHT.bg,
  '1a1f1e': LIGHT.surface, '0a1018': LIGHT.surface, '111716': LIGHT.surface, '16161a': LIGHT.surface, '23262e': LIGHT.surface,
  '232a28': LIGHT.surface2, '0f1722': LIGHT.surface2, '2a3340': LIGHT.surface3, '2b3331': LIGHT.surface3, '3d4350': LIGHT.line2,
  '005b39': LIGHT.tagBg,
  '10,15,14': '243,246,245', '5,8,13': '243,246,245', '26,31,30': '255,255,255', '255,255,255': '10,15,14',
  '0,91,57': '0,164,100', '102,120,117': '82,98,94',
};
const BD = {
  '1a1f1e': LIGHT.line, '232a28': LIGHT.line, '2b3331': LIGHT.line2, '2a3340': LIGHT.line2, '3d4350': LIGHT.line2,
  '0a0f0e': LIGHT.line, ffffff: LIGHT.text, '2cf29a': '#00A464',
  '255,255,255': '10,15,14', '10,15,14': '213,222,219', '0,0,0': '10,15,14', '102,120,117': '82,98,94',
};
// Accent tokens used as TEXT: the same token stays the fill colour in light (emerald with ink text, AA), but as a text
// colour on a light ground it needs the dark accent. var(--x) in a colour property -> var(--gt-fg-v-x, var(--x)).
const FG_VAR = {
  'gc-cyan': LIGHT.accent, 'gn-cyan': LIGHT.accent, 'gc-emerald': LIGHT.accent, 'gn-emerald': LIGHT.accent, 'gn-primary': LIGHT.accent,
  't-accent': LIGHT.accent, 't-accent-2': LIGHT.link, 'sl-accent': LIGHT.accent, 'gc-royal': LIGHT.accent, 'gc-electric': LIGHT.accent,
  'gc-mint': LIGHT.link, 'gn-mint': LIGHT.link, 'gn-green': LIGHT.link, 'gc-green': LIGHT.link, 'gc-blue': LIGHT.tagFg,
  'gc-white': LIGHT.text, 'gc-silver': LIGHT.text2, 'gc-muted-text': LIGHT.text3, 'gc-muted': LIGHT.text3,
  'gc-warning': LIGHT.warnFg, 'gc-error': LIGHT.err, 'gc-error-text': LIGHT.err, 'gc-success': LIGHT.up,
};
const BG_VAR = {
  'gc-ink': LIGHT.bg, 'gc-charcoal': LIGHT.surface, 'gc-raised': LIGHT.surface2, 'gc-pressed': LIGHT.surface3,
  'gc-blue': LIGHT.tagBg, 'gc-deep-green': LIGHT.tagBg, 'gc-royal': '#00A464',
};
const BD_VAR = { 'gc-charcoal': LIGHT.line, 'gc-raised': LIGHT.line, 'gc-pressed': LIGHT.line2, 'gc-muted': LIGHT.line2, 'gc-ink': LIGHT.line };

const CLASS = (prop) => {
  const p = prop.toLowerCase();
  if (/^(color|-webkit-text-fill-color|caret-color|text-decoration-color|text-emphasis-color|fill|stroke|accent-color)$/.test(p)) return 'fg';
  if (/^background/.test(p)) return 'bg';
  if (/^(border|outline|box-shadow|text-shadow|column-rule|filter)/.test(p)) return 'bd';
  return null;
};
const TABLE = { fg: [FG, FG_VAR], bg: [BG, BG_VAR], bd: [BD, BD_VAR] };
const hex6 = (h) => { h = h.toLowerCase(); if (h.length === 3) h = h.split('').map((c) => c + c).join(''); return h; };
const COLOR_RE = /#([0-9a-fA-F]{6}|[0-9a-fA-F]{3})(?![0-9a-fA-F])|rgba?\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})\s*(?:,\s*([0-9.]+%?)\s*)?\)|var\(--([a-z0-9-]+)\)/g;

// Every (name, light value) pair themeize used, so lightCss() can declare exactly those (and a test can check AA).
export const USED = new Map();

function wrapValue(cls, value) {
  const [lit, vars] = TABLE[cls];
  let out = '', last = 0;
  // never touch url(...) contents (data: SVGs)
  const urls = []; value.replace(/url\([^)]*\)/g, (m, i) => urls.push([i, i + m.length]));
  const inUrl = (i) => urls.some(([a, b]) => i >= a && i < b);
  value.replace(COLOR_RE, (m, hex, r, g, b, a, v, i) => {
    if (inUrl(i)) return m;
    let name = null, light = null;
    if (hex) { const k = hex6(hex); if (lit[k]) { name = `--gt-${cls}-${k}`; light = lit[k]; } }
    else if (r !== undefined) {
      const k = `${+r},${+g},${+b}`;
      if (lit[k]) { name = `--gt-${cls}-${k.replace(/,/g, '-')}`; light = lit[k]; USED.set(name, light);
        const al = a === undefined ? '' : `, ${a}`;
        out += value.slice(last, i) + `rgba(var(${name}, ${k})${al})`; last = i + m.length; return m; }
    } else if (v && vars[v]) { name = `--gt-${cls}-v-${v}`; light = vars[v]; }
    if (!name) return m;
    USED.set(name, light);
    out += value.slice(last, i) + `var(${name}, ${m})`; last = i + m.length; return m;
  });
  return out + value.slice(last);
}

/** Wrap the colours of every colour declaration (custom properties untouched, url() untouched). Idempotent. */
export function themeize(css) {
  const s = String(css);
  if (s.includes('var(--gt-')) return s; // already themeized
  return s.replace(/(^|[{;\s])([a-zA-Z-]+)(\s*:\s*)([^;{}]+)/g, (m, pre, prop, colon, val) => {
    if (prop.startsWith('--')) return m;
    const cls = CLASS(prop);
    if (!cls) return m;
    // skip selectors that look like declarations (a:hover{...}): those have no value before '{' because [^;{}] stops
    return pre + prop + colon + wrapValue(cls, val);
  });
}

const decl = (o) => Object.entries(o).map(([k, v]) => `  ${k}: ${v};`).join('\n');
/** The light layer: role tokens + every --gt-* name in the table (all property classes). */
export function lightCss() {
  const all = new Map();
  for (const cls of ['fg', 'bg', 'bd']) {
    const [lit, vars] = TABLE[cls];
    for (const [k, v] of Object.entries(lit)) {
      all.set(k.includes(',') ? `--gt-${cls}-${k.replace(/,/g, '-')}` : `--gt-${cls}-${k}`, v);
    }
    for (const [k, v] of Object.entries(vars)) all.set(`--gt-${cls}-v-${k}`, v);
  }
  return `/*! gc-theme ${VERSION}: Light / Dark / System for the Gully Chain terminal surfaces (docs, dev, explorer, faucet).
 * gully-labs/gully-ops sites/_shared/gc-theme (generated by gc-theme.mjs --write; do not edit). Vendor byte-identical.
 * Dark = no rules here (every themeized colour falls back to its dark value). Light = the approved Gully Chain hybrid
 * light set (gullychain.xyz). Theme = <html data-theme> set before paint by boot.js (key gullychain-theme, Dark default). */
html[data-theme="light"] {
  color-scheme: light;
${decl(ROLE_TOKENS)}
${[...all].map(([k, v]) => `  ${k}: ${v};`).join('\n')}
}
html[data-theme="light"] body { background-color: ${LIGHT.bg}; color: ${LIGHT.text2}; }
/* Gully Live UI tiles drawn with the chain kit's dark class (explorer): the kit's own light values in light */
html[data-theme="light"] .gl-kit-chain.gl-dark { --gl-ink: #0B0F14; --gl-ink-2: ${LIGHT.text2}; --gl-muted: ${LIGHT.text3}; --gl-surface: #FFFFFF; --gl-surface-2: #EEF6F2; --gl-line: #D5E3DC; --gl-series-1: #0E9F6E; --gl-series-2: #4C5BD4; --gl-series-3: #C2410C; }
html[data-theme="light"] ::selection { background: ${LIGHT.tagBg}; color: ${LIGHT.text}; }
`;
}

const HERE = dirname(fileURLToPath(import.meta.url));
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const [cmd, ...files] = process.argv.slice(2);
  if (cmd === '--write') { writeFileSync(join(HERE, 'gc-theme.css'), lightCss()); console.log('wrote gc-theme.css'); }
  else if (cmd === '--rewrite') for (const f of files) { const a = readFileSync(f, 'utf8'); const b = themeize(a); if (a !== b) { writeFileSync(f, b); console.log(`themeized ${f}`); } }
  else { console.error('usage: gc-theme.mjs --write | --rewrite <file>...'); process.exit(2); }
}
