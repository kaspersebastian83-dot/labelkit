// Gegenprobe zu 5.7.0 (Rolle 50×30): Mit der Wahl „Bogen A4“ ist der Etikettendruck byte-gleich mit LabelKit 5.6.4.
// Verglichen wird der Inhalt aller Druckfenster (PAK, Chlorid, Asbest, Sonstige, „Alle“) und aller „Als PDF“-Seiten
// mit index.html aus der Git-Historie (5.6.4, Commit 8d9bc40). In der neuen Fassung wird vorher in Schritt ② auf
// „Rolle“ und zurück auf „Bogen A4“ gestellt. Ausschließlich erfundene Daten. node tests/rolle-bogen-gleich-browser.cjs [chromium]
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const playwright = require('./tempo.cjs');
const name = process.argv[2] || 'chromium';
const STAND_564 = '8d9bc40';

function daten() {
  zeigWillkommen();
  document.querySelectorAll('.modal-overlay.open').forEach(m => m.classList.remove('open'));
  document.querySelectorAll('dialog[open]').forEach(d => d.close());
  window.gedruckt = [];
  window.blobs = {};
  window.open = (url) => { if (url) { window.gedruckt.push(window.blobs[url]); return {}; } return { document: { write(h) { window.gedruckt.push(h); }, close() {} } }; };
  const alt = URL.createObjectURL.bind(URL);
  URL.createObjectURL = b => { const u = alt(b); window.blobs[u] = b; return u; };
  document.getElementById('proj-nr').value = '26.0999';
  const t = k => ({ z1: '26.0999', z2: 'Halle ' + k + ', EG, Lager (Brandraum)', z3: 'verrußt', z4: 'Aufsicht', notiz: 'Notiz ' + k, datum: '2026-12-02', matrix: 'Wischprobe', cm2: '100' });
  for (let i = 0; i < 13; i++) addProbe(t('P' + i));
  addProbe({ ...t('S'), storniert: { am: '2026-12-01T10:00:00Z', kuerzel: 'TST', grund: 'Test' }, nrFest: { am: '2026-12-01T10:00:00Z', anlass: 'storniert' } });
  addChloridProbe(t('C1')); addChloridProbe({ ...t('C2'), cm2: '600' });
  addAsbest({ z1: '26.0999', z2: 'Flur', z3: 'Putz, Wand', z4: 'fest gebunden', datum: '2026-12-02', matrix: 'Putz' }, true);
  addSonstige({ matrix: 'Bohrkern', bkBez: 'BK-7', bkId: 'BK-7.1', bkVon: 0, bkBis: 5, bkGesamt: 10, bkSegment: 1, notiz: 'analysieren', datum: '2026-12-02' });
  addSonstige({ matrix: 'Bohrkern', bkBez: 'BK-8', bkVon: 0, bkBis: 4, bkGesamt: 4, bkSegment: 1, datum: '2026-12-02' });
  addSonstige({ z2: 'Keller', matrix: 'Bauschutt', tiefe: '2–5 mm', datum: '2026-12-02' });
  const bm = document.getElementById('svb-bohrmehl'); if (bm) bm.checked = true;
  renummerieren(); renderTable(); renderChloridTable(); renderAsbestTable(); renderSonstigeTable();
}
async function alleAusgaben(page) {
  return page.evaluate(async () => {
    const out = {};
    for (const fn of ['drucken', 'druckenChlorid', 'druckenAsbest', 'druckenSonstige', 'druckenAlleEtiketten', 'exportPDF', 'exportChloridPDF', 'exportAsbestPDF', 'exportSonstigePDF']) {
      window.gedruckt = [];
      localStorage.removeItem('lk-bogen-feld');   // 5.10.0: jeder Druck auf einem neuen Bogen (Startfeld 1) – so wie in 5.6.4
      window[fn]();
      const g = window.gedruckt[0];
      out[fn] = g instanceof Blob ? await g.text() : g;
    }
    return out;
  });
}

(async () => {
  const repo = path.join(__dirname, '..');
  const neu = fs.readFileSync(path.join(repo, 'index.html'));
  const alt = execFileSync('git', ['show', STAND_564 + ':index.html'], { cwd: repo, maxBuffer: 64 * 1024 * 1024 });
  const server = http.createServer((req, res) => {
    const u = req.url.split('?')[0];
    if (u.endsWith('/spektron-ordner.js')) { res.writeHead(200, { 'content-type': 'application/javascript; charset=utf-8' }); res.end(fs.readFileSync(path.join(repo, 'spektron-ordner.js'))); return; }
    res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }); res.end(u.startsWith('/alt/') ? alt : neu);
  });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const basis = `http://127.0.0.1:${server.address().port}`;
  let browser;
  try {
    browser = await playwright[name].launch();
    const errors = [];
    async function lauf(url, umstellen) {
      const context = await browser.newContext({ viewport: { width: 1400, height: 900 } });
      await context.addInitScript(() => { localStorage.setItem('willkommen-gelesen', '1'); localStorage.setItem('druckprofil-skip', '1'); localStorage.setItem('mosaik-kuerzel', 'TST'); });
      const page = await context.newPage();
      page.on('pageerror', e => errors.push(e.message));
      page.on('dialog', d => d.accept());
      await page.goto(url);
      await page.evaluate(daten);
      if (umstellen) {
        await page.evaluate(() => lkSchritt(2));
        await page.locator('#lk-s2-ziel label', { hasText: 'Rolle 50×30 (M110)' }).click();
        await page.waitForFunction(() => localStorage.getItem('lk-druckziel') === 'rolle' && document.querySelector('#lk-rolle-pak .rolle-etikett'));
        await page.locator('#lk-s2-ziel label', { hasText: 'Bogen A4 (12 Etiketten)' }).click();
        await page.waitForFunction(() => localStorage.getItem('lk-druckziel') === 'bogen');
      }
      const r = await alleAusgaben(page);
      await context.close();
      return r;
    }
    const a = await lauf(basis + '/alt/index.html', false);
    const n = await lauf(basis + '/index.html', true);
    for (const fn of Object.keys(a)) {
      assert.equal(typeof a[fn], 'string', fn + ': 5.6.4 liefert ein Druckdokument');
      assert.ok(/etikett-page/.test(a[fn]), fn + ': A4-Bogen');
      assert.equal(n[fn], a[fn], fn + ': Bogen A4 byte-gleich mit 5.6.4');
    }
    assert.deepEqual(errors, []);
    console.log('rolle-bogen-gleich-browser: OK (' + Object.keys(a).length + ' Ausgaben byte-gleich mit 5.6.4)');
  } finally {
    if (browser) await browser.close();
    server.close();
  }
})().catch(e => { console.error(e); process.exit(1); });
