// LabelKit 5.6.0 – Aus LagerKit übernehmen im echten Browser (Plan claude/lagerkit-0.3.0-plan.md, PR B):
// node tests/lager-uebernahme-browser.cjs [chromium]
// Die LagerKit-Datei schreibt der ECHTE LagerKit-Kern (../Lagerkit bzw. ../lagerkit, in der CI mit gleichem Zweig; LAGERKIT_PFLICHT=1).
// Projekt „26.0999 Teststadt Ka“, Ortstermine 12.08. und 20.08.2026, Auftrag 1 (14.08.) P1–P13. Am 29.11.: R2 ganz ans Labor →
// Link „&lager=“ öffnet den Dialog, Asbest mit Matrix-Pflicht → P14 mit 12.08. (nicht 20.08.), gespeichert mit nur „ausLager“; Nachauftrag
// nur P14, Eurofins-Kopie ohne LagerKit-Text und mit den Spalten wie bisher; Kopie ohne „ausLager“; nie zweimal; Sonstige mit
// „Untersuchen auf“; Datum unbekannt; Zielprojekt „26.1001 … Inventar“ (ein Termin): P1 mit 12.08., keine Zeile „Welche Proben?“, Auftrag 1;
// fremde Nummer / Fassung 3 / zurückgenommen: nichts anbieten; Projekt ohne Übernahme: Projektdatei byte-gleich mit 5.5.0.
'use strict';
const assert = require('node:assert/strict'), fs = require('node:fs'), http = require('node:http'), path = require('node:path'), vm = require('node:vm'), cp = require('node:child_process');
const playwright = require('./tempo.cjs');
const name = process.argv[2] || 'chromium';
const tausche = h => h.replace(/Laborübergabe/g, 'Laboruebergabe').replace(/laborübergabe/g, 'laboruebergabe');   // Chrome-OPFS und „ü“ (wie nachauftrag-browser)
const html = tausche(fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8'));
// LabelKit 5.5.0 (main 354b254) für den Vergleich „Projekt ohne Übernahme byte-gleich“ – aus git, sonst übersprungen
let alt = null; try { alt = tausche(cp.execFileSync('git', ['show', '354b254:index.html'], { cwd: path.join(__dirname, '..'), encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 64 << 20 })); } catch (e) { alt = null; }
if (!alt) assert.ok(!process.env.LAGERKIT_PFLICHT, 'LabelKit 5.5.0 (354b254) nicht aus git lesbar');
// echter LagerKit-Kern
const LK_DIR = [process.env.LAGERKIT_DIR, path.join(__dirname, '..', '..', 'Lagerkit'), path.join(__dirname, '..', '..', 'lagerkit')].filter(Boolean).find(d => fs.existsSync(path.join(d, 'index.html')));
if (!LK_DIR) { assert.ok(!process.env.LAGERKIT_PFLICHT, 'LagerKit fehlt daneben (LAGERKIT_PFLICHT)'); console.log('SKIP: LagerKit nicht daneben'); process.exit(0); }
const K = (() => { const h = fs.readFileSync(path.join(LK_DIR, 'index.html'), 'utf8'), x = { console, Intl, Date }; vm.createContext(x);
  const la = path.join(LK_DIR, 'laborauftraege.js'); if (fs.existsSync(la)) vm.runInContext(fs.readFileSync(la, 'utf8'), x);
  vm.runInContext(h.slice(h.indexOf('/* ===== LAGERKIT-KERN'), h.indexOf('/* ===== Ende LAGERKIT-KERN ===== */')), x); return x.LagerKern; })();
// LagerKit vor 0.3.0 (z. B. LabelKit schon gemergt, LagerKit noch nicht – L10): ohne „Ans Labor geben“ gibt es nichts zu prüfen
if (typeof K.briefEintrag !== 'function') { console.log('SKIP: LagerKit daneben ist älter als 0.3.0 (' + LK_DIR + ')'); process.exit(0); }
const PA = '26.0999 Teststadt Ka', PZ = '26.1001 Teststadt Ka Inventar';
const lprobe = (id, nr, o) => Object.assign({ id, nr, code: K.rCode('26.0999', nr), was: '', ort: '', attribute: '', art: 'Materialprobe', probenahme: '2026-08-12', erfasst: '2026-08-12T10:00:00.000Z', geaendert: '2026-08-12T10:00:00.000Z',
  nrFest: { am: '2026-08-12T15:00:00.000Z', anlass: 'Etikett' }, platz: 'pa1', fristen: [], sperren: [], plaetze: [], ereignisse: [], gedruckt: [], codes: [], ansLabor: [], wohin: '' }, o);
const U = (id, art, o) => Object.assign({ id, art, am: '2026-11-29T10:00:00.000Z', wer: 'Tst' }, o || {});
/** LagerKit-Projektdatei wie aus der App: Proben mit Übergaben, Briefkasten oben (nur für Übergaben dieses Projekts) */
function lagerDatei(nr, ordner, proben, briefe) {
  return JSON.stringify(K.mergen('projekt', null, { eintraege: proben, ansLabor: briefe, felder: { werte: { projekt: { nr, ordner } }, am: '1970-01-01T00:00:00.000Z' } }), null, 1) + '\n';
}

(async () => {
  const server = http.createServer((req, res) => {
    const u = req.url.split('?')[0];
    if (u.endsWith('/spektron-ordner.js')) { res.writeHead(200, { 'content-type': 'application/javascript; charset=utf-8' }); res.end(fs.readFileSync(path.join(__dirname, '..', 'spektron-ordner.js'))); return; }
    res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }); res.end(u.startsWith('/alt/') && alt ? alt : html);
  });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const url = `http://127.0.0.1:${server.address().port}/index.html`;
  const browser = await playwright[name].launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
  const ctx = await browser.newContext({ viewport: { width: 1300, height: 900 } });
  await ctx.addInitScript(() => { try { localStorage.setItem('willkommen-gelesen', '1'); localStorage.setItem('druckprofil-skip', '1'); localStorage.setItem('mosaik-kuerzel', 'Ka'); } catch (e) {} });
  const errors = [], dialoge = [];
  let page = await ctx.newPage();
  await page.goto(url);
  const kann = await page.evaluate(async () => { try { const r = await navigator.storage.getDirectory(); const h = await r.getFileHandle('p', { create: true }); const w = await h.createWritable(); await w.write('x'); await w.close(); await r.removeEntry('p'); return !!window.showDirectoryPicker; } catch (e) { return false; } });
  if (!kann) { console.log(`SKIP (${name}): kein schreibbarer Ordnerzugriff`); await browser.close(); server.close(); return; }
  let P = PA;
  const neuePage = async (tag, ot, hash = '', basis = url) => {
    const pg = await ctx.newPage();
    pg.on('pageerror', e => errors.push(e.message));
    pg.on('console', m => { if (m.type() === 'error' && !/ERR_UPLOAD_FILE_CHANGED|favicon|404/.test(m.text())) errors.push('console: ' + m.text()); });
    pg.on('dialog', d => { dialoge.push(d.message()); d.accept(); });
    await pg.clock.setFixedTime(new Date(tag + 'T10:00:00'));
    await pg.goto(basis + hash);
    await pg.evaluate(() => {
      document.querySelectorAll('.modal-overlay.open').forEach(m => m.classList.remove('open'));
      document.querySelectorAll('dialog[open]').forEach(d => d.close());
      document.querySelectorAll('.projekt-hinweis').forEach(d => d.remove());
      window.kopiert = []; window.gedruckt = [];
      Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: async t => { window.kopiert.push(t); } } });
      window.open = () => ({ document: { write(h) { window.gedruckt.push(h); }, close() {} } }); window.print = () => {};
    });
    await pg.evaluate(async proj => { const dir = await (await navigator.storage.getDirectory()).getDirectoryHandle(proj); await PROJEKTORDNER.oeffnen(dir); }, P);
    await pg.waitForFunction(ot => PROJEKTORDNER.state.pj && PROJEKTORDNER.projektdaten().ortstermin === ot, ot);
    await pg.waitForTimeout(250);   // Laborübergaben und LagerKit-Datei lesen (async)
    return pg;
  };
  const oeffnen = async (tag, ot, hash, basis) => { await page.close(); page = await neuePage(tag, ot, hash, basis); };
  const liste = (rel, pg = page) => pg.evaluate(async ([proj, rel]) => {
    let d = await (await navigator.storage.getDirectory()).getDirectoryHandle(proj);
    for (const t of rel.split('/').filter(Boolean)) d = await d.getDirectoryHandle(t);
    const out = {}; for await (const [n, h] of d.entries()) if (h.kind === 'file') out[n] = await (await h.getFile()).text(); return out;
  }, [P, rel]);
  const schreiben = (proj, rel, n, text) => page.evaluate(async ([proj, rel, n, text]) => {
    let d = await (await navigator.storage.getDirectory()).getDirectoryHandle(proj, { create: true });
    for (const t of rel.split('/').filter(Boolean)) d = await d.getDirectoryHandle(t, { create: true });
    const w = await (await d.getFileHandle(n, { create: true })).createWritable(); await w.write(text); await w.close();
  }, [proj, rel, n, text]);
  const projektdatei = async (nr = '26.0999') => JSON.parse((await liste('_Spektron/LabelKit'))[nr + '_Daten.json']);
  const schritt = async n => { await page.locator(`.lk-schritt[data-schritt="${n}"]`).click(); await page.waitForFunction(n => document.body.dataset.lkSchritt === String(n), n); };
  const flash = async re => { await page.waitForFunction(re => new RegExp(re).test(document.getElementById('flash').textContent), re.source); };
  const lagerZeile = () => page.locator('#lk-lager').textContent();
  /** Nach „Als neue Probe übernehmen“: auf die Probe mit dieser Übergabe warten (die Meldung kann vom Speichern gleich überschrieben werden) */
  const angelegt = (id, nr) => page.waitForFunction(([id, nr]) => [proben, chloridProben, asbestProben, sonstigeProben].some(l => l.some(p => p.ausLager && p.ausLager.id === id && p._nr === nr)), [id, nr]);
  const anlegen = (proj, pj) => page.evaluate(async ([proj, pj]) => {
    const root = await navigator.storage.getDirectory();
    const dir = await root.getDirectoryHandle(proj, { create: true });
    await dir.getDirectoryHandle('Laboraufträge', { create: true });
    const sp = await dir.getDirectoryHandle('_Spektron', { create: true });
    const w = await (await sp.getFileHandle('_Projekt.json', { create: true })).createWritable(); await w.write(JSON.stringify(pj)); await w.close();
  }, [proj, pj]);
  await page.evaluate(async () => { const root = await navigator.storage.getDirectory(); for await (const [n] of root.entries()) await root.removeEntry(n, { recursive: true }); });
  await anlegen(PA, { format: 'mosaik-projekt', version: 1, objekt: 'EFH', ortstermin: '2026-08-12', weitereOrtstermine: [{ id: 't2', datum: '2026-08-20', bezeichnung: 'Nachbeprobung', wer: 'Ka' }], ortsterminZaehler: 2 });
  await anlegen(PZ, { format: 'mosaik-projekt', version: 1, objekt: 'Inventar', ortstermin: '2026-11-25' });

  // ── Auftrag 1 am 14.08.: P1–P13 (wie LabelKit 5.5.0 es macht) ──
  await oeffnen('2026-08-14', '2026-08-12');
  await page.evaluate(() => {
    for (let i = 1; i <= 8; i++) addProbe({ z2: 'EG Raum ' + i + ' Decke', z3: 'verrußt', z4: 'Untersicht', datum: '2026-08-12' }, true);
    for (let i = 1; i <= 5; i++) { addChloridProbe(); Object.assign(chloridProben[chloridProben.length - 1], { z2: 'EG Raum ' + i + ' Wand', z3: 'verrußt', z4: 'Ansicht', cm2: '100', datum: '2026-08-12' }); }
    renummerieren(); renderTable(); renderChloridTable();
  });
  await schritt(3); await page.locator('#lk-haupt').click(); await flash(/Projektdatei in/);
  const r1 = await liste('Laboraufträge');
  const ohneUebernahme = (await liste('_Spektron/LabelKit'))['26.0999_Daten.json'];

  // ── LagerKit (echter Kern): R2 ganz (untersuchen Asbest), R1 Teil (untersuchen PAK), R3 Teil mit unbekanntem Datum, R4 zurückgenommen ──
  const p1 = lprobe('r1', 1, { was: 'Brandschutt', ort: 'EG Flur, Boden', ansLabor: [U('U-R1', 'teil', { untersuchen: 'PAK' })] });
  const p2 = lprobe('r2', 2, { was: 'Putz', ort: 'EG Flur', attribute: 'Wand', ansLabor: [U('U-R2', 'ganz', { untersuchen: 'Asbest' })] });
  const p3 = lprobe('r3', 3, { was: 'Kleber', ort: 'OG Bad', probenahme: '', probenahmeUnbekannt: true, ansLabor: [U('U-R3', 'teil')] });
  const auf = { am: '2026-11-29T10:05:00.000Z', wer: 'Tst', warum: 'doch nicht' };
  const p4 = lprobe('r4', 4, { was: 'Gips', ort: 'KG', ansLabor: [U('U-R4', 'ganz', { aufgehoben: auf })] });
  const briefe = [p1, p2, p3, p4].map(p => Object.assign(K.briefEintrag(p.ansLabor[0], p, '26.0999', PA), p.ansLabor[0].aufgehoben ? { aufgehoben: auf } : {}));
  const lagerText = lagerDatei('26.0999', PA, [p1, p2, p3, p4], briefe);
  assert.equal(JSON.parse(lagerText).version, 2);
  await schreiben(PA, '_Spektron/LagerKit', '26.0999_Lager.json', lagerText);

  // ── Link aus LagerKit am 29.11.: &lager=U-R2 → Dialog gleich offen ──
  await oeffnen('2026-11-29', '2026-08-12', '#projekt=' + encodeURIComponent(PA) + '&lager=U-R2');
  await page.waitForFunction(() => document.getElementById('lk-dlg-lager').open);
  assert.match(await page.locator('#lk-dlg-lager-t').textContent(), /R2 Putz \(ganz, aus 26\.0999\)/);
  assert.match(await page.locator('#lk-lg-untersuchen').textContent(), /Untersuchen auf: Asbest/);
  assert.match(await page.locator('#lk-lg-info').textContent(), /LabelKit-Etikett kommt über das LagerKit-Etikett/);
  assert.deepEqual(await page.evaluate(() => [...document.querySelectorAll('input[name="lk-lg-art"]')].map(r => [r.value, r.checked])), [['asbest', false], ['sonstige', false], ['pak', false], ['chlorid', false]], 'keine Vorwahl');
  assert.deepEqual(await page.evaluate(() => ['z2', 'z3', 'z4', 'datum'].map(k => document.getElementById('lk-lg-' + k).value)), ['EG Flur', 'Putz', 'Wand', '2026-08-12'], 'vorbelegt, ursprüngliches Datum');
  await page.locator('#lk-lg-ok').click();
  assert.match(await page.locator('#lk-lg-fehler').textContent(), /Probenart wählen/);
  await page.check('input[name="lk-lg-art"][value="asbest"]');
  // 5.6.3: Asbest – Was + Attribute → Bauteil / Material, Bindung leer
  assert.deepEqual(await page.evaluate(() => ['z2', 'z3', 'z4'].map(k => document.getElementById('lk-lg-' + k).value)), ['EG Flur', 'Putz, Wand', ''], 'Asbest: Bauteil „Putz, Wand“, Bindung leer');
  await page.check('input[name="lk-lg-art"][value="pak"]');
  assert.deepEqual(await page.evaluate(() => ['z2', 'z3', 'z4'].map(k => document.getElementById('lk-lg-' + k).value)), ['EG Flur – Putz, Wand', '', ''], 'PAK: an Raum / Ort, Beaufschlagung und Oberflächenart leer');
  await page.fill('#lk-lg-z2', 'EG Flur (selbst)');
  await page.check('input[name="lk-lg-art"][value="asbest"]');
  assert.deepEqual(await page.evaluate(() => ['z2', 'z3', 'z4'].map(k => document.getElementById('lk-lg-' + k).value)), ['EG Flur (selbst)', 'Putz, Wand', ''], 'selbst Eingetipptes bleibt beim Artwechsel');
  await page.fill('#lk-lg-z2', 'EG Flur');
  // 5.6.4: PAK → Asbest mit bearbeiteten Feldern – Beaufschlagung/Oberflächenart haben kein Gegenstück bei Asbest
  await page.check('input[name="lk-lg-art"][value="pak"]');
  await page.fill('#lk-lg-z3', 'verrußt'); await page.fill('#lk-lg-z4', 'Ansicht');
  await page.check('input[name="lk-lg-art"][value="chlorid"]');
  assert.deepEqual(await page.evaluate(() => ['z3', 'z4'].map(k => document.getElementById('lk-lg-' + k).value)), ['verrußt', 'Ansicht'], 'PAK → Chlorid: gleiche Bedeutung, Eingaben bleiben');
  await page.check('input[name="lk-lg-art"][value="asbest"]');
  assert.deepEqual(await page.evaluate(() => ['z2', 'z3', 'z4'].map(k => document.getElementById('lk-lg-' + k).value)), ['EG Flur', 'Putz, Wand', ''], 'PAK → Asbest: Bauteil passend, Bindung leer, nichts aus Beaufschlagung/Oberflächenart');
  await page.locator('#lk-lg-ok').click();
  assert.match(await page.locator('#lk-lg-fehler').textContent(), /Matrix wählen – sie setzt den Untersuchungsparameter/, 'Asbest: Matrix Pflicht');
  await page.selectOption('#lk-lg-matrix', 'Putze / Spachtelmassen');
  assert.deepEqual([await page.isVisible('#lk-lg-param'), await page.isVisible('#lk-lg-cm2')], [false, false], 'Asbest: kein Untersuchungsparameter-Feld (setzt die Matrix), keine Fläche');
  if (process.env.BILDER) await page.screenshot({ path: path.join(process.env.BILDER, 'lk-dialog.png') });
  await page.locator('#lk-lg-ok').click();
  await angelegt('U-R2', 14);
  await page.waitForFunction(() => !document.getElementById('lk-dlg-lager').open);
  await page.waitForFunction(() => !projektStatus.dirty);   // gleich gespeichert
  let d = await projektdatei();
  const p14 = d.asbestProben.find(p => p._nr === 14);
  assert.deepEqual([p14.datum, p14.z2, p14.z3, p14.z4, p14.matrix], ['2026-08-12', 'EG Flur', 'Putz, Wand', '', 'Putze / Spachtelmassen'], 'P14 mit 12.08. (nicht 20.08.); 5.6.3: Bauteil „Putz, Wand“, Bindung leer');
  assert.deepEqual(p14.ausLager, { id: 'U-R2', probe: 'R2', projekt: '26.0999' });
  assert.match(p14.notiz, /^Asbest VDI 3866-5 · NWG /, 'Notiz = Untersuchungsparameter, kein LagerKit-Text');
  assert.ok(!/Rückstellprobe|nicht analysieren/.test(JSON.stringify(p14)));
  assert.equal(await page.locator('#tab-asbest .lk-lager-marke').first().textContent(), 'aus Lager R2', 'Nummernspalte');
  if (process.env.BILDER) await page.screenshot({ path: path.join(process.env.BILDER, 'lk-schritt1.png') });
  // die Zeile nennt nur noch die übrigen (R1, R3) – nicht die zurückgenommene R4
  const z = await lagerZeile();
  assert.match(z, /2 Rückstellproben aus dem Lager sollen ans Labor: R1 Brandschutt \(Teil, aus 26\.0999\) · R3 Kleber \(Teil, aus 26\.0999\)/);
  assert.ok(!/R2|R4/.test(z.replace(/R2 übernehmen/, '')));
  // Datum: gelbe Zeile nicht (12.08. passt zu Termin 1); auf 21.08. gestellt → Zusatz „aus dem Lager“
  await page.evaluate(() => { asbestProben[0].datum = '2026-08-21'; renderAsbestTable(); lkNachZeichnen(); });
  await page.waitForSelector('#lk-z-termin-asbest');
  assert.match(await page.locator('#lk-z-termin-asbest').textContent(), /P14 21\.08\.2026 \(aus dem Lager – ursprüngliches Datum, nicht auf den Termin ändern\)/);
  await page.evaluate(() => { asbestProben[0].datum = '2026-08-12'; renderAsbestTable(); lkNachZeichnen(); });
  await page.waitForSelector('#lk-z-termin-asbest', { state: 'detached' });

  // ── Nachauftrag nur P14, Eurofins-Kopie ohne LagerKit-Text ──
  await schritt(2);
  await page.waitForFunction(() => document.getElementById('lk-dlg-auftrag1').open);
  await page.locator('#lk-a1-ok').click();
  await schritt(3);
  await page.locator('#tab-asbest-uebergabe button', { hasText: 'Kopieren (für Eurofins)' }).click();
  await page.waitForFunction(() => window.kopiert.length === 1);
  const kopie = (await page.evaluate(() => window.kopiert[0])).split('\n');
  assert.equal(kopie[0], 'Probenreferenz\tProbenbeschreibung\tMatrix\tProbenahmedatum\tUntersuchungsparameter', 'Spalten wie bisher');
  assert.equal(kopie.length, 2);
  assert.match(kopie[1], /^Probe 14\tEG Flur, Putz, Wand\tPutze \/ Spachtelmassen\t12\.08\.2026\tAsbest VDI 3866-5 · NWG /);
  assert.ok(!/Lager|Rückstell|R2/.test(kopie[1]), 'kein LagerKit-Text bei Eurofins');
  await page.locator('#lk-haupt').click(); await flash(/Projektdatei in/);
  const r2 = await liste('Laboraufträge');
  assert.deepEqual(Object.keys(r2).filter(n => !(n in r1)), ['26.0999_Asbest_29.11.2026_Auftrag-2_Laboruebergabe.xls'], 'Nachauftrag nur P14');
  for (const n of Object.keys(r1)) assert.equal(r2[n], r1[n], 'Auftrag 1 unverändert: ' + n);
  d = await projektdatei();
  assert.deepEqual([d.asbestProben[0].auftrag, d.weitereAuftraege.map(a => [a.id, a.proben])], ['a2', [['a2', [14]]]]);

  // ── Kopie ohne ausLager; nie zweimal ──
  await schritt(1);
  await page.evaluate(() => dupAsbest(0));
  assert.deepEqual(await page.evaluate(() => [asbestProben[1]._nr, 'ausLager' in asbestProben[1]]), [15, false], 'Kopie ist keine Probe aus dem Lager');
  await page.evaluate(() => { asbestProben.splice(1, 1); renummerieren(); renderAsbestTable(); });
  await oeffnen('2026-11-29', '2026-08-12', '#projekt=' + encodeURIComponent(PA) + '&lager=U-R2');
  await page.waitForTimeout(200);
  assert.equal(await page.locator('#lk-dlg-lager').evaluate(x => x.open), false, 'schon übernommen: kein Dialog');
  assert.match(await lagerZeile(), /schon übernommen als P14/);

  // ── Sonstige mit „Untersuchen auf“, Datum unbekannt ──
  await page.locator('[data-lager-id="U-R1"]').click();
  await page.waitForFunction(() => document.getElementById('lk-dlg-lager').open);
  assert.match(await page.locator('#lk-lg-info').textContent(), /neues Gefäß/);
  // 5.6.4 (Prüffall): erst Asbest, eigene Eingaben, dann PAK / Sonstige – Bindung darf nicht als Oberflächenart landen
  await page.check('input[name="lk-lg-art"][value="asbest"]');
  await page.fill('#lk-lg-z3', 'Strukturputz'); await page.fill('#lk-lg-z4', 'fest gebunden');
  await page.check('input[name="lk-lg-art"][value="pak"]');
  assert.deepEqual(await page.evaluate(() => ['z2', 'z3', 'z4'].map(k => document.getElementById('lk-lg-' + k).value)), ['EG Flur, Boden – Strukturputz', '', ''], 'Asbest → PAK: Bauteil an Raum / Ort, Beaufschlagung und Oberflächenart leer');
  // Review 5.6.4: Raum / Ort bei PAK geändert → Asbest, neues Bauteil → zurück: neues Material hängt am geänderten Raum
  await page.fill('#lk-lg-z2', 'EG Flur, Boden links – Strukturputz');
  await page.check('input[name="lk-lg-art"][value="asbest"]');
  assert.deepEqual(await page.evaluate(() => ['z2', 'z3', 'z4'].map(k => document.getElementById('lk-lg-' + k).value)), ['EG Flur, Boden links', 'Strukturputz', ''], 'geänderter Raum, Material wieder im Bauteil');
  await page.fill('#lk-lg-z3', 'Kratzputz');
  await page.check('input[name="lk-lg-art"][value="pak"]');
  assert.deepEqual(await page.evaluate(() => ['z2', 'z3', 'z4'].map(k => document.getElementById('lk-lg-' + k).value)), ['EG Flur, Boden links – Kratzputz', '', ''], 'neues Bauteil hängt am geänderten Raum');
  await page.fill('#lk-lg-z2', 'EG Flur, Boden – Strukturputz');
  await page.check('input[name="lk-lg-art"][value="sonstige"]');
  assert.deepEqual(await page.evaluate(() => ['z2', 'z3', 'z4'].map(k => document.getElementById('lk-lg-' + k).value)), ['EG Flur, Boden – Strukturputz', '', ''], 'PAK → Sonstige: gleiche Bedeutung, bleibt');
  assert.equal(await page.inputValue('#lk-lg-param'), 'PAK', 'Untersuchungsparameter aus „Untersuchen auf …“');
  assert.equal(await page.isVisible('#lk-lg-param'), true);
  assert.ok(!(await page.$$eval('#lk-lg-matrix option', o => o.map(x => x.value))).includes('Bohrkern'));
  await page.selectOption('#lk-lg-matrix', 'Bauschutt');
  await page.locator('#lk-lg-ok').click();
  await angelegt('U-R1', 15);
  await page.waitForFunction(() => !projektStatus.dirty);
  d = await projektdatei();
  const p15 = d.sonstigeProben.find(p => p._nr === 15);
  assert.deepEqual([p15.matrix, p15.notiz, p15.datum, p15.z2, p15.z3, p15.z4, p15.ausLager.probe], ['Bauschutt', 'PAK', '2026-08-12', 'EG Flur, Boden – Strukturputz', '', '', 'R1'], '5.6.4: gespeicherte Zeile nach Asbest → PAK → Sonstige: eigenes Bauteil an Raum / Ort, Listenfelder leer');
  await page.locator('[data-lager-id="U-R3"]').click();
  await page.waitForFunction(() => document.getElementById('lk-dlg-lager').open);
  assert.equal(await page.inputValue('#lk-lg-datum'), '', 'Datum unbekannt: leer');
  assert.match(await page.locator('#lk-lg-datum-hinweis').textContent(), /unbekannt – bitte eintragen \(Pflicht\)/);
  await page.check('input[name="lk-lg-art"][value="pak"]'); await page.selectOption('#lk-lg-matrix', 'Bauschutt');
  await page.locator('#lk-lg-ok').click();
  assert.match(await page.locator('#lk-lg-fehler').textContent(), /Probenahmedatum eintragen/);
  // „nicht jetzt“ blendet nur aus (diese Sitzung)
  await page.locator('#lk-dlg-lager [data-zu]').click();
  await page.locator('[data-lager-spaeter]').click();
  assert.equal(await page.locator('#lk-z-lager').count(), 0);

  // ── Zielprojekt (ein Termin 25.11.): P1 mit 12.08., Auftrag 1, keine Zeile „Welche Proben?“ ──
  const p5 = lprobe('r5', 5, { was: 'Ruß', ort: 'Halle', ansLabor: [U('U-R5', 'teil', { nach: { ordner: PZ, nr: '26.1001' } })] });
  await schreiben(PZ, '_Spektron/LagerKit', '26.1001_Lager.json', lagerDatei('26.1001', PZ, [], [K.briefEintrag(p5.ansLabor[0], p5, '26.0999', PA)]));
  P = PZ;
  await oeffnen('2026-11-29', '2026-11-25');
  assert.match(await lagerZeile(), /1 Rückstellprobe aus dem Lager soll ans Labor: R5 Ruß \(Teil, aus 26\.0999\)/);
  await page.locator('[data-lager-id="U-R5"]').click();
  await page.waitForFunction(() => document.getElementById('lk-dlg-lager').open);
  await page.check('input[name="lk-lg-art"][value="asbest"]'); await page.selectOption('#lk-lg-matrix', 'Putze / Spachtelmassen');
  await page.locator('#lk-lg-ok').click(); await angelegt('U-R5', 1);
  await page.waitForFunction(() => !projektStatus.dirty);
  assert.equal(await page.locator('[id^="lk-z-termin"]').count(), 0, 'ein Termin: keine gelbe Datumszeile in LabelKit');
  await schritt(2);
  assert.equal(await page.locator('#lk-dlg-auftrag1').evaluate(x => x.open), false, 'keine Rückfrage');
  assert.equal(await page.locator('#lk-s2-auftrag .lk-zeile').count(), 0, 'keine Zeile „Welche Proben?“');
  await schritt(3); await page.locator('#lk-haupt').click(); await flash(/Projektdatei in/);
  assert.deepEqual(Object.keys(await liste('Laboraufträge')), ['26.1001_Asbest_29.11.2026_Laboruebergabe.xls']);
  d = await projektdatei('26.1001');
  assert.deepEqual([d.asbestProben[0]._nr, d.asbestProben[0].datum, d.asbestProben[0].ausLager.projekt, 'auftrag' in d.asbestProben[0]], [1, '2026-08-12', '26.0999', false]);

  // ── Fremde Nummer, Fassung 3, zurückgenommen: nichts anbieten ──
  const p6 = lprobe('r6', 6, { was: 'Fremd', ort: 'X', ansLabor: [U('U-R6', 'ganz')] });
  await schreiben(PZ, '_Spektron/LagerKit', '26.1001_Lager.json', lagerDatei('26.0999', PZ, [], [K.briefEintrag(p6.ansLabor[0], p6, '26.0999', PA)]));
  await oeffnen('2026-11-29', '2026-11-25');
  assert.equal(await page.locator('#lk-lager').isHidden(), true, 'fremde Projektnummer: keine Zeile');
  const f3 = JSON.parse(lagerDatei('26.1001', PZ, [], [K.briefEintrag(p6.ansLabor[0], p6, '26.0999', PA)])); f3.version = 3;
  await schreiben(PZ, '_Spektron/LagerKit', '26.1001_Lager.json', JSON.stringify(f3));
  await oeffnen('2026-11-29', '2026-11-25');
  assert.match(await lagerZeile(), /neueren Fassung \(Fassung 3\)/);
  assert.equal(await page.locator('[data-lager-id]').count(), 0);

  // ── Zwei Fenster: A übernimmt (gespeichert), B hatte die Zeile noch – B legt nichts an ──
  P = PA;
  const lz2 = JSON.parse(lagerText); lz2.ansLabor.push(K.briefEintrag(U('U-R8', 'ganz'), lprobe('r8', 8, { was: 'Estrich', ort: 'KG Flur' }), '26.0999', PA));
  await schreiben(PA, '_Spektron/LagerKit', '26.0999_Lager.json', JSON.stringify(lz2));
  await oeffnen('2026-11-29', '2026-08-12');
  const fensterB = await neuePage('2026-11-29', '2026-08-12');
  for (const pg of [page, fensterB]) assert.equal(await pg.locator('[data-lager-id="U-R8"]').count(), 1);
  const nimm = async pg => { await pg.locator('[data-lager-id="U-R8"]').click(); await pg.waitForFunction(() => document.getElementById('lk-dlg-lager').open);
    await pg.check('input[name="lk-lg-art"][value="asbest"]'); await pg.selectOption('#lk-lg-matrix', 'Estriche'); await pg.locator('#lk-lg-ok').click(); };
  await nimm(page); await angelegt('U-R8', 16); await page.waitForFunction(() => !projektStatus.dirty);
  await nimm(fensterB);
  await fensterB.waitForFunction(() => /In einem anderen Fenster schon übernommen als P16/.test(document.getElementById('lk-lager').textContent));
  assert.equal(await fensterB.evaluate(() => [proben, chloridProben, asbestProben, sonstigeProben].flat().filter(p => p.ausLager && p.ausLager.id === 'U-R8').length), 0, 'Fenster B: nichts angelegt');
  await fensterB.close();

  // ── Versionssperre (N8): nichts zum Übernehmen ──
  P = PA;
  const lt = JSON.parse(lagerText); lt.ansLabor.push(K.briefEintrag(U('U-R7', 'ganz'), lprobe('r7', 7, { was: 'Neu', ort: 'Y' }), '26.0999', PA));
  await schreiben(PA, '_Spektron/LagerKit', '26.0999_Lager.json', JSON.stringify(lt));
  const neuer = await projektdatei(); neuer.version = '9.9.9';
  await schreiben(PA, '_Spektron/LabelKit', '26.0999_Daten.json', JSON.stringify(neuer, null, 2));
  await oeffnen('2026-11-29', '2026-08-12');
  await page.waitForSelector('#lk-z-version');
  assert.equal(await page.locator('[data-lager-id]').count(), 0, 'Versionssperre: keine Übernahme');

  // ── Projekt ohne Übernahme: Projektdatei byte-gleich mit 5.5.0 (gleiche Schritte, bis auf version/gespeichertAm) ──
  if (alt) {
    const bereinigt = t => JSON.stringify(Object.assign(JSON.parse(t), { version: 'x', gespeichertAm: 'x' }), null, 2);
    const runde = async (basis, proj) => {
      P = proj; await anlegen(proj, { format: 'mosaik-projekt', version: 1, objekt: 'EFH', ortstermin: '2026-08-12', weitereOrtstermine: [{ id: 't2', datum: '2026-08-20' }], ortsterminZaehler: 2 });
      await oeffnen('2026-08-14', '2026-08-12', '', basis);
      await page.evaluate(() => { for (let i = 1; i <= 3; i++) addProbe({ z2: 'EG Raum ' + i, z3: 'verrußt', z4: 'Decke', datum: '2026-08-12' }, true); addAsbest({ z2: 'OG', z3: 'Putz', matrix: 'Putze / Spachtelmassen', datum: '2026-08-12' }, true); renummerieren(); renderTable(); renderAsbestTable(); });
      await schritt(3); await page.locator('#lk-haupt').click(); await flash(/Projektdatei in/);
      return bereinigt((await liste('_Spektron/LabelKit'))[proj.slice(0, 7) + '_Daten.json']);
    };
    const neu = await runde(url, '26.0998 Vergleich Neu'), vorher = await runde(url.replace('/index.html', '/alt/index.html'), '26.0998 Vergleich Alt');
    assert.equal(neu.replace(/Vergleich Neu/g, 'X'), vorher.replace(/Vergleich Alt/g, 'X'), 'Projekt ohne Übernahme: Projektdatei wie 5.5.0 (Ordnername gleichgesetzt)');
    assert.ok(!/ausLager/.test(ohneUebernahme), 'auch vor der Übernahme kein neues Feld');
  } else console.log('  (ohne git: Vergleich mit 5.5.0 übersprungen)');

  assert.deepEqual(errors, [], 'keine Fehler in der Konsole');
  console.log(`OK LagerKit-Übernahme (${name}): Link &lager=, Asbest mit Matrix-Pflicht, P14 mit 12.08., nur ausLager, Nachauftrag nur P14, Eurofins-Kopie ohne LagerKit-Text, Kopie ohne ausLager, nie zweimal, Sonstige, Datum unbekannt, Zielprojekt, fremde Nummer, Fassung 3, Versionssperre${alt ? ', ohne Übernahme wie 5.5.0' : ''}`);
  await browser.close(); server.close();
})().catch(async e => { console.error(e); process.exitCode = 1; process.exit(1); });
