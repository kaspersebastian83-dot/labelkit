// LabelKit 5.7.3 – F4 (Fehlersuche Dezember 2026, Lauf 1; Entscheidung 4: Rückfrage, keine Sperre): Asbestprobe ohne Matrix geht sonst
// ohne Untersuchungsparameter an Eurofins. Vor „Kopieren (für Eurofins)“, „Excel“, „Drucken“ und „Laborauftrag speichern“ fragt LabelKit
// einmal „Probe 2 hat keine Matrix – Eurofins bekommt keinen Untersuchungsparameter. Trotzdem?“. Abbrechen: nichts kopiert, gedruckt oder
// gespeichert, keine Nummer fest. OK: weiter wie bisher; ist die Übergabe hinausgegangen, für diese Probe keine zweite Rückfrage
// (scheitert sie, z. B. Zwischenablage abgelehnt, kommt die Frage wieder). PAK, Asbest mit Matrix, ein
// eingetragener Untersuchungsparameter und stornierte Proben: keine Rückfrage. Gelb bleibt gelb (Projektprüfung „Es fehlt: Matrix“).
// node tests/asbest-ohne-matrix-browser.cjs [chromium] – Projektordner im privaten Dateisystem des Browsers, nur erfundene Daten.
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const playwright = require('./tempo.cjs');

const name = process.argv[2] || 'chromium';
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8').replace(/Laborübergabe/g, 'Laboruebergabe');
const P = '26.9998 Asbeststadt Ka';
const FRAGE = 'Probe 2 hat keine Matrix – Eurofins bekommt keinen Untersuchungsparameter. Trotzdem?';

(async () => {
  const server = http.createServer((req, res) => {
    if (req.url.split('?')[0] === '/spektron-ordner.js') { res.writeHead(200, {'content-type': 'application/javascript; charset=utf-8'}); res.end(fs.readFileSync(path.join(__dirname, '..', 'spektron-ordner.js'))); return; }
    res.writeHead(200, {'content-type': 'text/html; charset=utf-8'}); res.end(html);
  });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const url = `http://127.0.0.1:${server.address().port}/index.html`;
  const browser = await playwright[name].launch();
  const ctx = await browser.newContext({viewport: {width: 1366, height: 900}});
  await ctx.addInitScript(() => { try { localStorage.setItem('willkommen-gelesen', '1'); localStorage.setItem('druckprofil-skip', '1'); localStorage.setItem('mosaik-kuerzel', 'Ka'); } catch (e) {} });
  const errors = [], dialoge = [], antworten = [];
  const page = await ctx.newPage();
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error' && !/favicon|404/.test(m.text())) errors.push('console: ' + m.text()); });
  page.on('dialog', d => { dialoge.push(d.message()); (antworten.length ? antworten.shift() : false) ? d.accept() : d.dismiss(); });
  await page.clock.setFixedTime(new Date('2026-12-03T10:00:00'));
  await page.goto(url);
  await page.evaluate(async proj => {
    document.querySelectorAll('.modal-overlay.open').forEach(m => m.classList.remove('open')); document.querySelectorAll('dialog[open]').forEach(d => d.close());
    window.kopiert = []; window.gedruckt = [];
    Object.defineProperty(navigator, 'clipboard', {configurable: true, value: {writeText: async t => { window.kopiert.push(t); }}});
    window.open = () => ({document: {write(h) { window.gedruckt.push(h); }, close() {}}});
    window.print = () => { window.gedruckt.push('print'); };
    const root = await navigator.storage.getDirectory();
    for await (const [n] of root.entries()) await root.removeEntry(n, {recursive: true});
    const dir = await root.getDirectoryHandle(proj, {create: true});
    await dir.getDirectoryHandle('Laboraufträge', {create: true});
    const sp = await dir.getDirectoryHandle('_Spektron', {create: true});
    const w = await (await sp.getFileHandle('_Projekt.json', {create: true})).createWritable();
    await w.write(JSON.stringify({format: 'mosaik-projekt', version: 1, objekt: 'Halle', ortstermin: '2026-11-18'})); await w.close();
    await PROJEKTORDNER.oeffnen(dir);
  }, P);
  await page.waitForFunction(() => PROJEKTORDNER.state.pj);
  await page.waitForTimeout(150);
  // P1 PAK · P2 Asbest ohne Matrix · P3 Asbest mit Matrix
  await page.evaluate(() => {
    addProbe({z1: '26.9998', z2: 'EG Halle', z3: 'Wand', z4: 'Ansicht', datum: '2026-11-18'}, true);
    addAsbest({z1: '26.9998', z2: 'EG Küche', z3: 'Wand, Putz', z4: 'fest gebunden', datum: '2026-11-18'}, true);
    addAsbest({z1: '26.9998', z2: 'EG Flur', z3: 'Boden', matrix: 'Putze / Spachtelmassen', datum: '2026-11-18'}, true);
    asbestProben[0].matrix = ''; asbestProben[0].notiz = ''; asbestProben[1].notiz = asbestParameter(asbestProben[1].matrix);   // wie bei der Wahl der Matrix in der Tabelle
    renummerieren(); renderTable(); renderAsbestTable();
  });
  assert.deepEqual(await page.evaluate(() => [proben[0]._nr, asbestProben[0]._nr, asbestProben[1]._nr, !!asbestProben[1].notiz]), [1, 2, 3, true]);
  const festeNr = () => page.evaluate(() => [...proben, ...asbestProben].filter(p => p.nrFest).map(p => p._nr));
  const laborDateien = () => page.evaluate(async proj => { const d = await (await (await navigator.storage.getDirectory()).getDirectoryHandle(proj)).getDirectoryHandle('Laboraufträge'); const n = []; for await (const [k] of d.entries()) n.push(k); return n.sort(); }, P);

  // ── Abbrechen auf allen vier Wegen: nichts passiert ──
  const wege = {
    'Kopieren (für Eurofins)': () => copyAsbestUebergabe(),
    'Excel': () => excelSpeichern('asbest'),
    'Drucken': () => druckMitProfil(() => lkDruckTeil('tab-asbest-uebergabe', printAsbestUebergabe)),   // wie der Knopf „Drucken“
    'Excel ohne Projektordner': () => exportAsbestExcel(),
    'Laborauftrag speichern': () => abschlussSpeichernGeprueft(true)
  };
  for (const [weg, fn] of Object.entries(wege)) {
    dialoge.length = 0;
    await page.evaluate(`(${fn})()`);
    await page.waitForTimeout(400);
    assert.deepEqual(dialoge, [FRAGE + '\n\nOK = trotzdem weitergeben · Abbrechen = nichts passiert (erst bei der Probe die Matrix wählen)'], weg + ': genau eine Rückfrage');
    assert.deepEqual(await festeNr(), [], weg + ' abgebrochen: keine Nummer fest');
    assert.deepEqual(await page.evaluate(() => [window.kopiert.length, window.gedruckt.length]), [0, 0], weg + ' abgebrochen: nichts kopiert, nichts gedruckt');
    assert.deepEqual(await laborDateien(), [], weg + ' abgebrochen: keine Datei in „Laboraufträge“');
    assert.equal(await page.evaluate(() => document.body.classList.contains('lk-druck-teil')), false, weg + ' abgebrochen: Strg+P druckt wieder die ganze Seite');
  }
  // ── OK, aber das Kopieren scheitert (Zwischenablage abgelehnt): beim nächsten Mal wieder fragen ──
  dialoge.length = 0; antworten.push(true);
  await page.evaluate(() => { const ok = navigator.clipboard; Object.defineProperty(navigator, 'clipboard', {configurable: true, value: {writeText: async () => { Object.defineProperty(navigator, 'clipboard', {configurable: true, value: ok}); throw new Error('abgelehnt (Test)'); }}}); return copyAsbestUebergabe(); });
  await page.waitForTimeout(300);
  assert.equal(dialoge.length, 2, 'Rückfrage + Meldung „Nicht kopiert“');
  assert.deepEqual(await festeNr(), [], 'nichts fest');
  // ── PAK kopieren: keine Rückfrage ──
  dialoge.length = 0;
  await page.evaluate(() => copyUebergabe());
  await page.waitForFunction(() => window.kopiert.length === 1);
  assert.deepEqual(dialoge, [], 'PAK: keine Rückfrage');
  // ── OK beim Kopieren: Kopie wie bisher (Matrix und Parameter leer), danach keine zweite Rückfrage für P2 ──
  dialoge.length = 0; antworten.push(true);
  await page.evaluate(() => copyAsbestUebergabe());
  await page.waitForFunction(() => window.kopiert.length === 2);
  assert.equal(dialoge.length, 1, 'nach gescheitertem Kopieren fragt LabelKit wieder');
  assert.equal(await page.evaluate(() => window.kopiert[1]), 'Probenreferenz\tProbenbeschreibung\tMatrix\tProbenahmedatum\tUntersuchungsparameter\nProbe 2\tEG Küche, Wand, Putz, fest gebunden\t\t18.11.2026\t\nProbe 3\tEG Flur, Boden\tPutze / Spachtelmassen\t18.11.2026\t' + await page.evaluate(() => asbestProben[1].notiz), 'Spalten und Inhalt wie bisher');
  assert.deepEqual(await festeNr(), [1, 2, 3]);
  dialoge.length = 0;
  await page.evaluate(() => printAsbestUebergabe());
  await page.waitForTimeout(400);
  assert.deepEqual(dialoge, [], 'einmal bestätigt: keine zweite Rückfrage für dieselbe Probe');
  // ── Gelb bleibt gelb: Projektprüfung nennt die fehlende Matrix, keine Sperre ──
  const pruefung = await page.evaluate(() => { const r = pruefeAbschlussKonsistenz(); return {kritisch: r.kritisch.map(k => k.titel), warn: r.warnungen.map(w => w.titel + ' ' + (w.detail || ''))}; });
  assert.deepEqual(pruefung.kritisch, []);
  assert.ok(pruefung.warn.some(w => /^Asbest: unvollständig \(1\).*Matrix \(Probe 2\)/.test(w)), 'gelbe Zeile bleibt: ' + pruefung.warn.join(' | '));
  // ── Untersuchungsparameter von Hand eingetragen oder Probe storniert: keine Rückfrage ──
  await page.evaluate(() => { addAsbest({z1: '26.9998', z2: 'OG Bad', z3: 'Fliesenkleber', datum: '2026-11-18'}, true); asbestProben[2].matrix = ''; asbestProben[2].notiz = 'Asbest VDI 3866-5'; addAsbest({z1: '26.9998', z2: 'OG Flur', z3: 'Putz', datum: '2026-11-18'}, true); asbestProben[3].matrix = ''; asbestProben[3].notiz = ''; renummerieren(); probeStornieren(asbestProben[3], {grund: 'doppelt'}); renderAsbestTable(); });
  dialoge.length = 0;
  await page.evaluate(() => copyAsbestUebergabe());
  await page.waitForFunction(() => window.kopiert.length === 3);
  assert.deepEqual(dialoge, [], 'Parameter von Hand / storniert: keine Rückfrage');
  // ── zwei Proben ohne Matrix: eine Rückfrage, beide genannt ──
  await page.evaluate(() => { addAsbest({z1: '26.9998', z2: 'DG', z3: 'Spachtel', datum: '2026-11-18'}, true); addAsbest({z1: '26.9998', z2: 'DG Flur', z3: 'Kleber', datum: '2026-11-18'}, true); asbestProben.slice(4).forEach(p => { p.matrix = ''; p.notiz = ''; }); renummerieren(); renderAsbestTable(); });
  dialoge.length = 0;
  await page.evaluate(() => copyAsbestUebergabe());
  await page.waitForTimeout(300);
  assert.equal(dialoge.length, 1);
  assert.match(dialoge[0], /^Proben 6 und 7 haben keine Matrix – Eurofins bekommt keinen Untersuchungsparameter\. Trotzdem\?/);

  // ── (Codex-Review) „Laborauftrag speichern“: „Trotzdem“ gewählt, dann wird das Speichern abgebrochen → beim nächsten Versuch wieder fragen ──
  // Eine fremde Projektdatei liegt inzwischen im Ordner → Rückfrage „… wurde inzwischen geändert“ → Abbrechen: nichts wird geschrieben
  const fremd = an => page.evaluate(async ([proj, an]) => {
    const d = await (await (await (await navigator.storage.getDirectory()).getDirectoryHandle(proj)).getDirectoryHandle('_Spektron')).getDirectoryHandle('LabelKit', {create: true});
    if (!an) { await d.removeEntry('26.9998_Daten.json'); return; }
    const w = await (await d.getFileHandle('26.9998_Daten.json', {create: true})).createWritable(); await w.write('{"projekt":{"nr":"26.9998"},"von":"anderer Rechner"}'); await w.close();
  }, [P, an]);
  await fremd(true);
  dialoge.length = 0; antworten.push(true, false);
  await page.evaluate(() => abschlussSpeichernGeprueft(true));
  await page.waitForFunction(() => /nicht gespeichert \(abgebrochen\)/.test(document.getElementById('flash').textContent));
  assert.equal(dialoge.length, 2, dialoge.join(' | '));
  assert.match(dialoge[0], /^Proben 6 und 7 haben keine Matrix/);
  assert.match(dialoge[1], /^„26\.9998_Daten\.json“ in „LabelKit“ wurde inzwischen geändert/);
  assert.deepEqual(await laborDateien(), [], 'abgebrochen: keine Laborübergabe geschrieben');
  await fremd(false);
  dialoge.length = 0; antworten.push(true);
  await page.evaluate(() => abschlussSpeichernGeprueft(true));
  await page.waitForFunction(() => /Projektdatei in/.test(document.getElementById('flash').textContent));
  assert.equal(dialoge.length, 1, 'nach dem abgebrochenen Speichern fragt LabelKit wieder: ' + dialoge.join(' | '));
  assert.match(dialoge[0], /^Proben 6 und 7 haben keine Matrix/);
  assert.ok((await laborDateien()).some(n => /_Asbest_.*Laboruebergabe\.xls$/.test(n)), 'jetzt geschrieben');
  // die Übergabe ist hinausgegangen: für diese Proben keine weitere Rückfrage
  dialoge.length = 0;
  const vorher = await page.evaluate(() => window.kopiert.length);
  await page.evaluate(() => copyAsbestUebergabe());
  await page.waitForFunction(n => window.kopiert.length === n + 1, vorher);
  assert.deepEqual(dialoge, [], 'nach erfolgter Übergabe keine zweite Rückfrage');

  assert.deepEqual(errors, [], 'keine Fehler in der Konsole');
  console.log(`OK Asbest ohne Matrix (${name}): Rückfrage auf allen vier Wegen, Abbrechen ändert nichts, nach gescheitertem Kopieren und abgebrochenem Speichern wieder, einmal je Probe nach erfolgter Übergabe, PAK/mit Parameter/storniert ohne Rückfrage, gelb bleibt gelb`);
  await browser.close(); server.close();
})().catch(async e => { console.error(e); process.exitCode = 1; process.exit(1); });
