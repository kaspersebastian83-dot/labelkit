// 5.14.0: Mehrere Stornierungen auf einmal aufheben – in der echten Oberfläche.
// Projekt mit festen Nummern, eine Probe gewollt einzeln storniert, dann versehentlich „Ganzes Projekt zurücksetzen“
// (storniert alle Probenarten). Dialog: Vorgänge, Vorwahl jüngster Vorgang, Abwahl, Aufheben, Strg+Z, Menüeintrag.
// Ausschließlich synthetische Daten im isolierten Browserkontext.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const playwright = require('./tempo.cjs');
const name = process.argv[2] || 'chromium';
(async () => {
  const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'));
  const server = http.createServer((req, res) => {
    if (req.url.split('?')[0] === '/spektron-ordner.js') { res.writeHead(200, {'content-type': 'application/javascript; charset=utf-8'}); res.end(fs.readFileSync(path.join(__dirname, '..', 'spektron-ordner.js'))); return; }
    res.writeHead(200, {'content-type': 'text/html; charset=utf-8'}); res.end(html);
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
    await page.goto(`http://127.0.0.1:${server.address().port}/index.html`);
    await page.evaluate(() => {
      zeigWillkommen();
      document.querySelectorAll('.modal-overlay.open').forEach(m => m.classList.remove('open'));
      document.querySelectorAll('dialog[open]').forEach(d => d.close());
      window.open = () => ({document: {write() {}, close() {}}});
      switchMainTab('pak');
      document.getElementById('proj-nr').value = '99.9002';
      addProbe({z2: 'Raum A'}); addProbe({z2: 'Raum B'}); addProbe({z2: 'Raum C'});
      addChloridProbe(); chloridProben[0].z2 = 'Chlorid Raum';
      addSonstige({z2: 'Sonstige Raum'}); addAsbest({z2: 'Asbest Raum'});
      renummerieren(); renderTable(); renderChloridTable(); renderSonstigeTable(); renderAsbestTable();
      druckenAlleEtiketten();   // alle Nummern fest
    });
    assert.equal(await page.evaluate(() => [...proben, ...chloridProben, ...asbestProben, ...sonstigeProben].every(nrIstFest)), true, 'alle fest');
    assert.equal(await page.locator('#lk-m-storno-alle').count() === 0 || await page.locator('#lk-m-storno-alle').isHidden(), true);

    // Gewollt: Raum B einzeln storniert, eine Minute früher
    await page.evaluate(() => {
      probeStornieren(proben[1], {grund: 'doppelt erfasst', kuerzel: 'TST'});
      proben[1].storniert.am = new Date(Date.now() - 120000).toISOString();
      renderTable();
    });
    assert.equal(await page.locator('#proben-tbody .storno-mehrere').count(), 0, 'eine Stornierung: kein „Mehrere aufheben“');

    // Versehentlich: Ganzes Projekt zurücksetzen → alles storniert
    await page.evaluate(() => projektZuruecksetzen());
    const stand = () => page.evaluate(() => ({pak: proben.map(istStorniert), cl: chloridProben.map(istStorniert), as: asbestProben.map(istStorniert), so: sonstigeProben.map(istStorniert)}));
    assert.deepEqual(await stand(), {pak: [true, true, true], cl: [true], as: [true], so: [true]});
    const nrVorher = await page.evaluate(() => [...proben, ...chloridProben, ...asbestProben, ...sonstigeProben].map(p => p._nr));

    // Knopf an der stornierten Zeile öffnet den Dialog
    const knopf = page.locator('#proben-tbody tr').first().getByRole('button', {name: 'Mehrere aufheben …'});
    assert.equal(await knopf.count(), 1, '„Mehrere aufheben …“ an der Zeile');
    await knopf.click();
    const dlg = page.locator('#modal-storno-alle');
    assert.equal(await dlg.isVisible(), true);
    assert.match(await page.locator('#storno-alle-text').textContent(), /6 Proben sind storniert, in 2 Vorgängen/);
    const gruppen = page.locator('#storno-alle-liste fieldset');
    assert.equal(await gruppen.count(), 2);
    assert.match(await gruppen.nth(0).locator('.storno-alle-kopf').textContent(), /Projekt zurückgesetzt · TST \(5 Proben\)/, 'jüngster Vorgang zuerst');
    assert.match(await gruppen.nth(1).locator('.storno-alle-kopf').textContent(), /doppelt erfasst · TST \(1 Probe\)/);
    assert.match(await gruppen.nth(0).textContent(), /Probe 4 · Chlorid · Chlorid Raum/);
    assert.match(await gruppen.nth(0).textContent(), /Sonstige · Sonstige Raum/);
    assert.match(await gruppen.nth(0).textContent(), /Asbest · Asbest Raum/);
    assert.equal(await gruppen.nth(0).locator('.storno-alle-cb:checked').count(), 5, 'jüngster Vorgang vorgewählt');
    assert.equal(await gruppen.nth(1).locator('.storno-alle-cb:checked').count(), 0, 'gewollter Storno nicht vorgewählt');
    assert.equal(await page.locator('#storno-alle-ok').textContent(), '5 Stornierungen aufheben');

    // Eine Probe abwählen → Gruppe halb, Zähler 3
    await gruppen.nth(0).locator('.storno-alle-probe', {hasText: 'Raum C'}).locator('input').uncheck();
    assert.equal(await gruppen.nth(0).locator('.storno-alle-gruppe-cb').evaluate(c => c.indeterminate), true);
    assert.equal(await page.locator('#storno-alle-ok').textContent(), '4 Stornierungen aufheben');
    // Keine → Knopf gesperrt; Gruppenhaken → wieder alle 4
    await page.locator('#storno-alle-keine').click();
    assert.equal(await page.locator('#storno-alle-ok').isDisabled(), true);
    await gruppen.nth(0).locator('.storno-alle-gruppe-cb').check();
    assert.equal(await page.locator('#storno-alle-ok').textContent(), '5 Stornierungen aufheben');
    await gruppen.nth(0).locator('.storno-alle-probe', {hasText: 'Raum C'}).locator('input').uncheck();

    // Codex-Review #91: Strg+Z bei offenem Dialog ändert nichts (sonst könnten Listen und Auswahl auseinanderlaufen)
    const undoVorher = await page.evaluate(() => undoStack.length);
    await page.locator('#storno-alle-ok').focus();
    await page.keyboard.press('Control+z');
    assert.equal(await page.evaluate(() => undoStack.length), undoVorher, 'kein Rückgängig hinter dem Dialog');
    assert.deepEqual(await stand(), {pak: [true, true, true], cl: [true], as: [true], so: [true]});
    assert.equal(await dlg.isVisible(), true);

    await page.locator('#storno-alle-ok').click();
    assert.equal(await dlg.isVisible(), false);
    assert.deepEqual(await stand(), {pak: [false, true, true], cl: [false], as: [false], so: [false]}, 'Raum B (gewollt) und Raum C (abgewählt) bleiben storniert');
    assert.deepEqual(await page.evaluate(() => [...proben, ...chloridProben, ...asbestProben, ...sonstigeProben].map(p => p._nr)), nrVorher, 'Nummern unverändert');
    assert.equal(await page.evaluate(() => proben[1].storniert.grund), 'doppelt erfasst');
    assert.match(await page.locator('#proben-tbody tr').nth(1).getAttribute('class'), /storno-row/);
    assert.doesNotMatch(await page.locator('#proben-tbody tr').nth(0).getAttribute('class') || '', /storno-row/);

    // Strg+Z holt den Stand vor dem Aufheben zurück (ein Schritt)
    await page.locator('body').click({position: {x: 5, y: 5}});
    await page.keyboard.press('Control+z');
    assert.deepEqual(await stand(), {pak: [true, true, true], cl: [true], as: [true], so: [true]}, 'ein Strg+Z macht alles rückgängig');

    // Menü „Mehr …“: Eintrag mit Anzahl, öffnet denselben Dialog; „Alle wählen“ hebt alles auf
    await page.locator('#lk-mehr').click();
    const eintrag = page.locator('#lk-m-storno-alle');
    assert.equal(await eintrag.isVisible(), true);
    assert.match(await eintrag.textContent(), /Stornierungen aufheben … \(6\)/);
    await eintrag.click();
    await page.locator('#storno-alle-alle').click();
    assert.equal(await page.locator('#storno-alle-ok').textContent(), '6 Stornierungen aufheben');
    await page.locator('#storno-alle-ok').click();
    assert.deepEqual(await stand(), {pak: [false, false, false], cl: [false], as: [false], so: [false]});
    assert.equal(await page.evaluate(() => stornierteProben().length), 0);
    await page.locator('#lk-mehr').click();
    assert.equal(await page.locator('#lk-m-storno-alle').isHidden(), true, 'ohne Stornos kein Menüeintrag');

    assert.deepEqual(errors, []);
    console.log('storno-alle-browser: OK');
  } finally {
    if (browser) await browser.close();
    server.close();
  }
})().catch(e => { console.error(e); process.exit(1); });
