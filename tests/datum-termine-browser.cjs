// LabelKit 5.7.1 – Fehler 4b (Spektron-Tour „Zweiter Ortstermin“): gelbe Zeile „Probenahmedatum passt zu keinem Ortstermin“
// im echten Browser, wenn die Projektdatei das Datum als TT.MM.JJJJ trägt (ältere Dateien, Übungsvorlage bis Projektzentrale 1.62).
// node tests/datum-termine-browser.cjs [chromium]
//  - zwei Termine (27.11. und 02.12.2026), Proben 27.11.2026 / 2.12.2026 in der Datei → keine gelbe Zeile (bis 5.7.0: gelb)
//  - Datum wirklich daneben → gelb, als TT.MM.JJJJ und als JJJJ-MM-TT; wieder passend → Zeile weg
//  - Projektdatei beim Öffnen unverändert (nichts umgeschrieben), Datum in den Proben wie gespeichert
//  - nur ein Termin → keine Zeile (wie bisher)
// Projektordner im privaten Dateisystem des Browsers, nur erfundene Daten.
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const playwright = require('./tempo.cjs');

const name = process.argv[2] || 'chromium';
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8').replace(/Laborübergabe/g, 'Laboruebergabe').replace(/laborübergabe/g, 'laboruebergabe');
const P = '26.0999 Teststadt Ka', DATEI = '26.0999_Daten.json';
const PJ = {format: 'mosaik-projekt', version: 1, objekt: 'EFH Teststr. 1', ortstermin: '2026-11-27',
  weitereOrtstermine: [{id: 't2', datum: '2026-12-02', bezeichnung: 'Freimessung', wer: 'Ka'}], ortsterminZaehler: 2};

(async () => {
  const server = http.createServer((req, res) => {
    if (req.url.split('?')[0] === '/spektron-ordner.js') { res.writeHead(200, {'content-type': 'application/javascript; charset=utf-8'}); res.end(fs.readFileSync(path.join(__dirname, '..', 'spektron-ordner.js'))); return; }
    res.writeHead(200, {'content-type': 'text/html; charset=utf-8'}); res.end(html);
  });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const url = `http://127.0.0.1:${server.address().port}/index.html`;
  const browser = await playwright[name].launch();
  const ctx = await browser.newContext({viewport: {width: 1300, height: 900}});
  await ctx.addInitScript(() => { try { localStorage.setItem('willkommen-gelesen', '1'); localStorage.setItem('druckprofil-skip', '1'); localStorage.setItem('mosaik-kuerzel', 'Ka'); } catch (e) {} });
  const errors = [];
  let page = await ctx.newPage();
  await page.goto(url);
  const kann = await page.evaluate(async () => { try { const r = await navigator.storage.getDirectory(); const h = await r.getFileHandle('p', {create: true}); if (!h.createWritable) return false; const w = await h.createWritable(); await w.write('x'); await w.close(); await r.removeEntry('p'); return true; } catch (e) { return false; } });
  if (!kann) { console.log(`SKIP (${name}): kein schreibbarer Ordnerzugriff`); await browser.close(); server.close(); return; }

  const datei = (rel, n) => page.evaluate(async ([proj, rel, n]) => {
    let d = await (await navigator.storage.getDirectory()).getDirectoryHandle(proj);
    for (const t of rel.split('/').filter(Boolean)) d = await d.getDirectoryHandle(t);
    return (await (await d.getFileHandle(n)).getFile()).text();
  }, [P, rel, n]);
  const schreiben = (rel, n, text) => page.evaluate(async ([proj, rel, n, text]) => {
    let d = await (await navigator.storage.getDirectory()).getDirectoryHandle(proj);
    for (const t of rel.split('/').filter(Boolean)) d = await d.getDirectoryHandle(t, {create: true});
    const w = await (await d.getFileHandle(n, {create: true})).createWritable(); await w.write(text); await w.close();
  }, [P, rel, n, text]);
  const oeffnen = async () => {
    await page.close(); page = await ctx.newPage();
    page.on('pageerror', e => errors.push(e.message));
    page.on('console', m => { if (m.type() === 'error' && !/favicon|404/.test(m.text())) errors.push('console: ' + m.text()); });
    page.on('dialog', d => d.accept());
    await page.clock.setFixedTime(new Date('2026-12-02T10:00:00'));
    await page.goto(url);
    await page.evaluate(() => { document.querySelectorAll('.modal-overlay.open').forEach(m => m.classList.remove('open')); document.querySelectorAll('dialog[open]').forEach(d => d.close()); });
    await page.evaluate(async proj => { const dir = await (await navigator.storage.getDirectory()).getDirectoryHandle(proj); await PROJEKTORDNER.oeffnen(dir); }, P);
    await page.waitForFunction(() => PROJEKTORDNER.state.pj && PROJEKTORDNER.projektdaten().ortstermin === '2026-11-27');
    await page.waitForTimeout(300);
  };
  const zeile = art => page.locator('#lk-z-termin-' + art);
  const neuZeichnen = () => page.evaluate(() => { renderTable(); renderChloridTable(); lkNachZeichnen(); });

  // Projekt mit zwei Ortsterminen
  await page.evaluate(async proj => {
    const root = await navigator.storage.getDirectory();
    for await (const [n] of root.entries()) await root.removeEntry(n, {recursive: true});
    const dir = await root.getDirectoryHandle(proj, {create: true});
    await dir.getDirectoryHandle('Laboraufträge', {create: true});
    await dir.getDirectoryHandle('_Spektron', {create: true});
  }, P);
  await schreiben('_Spektron', '_Projekt.json', JSON.stringify(PJ));

  // Projektdatei von LabelKit selbst schreiben lassen, dann das Datum wie in älteren Dateien als TT.MM.JJJJ
  await oeffnen();
  await page.evaluate(async () => {
    for (const [z2, datum] of [['EG Küche Decke', '2026-11-27'], ['EG Küche Wand B', '2026-11-27'], ['EG Flur Wand A', '2026-12-02']]) addProbe({z2, z3: 'verrußt', z4: 'Ansicht', datum}, true);
    addChloridProbe(); Object.assign(chloridProben[chloridProben.length - 1], {z2: 'EG Küche Decke', z3: 'verrußt', z4: 'Untersicht', cm2: '140', datum: '2026-11-27'});
    renummerieren(); renderTable(); renderChloridTable(); markUnsaved(); await schnellSpeichern();
  });
  const d = JSON.parse(await datei('_Spektron/LabelKit', DATEI));
  const deutsch = iso => { const [j, m, t] = iso.split('-'); return `${Number(t)}.${m}.${j}`; };   // so schreibt LabelKit TT.MM.JJJJ (Tag ohne führende Null möglich)
  const de = x => ({...x, datum: x.datum === '2026-12-02' ? deutsch(x.datum) : x.datum.split('-').reverse().join('.')});
  d.proben = d.proben.map(de); d.chloridProben = d.chloridProben.map(de);
  assert.deepEqual([...d.proben, ...d.chloridProben].map(p => p.datum), ['27.11.2026', '27.11.2026', '2.12.2026', '27.11.2026']);
  const text = JSON.stringify(d, null, 2);
  await schreiben('_Spektron/LabelKit', DATEI, text);

  // 1. zwei Termine, Datum TT.MM.JJJJ passt → keine gelbe Zeile; Datei und Proben bleiben, wie gespeichert
  await oeffnen();
  assert.deepEqual(await page.evaluate(() => [...proben, ...chloridProben].map(p => p.datum)), ['27.11.2026', '27.11.2026', '2.12.2026', '27.11.2026'], 'Datum wie gespeichert');
  assert.equal(await zeile('pak').count(), 0, 'PAK: keine gelbe Zeile bei passendem Datum TT.MM.JJJJ');
  assert.equal(await zeile('chlorid').count(), 0, 'Chlorid: keine gelbe Zeile');
  assert.doesNotMatch(await page.locator('body').innerText(), /passt zu keinem Ortstermin/);
  await page.waitForTimeout(500);
  assert.equal(await datei('_Spektron/LabelKit', DATEI), text, 'Projektdatei beim Öffnen nicht umgeschrieben');

  // 2. Datum wirklich daneben → gelb, in beiden Schreibweisen; wieder passend → weg
  await page.evaluate(() => { proben[0].datum = '28.11.2026'; });
  await neuZeichnen();
  await zeile('pak').waitFor();
  assert.match(await zeile('pak').textContent(), /passt zu keinem Ortstermin \(27\.11\., 02\.12\.2026\): P1 28\.11\.2026\./);
  await page.evaluate(() => { proben[0].datum = '2026-11-28'; });
  await neuZeichnen();
  assert.match(await zeile('pak').textContent(), /: P1 28\.11\.2026\./, 'auch als JJJJ-MM-TT gelb');
  await page.evaluate(() => { proben[0].datum = '31.11.2026'; });   // kein gültiges Datum → passt zu keinem Termin
  await neuZeichnen();
  assert.match(await zeile('pak').textContent(), /: P1 31\.11\.2026\./, 'unlesbares Datum bleibt gelb');
  await page.evaluate(() => { proben[0].datum = '27.11.2026'; });
  await neuZeichnen();
  await zeile('pak').waitFor({state: 'detached'});

  // 3. nur ein Termin → keine Zeile, auch bei Datum daneben (wie bisher)
  await schreiben('_Spektron', '_Projekt.json', JSON.stringify({...PJ, weitereOrtstermine: [], ortsterminZaehler: 1}));
  await oeffnen();
  await page.evaluate(() => { proben[0].datum = '28.11.2026'; });
  await neuZeichnen();
  assert.equal(await zeile('pak').count(), 0, 'ein Termin: keine gelbe Zeile');

  assert.deepEqual(errors, []);
  await browser.close(); server.close();
  console.log(`OK (${name}): Datum TT.MM.JJJJ passt zum Ortstermin, Datum daneben gelb (beide Schreibweisen), Datei unverändert, ein Termin wie bisher`);
})().catch(e => { console.error(e); console.log('::error title=Datum Ortstermine::' + String(e && e.message || e).split('\n')[0]); process.exit(1); });
