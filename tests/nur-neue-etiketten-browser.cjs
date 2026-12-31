// Nur neue Etiketten drucken und Startfeld auf dem Bogen A4 (5.10.0) – in der echten Oberfläche (Schritt ②).
// Ausschließlich erfundene Daten im isolierten Browserkontext. node tests/nur-neue-etiketten-browser.cjs [chromium]
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const playwright = require('./tempo.cjs');
const name = process.argv[2] || 'chromium';

// Probennummern und leere Felder je Seite eines Druckdokuments: [['', '', 9, 10, …], [13, '', …]]
function seiten(html) {
  return html.split('<div class="etikett-page">').slice(1).map(s =>
    s.split('<div class="etikett-item').slice(1).map(t => t.startsWith(' empty-etikett') ? '' : Number(/Probe (\d+)/.exec(t)[1])));
}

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
    await page.goto(`http://127.0.0.1:${server.address().port}/index.html`);
    await page.evaluate(() => {
      zeigWillkommen();
      document.querySelectorAll('.modal-overlay.open').forEach(m => m.classList.remove('open'));
      document.querySelectorAll('dialog[open]').forEach(d => d.close());
      window.gedruckt = [];
      window.open = () => ({document: {write(h) { window.gedruckt.push(h); }, close() {}}});
      document.getElementById('proj-nr').value = '26.0999';
      for (let i = 1; i <= 6; i++) addProbe({z2: 'EG Raum ' + i, datum: '2026-12-09', matrix: 'Wischprobe', cm2: '100'});
      addChloridProbe(); addChloridProbe();
      chloridProben.forEach((p, i) => { p.z2 = 'EG Chlorid ' + (i + 1); });
      renummerieren(); renderTable(); renderChloridTable();
      lkSchritt(2);
    });
    const druck = () => page.evaluate(() => window.gedruckt.pop());
    const feld = () => page.evaluate(() => localStorage.getItem('lk-bogen-feld'));
    const haupt = page.locator('#lk-haupt');

    // 1. Noch nichts gedruckt: keine Zeile „Welche Etiketten?“, alles wie bisher; Startfeld 1 = neuer Bogen
    assert.equal(await page.locator('#lk-z-welche').count(), 0, 'ohne gedruckte Etiketten keine Wahl');
    assert.match(await page.locator('#lk-z-bogen').innerText(), /Beginnen bei Feld\s*1 · neuer Bogen/);
    assert.equal(await page.locator('#lk-z-bogen [data-bogen-feld]').count(), 12, '12 Felder, kein Knopf „Neuer Bogen“');
    assert.equal(await haupt.innerText(), 'Alle Etiketten drucken →');
    await haupt.click();
    assert.deepEqual(seiten(await druck()), [[1, 2, 3, 4, 5, 6, 7, 8, '', '', '', '']]);
    assert.equal(await feld(), '9', 'nächstes freies Feld gemerkt');
    assert.deepEqual(await page.evaluate(() => [...proben, ...chloridProben].map(p => p.nrFest && p.nrFest.anlass)), Array(8).fill('Etiketten'));
    assert.deepEqual(await page.evaluate(() => proben.map(p => Object.keys(p.nrFest).sort().join())), Array(6).fill('am,anlass'), 'Projektdatei wie bisher: kein neues Feld beim normalen Druck');
    assert.equal(await page.locator('#lk-z-welche').count(), 1);
    assert.match(await page.locator('#lk-z-welche').innerText(), /Nur neue \(0\)[\s\S]*Alle \(8\)[\s\S]*schon gedruckt/);
    assert.equal(await page.locator('input[name="lk-etikettwahl"][value="neu"]').isDisabled(), true);
    assert.equal(await haupt.innerText(), 'Weiter zum Laborauftrag →');

    // 2. Nachtrag: 5 neue Proben → vorgewählt „Nur neue“, Druck ab Feld 9 auf dem angebrochenen Bogen
    await page.evaluate(() => {
      for (let i = 1; i <= 4; i++) addProbe({z2: 'OG Raum ' + i, datum: '2026-12-10', matrix: 'Wischprobe', cm2: '100'});
      addChloridProbe(); chloridProben[2].z2 = 'OG Chlorid';
      renummerieren(); renderTable(); renderChloridTable(); lkSchritt(1); lkSchritt(2);
    });
    assert.match(await page.locator('#lk-z-welche').innerText(), /Nur neue \(5\)\s*P9–P13[\s\S]*Alle \(13\)/);
    assert.equal(await page.locator('input[name="lk-etikettwahl"][value="neu"]').isChecked(), true);
    assert.match(await page.locator('#lk-z-bogen').innerText(), /9 · Felder 9–12 dieses Bogens, dann 1 neuer Bogen/);
    assert.equal(await page.locator('#lk-etz-pak').innerText(), '4 neue Etiketten');
    assert.equal(await page.locator('#etiketten-output .etikett-item:not(.empty-etikett)').count(), 4, 'Vorschau nur neue');
    assert.equal(await page.evaluate(() => document.querySelector('[id^="lk-z-welche"]').nextElementSibling.id), 'lk-z-bogen', '„Welche?“ steht vor „Beginnen bei Feld“');
    assert.equal(await haupt.innerText(), 'Neue Etiketten drucken →');
    await haupt.click();
    assert.deepEqual(seiten(await druck()), [['', '', '', '', '', '', '', '', 9, 10, 11, 12], [13, '', '', '', '', '', '', '', '', '', '', '']]);
    assert.equal(await feld(), '2');
    assert.equal(await haupt.innerText(), 'Weiter zum Laborauftrag →');

    // 3. „Alle“ druckt wieder alle (Nachdruck) – hier je Art über „Nur diese drucken“, ab dem gemerkten Feld 2
    await page.waitForFunction(() => document.getElementById('lk-etz-pak').textContent === '10 Proben');   // nach dem Druck: alle gedruckt → „Alle“
    assert.equal(await page.locator('input[name="lk-etikettwahl"][value="alle"]').isChecked(), true);
    await page.evaluate(() => drucken());
    assert.deepEqual(seiten(await druck()), [['', 1, 2, 3, 4, 5, 6, 9, 10, 11, 12, '']]);
    assert.equal(await feld(), '12', 'ein Feld frei');

    // 4. Startfeld von Hand: Feld 11 antippen, dann „Neuer Bogen“
    await page.locator('#lk-z-bogen [data-bogen-feld="11"]').click();
    assert.equal(await feld(), '11');
    assert.equal(await page.locator('#lk-z-bogen .lk-bf-weg').count(), 10);
    await page.evaluate(() => druckenChlorid());
    assert.deepEqual(seiten(await druck()), [['', '', '', '', '', '', '', '', '', '', 7, 8], [13, '', '', '', '', '', '', '', '', '', '', '']]);
    assert.equal(await feld(), '2');
    await page.locator('#lk-z-bogen [data-bogen-feld="10"]').click();
    await page.evaluate(() => druckenChlorid());
    assert.deepEqual(seiten(await druck())[0].slice(8), ['', 7, 8, 13]);
    assert.equal(await feld(), null, 'Bogen genau voll → nächstes Mal neuer Bogen');
    await page.locator('#lk-z-bogen [data-bogen-feld="5"]').click();
    await page.locator('#lk-z-bogen .lk-link[data-bogen-feld="1"]').click();
    assert.equal(await feld(), null, '„Neuer Bogen“');

    // 5. Nummer schon fest, aber nie gedruckt (z. B. für Eurofins kopiert) → gilt als neu; nach dem Druck steht der Zeitpunkt in nrFest.etikett
    await page.evaluate(() => {
      addProbe({z2: 'Keller', datum: '2026-12-10', matrix: 'Wischprobe', cm2: '100'});
      renummerieren(); nummernFestlegen([[proben[proben.length - 1]]], 'Kopieren'); renderTable(); lkSchritt(1); lkSchritt(2);
    });
    assert.match(await page.locator('#lk-z-welche').innerText(), /Nur neue \(1\)\s*P14/);
    await page.evaluate(() => { undoStack = [{probe: 'vorher'}]; });
    await page.evaluate(() => exportPDF());   // „Als PDF“ (Bogen) zählt wie Drucken
    assert.equal(await page.evaluate(() => undoStack.length), 0, 'Rückgängig löscht „gedruckt“ nicht wieder (Codex-Review PR #86)');
    assert.equal(await page.evaluate(() => typeof proben[proben.length - 1].nrFest.etikett), 'string');
    assert.equal(await page.evaluate(() => proben[proben.length - 1].nrFest.anlass), 'Kopieren', 'Anlass bleibt');
    const datei = JSON.parse(await page.evaluate(() => buildProjektSaveData().content));
    assert.equal(typeof datei.proben[datei.proben.length - 1].nrFest.etikett, 'string', 'gedruckt steht in der Projektdatei');
    assert.equal(await page.evaluate(() => projektStatus.dirty), true);

    // 6. Kopie einer gedruckten Probe ist neu; stornierte zählen nie
    await page.evaluate(() => { proben.push({...ohneNrStatus(proben[0]), id: 9999}); proben[1].storniert = {am: '2026-12-10T10:00:00Z', kuerzel: 'TST', grund: 'Test'}; renummerieren(); renderTable(); lkSchritt(1); lkSchritt(2); });
    const z = await page.evaluate(() => etikettZahlen());
    assert.deepEqual([z.alle, z.neu], [14, 1]);

    // 7. Rolle: Wahl gilt auch dort, ohne Startfeld
    await page.locator('#lk-s2-ziel label', {hasText: 'Rolle 50×30 (M110)'}).click();
    await page.waitForFunction(() => localStorage.getItem('lk-druckziel') === 'rolle');
    assert.equal(await page.locator('#lk-z-bogen').count(), 0, 'kein Startfeld bei der Rolle');
    assert.deepEqual(await page.evaluate(() => rolleAuswahl(ROLLE_ARTEN).map(x => x.p._nr)), [15]);
    await page.evaluate(() => rolleDrucken(ROLLE_ARTEN));
    assert.deepEqual([...(await druck()).matchAll(/Probe (\d+)/g)].map(m => Number(m[1])), [15]);
    assert.equal(await page.evaluate(() => etikettZahlen().neu), 0);

    // 7b. Etiketten-PDF nur einer Art, während eine andere Art noch neue hat: die PDF enthält die gewählte Art (Codex-Review PR #86)
    await page.evaluate(() => {
      addProbe({z2: 'Dach', datum: '2026-12-10', matrix: 'Wischprobe', cm2: '100'}); addChloridProbe(); chloridProben[chloridProben.length - 1].z2 = 'Dach Chlorid';
      renummerieren(); renderTable(); renderChloridTable(); lkSchritt(1); lkSchritt(2);
      window.rollePdfAusBilderAlt = rollePdfAusBildern; window.pdfSeiten = null;
      rollePdfAusBildern = async (bilder, ...r) => { window.pdfSeiten = bilder.length; return rollePdfAusBilderAlt(bilder, ...r); };
    });
    await page.evaluate(() => rolleEtikettenPdf(['pak']));
    await page.waitForFunction(() => !document.getElementById('rpdf-speichern').disabled || /nicht erstellt/.test(document.getElementById('rpdf-stand').textContent), null, {timeout: 30000});
    assert.match(await page.locator('#rpdf-stand').innerText(), /\b1 Etikett\b/, 'PDF mit der neuen PAK-Probe, nicht leer');
    assert.equal(await page.evaluate(() => window.pdfSeiten), 1);
    await page.evaluate(() => { document.getElementById('lk-dlg-rolle-pdf').close(); rollePdfAusBildern = rollePdfAusBilderAlt; });
    assert.deepEqual(await page.evaluate(() => etikettZahlen().nrs), [17], 'Chlorid bleibt neu');
    await page.locator('#lk-s2-ziel label', {hasText: 'Bogen A4 (12 Etiketten)'}).click();

    // 8. Projekt von vor 5.10.0: Nummer beim Etikettendruck fest = gedruckt; ohne gedruckte alles wie bisher
    await page.evaluate(() => {
      applyProjektData({version: '5.9.0', nrSchutz: 1, projekt: {nr: '26.0998'},
        proben: [{id: 1, _nr: 1, z2: 'A', nrFest: {am: '2026-11-02T08:00:00Z', anlass: 'Etiketten'}}, {id: 2, _nr: 2, z2: 'B', nrFest: {am: '2026-11-02T08:00:00Z', anlass: 'Etiketten-PDF'}},
          {id: 3, _nr: 3, z2: 'C', nrFest: {am: '2026-11-03T08:00:00Z', anlass: 'Laborübergabe'}}, {id: 4, z2: 'D'}],
        chloridProben: [], asbestProben: [], sonstigeProben: []});
      lkSchritt(1); lkSchritt(2);
    });
    assert.match(await page.locator('#lk-z-welche').innerText(), /Nur neue \(2\)\s*P3–P4[\s\S]*Alle \(4\)/);
    assert.deepEqual(errors, [], 'keine Fehler in der Seite');
    console.log('✓ nur-neue-etiketten-browser (' + name + ')');
  } finally {
    if (browser) await browser.close();
    server.close();
  }
})().catch(e => { console.error(e); process.exit(1); });
