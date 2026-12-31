// LabelKit 5.4.0 / 5.7.3 – Brandgeruch › Export: Hinweiszeile und „Nur Tabelle (RTF)“ im echten Browser:
// node tests/brandgeruch-anlage-browser.cjs [chromium]
// 5.7.3 (Entscheidung Basti 03.12.2026, Vorschlag B): Der Knopf „Anlage für den Bericht erstellen →“ ist weg – seit BerichtKit 1.25.0
// steht die Tabelle im Gutachten bei den Ergebnissen in Abschnitt 5 (aus der gespeicherten Projektdatei), eine Anlage hängt BerichtKit nicht mehr an.
// - ohne Projektordner: Satz „… Dafür das Projekt öffnen und speichern.“; RTF-Dialog ohne startIn
// - mit Projektordner (Umlaut, ß, Leerzeichen): Blind-Modus → gelber Blind-Satz (auch wenn zugleich ungespeichert);
//   aufgedeckt, ungespeichert → gelb „Erst speichern …“; nach „Speichern“ ohne Neuladen der normale Satz; neue Änderung → wieder gelb
// - „Nur Tabelle (RTF)“: Zusatz, startIn = „Laboraufträge“ (sonst Projektordner), Meldung nennt den Ordner, Dateiname wie bisher,
//   abgelehnter Startordner → Dialog ohne startIn
// Projektordner im Origin Private File System, nur erfundene Daten.
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const playwright = require('./tempo.cjs');
const ui = require('./lk-ui.cjs');

const name = process.argv[2] || 'chromium';
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'));
const P = '26.0613 Köln Süd Teststraße Dr.Ka';
const SATZ = {
  ohne: 'Im Gutachten steht die Brandgeruch-Tabelle bei den Ergebnissen in Abschnitt 5 – BerichtKit liest sie aus der Projektdatei im Projektordner. Dafür das Projekt öffnen und speichern.',
  blind: 'Erst „Ergebnisse aufdecken“ und speichern – sonst fehlt die Tabelle im Gutachten.',
  offen: 'Erst speichern – BerichtKit liest nur den gespeicherten Stand.',
  bereit: 'Im Gutachten steht die Brandgeruch-Tabelle bei den Ergebnissen in Abschnitt 5 – BerichtKit liest sie aus der gespeicherten Projektdatei. Dafür nur speichern.'
};
const SHOT = process.env.SCREENSHOT_DIR;

(async () => {
  const server = http.createServer((req, res) => {
    if (req.url.split('?')[0] === '/spektron-ordner.js') { res.writeHead(200, {'content-type': 'application/javascript; charset=utf-8'}); res.end(fs.readFileSync(path.join(__dirname, '..', 'spektron-ordner.js'))); return; }
    if (req.url.startsWith('/Projektzentrale/')) { res.writeHead(200, {'content-type': 'text/html; charset=utf-8'}); res.end('<!DOCTYPE html><title>Projektzentrale (Test)</title>'); return; }
    res.writeHead(200, {'content-type': 'text/html; charset=utf-8'}); res.end(html);
  });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const browser = await playwright[name].launch();
  const ctx = await browser.newContext({viewport: {width: 1300, height: 900}});
  await ctx.addInitScript(() => { try { localStorage.setItem('willkommen-gelesen', '1'); } catch (e) {} });
  const page = await ctx.newPage();
  const errors = [], dialoge = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
  page.on('dialog', d => { dialoge.push(d.message()); d.accept(); });
  await page.goto(`http://127.0.0.1:${server.address().port}/index.html`);
  await page.evaluate(() => { document.querySelectorAll('.modal-overlay.open').forEach(m => m.classList.remove('open')); document.querySelectorAll('dialog[open]').forEach(d => d.close()); });
  const kann = await page.evaluate(async () => { try { const r = await navigator.storage.getDirectory(); const h = await r.getFileHandle('p', {create: true}); if (!h.createWritable) return false; const w = await h.createWritable(); await w.write('x'); await w.close(); await r.removeEntry('p'); return !!window.showDirectoryPicker; } catch (e) { return false; } });
  if (!kann) { console.log(`SKIP (${name}): kein schreibbarer Ordnerzugriff`); await browser.close(); server.close(); return; }

  const satz = page.locator('#bg-anlage-satz'), rtf = page.locator('#bg-rtf-knopf');
  const stand = async () => ({gelb: /lk-warn/.test(await satz.getAttribute('class')), satz: (await satz.textContent()).trim()});
  // 5.7.3: kein Knopf mehr, der zur Projektzentrale führt
  const keinKnopf = async () => { assert.equal(await page.locator('#bg-anlage-knopf').count(), 0); assert.equal(await page.locator('#tab-brandgeruch-export button', {hasText: 'Anlage'}).count(), 0, 'kein Knopf „Anlage …“'); };
  // Speicherdialog nachbilden: Optionen merken; liefert eine Datei im Projekt (Unterordner rel) oder bricht ab
  const pickerStub = (modus, rel) => page.evaluate(([modus, rel, proj]) => {
    window.__picker = [];
    window.showSaveFilePicker = async o => {
      window.__picker.push({suggestedName: o.suggestedName, startIn: o.startIn ? o.startIn.name : null});
      if (modus === 'abbrechen') { const e = new Error('abgebrochen'); e.name = 'AbortError'; throw e; }
      if (modus === 'startAbgelehnt' && o.startIn) throw new TypeError('startIn nicht erlaubt');
      let d = await (await navigator.storage.getDirectory()).getDirectoryHandle(proj);
      for (const t of rel.split('/').filter(Boolean)) d = await d.getDirectoryHandle(t, {create: true});
      return d.getFileHandle(o.suggestedName, {create: true});
    };
  }, [modus, rel || '', P]);
  const picker = () => page.evaluate(() => window.__picker);
  const flash = () => page.locator('#flash').textContent();
  const bgProben = blind => page.evaluate(blind => {
    brandgeruchProben = [];
    addBrandgeruchProbe({z1: 'EG Wohnzimmer', z2: 'Sofa, Stoffbezug', p1: '+', p2: '++', p3: '+', p4: '(+)', p5: '+'}, true);
    addBrandgeruchProbe({z1: 'OG Kinderzimmer', z2: 'Teppich', p1: '-', p2: '-', p3: '(+)', p4: '-', p5: '-'}, true);
    bgBlind = !!blind; bgUnlocked = new Set(); renderBrandgeruchTable(); updateBgBlindUi();
  }, blind);
  const zumExport = async () => {
    await ui.art(page, 'brandgeruch');
    await ui.schritt(page, 3);
    await page.locator('#tab-brandgeruch-export').waitFor({state: 'visible'});
  };

  // ── 1 · ohne Projektordner ──────────────────────────────────────────────
  await bgProben(false);
  await zumExport();
  await keinKnopf();
  assert.deepEqual(await stand(), {gelb: false, satz: SATZ.ohne}, 'ohne Projektordner: nur der Satz');
  assert.equal(await rtf.evaluate(b => b.firstChild.textContent), 'Nur Tabelle (RTF)');
  assert.equal((await rtf.locator('small').textContent()).trim(), 'als Word-Datei, z. B. zum Weitergeben');
  assert.equal(await rtf.getAttribute('title'), 'Nur die Tabelle als Word-Datei (RTF) – im Gutachten steht sie schon bei den Ergebnissen in Abschnitt 5');
  assert.equal(await page.locator('#tab-brandgeruch-export button', {hasText: 'Als Word (RTF)'}).count(), 0, 'alter Knopftext ist weg');
  await pickerStub('abbrechen');
  await rtf.click();
  await page.waitForFunction(() => window.__picker.length === 1);
  const ohneP = (await picker())[0];
  assert.equal(ohneP.startIn, null, 'ohne Projektordner: Dialog wie bisher (kein startIn)');
  assert.match(ohneP.suggestedName, /^Projekt_Brandgeruch_\d{1,2}-\d{1,2}-\d{4}\.rtf$/, 'Dateiname wie bisher');

  // ── 2 · Projektordner mit Umlaut, ß und Leerzeichen ─────────────────────
  await page.evaluate(async proj => {
    const root = await navigator.storage.getDirectory();
    for await (const [n] of root.entries()) await root.removeEntry(n, {recursive: true});
    const dir = await root.getDirectoryHandle(proj, {create: true});
    await dir.getDirectoryHandle('Laboraufträge', {create: true});
    await dir.getDirectoryHandle('_Spektron', {create: true});
    brandgeruchProben = []; renderBrandgeruchTable();   // Teil 1 ohne Projektnummer: sonst fragt LabelKit nach der Zugehörigkeit
    await PROJEKTORDNER.oeffnen(dir);
  }, P);
  assert.equal(await page.evaluate(() => PROJEKTORDNER.state.proj && PROJEKTORDNER.state.proj.name), P);
  await bgProben(true);   // neue Proben, Blind-Modus aktiv (Vorgabe) und ungespeichert
  await zumExport();
  await keinKnopf();
  assert.deepEqual(await stand(), {gelb: true, satz: SATZ.blind}, 'Blind-Modus geht vor „ungespeichert“');
  assert.equal(await page.evaluate(() => projektStatus.dirty), true);
  if (SHOT) await page.locator('#tab-brandgeruch-export .lk-block').screenshot({path: path.join(SHOT, `brandgeruch-export-blind-${name}.png`)});

  // Speichern im Blind-Modus: weiter gesperrt (verdeckt)
  await page.locator('#btn-zwischenstand-speichern').click();
  await page.waitForFunction(() => !projektStatus.dirty);
  assert.deepEqual(await stand(), {gelb: true, satz: SATZ.blind}, 'gespeichert, aber verdeckt: gelb');

  // Aufdecken → ungespeichert
  await page.evaluate(() => bgAufdecken());
  assert.equal(await page.evaluate(() => bgBlind), false);
  assert.deepEqual(await stand(), {gelb: true, satz: SATZ.offen}, 'aufgedeckt, ungespeichert: gelb');
  if (SHOT) await page.locator('#tab-brandgeruch-export .lk-block').screenshot({path: path.join(SHOT, `brandgeruch-export-ungespeichert-${name}.png`)});

  // Speichern → ohne Neuladen aktiv
  const geladenSeit = await page.evaluate(() => performance.timeOrigin);
  await page.locator('#btn-zwischenstand-speichern').click();
  await page.waitForFunction(() => !projektStatus.dirty);
  await page.waitForFunction(() => !document.getElementById('bg-anlage-satz').classList.contains('lk-warn'));
  assert.equal(await page.evaluate(() => performance.timeOrigin), geladenSeit, 'nicht neu geladen');
  assert.deepEqual(await stand(), {gelb: false, satz: SATZ.bereit}, 'gespeichert: normaler Satz');
  await keinKnopf();
  if (SHOT) await page.locator('#tab-brandgeruch-export .lk-block').screenshot({path: path.join(SHOT, `brandgeruch-export-bereit-${name}.png`)});

  // neue Änderung → wieder gelb; Blind-Modus an + ungespeichert → Blind-Satz
  await page.evaluate(() => setBrandgeruchVal(brandgeruchProben[0].id, 'p3', '++'));
  assert.deepEqual(await stand(), {gelb: true, satz: SATZ.offen}, 'neue Änderung: gelb');
  await page.evaluate(() => toggleBgBlind(true));
  assert.deepEqual(await stand(), {gelb: true, satz: SATZ.blind});
  await page.evaluate(() => toggleBgBlind(false));
  await page.locator('#btn-zwischenstand-speichern').click();
  await page.waitForFunction(() => !document.getElementById('bg-anlage-satz').classList.contains('lk-warn'));

  // ── 3 · „Nur Tabelle (RTF)“ im Projekt ──────────────────────────────────
  await pickerStub('speichern', 'Laboraufträge');
  await rtf.click();
  await page.waitForFunction(() => /RTF\) gespeichert/.test(document.getElementById('flash').textContent));
  let p = (await picker())[0];
  assert.equal(p.startIn, 'Laboraufträge', 'startIn = „Laboraufträge“ des Projekts');
  assert.match(p.suggestedName, /^26\.0613_Brandgeruch_\d{1,2}-\d{1,2}-\d{4}\.rtf$/, 'Dateiname wie bisher');
  assert.equal(await flash(), 'Brandgeruch-Tabelle (RTF) gespeichert in „Laboraufträge“ ✓');
  const rtfText = await page.evaluate(async ([proj, n]) => {
    const d = await (await (await navigator.storage.getDirectory()).getDirectoryHandle(proj)).getDirectoryHandle('Laboraufträge');
    return (await (await d.getFileHandle(n)).getFile()).text();
  }, [P, p.suggestedName]);
  assert.match(rtfText, /^\{\\rtf1\\ansi/);
  assert.match(rtfText, /Sensorische Pr\\u252\?fung auf Brandgeruch/);
  assert.match(rtfText, /EG Wohnzimmer\\line Sofa, Stoffbezug/);
  assert.equal(await page.evaluate(() => projektStatus.dirty), false, 'RTF ändert den Speicherstand nicht');

  // anderer Ordner im Projekt: Meldung nennt ihn
  await pickerStub('speichern', 'Sonstiges');
  await rtf.click();
  await page.waitForFunction(() => window.__picker.length === 1 && /Sonstiges/.test(document.getElementById('flash').textContent));
  assert.equal(await flash(), 'Brandgeruch-Tabelle (RTF) gespeichert in „' + P + '/Sonstiges“ ✓');

  // ohne „Laboraufträge“-Griff: Start im Projektordner
  await page.evaluate(() => { window.__lab = PROJEKTORDNER.state.proj.lab; PROJEKTORDNER.state.proj.lab = null; });
  await pickerStub('abbrechen');
  await rtf.click();
  await page.waitForFunction(() => window.__picker.length === 1);
  assert.equal((await picker())[0].startIn, P, 'sonst der Projektordner');
  await page.evaluate(() => { PROJEKTORDNER.state.proj.lab = window.__lab; });

  // Browser lehnt den Startordner ab → Dialog wie bisher, Datei trotzdem gespeichert
  await pickerStub('startAbgelehnt', 'Laboraufträge');
  await rtf.click();
  await page.waitForFunction(() => window.__picker.length === 2 && /RTF\) gespeichert/.test(document.getElementById('flash').textContent));
  assert.deepEqual((await picker()).map(x => x.startIn), ['Laboraufträge', null]);

  assert.deepEqual(dialoge.filter(m => !/aufdecken/i.test(m)), [], 'keine weiteren Rückfragen');
  assert.deepEqual(errors, []);
  await browser.close(); server.close();
  console.log(`OK (${name}): Brandgeruch › Export – kein Anlage-Knopf mehr, Hinweiszeile (Abschnitt 5), RTF-Startordner`);
})().catch(e => { console.error(e); process.exit(1); });
