// LabelKit 5.12.0 – eigene Asbest-Nummern A1, A2 … im Browser: node tests/asbest-nummern-browser.cjs [chromium]
// Wahl versteckt ohne Freigabe; mit Test-Schalter: Häkchen im AsbestKit-Dialog (nie vorgewählt), Übernahme hinter festen P-Proben
// beginnt bei A1, Tabelle/Etiketten/Laborübergabe/Feldprotokoll/Word-Protokoll zeigen A-Nummern, Dialog „Projektnummer und
// Startnummer“ sperrt nach dem Etikettendruck, Projektdatei schreibt asbestNummern nur mit eigenen Nummern und liest es wieder.
// Erfundene Daten (Testprojekt 99.9002).
'use strict';
const assert = require('node:assert/strict'), fs = require('node:fs'), http = require('node:http'), path = require('node:path');
const playwright = require('./tempo.cjs');
const name = process.argv[2] || 'chromium';
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const bilder = process.env.BILDER || '';
const datei = JSON.stringify({
  format: 'asbestkit-probenahme', fassung: 1, id: 'ak-test-a', erstellt: '2026-12-15T10:00:00.000Z', app: 'AsbestKit 1.16.0',
  kopf: { projektNr: '99.9002', objekt: 'Teststraße 9', datum: '15.12.2026', auftraggeber: '', probenehmer: 'Ka', labor: 'Labor',
    anlass: [], anlassSonstiges: '', baujahr: '', baujahrUnbekannt: false, schutz: [], entnahme: [], entnahmeSonstiges: '', verpackung: [], versiegelt: false, lage: [] },
  einheiten: [
    { id: 1, bauteil: 'Wandputz', raum: 'EG Flur', bindung: 'fest gebunden', zustand: [], foto: '', analog: '', bemerkung: '', stufe: 80, einzelproben: 3, mischproben: 1, entnommen: 3, jeMischprobe: [3] },
    { id: 2, bauteil: 'Fliesenkleber', raum: 'EG Bad', bindung: '', zustand: [], foto: '', analog: '', bemerkung: '', stufe: 98, einzelproben: 2, mischproben: 1, entnommen: 2, jeMischprobe: [2] }]
});

// 5.13.0: freigegeben. „Ohne Freigabe“ prüft eine Kopie mit ASBEST_A_FREI=false (so sah es bis 5.12.0 aus).
assert.ok(html.includes('const ASBEST_A_FREI=true;'), 'A-Nummern freigegeben');
const htmlAus = html.replace('const ASBEST_A_FREI=true;', 'const ASBEST_A_FREI=false;');
(async () => {
  const server = http.createServer((req, res) => {
    const u = req.url.split('?')[0];
    if (u.endsWith('/spektron-ordner.js')) { res.writeHead(200, { 'content-type': 'application/javascript; charset=utf-8' }); res.end(fs.readFileSync(path.join(__dirname, '..', 'spektron-ordner.js'))); return; }
    res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }); res.end(req.url.includes('?aus') ? htmlAus : html);
  });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const url = `http://127.0.0.1:${server.address().port}/index.html`;
  const browser = await playwright[name].launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
  const errors = [];
  const neueSeite = async (frei) => {
    const ctx = await browser.newContext({ viewport: { width: 1300, height: 900 }, acceptDownloads: true });
    await ctx.addInitScript(f => { try { localStorage.setItem('willkommen-gelesen', '1'); localStorage.setItem('druckprofil-skip', '1'); } catch (e) {} }, frei);
    const page = await ctx.newPage();
    page.on('pageerror', e => errors.push(e.message));
    page.on('console', m => { if (m.type() === 'error' && !/favicon|404/.test(m.text())) errors.push('console: ' + m.text()); });
    page.on('dialog', d => d.accept());
    await page.goto(frei ? url : url + '?aus');
    await page.evaluate(() => { document.querySelectorAll('.modal-overlay.open').forEach(m => m.classList.remove('open')); document.querySelectorAll('dialog[open]').forEach(d => d.close()); });
    // A-Nummern gerade an Mischproben („A1–A3 → A4“): Bestand 5.11.0 bis 5.16.0 – ab 5.17.0 bildet die Übernahme keine Mischproben mehr von selbst
    await page.evaluate(require('./asbestkit-bis-516.cjs'));
    return { ctx, page };
  };
  // Frühere Proben dieses Projekts: P1–P3 ans Labor übergeben
  const vorher = page => page.evaluate(() => {
    document.getElementById('proj-nr').value = '99.9002'; updateProjekt();
    proben = [1, 2, 3].map(i => ({ id: i, z1: '99.9002', z2: 'Raum ' + i, z3: 'verrußt', z4: 'Wand', matrix: 'Wischprobe', datum: '2026-12-10' }));
    nextId = 4; renummerieren(); nummernFestlegen([proben], 'Laborübergabe', { archiv: false });
  });

  // 1. Ohne Freigabe: keine Wahl, Übernahme wie bisher (P4 …)
  {
    const { ctx, page } = await neueSeite(false);
    await vorher(page);
    await page.evaluate(t => asbestKitOeffnen(t, 'x.json'), datei);
    assert.ok(await page.locator('#lk-ak-nr-zeile').isHidden(), 'ohne Freigabe kein Häkchen');
    await page.selectOption('#lk-ak-liste select >> nth=1', { index: 1 });
    await page.click('#lk-ak-ok');
    assert.deepEqual(await page.evaluate(() => asbestProben.map(p => probeNr(p))), [4, 5, 6, 7, 8, 9, 10]);
    await page.evaluate(() => lkDlgAuf('lk-dlg-projekt'));
    assert.ok(await page.locator('#lk-asbest-nr-abschnitt').isHidden(), 'Dialog ohne Abschnitt');
    assert.equal(await page.evaluate(() => JSON.parse(buildProjektSaveData().content).asbestNummern), undefined, 'Datei unverändert');
    await ctx.close();
  }

  // 2. Mit Freigabe: Häkchen im AsbestKit-Dialog, Asbest beginnt bei A1
  const { page } = await neueSeite(true);
  await vorher(page);
  await page.evaluate(t => asbestKitOeffnen(t, 'x.json'), datei);
  assert.ok(await page.locator('#lk-ak-nr-zeile').isVisible(), 'Häkchen sichtbar');
  assert.equal(await page.isChecked('#lk-ak-nr'), false, 'nie vorgewählt');
  await page.selectOption('#lk-ak-liste select >> nth=1', { index: 1 });
  await page.check('#lk-ak-nr');
  if (bilder) await page.locator('#lk-dlg-asbestkit').screenshot({ path: path.join(bilder, 'asbestkit-dialog.png') });
  await page.click('#lk-ak-ok');
  const st = await page.evaluate(() => ({
    modus: asbestNummern, nrs: asbestProben.map(p => probeNr(p)), z3: asbestProben.map(p => p.z3), pak: proben.map(p => probeNr(p)),
    fp: feldprotokolle[0].mp.map(m => [m.w.probenNr, m.w.anmerkung]), rtf: asbestKitProtokollDateien()[0]
  }));
  assert.equal(st.modus, 'A');
  assert.deepEqual(st.nrs, ['A1', 'A2', 'A3', 'A4', 'A5', 'A6', 'A7']);
  assert.deepEqual(st.pak, [1, 2, 3], 'frühere Proben unverändert');
  assert.equal(st.z3[3], 'Mischprobe aus Proben A1–A3');
  assert.equal(st.z3[6], 'Mischprobe aus Proben A5, A6');
  assert.equal(st.fp[0][0], 'A1–A3 → A4');
  assert.match(st.fp[0][1], /Einzelproben A1–A3 einzeln verpackt, Mischprobe A4 bildet das Labor/);
  const rtf = st.rtf.content;
  assert.ok(rtf.includes('\\fs18 A4\\cell'), 'Word: Probe A4');
  assert.ok(rtf.includes('Mischprobe aus A1\\u8211?A3'), 'Word: Mischprobe aus A1–A3');
  assert.ok(!rtf.includes('Mischprobe aus P'), 'Word: kein P');

  // Umstellen, solange nichts fest ist: Feldprotokoll zieht mit, von Hand Geändertes bleibt (Codex)
  const um = await page.evaluate(() => {
    const fp = () => feldprotokolle[0].mp.map(m => [m.w.probenNr, m.w.anmerkung]);
    feldprotokolle[0].mp[1].w.probenNr = 'von Hand';
    setAsbestNummern(''); const p = fp(); setAsbestNummern('A'); return [p, fp(), asbestProben.map(x => probeNr(x))];
  });
  assert.equal(um[0][0][0], '4–6 → 7', 'P-Kreis wie bis 5.11.0 ohne Vorsilbe');
  assert.match(um[0][0][1], /Einzelproben 4–6 einzeln verpackt, Mischprobe 7 bildet das Labor/);
  assert.match(um[0][1][1], /Einzelproben 8, 9 einzeln verpackt, Mischprobe 10 bildet das Labor/);
  assert.equal(um[1][0][0], 'A1–A3 → A4');
  assert.match(um[1][0][1], /Einzelproben A1–A3 einzeln verpackt, Mischprobe A4 bildet das Labor/);
  assert.equal(um[0][1][0], 'von Hand'); assert.equal(um[1][1][0], 'von Hand', 'von Hand geändert bleibt');
  assert.deepEqual(um[2], ['A1', 'A2', 'A3', 'A4', 'A5', 'A6', 'A7']);

  // Tabelle und Etiketten
  await page.evaluate(() => { window.lkArtWaehlen && window.lkArtWaehlen('asbest'); renderAsbestTable(); renderAsbestEtiketten(); });
  const tab = await page.$$eval('#tab-asbest .probe-num', t => t.map(x => x.textContent.trim()));
  assert.ok(tab.includes('Probe A1') && tab.includes('Probe A7'), tab.join(' | '));
  const et = await page.evaluate(() => [...document.querySelectorAll('.etikett-probe-nr')].map(x => x.textContent.trim()).filter(t => /A\d/.test(t)));
  assert.ok(et.includes('Probe A1') && !et.includes('Probe A4'), 'Etiketten nur Einzelproben, mit A: ' + et.join(', '));
  if (bilder) await page.locator('#tab-asbest table').first().screenshot({ path: path.join(bilder, 'asbest-tabelle.png') });

  // Laborübergabe (Excel): Probenreferenz „Probe A4“
  const [dl] = await Promise.all([page.waitForEvent('download'), page.evaluate(() => exportAsbestExcel())]);
  const xls = fs.readFileSync(await dl.path(), 'utf8');
  assert.match(xls, /<td>Probe A4<\/td>/); assert.doesNotMatch(xls, /<td>Probe [0-9]/);

  // Dialog „Projektnummer und Startnummer“: Häkchen an, nach dem Festwerden gesperrt
  await page.evaluate(() => lkDlgAuf('lk-dlg-projekt'));
  assert.ok(await page.locator('#lk-asbest-nr-abschnitt').isVisible());
  assert.equal(await page.isChecked('#lk-asbest-nr'), true);
  assert.equal(await page.isDisabled('#lk-asbest-nr'), true, 'nach der Laborübergabe fest');
  assert.match(await page.textContent('#lk-asbest-nr-info'), /Fest: Asbestproben haben schon feste Nummern \(A1, A2/);
  if (bilder) await page.locator('#lk-dlg-projekt').screenshot({ path: path.join(bilder, 'dialog-projekt.png') });
  await page.evaluate(() => document.getElementById('lk-dlg-projekt').close());

  // Projektdatei: Feld oben, Laden liest es, Nachauftrag mit asbest:[…]
  const gespeichert = await page.evaluate(() => buildProjektSaveData().content);
  const d = JSON.parse(gespeichert);
  assert.equal(d.asbestNummern, 'A');
  assert.deepEqual(d.asbestProben.map(p => p._nr), [1, 2, 3, 4, 5, 6, 7], '_nr bleibt eine Zahl');
  const geladen = await page.evaluate(t => { asbestNummern = ''; applyProjektData(JSON.parse(t)); return { modus: asbestNummern, nrs: asbestProben.map(p => probeNr(p)), pak: proben.map(p => probeNr(p)) }; }, gespeichert);
  assert.deepEqual(geladen, { modus: 'A', nrs: ['A1', 'A2', 'A3', 'A4', 'A5', 'A6', 'A7'], pak: [1, 2, 3] });

  // Zurücksetzen ohne feste Proben → wieder fortlaufend; in einer neuen Projektdatei ohne Feld: wie bisher
  const ohne = await page.evaluate(t => { const x = JSON.parse(t); delete x.asbestNummern; x.asbestProben.forEach(p => { delete p.nrFest; delete p._nr; }); applyProjektData(x); return { modus: asbestNummern, nrs: asbestProben.map(p => probeNr(p)) }; }, gespeichert);
  assert.deepEqual(ohne, { modus: '', nrs: [4, 5, 6, 7, 8, 9, 10] });

  assert.deepEqual(errors, []);
  await browser.close(); server.close();
  console.log('OK Eigene Asbest-Nummern (Browser): versteckt ohne Freigabe, Häkchen im AsbestKit-Dialog, A1 … hinter festen P-Proben, Tabelle, Etiketten, Laborübergabe, Feldprotokoll, Word, Dialog gesperrt, Projektdatei');
})().catch(e => { console.error(e); process.exit(1); });
