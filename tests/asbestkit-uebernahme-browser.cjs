// LabelKit 5.9.0 – Aus AsbestKit übernehmen (Datei <Nr>_AsbestKit_Probenahme.json, Format asbestkit-probenahme, Fassung 1):
// node tests/asbestkit-uebernahme-browser.cjs [chromium]
// Dialog mit Matrix-Vorschlag, je Mischprobe eine Asbestprobe, Feldprotokoll „Materialprobe Asbest“, zweite Übernahme ersetzt nur Proben
// ohne feste Nummer, falsches Projekt / falsches Format gesperrt, Kopie ohne asbestKit, Word-Protokoll beim Laborauftrag.
'use strict';
const assert = require('node:assert/strict'), fs = require('node:fs'), http = require('node:http'), path = require('node:path');
const playwright = require('playwright');
const name = process.argv[2] || 'chromium';
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const datei = (o = {}) => JSON.stringify(Object.assign({
  format: 'asbestkit-probenahme', fassung: 1, id: 'ak-test-1', erstellt: '2026-12-08T10:00:00.000Z', app: 'AsbestKit 1.7.0',
  kopf: { projektNr: '26.0999', objekt: 'Musterstraße 1', datum: '08.12.2026', auftraggeber: 'Versicherung X', probenehmer: 'S. Kasper', labor: 'Eurofins',
    anlass: ['nach Brandereignis'], anlassSonstiges: '', baujahr: '1972', baujahrUnbekannt: false, schutz: ['FFP3', 'Handschuhe'], entnahme: ['Bruchstück'],
    entnahmeSonstiges: '', verpackung: ['PE-Beutel, doppelt', 'Einzelproben einzeln verpackt'], versiegelt: true, lage: ['Fotos'] },
  einheiten: [
    { id: 1, bauteil: 'Wandputz', raum: 'EG Flur', bindung: 'fest gebunden', zustand: ['brandbeaufschlagt'], foto: '12', analog: 'OG Flur', bemerkung: '', stufe: 80, einzelproben: 4, mischproben: 1, entnommen: 4 },
    { id: 2, bauteil: 'Floor-Flex-Platten', raum: 'KG', bindung: '', zustand: [], foto: '', analog: '', bemerkung: 'unter Teppich', stufe: 20, einzelproben: 13, mischproben: 3, entnommen: 13 }]
}, o));

(async () => {
  const server = http.createServer((req, res) => {
    const u = req.url.split('?')[0];
    if (u.endsWith('/spektron-ordner.js')) { res.writeHead(200, { 'content-type': 'application/javascript; charset=utf-8' }); res.end(fs.readFileSync(path.join(__dirname, '..', 'spektron-ordner.js'))); return; }
    res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }); res.end(html);
  });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const browser = await playwright[name].launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
  const ctx = await browser.newContext({ viewport: { width: 1300, height: 900 } });
  await ctx.addInitScript(() => { try { localStorage.setItem('willkommen-gelesen', '1'); localStorage.setItem('druckprofil-skip', '1'); } catch (e) {} });
  const page = await ctx.newPage(), errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error' && !/favicon|404/.test(m.text())) errors.push('console: ' + m.text()); });
  page.on('dialog', d => d.accept());
  await page.goto(`http://127.0.0.1:${server.address().port}/index.html`);
  await page.evaluate(() => { document.querySelectorAll('.modal-overlay.open').forEach(m => m.classList.remove('open')); document.querySelectorAll('dialog[open]').forEach(d => d.close()); });

  // reine Funktionen
  const pur = await page.evaluate(() => ({
    putz: asbestKitMatrixVorschlag('Wandputz EG'), flex: asbestKitMatrixVorschlag('Floor-Flex-Platten'), az: asbestKitMatrixVorschlag('Dach aus Wellplatten'),
    leer: asbestKitMatrixVorschlag('irgendwas'),
    fehlerFormat: (() => { try { asbestKitLesen('{"format":"x"}'); } catch (e) { return e.message; } })(),
    fehlerFassung: (() => { try { asbestKitLesen('{"format":"asbestkit-probenahme","fassung":2}'); } catch (e) { return e.message; } })()
  }));
  assert.equal(pur.putz, 'Putze / Spachtelmassen'); assert.equal(pur.flex, 'Fußbodenplatten (Flexplatten)');
  assert.equal(pur.az, 'Faserzementprodukte (z.B. Eternit)'); assert.equal(pur.leer, '');
  assert.match(pur.fehlerFormat, /keine AsbestKit-Probenahme/); assert.match(pur.fehlerFassung, /Fassung 2/);

  // falsches Projekt: gesperrt
  await page.evaluate(() => { document.getElementById('proj-nr').value = '26.1234'; });
  await page.evaluate(t => asbestKitOeffnen(t, 'x.json'), datei());
  assert.ok(await page.isDisabled('#lk-ak-ok'));
  assert.match(await page.textContent('#lk-ak-fehler'), /gehört zu Projekt 26\.0999, geöffnet ist 26\.1234/);
  await page.locator('#lk-dlg-asbestkit [data-zu]').click();
  assert.equal(await page.evaluate(() => asbestProben.length), 0);

  // Übernahme
  await page.evaluate(() => { document.getElementById('proj-nr').value = '26.0999'; });
  await page.evaluate(t => asbestKitOeffnen(t, 'x.json'), datei());
  assert.ok(await page.isEnabled('#lk-ak-ok'));
  assert.match(await page.textContent('#lk-ak-info'), /4 Asbestproben/);
  const sel = await page.$$eval('#lk-ak-liste select', s => s.map(x => x.value));
  assert.deepEqual(sel, ['Putze / Spachtelmassen', 'Fußbodenplatten (Flexplatten)']);
  await page.click('#lk-ak-ok');
  assert.ok(!(await page.evaluate(() => document.getElementById('lk-dlg-asbestkit').open)));
  let st = await page.evaluate(() => ({
    proben: asbestProben.map(p => ({ nr: p._nr, datum: p.datum, z1: p.z1, z2: p.z2, z3: p.z3, z4: p.z4, zustand: p.zustand, matrix: p.matrix, notiz: p.notiz, ak: p.asbestKit })),
    fp: feldprotokolle.map(r => ({ typ: r.typ, id: r.formularId, kopf: r.kopf, mp: r.mp.map(m => m.w), ak: r.asbestKit }))
  }));
  assert.equal(st.proben.length, 4);
  assert.deepEqual(st.proben.map(p => p.z3), ['Wandputz', 'Floor-Flex-Platten (Mischprobe 1/3)', 'Floor-Flex-Platten (Mischprobe 2/3)', 'Floor-Flex-Platten (Mischprobe 3/3)']);
  assert.equal(st.proben[0].datum, '2026-12-08'); assert.equal(st.proben[0].z1, '26.0999'); assert.equal(st.proben[0].z2, 'EG Flur');
  assert.equal(st.proben[0].z4, 'fest gebunden'); assert.equal(st.proben[0].zustand, 'brandbeaufschlagt');
  assert.match(st.proben[0].notiz, /VDI 3866-5/); assert.equal(st.proben[1].matrix, 'Fußbodenplatten (Flexplatten)');
  assert.deepEqual(st.proben[2].ak && [st.proben[2].ak.datei, st.proben[2].ak.einheit, st.proben[2].ak.mp, st.proben[2].ak.von], ['ak-test-1', 2, 2, 3]);
  assert.equal(st.fp.length, 1); assert.equal(st.fp[0].typ, 'asbestmat'); assert.equal(st.fp[0].id, '26.0999-AM-01');
  assert.equal(st.fp[0].kopf.objekt, 'Musterstraße 1'); assert.deepEqual(st.fp[0].kopf.schutz, ['FFP3', 'Handschuhe']); assert.equal(st.fp[0].kopf.versiegelt, true);
  assert.deepEqual(st.fp[0].kopf.verpackung, ['PE-Beutel, doppelt', 'Einzelproben einzeln verpackt']);   // 5.10.1: Häkchen im Feldbogen
  assert.equal(st.fp[0].mp.length, 4); assert.equal(st.fp[0].mp[0].raum, 'EG Flur'); assert.equal(st.fp[0].mp[0].foto, '12');
  assert.deepEqual(st.fp[0].mp[0].zustand, ['brandbeaufschlagt']); assert.equal(st.fp[0].mp[0].probenNr, String(st.proben[0].nr));
  assert.match(st.fp[0].mp[1].anmerkung, /unter Teppich/);

  // ohne feste Nummern: zweite Übernahme mit weniger Mischproben entfernt die überzähligen, die erste stellt sie wieder her
  const d1 = JSON.parse(datei()); d1.einheiten[1].mischproben = 1;
  await page.evaluate(t => asbestKitOeffnen(t, 'x.json'), JSON.stringify(d1)); await page.click('#lk-ak-ok');
  assert.match(await page.textContent('#flash'), /2 entfernt/);
  assert.deepEqual(await page.evaluate(() => asbestProben.map(p => [p._nr, p.z3])), [[1, 'Wandputz'], [2, 'Floor-Flex-Platten']]);
  await page.evaluate(t => asbestKitOeffnen(t, 'x.json'), datei()); await page.click('#lk-ak-ok');
  assert.equal(await page.evaluate(() => asbestProben.length), 4);
  // Kopie (Duplizieren) ohne asbestKit
  assert.equal(await page.evaluate(() => 'asbestKit' in ohneNrStatus(asbestProben[0])), false);

  // Word-Protokoll
  const rtf = await page.evaluate(() => asbestKitProtokollDateien(aktiv(asbestProben)));
  assert.equal(rtf.length, 1); assert.match(rtf[0].name, /^26\.0999_Probenahmeprotokoll_Asbest_26\.0999-AM-01_\d{1,2}-\d{1,2}-\d{4}\.rtf$/);
  assert.match(rtf[0].content, /Probenahmeprotokoll Asbest/); assert.match(rtf[0].content, /26\.0999-AM-01/); assert.match(rtf[0].content, /Gleiches Material auch in: OG Flur/); assert.match(rtf[0].content, /Einzelproben einzeln verpackt/);
  assert.equal((rtf[0].content.match(/\\row/g) || []).length > 12, true);
  assert.equal(await page.evaluate(() => asbestKitProtokollDateien([]).length), 0);   // keine dieser Proben geht hinaus → kein Protokoll

  // P1 (Wandputz) und P2 fest (Etiketten gedruckt); zweite Übernahme: Wandputz umbenannt, Floor-Flex nur noch 1 Mischprobe, neue Einheit 3
  await page.evaluate(() => { const am = new Date().toISOString(); asbestProben[0].nrFest = { am, anlass: 'Etiketten' }; asbestProben[1].nrFest = { am, anlass: 'Etiketten' }; });
  const d2 = JSON.parse(datei()); d2.einheiten[0].bauteil = 'Wandputz neu'; d2.einheiten[1].mischproben = 1; d2.einheiten[1].stufe = 98; d2.einheiten[1].einzelproben = 2;
  d2.einheiten.push({ id: 3, bauteil: 'Fensterkitt', raum: 'OG', bindung: 'unklar', zustand: [], foto: '', analog: '', bemerkung: '', stufe: 98, einzelproben: 2, mischproben: 1, entnommen: 0 });
  await page.evaluate(t => asbestKitOeffnen(t, 'x.json'), JSON.stringify(d2));
  assert.match(await page.textContent('#lk-ak-info'), /schon einmal übernommen \(4 Proben\)/);
  assert.equal(await page.$eval('#lk-ak-liste select[data-ak-einheit="3"]', s => s.value), 'Kitte');
  await page.click('#lk-ak-ok');
  st = await page.evaluate(() => ({ p: aktiv(asbestProben).map(p => [p._nr, p.z3, !!p.nrFest]), sto: asbestProben.filter(istStorniert).map(p => [p._nr, p.storniert.grund]), fp: feldprotokolle.length, fpId: feldprotokolle[0].formularId, mp: feldprotokolle[0].mp.length, flash: document.getElementById('flash').textContent }));
  // fest: P1 bleibt „Wandputz“, P2 (Floor-Flex MP 1/3) bleibt mit altem Text; MP 2/3, 3/3 nicht fest, aber im Projekt sind Nummern fest →
  // storniert wie beim Löschen (Nummer bleibt vergeben, 5.1.0); Fensterkitt neu mit P5
  assert.deepEqual(st.p.map(x => x[1]), ['Wandputz', 'Floor-Flex-Platten (Mischprobe 1/3)', 'Fensterkitt']);
  assert.deepEqual(st.p.map(x => x[0]), [1, 2, 5]);   // feste Nummern im Projekt: neue Probe bekommt höchste vergebene + 1, nie eine alte
  assert.equal(st.fp, 1); assert.equal(st.fpId, '26.0999-AM-01'); assert.equal(st.mp, 3);
  assert.deepEqual(st.sto, [[3, 'nicht mehr in der AsbestKit-Datei'], [4, 'nicht mehr in der AsbestKit-Datei']]);
  assert.match(st.flash, /1 neu/); assert.match(st.flash, /2 storniert/); assert.match(st.flash, /2 mit Etikett unverändert/);

  // falsches Format zeigt den Fehler im Dialog, nichts geändert
  await page.evaluate(() => asbestKitOeffnen('kein json', 'x.json'));
  assert.ok(await page.isDisabled('#lk-ak-ok')); assert.match(await page.textContent('#lk-ak-fehler'), /kein gültiges JSON/);
  await page.locator('#lk-dlg-asbestkit [data-zu]').click();
  assert.equal(await page.evaluate(() => aktiv(asbestProben).length), 3);

  // mehr als 40 Laborproben: Fehler im Dialog, vorher nichts geändert (Feldprotokoll fasst höchstens 40)
  const vorher = await page.evaluate(() => JSON.stringify([asbestProben, feldprotokolle]));
  const d3 = JSON.parse(datei()); d3.id = 'ak-test-gross'; d3.einheiten = [{ id: 1, bauteil: 'Wandputz', raum: 'EG', bindung: '', zustand: [], foto: '', analog: '', bemerkung: '', stufe: 20, einzelproben: 205, mischproben: 41, entnommen: 0 }];
  await page.evaluate(t => asbestKitOeffnen(t, 'x.json'), JSON.stringify(d3)); await page.click('#lk-ak-ok');
  assert.match(await page.textContent('#lk-ak-fehler'), /41 Laborproben.*höchstens 40/);
  assert.equal(await page.evaluate(() => JSON.stringify([asbestProben, feldprotokolle])), vorher);
  await page.locator('#lk-dlg-asbestkit [data-zu]').click();

  // Knopf in der Asbest-Leiste
  assert.equal(await page.locator('#tab-asbest .lk-artknoepfe button', { hasText: 'Aus AsbestKit' }).count(), 1);
  assert.deepEqual(errors, []);
  await browser.close(); server.close();
  console.log(`asbestkit-uebernahme-browser (${name}): OK`);
})().catch(e => { console.error(e); process.exit(1); });
