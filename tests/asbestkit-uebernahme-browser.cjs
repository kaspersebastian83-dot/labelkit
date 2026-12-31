// LabelKit 5.9.0 – Aus AsbestKit übernehmen (Datei <Nr>_AsbestKit_Probenahme.json, Format asbestkit-probenahme, Fassung 1):
// node tests/asbestkit-uebernahme-browser.cjs [chromium]
// Dialog mit Matrix-Vorschlag. 5.17.0: Die Übernahme bildet keine Mischproben mehr von selbst (das prüft asbestkit-eine-probe-browser.cjs).
// Dieser Test prüft ab „Bestand 5.11.0 bis 5.16.0“ weiter, was mit Proben aus solchen Übernahmen geschieht: je Mischprobe ihre
// Einzelproben (zurückgestellt, Etikett) und eine „leere“ Probe „Mischprobe aus Proben …“ (Parameter, ohne Etikett), Feldprotokoll
// „Materialprobe Asbest“ (eine Zeile je Mischprobe), zweite Übernahme ersetzt nur Proben ohne feste Nummer, falsches Projekt / falsches
// Format gesperrt, Kopie ohne asbestKit, Word-Protokoll, Mischprobe von Hand (5.18.0 „Laborproben zusammenstellen“, vorher „+ Mischprobe“).
'use strict';
const assert = require('node:assert/strict'), fs = require('node:fs'), http = require('node:http'), path = require('node:path');
const playwright = require('./tempo.cjs');
const name = process.argv[2] || 'chromium';
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const datei = (o = {}) => JSON.stringify(Object.assign({
  format: 'asbestkit-probenahme', fassung: 1, id: 'ak-test-1', erstellt: '2026-12-08T10:00:00.000Z', app: 'AsbestKit 1.7.0',
  kopf: { projektNr: '26.0999', objekt: 'Musterstraße 1', datum: '08.12.2026', auftraggeber: 'Versicherung X', probenehmer: 'S. Kasper', labor: 'Eurofins',
    anlass: ['nach Brandereignis'], anlassSonstiges: '', baujahr: '1972', baujahrUnbekannt: false, schutz: ['FFP3', 'Handschuhe'], entnahme: ['Bruchstück'],
    entnahmeSonstiges: '', verpackung: ['PE-Beutel, doppelt', 'Einzelproben einzeln verpackt'], versiegelt: true, lage: ['Fotos'] },
  einheiten: [
    { id: 1, bauteil: 'Wandputz', raum: 'EG Flur', bindung: 'fest gebunden', zustand: ['brandbeaufschlagt'], foto: '12', analog: 'OG Flur', bemerkung: '', stufe: 80, einzelproben: 3, mischproben: 1, entnommen: 0 },
    { id: 2, bauteil: 'Floor-Flex-Platten', raum: 'KG', bindung: '', zustand: [], foto: '', analog: '', bemerkung: 'unter Teppich', stufe: 50, einzelproben: 8, mischproben: 2, entnommen: 7, jeMischprobe: [4, 3] }]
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
    fehlerFassung: (() => { try { asbestKitLesen('{"format":"asbestkit-probenahme","fassung":3}'); } catch (e) { return e.message; } })()
  }));
  assert.equal(pur.putz, 'Putze / Spachtelmassen'); assert.equal(pur.flex, 'Fußbodenplatten (Flexplatten)');
  assert.equal(pur.az, 'Faserzementprodukte (z.B. Eternit)'); assert.equal(pur.leer, '');
  assert.match(pur.fehlerFormat, /keine AsbestKit-Probenahme/); assert.match(pur.fehlerFassung, /Fassung 3/);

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
  // 5.17.0: keine Mischproben von selbst – Wandputz ohne Zählung steht für eine Probe (mit Namen im Hinweis), Floor-Flex 4 + 3 gezählt
  const info = await page.textContent('#lk-ak-info');
  assert.match(info, /2 Einheiten → 8 Proben und ein Feldprotokoll/); assert.doesNotMatch(info, /Planzahl|Mischproben je/);
  assert.match(await page.textContent('#lk-ak-plan'), /In AsbestKit nicht gezählt: Wandputz \(EG Flur\) – dafür ist je eine Probe angesetzt\. Bitte prüfen\./);
  assert.deepEqual(await page.$$eval('#lk-ak-liste tbody tr td:nth-child(2)', t => t.map(x => x.textContent)), ['1 Probe (nicht gezählt)80 %', '7 Proben einzeln50 %']);
  const sel = await page.$$eval('#lk-ak-liste select', s => s.map(x => x.value));
  assert.deepEqual(sel, ['Putze / Spachtelmassen', 'Fußbodenplatten (Flexplatten)']);
  // Bestand 5.11.0 bis 5.16.0: ab hier mit der alten Bildung (je Beutel eine Mischprobe, Planzahl ohne Zählung), siehe asbestkit-bis-516.cjs
  await page.locator('#lk-dlg-asbestkit [data-zu]').click();
  await page.evaluate(require('./asbestkit-bis-516.cjs'));
  await page.evaluate(t => asbestKitOeffnen(t, 'x.json'), datei());
  await page.click('#lk-ak-ok');
  assert.ok(!(await page.evaluate(() => document.getElementById('lk-dlg-asbestkit').open)));
  const stand = () => page.evaluate(() => ({
    proben: asbestProben.map(p => ({ nr: p._nr, datum: p.datum, z1: p.z1, z2: p.z2, z3: p.z3, z4: p.z4, zustand: p.zustand, matrix: p.matrix, notiz: p.notiz, ak: p.asbestKit, aus: p.mischAus, sto: !!p.storniert })),
    fp: feldprotokolle.map(r => ({ typ: r.typ, id: r.formularId, kopf: r.kopf, mp: r.mp.map(m => m.w), ak: r.asbestKit })),
    etiketten: etikettAuswahl(asbestProben).map(p => p._nr), dups: pruefeAufDuplikate(asbestProben).size
  }));
  let st = await stand();
  assert.deepEqual(st.proben.map(p => [p.nr, p.z3]), [[1, 'Wandputz'], [2, 'Wandputz'], [3, 'Wandputz'], [4, 'Mischprobe aus Proben 1–3'],
    [5, 'Floor-Flex-Platten'], [6, 'Floor-Flex-Platten'], [7, 'Floor-Flex-Platten'], [8, 'Floor-Flex-Platten'], [9, 'Mischprobe aus Proben 5–8'],
    [10, 'Floor-Flex-Platten'], [11, 'Floor-Flex-Platten'], [12, 'Floor-Flex-Platten'], [13, 'Mischprobe aus Proben 10–12']]);
  assert.equal(st.proben[0].datum, '2026-12-08'); assert.equal(st.proben[0].z1, '26.0999'); assert.equal(st.proben[0].z2, 'EG Flur');
  assert.equal(st.proben[3].z2, 'EG Flur'); assert.equal(st.proben[3].z4, 'fest gebunden'); assert.equal(st.proben[3].zustand, 'brandbeaufschlagt');
  // Parameter nur an der Mischprobe, Einzelproben zurückgestellt; Etikett nur für Einzelproben; keine DUP-Hinweise
  assert.match(st.proben[0].notiz, /^Rückstellung/); assert.match(st.proben[3].notiz, /VDI 3866-5/); assert.equal(st.proben[4].matrix, 'Fußbodenplatten (Flexplatten)');
  assert.deepEqual(st.etiketten, [1, 2, 3, 5, 6, 7, 8, 10, 11, 12]); assert.equal(st.dups, 0);
  assert.deepEqual([st.proben[12].ak.datei, st.proben[12].ak.einheit, st.proben[12].ak.mp, st.proben[12].ak.von, st.proben[12].ak.rolle], ['ak-test-1', 2, 2, 2, 'mp']);
  assert.deepEqual([st.proben[10].ak.rolle, st.proben[10].ak.epNr, st.proben[10].ak.epVon], ['ep', 2, 3]);
  assert.equal(st.fp.length, 1); assert.equal(st.fp[0].typ, 'asbestmat'); assert.equal(st.fp[0].id, '26.0999-AM-01');
  assert.equal(st.fp[0].kopf.objekt, 'Musterstraße 1'); assert.deepEqual(st.fp[0].kopf.schutz, ['FFP3', 'Handschuhe']); assert.equal(st.fp[0].kopf.versiegelt, true);
  assert.deepEqual(st.fp[0].kopf.verpackung, ['PE-Beutel, doppelt', 'Einzelproben einzeln verpackt']);   // 5.10.1: Häkchen im Feldbogen
  // Feldprotokoll: eine Zeile je Mischprobe, Proben-Nr. „Einzelproben → Mischprobe“
  assert.deepEqual(st.fp[0].mp.map(w => [w.probenNr, w.bauteil]), [['1–3 → 4', 'Wandputz'], ['5–8 → 9', 'Floor-Flex-Platten'], ['10–12 → 13', 'Floor-Flex-Platten']]);
  assert.equal(st.fp[0].mp[0].raum, 'EG Flur'); assert.equal(st.fp[0].mp[0].foto, '12'); assert.deepEqual(st.fp[0].mp[0].zustand, ['brandbeaufschlagt']);
  assert.match(st.fp[0].mp[0].anmerkung, /Einzelproben 1–3 einzeln verpackt, Mischprobe 4 bildet das Labor/);
  assert.match(st.fp[0].mp[1].anmerkung, /unter Teppich/);

  // ohne feste Nummern: zweite Übernahme mit weniger Mischproben entfernt die überzähligen, die erste stellt sie wieder her
  const d1 = JSON.parse(datei()); d1.einheiten[1].mischproben = 1; d1.einheiten[1].einzelproben = 4; d1.einheiten[1].jeMischprobe = [4];
  await page.evaluate(t => asbestKitOeffnen(t, 'x.json'), JSON.stringify(d1)); await page.click('#lk-ak-ok');
  assert.match(await page.textContent('#flash'), /4 entfernt/);
  assert.equal(await page.evaluate(() => asbestProben.length), 9);
  await page.evaluate(t => asbestKitOeffnen(t, 'x.json'), datei()); await page.click('#lk-ak-ok');
  assert.equal(await page.evaluate(() => asbestProben.length), 13);
  assert.equal(await page.evaluate(() => asbestProben[12].z3), 'Mischprobe aus Proben 10–12');
  // Kopie (Duplizieren) ohne asbestKit und ohne Mischproben-Bezug
  assert.equal(await page.evaluate(() => 'asbestKit' in ohneNrStatus(asbestProben[0])), false);
  assert.equal(await page.evaluate(() => 'mischAus' in ohneNrStatus(asbestProben[3])), false);

  // Word-Protokoll
  const rtf = await page.evaluate(() => asbestKitProtokollDateien(aktiv(asbestProben)));
  assert.equal(rtf.length, 1); assert.match(rtf[0].name, /^26\.0999_Probenahmeprotokoll_Asbest_26\.0999-AM-01_\d{1,2}-\d{1,2}-\d{4}\.rtf$/);
  assert.match(rtf[0].content, /Probenahmeprotokoll Asbest/); assert.match(rtf[0].content, /26\.0999-AM-01/); assert.match(rtf[0].content, /Gleiches Material auch in: OG Flur/); assert.match(rtf[0].content, /Einzelproben einzeln verpackt/);
  assert.match(rtf[0].content, /Mischprobe aus P1\\u8211\?3 \\u183\? wird untersucht/); assert.match(rtf[0].content, /Einzelprobe 2\/3 zu MP 2\/2 \\u183\? zur\\u252\?ckgestellt/);
  assert.equal((rtf[0].content.match(/\\row/g) || []).length > 12, true);
  assert.equal(await page.evaluate(() => asbestKitProtokollDateien([]).length), 0);   // keine dieser Proben geht hinaus → kein Protokoll
  // Codex #88: Mischprobe weg → ihre Einzelproben werden im Word-Protokoll nicht mehr „zurückgestellt“
  const rtf2 = await page.evaluate(() => { const m = asbestProben[12], aus = m.mischAus; delete m.mischAus; renummerieren(); const t = asbestKitProtokollDateien(aktiv(asbestProben))[0].content; m.mischAus = aus; renummerieren(); return t; });
  assert.match(rtf2, /Einzelprobe 2\/3 \\u183\? wird einzeln untersucht/); assert.match(rtf2, /Einzelprobe 2\/4 zu MP 1\/2 \\u183\? zur\\u252\?ckgestellt/);

  // P1–P4 (Wandputz) fest (Etiketten gedruckt); zweite Übernahme: Wandputz umbenannt, Floor-Flex nur noch 1 Mischprobe aus 2, neue Einheit 3
  await page.evaluate(() => { const am = new Date().toISOString(); asbestProben.slice(0, 4).forEach(p => { p.nrFest = { am, anlass: 'Etiketten' }; }); });
  const d2 = JSON.parse(datei()); d2.einheiten[0].bauteil = 'Wandputz neu'; Object.assign(d2.einheiten[1], { mischproben: 1, stufe: 98, einzelproben: 2, jeMischprobe: [2] });
  d2.einheiten.push({ id: 3, bauteil: 'Fensterkitt', raum: 'OG', bindung: 'unklar', zustand: [], foto: '', analog: '', bemerkung: '', stufe: 98, einzelproben: 2, mischproben: 1, entnommen: 0 });
  await page.evaluate(t => asbestKitOeffnen(t, 'x.json'), JSON.stringify(d2));
  assert.match(await page.textContent('#lk-ak-info'), /schon einmal übernommen \(13 Proben\)/);
  assert.equal(await page.$eval('#lk-ak-liste select[data-ak-einheit="3"]', s => s.value), 'Kitte');
  await page.click('#lk-ak-ok');
  st = await page.evaluate(() => ({ p: aktiv(asbestProben).map(p => [p._nr, p.z3]), sto: asbestProben.filter(istStorniert).map(p => p._nr), fp: feldprotokolle.length, fpId: feldprotokolle[0].formularId, mp: feldprotokolle[0].mp.map(m => m.w.probenNr), flash: document.getElementById('flash').textContent }));
  // fest: P1–P4 bleiben; Floor-Flex: P5, P6 und Mischprobe P9 aktualisiert, der Rest storniert wie beim Löschen (Nummer bleibt vergeben, 5.1.0);
  // Fensterkitt neu mit P14–P16 (höchste vergebene + 1, nie eine alte)
  assert.deepEqual(st.p, [[1, 'Wandputz'], [2, 'Wandputz'], [3, 'Wandputz'], [4, 'Mischprobe aus Proben 1–3'], [5, 'Floor-Flex-Platten'], [6, 'Floor-Flex-Platten'],
    [9, 'Mischprobe aus Proben 5, 6'], [14, 'Fensterkitt'], [15, 'Fensterkitt'], [16, 'Mischprobe aus Proben 14, 15']]);
  assert.deepEqual(st.sto, [7, 8, 10, 11, 12, 13]);
  assert.equal(st.fp, 1); assert.equal(st.fpId, '26.0999-AM-01'); assert.deepEqual(st.mp, ['1–3 → 4', '5, 6 → 9', '14, 15 → 16']);
  assert.match(st.flash, /3 neu/); assert.match(st.flash, /3 aktualisiert/); assert.match(st.flash, /6 storniert/); assert.match(st.flash, /4 mit Etikett unverändert/);

  // Codex #88: nur die Einzelproben P5, P6 haben Etikett; neue Übernahme mit anderer Matrix → Mischprobe P9 behält die Matrix ihrer festen Einzelproben
  st = await page.evaluate(d => {
    const fx = aktiv(asbestProben).filter(p => p._nr === 5 || p._nr === 6), am = new Date().toISOString();
    fx.forEach(p => { p.nrFest = { am, anlass: 'Etiketten' }; });
    const r = asbestKitUebernehmen(d, { 2: 'Putze / Spachtelmassen' }), m = aktiv(asbestProben).find(p => p._nr === 9);
    const out = { n: r.matrixFest, mx: [...fx, m].map(p => p.matrix), notiz: m.notiz, par: asbestParameter(fx[0].matrix) };
    fx.forEach(p => { delete p.nrFest; }); renummerieren(); return out;
  }, d2);
  assert.equal(st.n, 1); assert.deepEqual(st.mx, Array(3).fill('Fußbodenplatten (Flexplatten)')); assert.equal(st.notiz, st.par);

  // falsches Format zeigt den Fehler im Dialog, nichts geändert
  await page.evaluate(() => asbestKitOeffnen('kein json', 'x.json'));
  assert.ok(await page.isDisabled('#lk-ak-ok')); assert.match(await page.textContent('#lk-ak-fehler'), /kein gültiges JSON/);
  await page.locator('#lk-dlg-asbestkit [data-zu]').click();
  assert.equal(await page.evaluate(() => aktiv(asbestProben).length), 10);

  // mehr als 40 Mischproben: Fehler im Dialog, vorher nichts geändert (Feldprotokoll fasst höchstens 40 Zeilen, eine je Mischprobe)
  const vorher = await page.evaluate(() => JSON.stringify([asbestProben, feldprotokolle]));
  const d3 = JSON.parse(datei()); d3.id = 'ak-test-gross'; d3.einheiten = [{ id: 1, bauteil: 'Wandputz', raum: 'EG', bindung: '', zustand: [], foto: '', analog: '', bemerkung: '', stufe: 20, einzelproben: 205, mischproben: 41, entnommen: 0 }];
  await page.evaluate(t => asbestKitOeffnen(t, 'x.json'), JSON.stringify(d3)); await page.click('#lk-ak-ok');
  assert.match(await page.textContent('#lk-ak-fehler'), /Die Datei ergibt 41 untersuchte Proben.*höchstens 40.*Laborproben zusammenstellen/);
  assert.equal(await page.evaluate(() => JSON.stringify([asbestProben, feldprotokolle])), vorher);
  await page.locator('#lk-dlg-asbestkit [data-zu]').click();

  // Codex #88: Übernahme vor 5.11.0 (je Mischprobe eine Probe, ohne mischAus) mit fester Nummer → wird zur Mischprobe, Nummer und Text bleiben
  st = await page.evaluate(t => {
    const am = new Date().toISOString(), alt = { id: asbestNextId++, datum: '2026-12-08', z1: '26.0999', z2: 'KG', z3: 'Kleber alt', z4: '', zustand: '', matrix: 'Bituminöse Proben / Kleber', cm2: '', notiz: asbestParameter('Bituminöse Proben / Kleber'),
      asbestKit: { datei: 'ak-alt', einheit: 1, mp: 1, von: 1, stufe: 98, ep: 2, foto: '', analog: '', bem: '' }, nrFest: { am, anlass: 'Etiketten' } };
    asbestProben.push(alt); renummerieren();
    const d = JSON.parse(t); d.id = 'ak-alt'; d.einheiten = [{ id: 1, bauteil: 'Kleber', raum: 'KG', bindung: '', zustand: [], foto: '', analog: '', bemerkung: '', stufe: 98, einzelproben: 2, mischproben: 1, entnommen: 2, jeMischprobe: [2] }];
    const r = asbestKitUebernehmen(d, { 1: 'Putze / Spachtelmassen' });   // anderer Matrix-Vorschlag: die feste Mischprobe gibt ihre weiter (Codex #88)
    const ep = asbestProben.filter(p => p.asbestKit && p.asbestKit.datei === 'ak-alt' && p.asbestKit.rolle === 'ep');
    return { aus: alt.mischAus && alt.mischAus.length, z3: alt.z3, nr: alt._nr, ep: ep.map(p => p.notiz.slice(0, 12)), etikett: etikettAuswahl(asbestProben).includes(alt), mx: [alt, ...ep].map(p => p.matrix.slice(0, 10)), n: r.matrixFest };
  }, datei());
  assert.deepEqual(st, { aus: 2, z3: 'Kleber alt', nr: 17, ep: ['Rückstellung', 'Rückstellung'], etikett: false, mx: Array(3).fill('Bituminöse'), n: 1 });
  // Codex #88: Duplikat-Ausnahme nur für Asbestproben (PAK-Proben haben eigene ids)
  assert.equal(await page.evaluate(() => { const a = proben; proben = [{ id: asbestProben[0].id, datum: '2026-12-08', z1: '1', z2: 'A', z3: '', z4: '', matrix: 'Bohrmehl' }, { id: asbestProben[1].id, datum: '2026-12-08', z1: '1', z2: 'A', z3: '', z4: '', matrix: 'Bohrmehl' }]; const n = pruefeAufDuplikate(proben).size; proben = a; return n; }), 2);
  await page.evaluate(() => { asbestProben = asbestProben.filter(p => !(p.asbestKit && p.asbestKit.datei === 'ak-alt')); feldprotokolle = feldprotokolle.filter(r => !(r.asbestKit && r.asbestKit.datei === 'ak-alt')); renummerieren(); renderAsbestTable(); });

  // Mischprobe von Hand – 5.18.0 „Laborproben zusammenstellen“ (vorher „+ Mischprobe“ aus den Einzelproben seit der letzten Mischprobe).
  // Hier, was die Mischprobe im Bestand betrifft; die Häkchen selbst prüft laborproben-haekchen-browser.cjs.
  await page.evaluate(() => window.lkArtWaehlen && window.lkArtWaehlen('asbest'));
  assert.equal(await page.locator('#tab-asbest .lk-artknoepfe button', { hasText: '+ Mischprobe' }).count(), 0);
  assert.equal(await page.evaluate(() => typeof addAsbestMischprobe), 'undefined');
  const plusMp = n => page.evaluate(n => asbestLpZuweisen(null, n ? asbestProben.filter(p => !istStorniert(p) && !istAsbestMischprobe(p)).slice(-n).map(p => p.id) : []), n);
  assert.equal(await plusMp(0), 'Erst Proben ankreuzen.');
  await page.evaluate(() => { for (let i = 0; i < 3; i++) { addAsbest(); const p = asbestProben[asbestProben.length - 1]; p.z2 = 'DG'; p.z3 = 'Deckenputz'; p.matrix = 'Putze / Spachtelmassen'; autoFillAsbestNachweisgrenze(asbestProben.length - 1, p.matrix); } renderAsbestTable(); });
  assert.equal(await page.evaluate(() => pruefeAufDuplikate(asbestProben).size), 3);   // vor der Mischprobe: gleiche Proben fallen auf
  assert.equal(await plusMp(3), '');
  st = await page.evaluate(() => ({ p: asbestProben.slice(-4).map(p => [p._nr, p.z2, p.z3, p.notiz]), et: etikettAuswahl(asbestProben).map(p => p._nr).slice(-3), dups: pruefeAufDuplikate(asbestProben).size }));
  assert.deepEqual(st.p.map(x => x.slice(0, 3)), [[17, 'DG', 'Deckenputz'], [18, 'DG', 'Deckenputz'], [19, 'DG', 'Deckenputz'], [20, 'DG', 'Mischprobe aus Proben 17–19']]);
  assert.match(st.p[0][3], /^Rückstellung/); assert.match(st.p[3][3], /VDI 3866-5/); assert.deepEqual(st.et, [17, 18, 19]); assert.equal(st.dups, 0);
  assert.match(await page.textContent('#flash'), /Probe 20 „Mischprobe aus Proben 17–19“ am Ende der Tabelle angelegt/);
  // Codex #88: Matrix einer Einzelprobe ändern → gilt für die ganze Mischprobe; zurück auf Putz → wieder wie vorher
  st = await page.evaluate(() => {
    const setze = (i, m) => { const alt = asbestProben[i].matrix; setAsbestVal(i, 'matrix', m); autoFillAsbestNachweisgrenze(i, m, alt); };
    const n = asbestProben.length, FZ = 'Faserzementprodukte (z.B. Eternit)';
    setze(n - 3, FZ); const fl = document.getElementById('flash').textContent;
    const a = asbestProben.slice(-4).map(p => [p.matrix, p.notiz]), parFZ = asbestParameter(FZ);
    setze(n - 1, 'Putze / Spachtelmassen');   // an der Mischprobe zurück
    const b = asbestProben.slice(-4).map(p => [p.matrix, p.notiz]);
    return { fl, a, parFZ, b, par: asbestParameter('Putze / Spachtelmassen'), mitEt: auswahlMitEtikett(asbestProben).slice(-3).map(p => p._nr) };
  });
  assert.match(st.fl, /gilt für die ganze Mischprobe 20 aus Proben 17–19/);
  assert.deepEqual(st.a.map(x => x[0]), Array(4).fill('Faserzementprodukte (z.B. Eternit)'));
  assert.deepEqual(st.a.slice(0, 3).map(x => /^Rückstellung/.test(x[1])), [true, true, true]); assert.equal(st.a[3][1], st.parFZ);
  assert.deepEqual(st.b.map(x => x[0]), Array(4).fill('Putze / Spachtelmassen')); assert.equal(st.b[3][1], st.par);
  assert.deepEqual(st.b.slice(0, 3).map(x => /^Rückstellung/.test(x[1])), [true, true, true]);
  assert.deepEqual(st.mitEt, [17, 18, 19]);   // „fest“/„gedruckt“ nach dem Etikettendruck: ohne Mischprobe (Codex #88)
  // Mischprobe storniert (im Projekt sind Nummern fest) → Einzelproben bekommen wieder den Parameter
  await page.evaluate(() => { probeStornieren(asbestProben[asbestProben.length - 1], { grund: 'Test' }); renderAsbestTable(); });
  assert.deepEqual(await page.evaluate(() => asbestProben.slice(-4, -1).map(p => /VDI 3866-5/.test(p.notiz))), [true, true, true]);   // die drei Einzelproben (Codex #88)
  await page.evaluate(() => { for (let i = 0; i < 3; i++) addAsbest(); });
  // mehr als 5 Einzelproben: erlaubt, nur Hinweis (Wahl Dr. S 16.12.2026)
  assert.equal(await plusMp(6), ''); assert.match(await page.textContent('#flash'), /Mischprobe aus Proben 17–19, 21–23“ am Ende der Tabelle angelegt .* mehr als 5 Einzelproben, üblich sind höchstens 5/);
  // Codex #88: verschiedene Matrix → keine Mischprobe; leere Einzelproben bekommen die Rückstellung, die Matrix kommt später
  st = await page.evaluate(() => {
    asbestProben.splice(-11, 11); renummerieren(); const n0 = asbestProben.length;   // P17–20, die 6 freien und ihre Mischprobe weg
    addAsbest(); addAsbest(); const [x, y] = asbestProben.slice(-2); x.matrix = 'Putze / Spachtelmassen'; y.matrix = 'Faserzementprodukte (z.B. Eternit)';
    const f1 = asbestLpZuweisen(null, [x.id, y.id]), n1 = asbestProben.length;
    asbestProben.splice(-2, 2); addAsbest(); addAsbest(); asbestLpZuweisen(null, asbestProben.slice(-2).map(p => p.id)); renummerieren();
    const e = asbestProben.slice(-3);
    return { f1, mp: n1 - n0, notiz: e.slice(0, 2).map(p => p.notiz.slice(0, 12)), mpNotiz: e[2].notiz };
  });
  assert.match(st.f1, /^Eine Laborprobe nur aus gleicher Matrix \(.*\)\.$/); assert.equal(st.mp, 2);
  assert.deepEqual(st.notiz, ['Rückstellung', 'Rückstellung']); assert.equal(st.mpNotiz, '');
  // Codex #88: alle Einzelproben einer Mischprobe storniert → die Mischprobe geht mit (im Projekt sind Nummern fest)
  st = await page.evaluate(() => {
    const e = asbestProben.slice(-3); e.slice(0, 2).forEach(p => probeStornieren(p, { grund: 'Test' })); renummerieren();
    return { mp: istStorniert(e[2]), grund: e[2].storniert && e[2].storniert.grund };
  });
  assert.deepEqual(st, { mp: true, grund: 'keine Einzelproben mehr' });
  // ohne feste Nummern: die leere Mischprobe wird entfernt und neu nummeriert
  st = await page.evaluate(() => {
    const sicher = asbestProben; asbestProben = []; addAsbest(); addAsbest(); addAsbest();
    asbestProben.forEach(p => { p.matrix = 'Putze / Spachtelmassen'; }); asbestLpZuweisen(null, asbestProben.map(p => p.id));
    const vor = asbestProben.map(p => p._nr), keinFest = !festeNummernVorhanden();
    asbestProben.splice(0, 3); addAsbest(); renummerieren();
    const nach = asbestProben.map(p => [p._nr, istAsbestMischprobe(p)]); asbestProben = sicher; renummerieren(); return { vor, keinFest, nach };
  });
  assert.equal(st.keinFest, true); assert.deepEqual(st.vor, [1, 2, 3, 4]); assert.deepEqual(st.nach, [[1, false]]);

  // Knopf in der Asbest-Leiste
  assert.equal(await page.locator('#tab-asbest .lk-artknoepfe button', { hasText: 'Aus AsbestKit' }).count(), 1);
  assert.deepEqual(errors, []);
  await browser.close(); server.close();
  console.log(`asbestkit-uebernahme-browser (${name}): OK`);
})().catch(e => { console.error(e); process.exit(1); });
