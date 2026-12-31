// 5.18.1 – „Beginnen bei Feld“ zeigt nach jedem Bogen-Druck das Feld, an dem der nächste Druck wirklich beginnt.
// Bis 5.18.0 rückte das Startfeld beim Druck weiter, die Anzeige blieb aber oft beim alten Feld stehen: Der nächste Druck
// begann dann an einem anderen Feld als angezeigt (Rückmeldung 21.12.2026: Etiketten „durcheinander“ gedruckt).
// Ausschließlich erfundene Daten im isolierten Browserkontext. node tests/bogen-startfeld-anzeige-browser.cjs [chromium]
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const playwright = require('./tempo.cjs');
const name = process.argv[2] || 'chromium';

// Probennummern und leere Felder je Seite eines Druckdokuments
function seiten(html) {
  return html.split('<div class="etikett-page">').slice(1).map(s =>
    s.split('<div class="etikett-item').slice(1).map(t => t.startsWith(' empty-etikett') ? '' : Number(/Probe (\d+)/.exec(t)[1])));
}
const leer = n => Array(n).fill('');

(async () => {
  const repo = path.join(__dirname, '..');
  const server = http.createServer((req, res) => {
    if (req.url.split('?')[0] === '/spektron-ordner.js') { res.writeHead(200, {'content-type': 'application/javascript; charset=utf-8'}); res.end(fs.readFileSync(path.join(repo, 'spektron-ordner.js'))); return; }
    res.writeHead(200, {'content-type': 'text/html; charset=utf-8'}); res.end(fs.readFileSync(path.join(repo, 'index.html')));
  });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  let browser;
  try {
    browser = await playwright[name].launch();
    const context = await browser.newContext({viewport: {width: 1400, height: 900}});
    await context.addInitScript(() => { localStorage.setItem('willkommen-gelesen', '1'); localStorage.setItem('druckprofil-skip', '1'); localStorage.setItem('mosaik-kuerzel', 'TST'); });
    const page = await context.newPage(), errors = [];
    page.on('pageerror', e => errors.push(e.message));
    page.on('dialog', d => d.accept());
    const url = `http://127.0.0.1:${server.address().port}/index.html`;
    await page.goto(url);
    await page.evaluate(() => {
      zeigWillkommen();
      document.querySelectorAll('.modal-overlay.open').forEach(m => m.classList.remove('open'));
      document.querySelectorAll('dialog[open]').forEach(d => d.close());
      window.gedruckt = [];
      window.open = () => ({document: {write(h) { window.gedruckt.push(h); }, close() {}}});
      document.getElementById('proj-nr').value = '99.0001';
      for (let i = 1; i <= 7; i++) addProbe({z2: 'Raum ' + i, datum: '2026-12-02', matrix: 'Wischprobe', cm2: '600'});
      for (let i = 0; i < 4; i++) addChloridProbe();
      chloridProben.forEach((p, i) => { p.z2 = 'Chlorid ' + (i + 1); });
      renummerieren(); renderTable(); renderChloridTable(); lkSchritt(2);
    });
    const druck = () => page.evaluate(() => window.gedruckt.pop());
    const feld = () => page.evaluate(() => localStorage.getItem('lk-bogen-feld'));
    const bogen = page.locator('#lk-z-bogen');
    const angezeigt = async () => Number(/Beginnen bei Feld\s*(\d+)/.exec(await bogen.innerText())[1]);
    // Fußleiste: erst „Alle Etiketten drucken →“ (#lk-haupt), sind alle gedruckt, „Alle Etiketten drucken“ daneben (#lk-neben)
    const alleDrucken = () => page.locator('#lk-haupt:visible, #lk-neben:visible').filter({hasText: 'Alle Etiketten drucken'}).first().click();
    const zurueck = bogen.locator('[data-bogen-zurueck]');

    // 1. Feld 11 gewählt, alle 11 Etiketten: Felder 11–12, dann ein neuer Bogen
    await bogen.locator('[data-bogen-feld="11"]').click();
    assert.equal(await angezeigt(), 11);
    assert.equal(await zurueck.count(), 0, 'vor dem ersten Druck kein „Nicht gedruckt?“');
    await alleDrucken();
    assert.deepEqual(seiten(await druck()), [[...leer(10), 1, 2], [3, 4, 5, 6, 7, 8, 9, 10, 11, ...leer(3)]]);
    assert.equal(await feld(), '10');
    assert.equal(await angezeigt(), 10, 'Anzeige zieht sofort mit');
    assert.match(await zurueck.innerText(), /Nicht gedruckt\? Wieder ab Feld 11/);

    // 2. Noch einmal alle (Nachdruck, keine neuen Nummern): bis 5.18.0 blieb hier die Anzeige auf 10 stehen, gespeichert war 9
    await alleDrucken();
    assert.deepEqual(seiten(await druck())[0], [...leer(9), 1, 2, 3], 'Druck beginnt am angezeigten Feld 10');
    assert.equal(await feld(), '9');
    assert.equal(await angezeigt(), 9, 'Anzeige = nächstes Startfeld');
    assert.match(await zurueck.innerText(), /Wieder ab Feld 10/);
    for (let i = 0; i < 3; i++) {   // jeder weitere Druck beginnt dort, wo die Anzeige steht
      const vorher = await angezeigt();
      await alleDrucken();
      assert.equal(seiten(await druck())[0].indexOf(1) + 1, vorher, 'Probe 1 im angezeigten Feld ' + vorher);
      assert.equal(String(await angezeigt()), (await feld()) || '1');
    }

    // 3. „Nicht gedruckt?“ stellt das Startfeld des letzten Drucks wieder her
    const vorher = Number(/Wieder ab Feld (\d+)/.exec(await zurueck.innerText())[1]);
    await zurueck.click();
    assert.equal(await angezeigt(), vorher);
    assert.equal(await feld(), String(vorher));
    assert.equal(await zurueck.count(), 0, 'erledigt');
    await alleDrucken();
    assert.equal(seiten(await druck())[0].indexOf(1) + 1, vorher);

    // 4. Druck ab Feld 1 → „Nicht gedruckt? Wieder neuer Bogen“ statt zweimal „Neuer Bogen“
    await bogen.locator('.lk-link[data-bogen-feld="1"]').click();
    assert.equal(await feld(), null);
    await alleDrucken();
    assert.deepEqual(seiten(await druck())[0], [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, '']);
    assert.equal(await angezeigt(), 12);
    assert.equal(await bogen.locator('.lk-link[data-bogen-feld="1"]').count(), 1);
    assert.match(await zurueck.innerText(), /Nicht gedruckt\? Wieder neuer Bogen/);

    // 5. Feld von Hand gewählt: „Nicht gedruckt?“ entfällt
    await bogen.locator('[data-bogen-feld="5"]').click();
    assert.equal(await zurueck.count(), 0);

    // 6. Startfeld in einem zweiten LabelKit-Fenster geändert: Anzeige zieht mit (storage-Ereignis)
    const zweite = await context.newPage();
    await zweite.goto(url);
    await zweite.evaluate(() => localStorage.setItem('lk-bogen-feld', '7'));
    await page.waitForFunction(() => /Beginnen bei Feld\s*7\b/.test(document.getElementById('lk-z-bogen').innerText));
    await zweite.close();
    await alleDrucken();
    assert.equal(seiten(await druck())[0].indexOf(1) + 1, 7, 'Druck ab dem Feld aus dem anderen Fenster');

    assert.deepEqual(errors, [], 'keine Fehler in der Seite');
    console.log('✓ bogen-startfeld-anzeige-browser (' + name + ')');
  } finally {
    if (browser) await browser.close();
    server.close();
  }
})().catch(e => { console.error(e); process.exit(1); });
