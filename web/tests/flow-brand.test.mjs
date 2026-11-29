// node --test tests/: the claim flow order (Connect wallet > address > claim > optional Sign in with Gully ID), the shared
// Connect-a-wallet dialog filling the address, and brand guards that FAIL on typed wordmarks, kit v3 art or colours,
// and consumer-app links on this Gully Chain surface (owner 2026-10-30).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const WEB = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => readFileSync(join(WEB, p), 'utf8');
const faucet = read('src/Faucet.svelte');
const form = faucet.slice(faucet.indexOf('<form id="claim"'), faucet.indexOf('</form>'));

test('form order: Connect wallet, the address, the claim, then the optional Sign in with Gully ID (required mode: sign-in first)', () => {
  // required mode keeps the sign-in as step 1, above everything
  const req = form.indexOf('{#if needSignIn}\n            <GullySignIn'), b = form.indexOf('data-testid="connect-wallet"'), c = form.indexOf('id="address"'), d = form.indexOf('data-testid="claim"');
  assert.ok(req > 0 && req < b && b < c && c < d, `order ${req} ${b} ${c} ${d}`);
  // optional mode (owner 2026-11-05): the address field is first, the sign-in is a secondary action under the claim
  const opt = form.indexOf('data-testid="gid-optional"');
  assert.ok(opt > d, `the optional sign-in comes after the claim button: ${opt} ${d}`);
  assert.match(form.slice(opt, opt + 400), /<GullySignIn [^>]*required=\{false\}/);
  assert.equal(form.split('<GullySignIn').length - 1, 2, 'one sign-in per mode');
});

test('stepper and copy follow the sign-in mode', () => {
  assert.match(faucet, /steps = needSignIn \? \['Sign in', 'Claim', 'Done'\] : \['Enter address', 'Request ETH', 'Done'\]/);
  assert.match(faucet, /cur = needSignIn \? \(paid \? 4 : !gullyToken \? 1 : 2\) : paid \? 4 : hasAddress \? 2 : 1/);
  assert.match(faucet, /needSignIn = mounted && mode === 'required'/, 'only required mode locks the claim');
  assert.match(faucet, /claimBlocked = needSignIn && !gullyToken/);
  assert.match(form, /disabled=\{isLoading \|\| claimBlocked\}/, 'required mode: claim disabled until signed in');
  assert.match(form, /data-testid="claim-why"/, 'with a reason');
  assert.match(faucet, /Sign in with Gully ID, then one claim per account/);
  assert.match(faucet, /Paste any wallet address: one claim per address and per IP every 24 hours\. Signing in with Gully ID is optional and also funds brand-new wallets\./);
});

test('nothing opens Gully ID by itself: signIn is only called from the button press', () => {
  const gid = read('src/GullySignIn.svelte');
  const calls = gid.match(/\.signIn\(/g) || [];
  assert.equal(calls.length, 2, 'popup and redirect, both inside signIn()');
  const fn = gid.slice(gid.indexOf('function signIn()'), gid.indexOf('function signOut()'));
  assert.equal((fn.match(/\.signIn\(/g) || []).length, 2);
  assert.match(gid, /onclick=\{signIn\}/);
  const mount = gid.slice(gid.indexOf('onMount('), gid.indexOf('onDestroy('));
  assert.doesNotMatch(mount, /signIn/, 'mount only preloads the SDK');
  assert.doesNotMatch(faucet, /\.signIn\(|gully\.open|GullyID\.init/, 'the page itself never opens Gully ID');
});

test('Connect wallet uses the shared dialog and fills the address with accounts[0]', async () => {
  const start = faucet.indexOf('async function connectWallet()');
  const fn = faucet.slice(faucet.indexOf('function loadConnect()'), faucet.indexOf('\n  }\n', start) + 4);
  assert.match(fn, /window\.GullyConnect/);
  assert.match(fn, /await loadConnect\(\)/);
  assert.match(fn, /gc\.open\(\{ appName: 'Gully Faucet' \}\)/);
  const run = new Function('window', 'short', 'notify', `let input = '', step = 1, fieldError = 'x', connecting = false, walletName = '';
    ${fn}
    return connectWallet().then(() => ({ input, step, fieldError, walletName, connecting }));`);
  const ok = { GullyConnect: { open: async (o) => { assert.equal(o.appName, 'Gully Faucet'); return { name: 'Gully Wallet', accounts: ['0xAbC0000000000000000000000000000000000001'] }; } } };
  const r = await run(ok, (a) => a.slice(0, 6), () => {});
  assert.equal(r.input, '0xAbC0000000000000000000000000000000000001');
  assert.equal(r.walletName, 'Gully Wallet');
  assert.equal(r.fieldError, '');
  assert.equal(r.step, 2);
  assert.equal(r.connecting, false);
  const closed = { GullyConnect: { open: async () => { const e = new Error('closed'); e.code = 4001; throw e; } } };
  const c = await run(closed, String, () => assert.fail('no toast when the user closes the dialog'));
  assert.equal(c.input, '');
});

test('gc-connect loads when asked for, not on first paint, and is the canonical 1.1.0 copy (Sign in with Gully ID first)', () => {
  assert.doesNotMatch(read('index.html'), /gc-connect\.js/);
  assert.match(read('src/Faucet.svelte'), /s\.src = '\/gc-connect\.js\?v=1\.1\.0'/);
  assert.match(read('public/gc-connect.js'), /GC_CONNECT_VERSION = '1\.1\.0'/);
});

// ---- brand guards ----
const TEXT = /\.(svelte|js|mjs|css|html|json|webmanifest|svg|txt)$/;
function walk(dir, out = []) {
  for (const n of readdirSync(join(WEB, dir))) {
    const p = dir + '/' + n;
    if (statSync(join(WEB, p)).isDirectory()) walk(p, out);
    else out.push(p);
  }
  return out;
}
const PUBLIC = walk('public');
const OWN = [
  ...walk('src').filter((f) => TEXT.test(f) && !f.startsWith('src/night/') && !f.startsWith('src/vendor/')), // vendored kits are checked by their own tests
  ...PUBLIC.filter((f) => TEXT.test(f) && !/gc-(switcher|connect)\.js$/.test(f)),
  'index.html',
  '404.html',
];

test('no typed GullyChain wordmark: logos are the kit v4 icon image', () => {
  for (const f of OWN) {
    const s = read(f);
    assert.doesNotMatch(s, /class="(logo|brand|fwm|nf-logo|wm)[^"]*"[^>]*>\s*Gully ?Chain\s*</i, `${f}: typed wordmark`);
    assert.doesNotMatch(s, /class="[^"]*\b(wordmark|wm)\b[^"]*"/i, `${f}: wordmark element`);
  }
});

test('no kit v3 art, fonts or colours in the faucet sources and public files', () => {
  const v3 = /gullychain-wordmark|gullychain-logo|gullychain-mascot|gullychain-icon|gullychain-powered-by|wordmark-for-(dark|light)|Exo 2|exo2|Barlow|#(05080D|0A1018|2563FF|00B2FA|46FB04|01D9FA|1567F9)(?![0-9a-f])/i;
  for (const f of OWN) assert.doesNotMatch(read(f), v3, f);
  for (const f of PUBLIC) assert.doesNotMatch(f, /gullychain-(logo|wordmark|mascot|icon)/, `v3 file shipped: ${f}`);
});

test('no consumer-app (kre8) links on this Gully Chain surface; builders go to the quickstart', () => {
  // no link to the consumer app; the word itself may appear in-page (#30: "Pays your kre8 account" for ?to=&from=kre8)
  for (const f of OWN) assert.doesNotMatch(read(f), /(https?:)?\/\/([a-z0-9-]+\.)?kre8\.fun|href=["'{][^"'}]*kre8/i, f);
  assert.match(faucet, /\{ name: 'Start building', href: 'https:\/\/dev\.gullychain\.xyz\/quickstart\/', icon: 'rocket' \}/);
});
