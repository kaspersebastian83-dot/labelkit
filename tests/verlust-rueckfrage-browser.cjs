// LabelKit 5.7.3 – F3 (Fehlersuche Dezember 2026, Lauf 1; Entscheidung 3): Zwei Fenster am selben Projekt. Beim Speichern im
// zweiten Fenster nennt die Rückfrage, welche Proben dabei verloren gingen:
//   1. anderes Fenster hat P8 angelegt und Etiketten gedruckt, hier ist P8 eine andere Probe → „Im anderen Fenster gespeichert und hier
//      nicht vorhanden: P8 (…, Etiketten gedruckt)“, „Lieber abbrechen und das Projekt neu öffnen.“, Abbrechen vorgewählt (Enter, Esc);
//      Abbrechen lässt die Datei, wie sie ist; „Trotzdem überschreiben“ schreibt wie bisher, der dortige Stand liegt in der Sicherung
//   2. ohne feste Nummer: neue Probe dort + dort geänderte Probe genannt, die eigene Änderung nicht; „Trotzdem überschreiben“ vorgewählt
//   3. dort nur Brandgeruch geändert → als Bereich genannt (ohne Rat); Strg+Z hinter dem Dialog wirkt nicht
//   3b. anderes Fenster dupliziert eine Probe ohne feste Nummer → die Kopie wird genannt (eins zu eins gezählt)
//   4. nichts ginge verloren (dort dieselbe Änderung wie hier) → die Rückfrage von bisher (confirm), kein neuer Dialog
// node tests/verlust-rueckfrage-browser.cjs [chromium] – Projektordner im privaten Dateisystem des Browsers, nur erfundene Daten.
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const playwright = require('./tempo.cjs');

const name = process.argv[2] || 'chromium';
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8').replace(/Laborübergabe/g, 'Laboruebergabe');
const P = '26.9999 Musterstadt Ka', DATEI = '26.9999_Daten.json';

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
  const errors = [], dialoge = [];
  const fenster = async () => {
    const pg = await ctx.newPage();
    pg.on('pageerror', e => errors.push(e.message));
    pg.on('console', m => { if (m.type() === 'error' && !/favicon|404/.test(m.text())) errors.push('console: ' + m.text()); });
    pg.on('dialog', d => { dialoge.push(d.message()); d.dismiss(); });   // native Rückfragen: Abbrechen
    await pg.clock.setFixedTime(new Date('2026-12-03T10:00:00'));
    await pg.goto(url);
    await pg.evaluate(() => { document.querySelectorAll('.modal-overlay.open').forEach(m => m.classList.remove('open')); document.querySelectorAll('dialog[open]').forEach(d => d.close()); window.open = () => ({document: {write() {}, close() {}}}); window.print = () => {}; });
    await pg.evaluate(async proj => PROJEKTORDNER.oeffnen(await (await navigator.storage.getDirectory()).getDirectoryHandle(proj)), P);
    await pg.waitForFunction(() => PROJEKTORDNER.state.pj && PROJEKTORDNER.projektdaten().ortstermin === '2026-11-18');
    await pg.waitForTimeout(150);
    return pg;
  };
  const datei = pg => pg.evaluate(async ([proj, n]) => {
    const d = await (await (await (await navigator.storage.getDirectory()).getDirectoryHandle(proj)).getDirectoryHandle('_Spektron')).getDirectoryHandle('LabelKit');
    return (await (await d.getFileHandle(n)).getFile()).text();
  }, [P, DATEI]);
  const sicherungen = pg => pg.evaluate(async proj => {
    const d = await (await (await (await (await navigator.storage.getDirectory()).getDirectoryHandle(proj)).getDirectoryHandle('_Spektron')).getDirectoryHandle('LabelKit')).getDirectoryHandle('_LabelKit_Sicherungen').catch(() => null);
    const out = {}; if (d) for await (const [n, h] of d.entries()) out[n] = await (await h.getFile()).text(); return out;
  }, P);
  const speichern = async pg => { await pg.evaluate(() => { window.__fertig = false; schnellSpeichern().finally(() => { window.__fertig = true; }); }); };
  const fertig = pg => pg.waitForFunction(() => window.__fertig, null, {timeout: 5000});
  const dialogOffen = pg => pg.waitForFunction(() => document.getElementById('lk-dlg-verlust')?.open, null, {timeout: 5000});
  const dialogText = pg => pg.evaluate(() => document.getElementById('lk-dlg-verlust').innerText);

  // Projekt: Ortstermin 18.11.2026, sieben PAK-Proben, Etiketten gedruckt, gespeichert
  let A = await ctx.newPage();
  await A.goto(url);
  await A.evaluate(async proj => {
    const root = await navigator.storage.getDirectory();
    for await (const [n] of root.entries()) await root.removeEntry(n, {recursive: true});
    const dir = await root.getDirectoryHandle(proj, {create: true});
    await dir.getDirectoryHandle('Laboraufträge', {create: true});
    const sp = await dir.getDirectoryHandle('_Spektron', {create: true});
    const w = await (await sp.getFileHandle('_Projekt.json', {create: true})).createWritable();
    await w.write(JSON.stringify({format: 'mosaik-projekt', version: 1, objekt: 'EFH Musterstraße 1', ortstermin: '2026-11-18'})); await w.close();
  }, P);
  await A.close();
  A = await fenster();
  await A.evaluate(async () => { for (let i = 1; i <= 7; i++) addProbe({z2: 'EG Raum ' + i, z3: 'Wand', z4: 'Ansicht', datum: '2026-11-18'}, true); renummerieren(); nummernFestlegen([proben], 'Etiketten'); await schnellSpeichern(); });

  // ── 1 · P8 im anderen Fenster mit Etiketten, hier eine andere P8 ──────────────────────────
  const B = await fenster();
  await A.evaluate(async () => { addProbe({z2: 'EG Flur', z3: 'Wand', z4: 'Ansicht', datum: '2026-11-18'}, true); renummerieren(); nummernFestlegen([proben], 'Etiketten'); await schnellSpeichern(); });
  const vonA = await datei(A);
  assert.equal(JSON.parse(vonA).proben[7]._nr, 8);
  await B.evaluate(() => { addChloridProbe(); Object.assign(chloridProben[0], {z2: 'OG Bad', z3: 'Fliese', z4: 'Ansicht', cm2: '100', datum: '2026-11-18'}); renummerieren(); markUnsaved(); });
  assert.equal(await B.evaluate(() => chloridProben[0]._nr), 8, 'beide Fenster vergeben P8 (bekannt, F14)');
  dialoge.length = 0;
  await speichern(B); await dialogOffen(B);
  let t = await dialogText(B);
  assert.match(t, /„26\.9999_Daten\.json“ in „LabelKit“ wurde inzwischen geändert/, 'erster Satz wie bisher');
  assert.match(t, /Im anderen Fenster gespeichert und hier nicht vorhanden:\s*P8 \(EG Flur, Wand, Ansicht · PAK · Etiketten gedruckt\)/);
  assert.doesNotMatch(t, /P[1-7] \(/, 'unveränderte Proben P1–P7 werden nicht genannt');
  assert.match(t, /Beim Überschreiben geht das verloren\./);
  assert.match(t, /Lieber abbrechen und das Projekt neu öffnen\./, 'feste Nummer: Rat zum Abbrechen');
  assert.equal(await B.evaluate(() => document.activeElement.id), 'verlust-abbrechen', 'Abbrechen ist vorgewählt');
  assert.equal(await B.evaluate(() => document.getElementById('verlust-abbrechen').classList.contains('btn-primary')), true);
  await B.keyboard.press('Enter');
  await fertig(B);
  assert.equal(await datei(B), vonA, 'Abbrechen (Enter): Datei unverändert');
  assert.equal(await B.evaluate(() => projektStatus.dirty), true, 'Erfassung bleibt offen, nicht gespeichert');
  assert.deepEqual(dialoge, [], 'kein zusätzliches confirm');
  // Esc = Abbrechen
  await speichern(B); await dialogOffen(B);
  await B.keyboard.press('Escape');
  await fertig(B);
  assert.equal(await datei(B), vonA, 'Abbrechen (Esc): Datei unverändert');
  // „Trotzdem überschreiben“: wie bisher – Stand von hier, der dortige als Sicherung
  await speichern(B); await dialogOffen(B);
  await B.locator('#verlust-ok').click();
  await fertig(B);
  const vonB = JSON.parse(await datei(B));
  assert.deepEqual([vonB.proben.length, vonB.chloridProben[0]._nr], [7, 8], 'überschrieben mit dem Stand dieses Fensters');
  assert.ok(Object.values(await sicherungen(B)).includes(vonA), 'der überschriebene Stand liegt unverändert in den Sicherungen');
  await A.close(); await B.close();

  // ── 2 · ohne feste Nummer: neue Probe und dort geänderte Probe genannt, die eigene Änderung nicht ─────────
  const C = await fenster(), D = await fenster();
  await C.evaluate(async () => { addSonstige(null, true); Object.assign(sonstigeProben[0], {z2: 'Keller', z3: 'Estrich', datum: '2026-11-18'}); proben[2].z2 = 'EG Raum 3 (dort geändert)'; renummerieren(); markUnsaved(); await schnellSpeichern(); });
  const vonC = await datei(C);
  await D.evaluate(() => { proben[1].notiz = 'hier geändert'; markUnsaved(); });
  dialoge.length = 0;
  await speichern(D); await dialogOffen(D);
  t = await dialogText(D);
  assert.match(t, /Im anderen Fenster gespeichert und hier nicht vorhanden:\s*P9 \(Keller, Estrich · Sonstige\)/);
  assert.match(t, /Im anderen Fenster geändert – hier steht unter derselben Nummer etwas anderes:\s*P3 \(EG Raum 3 \(dort geändert\), Wand, Ansicht · PAK · Etiketten gedruckt\)/);
  assert.doesNotMatch(t, /P2 \(/, 'eigene Änderung (P2) wird nicht als Verlust genannt');
  assert.match(t, /Lieber abbrechen/, 'P3 hat eine feste Nummer');
  await D.locator('#verlust-abbrechen').click(); await fertig(D);
  assert.equal(await datei(D), vonC);
  // nur eine Probe ohne feste Nummer verloren → kein Rat, „Trotzdem überschreiben“ vorgewählt
  await D.evaluate(() => { proben[2].z2 = 'EG Raum 3 (dort geändert)'; markUnsaved(); });
  await speichern(D); await dialogOffen(D);
  t = await dialogText(D);
  assert.match(t, /P9 \(Keller, Estrich · Sonstige\)/);
  assert.doesNotMatch(t, /P3 \(/, 'P3 ist jetzt hier gleich');
  assert.doesNotMatch(t, /Lieber abbrechen/, 'keine feste Nummer: kein Rat');
  assert.equal(await D.evaluate(() => document.activeElement.id), 'verlust-ok', 'ohne feste Nummer: „Trotzdem überschreiben“ vorgewählt wie OK bisher');
  await D.keyboard.press('Enter'); await fertig(D);
  assert.equal(JSON.parse(await datei(D)).sonstigeProben.length, 0, 'überschrieben');
  await C.close(); await D.close();

  // ── 3 · nur Brandgeruch dort geändert → als Bereich genannt, kein Rat, „Trotzdem überschreiben“ vorgewählt ──────
  const G = await fenster(), H = await fenster();
  await G.evaluate(async () => { document.getElementById('bg-proj-nr').value = '26.9999'; addBrandgeruchProbe({z1: 'EG Wohnzimmer', z2: 'Sofa', p1: '+'}); brandgeruchDatum = '04.12.2026'; await schnellSpeichern(); });
  const vonG = await datei(G);
  await H.evaluate(() => { addProbe({z2: 'OG Neu', z3: 'Decke', z4: 'Untersicht', datum: '2026-11-18'}); renummerieren(); markUnsaved(); });   // mit Rückgängig-Schritt
  await speichern(H); await dialogOffen(H);
  t = await dialogText(H);
  assert.match(t, /Im anderen Fenster geändert:\s*Brandgeruch \(Proben, Bewertungen, Prüfdatum oder Ort\)/);
  assert.doesNotMatch(t, /P\d+ \(/, 'keine Probe genannt');
  assert.doesNotMatch(t, /Lieber abbrechen/);
  assert.equal(await H.evaluate(() => document.activeElement.id), 'verlust-ok');
  await H.keyboard.press('Escape'); await fertig(H);
  assert.equal(await datei(H), vonG, 'Abbrechen: Brandgeruch aus dem anderen Fenster bleibt');
  // Strg+Z hinter dem Dialog ändert nichts (Review): der Stand, der gespeichert wird, bleibt der angezeigte
  await speichern(H); await dialogOffen(H);
  const vorZ = await H.evaluate(() => proben.length);
  await H.keyboard.press('Control+z');
  assert.equal(await H.evaluate(() => proben.length), vorZ, 'Strg+Z hinter der Rückfrage wirkt nicht');
  await H.locator('#verlust-abbrechen').click(); await fertig(H);
  await G.close(); await H.close();

  // ── 3b · (Codex-Review) anderes Fenster dupliziert eine Probe ohne feste Nummer: die Kopie (gleicher Inhalt) wird genannt ──
  const I = await fenster(), J = await fenster();
  await I.evaluate(async () => { dupChlorid(0); await schnellSpeichern(); });
  const vonI = await datei(I);
  assert.deepEqual(JSON.parse(vonI).chloridProben.map(p => [p._nr, p.z2]), [[8, 'OG Bad'], [9, 'OG Bad']]);
  await J.evaluate(() => { proben[0].notiz = 'hier'; markUnsaved(); });
  await speichern(J); await dialogOffen(J);
  t = await dialogText(J);
  assert.match(t, /Im anderen Fenster gespeichert und hier nicht vorhanden:\s*P9 \(OG Bad, Fliese, Ansicht · Chlorid\)/);
  assert.doesNotMatch(t, /P8 \(/, 'das Original ist hier vorhanden');
  assert.doesNotMatch(t, /Lieber abbrechen/);
  await J.locator('#verlust-abbrechen').click(); await fertig(J);
  assert.equal(await datei(J), vonI);
  await I.close(); await J.close();

  // ── 4 · nichts ginge verloren (dort dasselbe wie hier) → Rückfrage wie bisher (confirm), kein neuer Dialog ──────────
  const E = await fenster(), F = await fenster();
  await E.evaluate(async () => { brandgeruchOrt = 'Büro'; markUnsaved(); await schnellSpeichern(); });
  const vonE = await datei(E);
  await F.evaluate(() => { brandgeruchOrt = 'Büro'; addProbe({z2: 'OG Flur', z3: 'Decke', z4: 'Untersicht', datum: '2026-11-18'}, true); renummerieren(); markUnsaved(); });
  dialoge.length = 0;
  await speichern(F); await fertig(F);
  assert.equal(dialoge.length, 1, 'eine Rückfrage');
  assert.match(dialoge[0], /^„26\.9999_Daten\.json“ in „LabelKit“ wurde inzwischen geändert \(anderes LabelKit-Fenster, anderer Rechner oder älteres LabelKit\)\.\n\nOK = mit deiner aktuellen Erfassung überschreiben/, 'Text wie bisher');
  assert.doesNotMatch(dialoge[0], /verloren|nicht vorhanden/);
  assert.equal(await F.evaluate(() => document.getElementById('lk-dlg-verlust').open), false);
  assert.equal(await datei(F), vonE, 'Abbrechen: Datei unverändert');

  assert.deepEqual(errors, [], 'keine Fehler in der Konsole');
  console.log(`OK Verlust-Rückfrage (${name}): verlorene Probe genannt, feste Nummer → Rat und Abbrechen vorgewählt, eigene Änderung nicht genannt, Überschreiben wie bisher mit Sicherung, Bereich Brandgeruch, Strg+Z gesperrt, duplizierte Probe genannt, nichts verloren → Rückfrage wie bisher`);
  await browser.close(); server.close();
})().catch(async e => { console.error(e); process.exitCode = 1; process.exit(1); });
