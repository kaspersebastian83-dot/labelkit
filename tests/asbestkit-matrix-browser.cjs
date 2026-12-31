// LabelKit 5.15.0 – Matrix aus AsbestKit übernehmen (einheiten[].matrix, Zusatzfeld in Fassung 1, ab AsbestKit 1.18.0):
// bekannte Matrix vorgewählt („aus AsbestKit“), fehlende oder unbekannte → Vorschlag aus Bauteil/Raum, Übernahme setzt Matrix und Parameter.
// node tests/asbestkit-matrix-browser.cjs [chromium]   (nur erfundene Werte – das Repo ist öffentlich)
'use strict';
const assert = require('node:assert/strict'), fs = require('node:fs'), http = require('node:http'), path = require('node:path');
const playwright = require('./tempo.cjs');
const name = process.argv[2] || 'chromium';
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const datei = JSON.stringify({
  format: 'asbestkit-probenahme', fassung: 1, id: 'ak-matrix-1', erstellt: '2026-12-15T10:00:00.000Z', app: 'AsbestKit 1.18.0',
  kopf: { projektNr: '99.9007', objekt: 'Musterweg 7', datum: '15.12.2026', auftraggeber: '', probenehmer: 'XY', labor: 'Musterlabor',
    anlass: [], anlassSonstiges: '', baujahr: '', baujahrUnbekannt: false, schutz: [], entnahme: [], entnahmeSonstiges: '', verpackung: [], versiegelt: false, lage: [] },
  einheiten: [
    // Bauteil schlägt Putz vor, gewählt wurde vor Ort Estrich → Wahl gewinnt
    { id: 1, bauteil: 'Wandputz', raum: 'EG Flur', bindung: 'fest gebunden', zustand: ['intakt'], foto: '', analog: '', bemerkung: '', stufe: 98, einzelproben: 2, mischproben: 1, entnommen: 2, jeMischprobe: [2], matrix: 'Estriche' },
    // unbekannter Wert → nicht übernehmen, Vorschlag aus dem Bauteil
    { id: 2, bauteil: 'Floor-Flex-Platten', raum: 'KG', bindung: '', zustand: [], foto: '', analog: '', bemerkung: '', stufe: 98, einzelproben: 2, mischproben: 1, entnommen: 2, jeMischprobe: [2], matrix: 'Irgendwas' },
    // ohne Feld (ältere AsbestKit-Fassung) und ohne Vorschlag → bitte wählen
    { id: 3, bauteil: 'Sonderteil', raum: 'OG', bindung: '', zustand: [], foto: '', analog: '', bemerkung: '', stufe: 98, einzelproben: 2, mischproben: 1, entnommen: 2, jeMischprobe: [2] }]
});
(async () => {
  const server = http.createServer((req, res) => {
    const u = req.url.split('?')[0];
    if (u.endsWith('/spektron-ordner.js')) { res.writeHead(200, { 'content-type': 'application/javascript; charset=utf-8' }); res.end(fs.readFileSync(path.join(__dirname, '..', 'spektron-ordner.js'))); return; }
    res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }); res.end(html);
  });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const browser = await playwright[name].launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
  try {
    const ctx = await browser.newContext({ viewport: { width: 1300, height: 900 } });
    await ctx.addInitScript(() => { try { localStorage.setItem('willkommen-gelesen', '1'); localStorage.setItem('druckprofil-skip', '1'); } catch (e) {} });
    const page = await ctx.newPage(), errors = [];
    page.on('pageerror', e => errors.push(e.message));
    page.on('console', m => { if (m.type() === 'error' && !/favicon|404/.test(m.text())) errors.push('console: ' + m.text()); });
    page.on('dialog', d => d.accept());
    await page.goto(`http://127.0.0.1:${server.address().port}/index.html`);
    await page.evaluate(() => { document.querySelectorAll('.modal-overlay.open').forEach(m => m.classList.remove('open')); document.querySelectorAll('dialog[open]').forEach(d => d.close()); });
    assert.deepEqual(await page.evaluate(() => [asbestKitMatrixAusDatei({ matrix: 'Kitte' }), asbestKitMatrixAusDatei({ matrix: 'Luft (Raumluft)' }), asbestKitMatrixAusDatei({ matrix: 'x' }), asbestKitMatrixAusDatei({})]),
      ['Kitte', 'Luft (Raumluft)', '', '']);
    await page.evaluate(() => { document.getElementById('proj-nr').value = '99.9007'; });
    await page.evaluate(t => asbestKitOeffnen(t, '99.9007_AsbestKit_Probenahme.json'), datei);
    assert.deepEqual(await page.$$eval('#lk-ak-liste select[data-ak-einheit]', s => s.map(x => x.value)), ['Estriche', 'Fußbodenplatten (Flexplatten)', '']);
    assert.deepEqual(await page.$$eval('#lk-ak-liste [data-ak-quelle]', s => s.map(x => x.dataset.akQuelle + ':' + x.textContent)),
      ['asbestkit:aus AsbestKit', 'vorschlag:Vorschlag – bitte prüfen', ':bitte wählen']);
    assert.match(await page.textContent('#lk-ak-matrix-info'), /Matrix aus AsbestKit übernommen: 1 von 3 Einheiten/);
    // ohne Wahl für Einheit 3 gesperrt
    await page.click('#lk-ak-ok');
    assert.match(await page.textContent('#lk-ak-fehler'), /für jede Einheit die Matrix/);
    await page.selectOption('#lk-ak-liste select[data-ak-einheit="3"]', 'Kitte');
    await page.click('#lk-ak-ok');
    assert.ok(!(await page.evaluate(() => document.getElementById('lk-dlg-asbestkit').open)));
    // 5.17.0: keine Mischproben von selbst – jede der zwei gezählten Proben je Einheit trägt Matrix und Parameter
    assert.equal(await page.evaluate(() => asbestProben.filter(istAsbestMischprobe).length), 0);
    const mp = await page.evaluate(() => asbestProben.map(p => [p.asbestKit.einheit, p.matrix, p.notiz]));
    const je = [[1, 'Estriche', 'Asbest VDI 3866-5 · NWG 0,001 – 0,003 %'], [2, 'Fußbodenplatten (Flexplatten)', 'Asbest VDI 3866-5 · NWG 1 %'], [3, 'Kitte', 'Asbest VDI 3866-5 · NWG 0,1 – 1 %']];
    assert.deepEqual(mp, je.flatMap(x => [x, x]));
    // Datei ohne Matrix (ältere AsbestKit-Fassung): kein Hinweis, wie bisher
    const alt = JSON.parse(datei); alt.id = 'ak-matrix-2'; alt.einheiten.forEach(e => delete e.matrix);
    await page.evaluate(t => asbestKitOeffnen(t, 'x.json'), JSON.stringify(alt));
    assert.equal(await page.$('#lk-ak-matrix-info'), null);
    assert.deepEqual(await page.$$eval('#lk-ak-liste select[data-ak-einheit]', s => s.map(x => x.value)), ['Putze / Spachtelmassen', 'Fußbodenplatten (Flexplatten)', '']);
    await page.locator('#lk-dlg-asbestkit [data-zu]').click();
    // 5.20.2: Rohrdämmung ist kein Asbestzement-Rohr – nichts vorwählen, aber beide Möglichkeiten nennen; echte Rohre bleiben Faserzement
    const rohr = JSON.parse(datei); rohr.id = 'ak-matrix-3'; ['Rohrdämmungen', 'Rohrisolierung Gips', 'Abwasserrohr'].forEach((b, i) => { rohr.einheiten[i].bauteil = b; delete rohr.einheiten[i].matrix; });
    await page.evaluate(t => asbestKitOeffnen(t, 'x.json'), JSON.stringify(rohr));
    assert.deepEqual(await page.$$eval('#lk-ak-liste select[data-ak-einheit]', s => s.map(x => x.value)), ['', 'Rohrisolierungen (Gips-Basis)', 'Faserzementprodukte (z.B. Eternit)']);
    assert.equal(await page.locator('#lk-ak-liste [data-ak-quelle]').first().textContent(), 'Rohrdämmung – bitte wählen: Diatomeen- oder Gips-Basis');
    if (process.env.SHOTS) await page.screenshot({ path: path.join(process.env.SHOTS, 'labelkit-rohr.png') });
    await page.click('#lk-ak-ok'); assert.match(await page.textContent('#lk-ak-fehler'), /für jede Einheit die Matrix/);
    await page.locator('#lk-dlg-asbestkit [data-zu]').click();
    assert.deepEqual(errors, []);
    console.log(`ok ${name}: Matrix aus AsbestKit`);
  } finally { await browser.close(); server.close(); }
})().catch(e => { console.error(e); process.exit(1); });
