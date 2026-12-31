// LabelKit 5.7.3 – F16 (Fehlersuche Dezember 2026, Lauf 1; Entscheidung 7): Das Datum im Reiter Brandgeruch ist der Tag der
// Geruchsprüfung (BerichtKit: „… am … sensorisch auf Brandgeruch geprüft“, Projektzentrale: „Prüfung am …“), nicht der Probenahme.
//   - Beschriftung „Prüfdatum (Brandgeruch)“ mit Hinweis „Tag der Geruchsprüfung – steht so im Bericht“; Knopf „Heute“ bleibt
//   - kein Ortstermin von selbst: nicht bei der ersten Probe, nicht über „Ortstermin/heute in leere Datumsfelder“ (dort für die anderen
//     Probenarten weiter der Ortstermin)
//   - Tabelle (RTF) über „Nur Tabelle (RTF)“ und „Laborauftrag speichern“ und die Vorschau: „Prüfung am …“ statt „Probenahme …“
//   - Projektprüfung: „Prüfdatum Brandgeruch fehlt“ nur gelb, keine Sperre; mit Datum weg
//   - vorhandenes Datum einer Projektdatei bleibt, auch nach neuen Proben und „leere Datumsfelder“; Feldname brandgeruchDatum unverändert
// node tests/brandgeruch-pruefdatum-browser.cjs [chromium] – Projektordner im privaten Dateisystem des Browsers, nur erfundene Daten.
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const playwright = require('./tempo.cjs');

const name = process.argv[2] || 'chromium';
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8').replace(/Laborübergabe/g, 'Laboruebergabe');
const P = '26.9997 Geruchstadt Ka', NR = '26.9997';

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
  const errors = [];
  let page;
  const oeffnen = async () => {
    if (page) await page.close({runBeforeUnload: false});
    page = await ctx.newPage();
    page.on('pageerror', e => errors.push(e.message));
    page.on('console', m => { if (m.type() === 'error' && !/favicon|404/.test(m.text())) errors.push('console: ' + m.text()); });
    page.on('dialog', d => d.accept());
    await page.clock.setFixedTime(new Date('2026-12-03T10:00:00'));
    await page.goto(url);
    await page.evaluate(() => { document.querySelectorAll('.modal-overlay.open').forEach(m => m.classList.remove('open')); document.querySelectorAll('dialog[open]').forEach(d => d.close()); });
    await page.evaluate(async proj => PROJEKTORDNER.oeffnen(await (await navigator.storage.getDirectory()).getDirectoryHandle(proj)), P);
    await page.waitForFunction(() => PROJEKTORDNER.state.pj && PROJEKTORDNER.projektdaten().ortstermin === '2026-11-18');
    await page.waitForTimeout(150);
  };
  const lesen = (rel, n) => page.evaluate(async ([proj, rel, n]) => {
    let d = await (await navigator.storage.getDirectory()).getDirectoryHandle(proj);
    for (const t of rel.split('/').filter(Boolean)) d = await d.getDirectoryHandle(t);
    if (n) return (await (await d.getFileHandle(n)).getFile()).text();
    const o = {}; for await (const [k, h] of d.entries()) if (h.kind === 'file') o[k] = await (await h.getFile()).text(); return o;
  }, [P, rel, n || '']);
  const flash = re => page.waitForFunction(re => new RegExp(re).test(document.getElementById('flash').textContent), re.source);
  const anlegen = (datei) => page.evaluate(async ([proj, datei]) => {
    const root = await navigator.storage.getDirectory();
    for await (const [n] of root.entries()) await root.removeEntry(n, {recursive: true});
    const dir = await root.getDirectoryHandle(proj, {create: true});
    await dir.getDirectoryHandle('Laboraufträge', {create: true});
    const sp = await dir.getDirectoryHandle('_Spektron', {create: true});
    const put = async (d, n, t) => { const w = await (await d.getFileHandle(n, {create: true})).createWritable(); await w.write(t); await w.close(); };
    await put(sp, '_Projekt.json', JSON.stringify({format: 'mosaik-projekt', version: 1, objekt: 'Wohnung', ortstermin: '2026-11-18'}));
    if (datei) await put(await sp.getDirectoryHandle('LabelKit', {create: true}), '26.9997_Daten.json', datei);
  }, [P, datei || '']);

  page = await ctx.newPage(); await page.goto(url); await anlegen(); await page.close(); page = null;
  await oeffnen();

  // ── Beschriftung und Hinweis ──
  const leiste = await page.locator('#bg-datum').evaluate(e => e.closest('.projekt-bar').innerText.replace(/\s+/g, ' ').trim());
  assert.match(leiste, /Prüfdatum \(Brandgeruch\)/);
  assert.match(leiste, /Tag der Geruchsprüfung – steht so im Bericht/);
  assert.doesNotMatch(leiste, /Probenahmedatum/);
  assert.equal(await page.locator('label[for="bg-datum"]').textContent(), 'Prüfdatum (Brandgeruch)');
  assert.equal(await page.locator('#tab-brandgeruch button[title="Heute"]').count(), 1, '„Heute“ bleibt');

  // ── erste Probe: kein Ortstermin von selbst ──
  await page.evaluate(() => { document.getElementById('bg-proj-nr').value = '26.9997'; addBrandgeruchProbe({z1: 'EG Wohnzimmer', z2: 'Sofa'}); });
  assert.deepEqual(await page.evaluate(() => [brandgeruchDatum, document.getElementById('bg-datum').value]), ['', ''], 'erste Brandgeruch-Probe: Datum bleibt leer');
  // „Ortstermin/heute in leere Datumsfelder“: PAK bekommt den Ortstermin, Brandgeruch nicht
  await page.evaluate(() => { addProbe({z1: '26.9997', z2: 'EG Küche', z3: 'Wand', z4: 'Ansicht', datum: ''}, true); proben[0].datum = ''; renummerieren(); heuteInLeereDatumsfelder(); });
  assert.deepEqual(await page.evaluate(() => [proben[0].datum, brandgeruchDatum, document.getElementById('bg-datum').value]), ['2026-11-18', '', ''], 'nur die anderen Probenarten');
  assert.match(await page.locator('#flash').textContent(), /mit dem Ortstermin \(18\.11\.2026\) gefüllt/);

  // ── Projektprüfung: nur gelb ──
  let pr = await page.evaluate(() => { const r = pruefeAbschlussKonsistenz(); return {k: r.kritisch.map(x => x.titel), w: r.warnungen.map(x => x.titel + ' | ' + (x.detail || ''))}; });
  assert.deepEqual(pr.k, [], 'keine Sperre');
  assert.ok(pr.w.includes('Prüfdatum Brandgeruch fehlt | Im Reiter Brandgeruch den Tag der Geruchsprüfung eintragen – er steht so im Bericht.'), pr.w.join(' / '));
  await page.locator('.lk-schritt[data-schritt="3"]').click();
  await page.waitForFunction(() => /Prüfdatum Brandgeruch fehlt/.test(document.getElementById('abschluss-probleme').textContent));
  assert.equal(await page.locator('#btn-abschluss-speichern').isDisabled(), false, 'Laborauftrag speichern nicht gesperrt');

  // ── „Heute“ setzt den heutigen Tag, die gelbe Zeile verschwindet ──
  await page.evaluate(() => { document.querySelector('#tab-brandgeruch button[title="Heute"]').click(); });
  assert.equal(await page.evaluate(() => brandgeruchDatum), '03.12.2026');
  pr = await page.evaluate(() => pruefeAbschlussKonsistenz().warnungen.map(x => x.titel));
  assert.ok(!pr.includes('Prüfdatum Brandgeruch fehlt'));

  // ── Tabelle: Vorschau, „Nur Tabelle (RTF)“ und „Laborauftrag speichern“ schreiben „Prüfung am …“ ──
  await page.evaluate(() => { toggleBgBlind(false); brandgeruchProben[0].p1 = '+'; renderBrandgeruchExport(); });
  const vorschau = await page.locator('#bg-export-preview').textContent();
  assert.match(vorschau, /Prüfung am 03\.12\.2026/); assert.doesNotMatch(vorschau, /Probenahme/);
  await page.evaluate(proj => { window.showSaveFilePicker = async o => { const d = await (await (await navigator.storage.getDirectory()).getDirectoryHandle(proj)).getDirectoryHandle('Laboraufträge'); window.__rtf = o.suggestedName; return d.getFileHandle(o.suggestedName, {create: true}); }; }, P);
  await page.evaluate(() => exportBrandgeruchRTF());
  await page.waitForFunction(() => window.__rtf);
  const rtf1 = await lesen('Laboraufträge', await page.evaluate(() => window.__rtf));
  assert.match(rtf1, /\\fs24 Pr\\u252\?fung am 03\.12\.2026\\par/); assert.doesNotMatch(rtf1, /Probenahme/);
  await page.evaluate(async ([proj, n]) => (await (await (await navigator.storage.getDirectory()).getDirectoryHandle(proj)).getDirectoryHandle('Laboraufträge')).removeEntry(n), [P, await page.evaluate(() => window.__rtf)]);
  await page.evaluate(() => abschlussSpeichernGeprueft(true));
  await flash(/Projektdatei in/);
  const lab = await lesen('Laboraufträge');
  const rtf2 = Object.entries(lab).find(([k]) => /Brandgeruch.*\.rtf$/.test(k))?.[1];
  assert.ok(rtf2, 'Laborauftrag speichern legt die Brandgeruch-Tabelle ab: ' + Object.keys(lab).join(', '));
  assert.match(rtf2, /\\fs24 Pr\\u252\?fung am 03\.12\.2026\\par/); assert.doesNotMatch(rtf2, /Probenahme/);
  // Projektdatei: Feld wie bisher
  const pd = JSON.parse(await lesen('_Spektron/LabelKit', NR + '_Daten.json'));
  assert.equal(pd.brandgeruchDatum, '03.12.2026', 'Feldname und Format unverändert');

  // ── Projektdatei mit vorhandenem Datum: bleibt, auch nach neuer Probe und „leere Datumsfelder“ ──
  pd.brandgeruchDatum = '20.11.2026'; pd.gespeichertAm = '2026-11-20T09:00:00.000Z';
  await anlegen(JSON.stringify(pd, null, 2));
  await oeffnen();
  assert.deepEqual(await page.evaluate(() => [brandgeruchDatum, document.getElementById('bg-datum').value]), ['20.11.2026', '20.11.2026']);
  await page.evaluate(() => { addBrandgeruchProbe({z1: 'OG Bad'}); heuteInLeereDatumsfelder(); schnellSpeichern(); });
  await flash(/gespeichert/);
  assert.equal(JSON.parse(await lesen('_Spektron/LabelKit', NR + '_Daten.json')).brandgeruchDatum, '20.11.2026', 'vorhandenes Datum nie geändert');

  // ── 5.20.1: Blind-Tabelle passt bei 1366 px ohne seitliches Schieben; Spalten der Auftragsübersicht (Word) nach Inhalt ──
  const mass = await page.evaluate(async () => {
    addBrandgeruchProbe({z1: 'EG Wohnzimmer (Brandraum), Wand Nord', z2: 'Dampfsperre', p1: '++'}); bgBlind = true; switchTab('brandgeruch', null); renderBrandgeruchTable();
    addProbe({z2: '1. OG Schlafzimmer (Brandraum), Fensterbank Nordseite', z3: 'mit Ruß', z4: 'Untersicht'});
    const t = document.getElementById('bg-tbody').closest('.table-wrap'), alt = URL.createObjectURL; let blob;
    URL.createObjectURL = b => { blob = b; return alt.call(URL, b); };
    await exportAuftragsscheinRTF(); URL.createObjectURL = alt;
    return {breit: t.scrollWidth, platz: t.clientWidth, rtf: await blob.text()};
  });
  assert.ok(mass.platz > 0 && mass.breit <= mass.platz, `Brandgeruch-Tabelle ${mass.breit} px auf ${mass.platz} px`);
  const kanten = mass.rtf.slice(mass.rtf.indexOf('PAK-Proben')).match(/\\trowd[^\n]*/)[0].match(/\\cellx\d+/g).map(x => +x.slice(6));
  const breiten = kanten.map((x, k) => x - (kanten[k - 1] || 0));
  assert.equal(breiten.length, 9); assert.ok(breiten.every(b => b > 0) && kanten[8] <= 9906, 'Tabelle bleibt im Satzspiegel');
  assert.ok(breiten[3] > 2 * breiten[0] && breiten[7] > breiten[6], 'Raum/Ort breiter als Nr., Matrix breiter als cm²');

  assert.deepEqual(errors, [], 'keine Fehler in der Konsole');
  console.log(`OK Brandgeruch-Prüfdatum (${name}): Beschriftung und Hinweis, kein Ortstermin von selbst (erste Probe, leere Datumsfelder – andere Arten weiter), „Heute“, gelb ohne Sperre, RTF und Vorschau „Prüfung am“, vorhandenes Datum bleibt`);
  await browser.close(); server.close();
})().catch(async e => { console.error(e); process.exitCode = 1; process.exit(1); });
