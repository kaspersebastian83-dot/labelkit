// LabelKit 5.16.0 – Laborproben von Hand aus AsbestKit (ab 1.23.0): Zusatzfeld laborproben:[{nr, aus:[{einheit, ep}]}] in Fassung 1.
// AsbestKit fasst ganze Einheiten zusammen: deren Einzelproben an ihrer Stelle, je Laborprobe eine Mischprobe am Ende der Tabelle.
// Einzelproben einer nur teilweise zugeordneten Einheit werden einzeln untersucht. 5.17.0: Einheiten ohne Laborprobe bilden keine
// Mischprobe mehr von selbst (asbestkit-eine-probe-browser.cjs). Ab „Bestand 5.16.0“ prüft dieser Test weiter, was mit Projekten aus
// 5.16.0 geschieht, in denen neben den Laborproben noch Mischproben je Einheit stehen (asbestkit-bis-516.cjs).
// node tests/asbestkit-laborproben-browser.cjs [chromium]   (nur erfundene Werte – das Repo ist öffentlich)
'use strict';
const assert = require('node:assert/strict'), fs = require('node:fs'), http = require('node:http'), path = require('node:path');
const playwright = require('./tempo.cjs');
const name = process.argv[2] || 'chromium';
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const E = (id, bauteil, raum, matrix, o = {}) => Object.assign({ id, bauteil, raum, bindung: 'fest gebunden', zustand: ['intakt'], foto: '', analog: '', bemerkung: '',
  stufe: 98, einzelproben: 2, mischproben: 1, entnommen: 2, jeMischprobe: [2], matrix }, o);
const PUTZ = 'Putze / Spachtelmassen', KLEBER = 'Bituminöse Proben / Kleber';
const datei = (o = {}) => JSON.stringify(Object.assign({
  format: 'asbestkit-probenahme', fassung: 1, id: 'ak-lp-1', erstellt: '2026-12-16T09:00:00.000Z', app: 'AsbestKit 1.23.0',
  kopf: { projektNr: '99.9005', objekt: 'Musterweg 5', datum: '16.12.2026', auftraggeber: '', probenehmer: 'Abc', labor: 'Testlabor', anlass: [], anlassSonstiges: '',
    baujahr: '', baujahrUnbekannt: false, schutz: [], entnahme: [], entnahmeSonstiges: '', verpackung: ['Einzelproben einzeln verpackt'], versiegelt: false, lage: [] },
  einheiten: [E(1, 'Wandputz', 'EG Flur', PUTZ), E(2, 'Wandputz', 'EG Küche', PUTZ), E(3, 'Fliesenkleber', '1. OG Bad', KLEBER, { stufe: 50, einzelproben: 8, mischproben: 2, entnommen: 8, jeMischprobe: [4, 4] }),
    E(4, 'Fensterkitt', 'OG', 'Kitte', { einzelproben: 3, entnommen: 3, jeMischprobe: [3] })],
  laborproben: [{ nr: 1, aus: [{ einheit: 1, ep: 1 }, { einheit: 1, ep: 2 }, { einheit: 2, ep: 1 }, { einheit: 2, ep: 2 }] }, { nr: 2, aus: [{ einheit: 4, ep: 1 }, { einheit: 4, ep: 2 }] }]
}, o));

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

    // Lesen: ungültige Bezüge fallen weg, doppelte zählen einmal, mehr als 5 erlaubt (Wahl Dr. S: nur Hinweis), ohne Feld null
    const pur = await page.evaluate(t => {
      const d = JSON.parse(t), lp = (x) => asbestKitLesen(JSON.stringify(Object.assign({}, d, { laborproben: x }))).lp;
      return {
        ok: asbestKitLesen(t).lp, ohne: lp(undefined), leer: lp([]),
        bereinigt: lp([{ aus: [{ einheit: 1, ep: 3 }, { einheit: 9, ep: 1 }, { einheit: 1, ep: 1 }] }, { aus: [{ einheit: 1, ep: 1 }] }, { aus: [{ einheit: '2', ep: '2' }] }]),
        viel: lp([{ aus: [1, 2, 3, 4, 5, 6].map(n => ({ einheit: 3, ep: n })) }])
      };
    }, datei());
    assert.deepEqual(pur.ok.map(l => [l.nr, l.aus.map(a => a.einheit + '.' + a.ep)]), [[1, ['1.1', '1.2', '2.1', '2.2']], [2, ['4.1', '4.2']]]);
    assert.equal(pur.ohne, null); assert.equal(pur.leer, null);
    assert.deepEqual(pur.bereinigt.map(l => [l.nr, l.aus.map(a => a.einheit + '.' + a.ep)]), [[1, ['1.1']], [2, ['2.2']]]);
    assert.equal(pur.viel[0].aus.length, 6);

    // Dialog
    await page.evaluate(() => { document.getElementById('proj-nr').value = '99.9005'; });
    await page.evaluate(t => asbestKitOeffnen(t, 'x.json'), datei());
    const info = await page.textContent('#lk-ak-info');
    // 5.17.0: Fliesenkleber (ohne Laborprobe) sind acht Proben für sich, Fensterkitt 3/3 ebenso – Mischproben nur für die zwei Laborproben
    assert.match(info, /4 Einheiten → 9 Proben ohne Laborprobe, 6 Einzelproben, 2 Laborproben \(in AsbestKit zusammengestellt\) und ein Feldprotokoll/);
    assert.match(await page.textContent('#lk-ak-wie'), /Je Laborprobe steht am Ende der Tabelle .* Proben ohne Laborprobe werden einzeln untersucht\./);
    assert.deepEqual(await page.$$eval('#lk-ak-liste tbody tr td:nth-child(2)', t => t.map(x => x.textContent)),
      ['2 EP → LP 198 %', '2 EP → LP 198 %', '8 Proben einzeln50 %', '3 EP → LP 2 · 1 einzeln98 %']);
    // Bestand 5.16.0: ab hier mit der alten Bildung für Einheiten ohne Laborprobe (je Beutel eine Mischprobe), siehe asbestkit-bis-516.cjs
    await page.locator('#lk-dlg-asbestkit [data-zu]').click();
    await page.evaluate(require('./asbestkit-bis-516.cjs'));
    await page.evaluate(t => asbestKitOeffnen(t, 'x.json'), datei());
    await page.click('#lk-ak-ok');
    assert.ok(!(await page.evaluate(() => document.getElementById('lk-dlg-asbestkit').open)));
    const stand = () => page.evaluate(() => ({
      p: aktiv(asbestProben).map(p => ({ nr: p._nr, z2: p.z2, z3: p.z3, matrix: p.matrix, notiz: p.notiz, aus: (p.mischAus || []).map(id => asbestProben.find(q => q.id === id)._nr), ak: p.asbestKit })),
      fp: feldprotokolle.map(r => r.mp.map(m => m.w)), etiketten: etikettAuswahl(asbestProben).map(p => p._nr)
    }));
    let st = await stand();
    // Einheiten der Laborproben: Einzelproben an ihrer Stelle; Fliesenkleber (ohne Laborprobe) wie bisher; Laborproben 18, 19 am Ende
    const FK = n => [n, 'Fliesenkleber'];
    assert.deepEqual(st.p.map(p => [p.nr, p.z3]), [[1, 'Wandputz'], [2, 'Wandputz'], [3, 'Wandputz'], [4, 'Wandputz'], FK(5), FK(6), FK(7), FK(8), [9, 'Mischprobe aus Proben 5–8'],
      FK(10), FK(11), FK(12), FK(13), [14, 'Mischprobe aus Proben 10–13'], [15, 'Fensterkitt'], [16, 'Fensterkitt'], [17, 'Fensterkitt'], [18, 'Mischprobe aus Proben 1–4'], [19, 'Mischprobe aus Proben 15, 16']]);
    assert.deepEqual(st.p[17].aus, [1, 2, 3, 4]); assert.deepEqual(st.p[18].aus, [15, 16]);
    assert.deepEqual(st.p.filter(p => /^Rückstellung/.test(p.notiz)).map(p => p.nr), [1, 2, 3, 4, 5, 6, 7, 8, 10, 11, 12, 13, 15, 16]);
    assert.match(st.p[16].notiz, /VDI 3866-5/);   // Fensterkitt 3/3 ohne Laborprobe: wird einzeln untersucht
    assert.match(st.p[17].notiz, /VDI 3866-5/); assert.equal(st.p[17].matrix, PUTZ); assert.equal(st.p[18].matrix, 'Kitte');
    assert.equal(st.p[17].z2, 'EG Flur, EG Küche'); assert.equal(st.p[18].z2, 'OG');
    assert.deepEqual([st.p[17].ak.einheit, st.p[17].ak.mp, st.p[17].ak.rolle, st.p[17].ak.lp, st.p[17].ak.bauteil, st.p[17].ak.einheiten], ['lp', 1, 'mp', 1, 'Wandputz', [1, 2]]);
    // Schlüssel wie bei der automatischen Übernahme (Einheit, Beutel, Nr. im Beutel)
    assert.deepEqual([st.p[1].ak.mp, st.p[1].ak.epNr, st.p[1].ak.epOrd, st.p[1].ak.lp], [1, 2, 2, 1]);
    assert.deepEqual([st.p[9].ak.einheit, st.p[9].ak.mp, st.p[9].ak.epNr, st.p[9].ak.vonHand], [3, 2, 1, undefined]);
    assert.equal(st.p[16].ak.einzeln, true);
    assert.deepEqual(st.etiketten, [1, 2, 3, 4, 5, 6, 7, 8, 10, 11, 12, 13, 15, 16, 17]);   // Etikett nur für Einzelproben
    // Feldprotokoll: eine Zeile je untersuchter Probe
    assert.deepEqual(st.fp[0].map(w => w.probenNr), ['5–8 → 9', '10–13 → 14', '17', '1–4 → 18', '15, 16 → 19']);
    assert.match(st.fp[0][2].anmerkung, /Einzelprobe 3\/3 der Einheit, ohne Laborprobe – wird einzeln untersucht/);
    assert.match(st.fp[0][3].anmerkung, /Einzelproben 1–4 einzeln verpackt, Mischprobe 18 bildet das Labor, in AsbestKit von Hand zusammengestellt/);
    assert.equal(st.fp[0][3].bauteil, 'Wandputz'); assert.equal(st.fp[0][3].raum, 'EG Flur, EG Küche');
    // Word-Protokoll
    const rtf = await page.evaluate(() => asbestKitProtokollDateien(aktiv(asbestProben))[0].content);
    assert.match(rtf, /von Hand zusammengestellt/); assert.match(rtf, /Einzelprobe 1\/3 \\u183\? zur\\u252\?ckgestellt/); assert.match(rtf, /Einzelprobe 3\/3 \\u183\? wird einzeln untersucht/);
    assert.match(rtf, /Einzelprobe 1\/4 zu MP 2\/2 \\u183\? zur\\u252\?ckgestellt/);

    // Zweite Übernahme derselben Datei ändert nichts an Nummern und Bezügen
    await page.evaluate(t => asbestKitOeffnen(t, 'x.json'), datei()); await page.click('#lk-ak-ok');
    const st2 = await stand();
    assert.deepEqual(st2.p.map(p => [p.nr, p.z3, p.aus.join()]), st.p.map(p => [p.nr, p.z3, p.aus.join()]));

    // Etiketten gedruckt (Einzelproben fest), dann ohne Zuordnung von Hand übernommen: Einzelproben bleiben dieselben, die Laborproben
    // gehen (ohne feste Nummer entfernt bzw. storniert), automatische Mischproben kommen dazu
    await page.evaluate(() => { const am = new Date().toISOString(); aktiv(asbestProben).filter(p => p.asbestKit && p.asbestKit.rolle === 'ep').forEach(p => { p.nrFest = { am, anlass: 'Etiketten' }; }); });
    const ohne = JSON.parse(datei()); delete ohne.laborproben;
    await page.evaluate(t => asbestKitOeffnen(t, 'x.json'), JSON.stringify(ohne)); await page.click('#lk-ak-ok');
    const st3 = await page.evaluate(() => ({ p: aktiv(asbestProben).map(p => [p._nr, p.z3]), dups: pruefeAufDuplikate(asbestProben).size }));
    const ep3 = st3.p.filter(p => !/^Mischprobe/.test(p[1])).map(p => p[0]), mp3 = st3.p.filter(p => /^Mischprobe/.test(p[1]));
    assert.deepEqual(ep3, [1, 2, 3, 4, 5, 6, 7, 8, 10, 11, 12, 13, 15, 16, 17], 'Einzelproben mit Etikett bleiben');
    assert.equal(mp3.length, 5); assert.ok(!mp3.some(p => p[0] === 18 || p[0] === 19), 'Laborproben von Hand storniert');
    assert.equal(st3.dups, 0);
    // Codex #93: Fensterkitt 3/3 (fest, war einzeln untersucht) steckt jetzt in der automatischen Mischprobe – keine eigene Zeile mehr
    const fp3 = await page.evaluate(() => feldprotokolle[0].mp.map(m => m.w.probenNr));
    assert.equal(fp3.length, 5); assert.ok(!fp3.includes('17'), 'feste Einzelprobe in Mischprobe ohne eigene Zeile');
    assert.match(await page.evaluate(() => asbestProben.find(p => p._nr === 17).notiz), /^Rückstellung/);

    // Codex #93: Zuordnung geändert, Einzelproben fest – Fensterkitt 1/3 jetzt allein (eigene Zeile, wird untersucht), 2/3 und 3/3 in Laborprobe 2
    await page.evaluate(() => { asbestProben = []; feldprotokolle = []; renummerieren(); });
    await page.evaluate(t => asbestKitOeffnen(t, 'x.json'), datei()); await page.click('#lk-ak-ok');
    await page.evaluate(() => { const am = new Date().toISOString(); aktiv(asbestProben).filter(p => p.asbestKit && p.asbestKit.rolle === 'ep').forEach(p => { p.nrFest = { am, anlass: 'Etiketten' }; }); });
    const tausch = JSON.parse(datei()); tausch.laborproben[1].aus = [{ einheit: 4, ep: 2 }, { einheit: 4, ep: 3 }];
    await page.evaluate(t => asbestKitOeffnen(t, 'x.json'), JSON.stringify(tausch)); await page.click('#lk-ak-ok');
    const st4 = await page.evaluate(() => ({ fp: feldprotokolle[0].mp.map(m => m.w.probenNr), p15: asbestProben.find(p => p._nr === 15), p16: asbestProben.find(p => p._nr === 16) }));
    assert.ok(st4.fp.includes('15') && !st4.fp.includes('16'), 'Zeilen nach der neuen Zuordnung: ' + st4.fp.join(' | '));
    assert.match(st4.p15.notiz, /VDI 3866-5/); assert.equal(st4.p15.asbestKit.einzeln, true); assert.equal(st4.p15.asbestKit.lp, undefined);
    assert.match(st4.p16.notiz, /^Rückstellung/); assert.equal(st4.p16.asbestKit.einzeln, undefined); assert.equal(st4.p16.asbestKit.lp, 2);

    // Codex #93: feste Einzelproben verschiedener Matrix in einer Laborprobe – auch wenn im Dialog dieselbe Matrix gewählt ist, nichts ändern
    await page.evaluate(() => { asbestProben = []; feldprotokolle = []; renummerieren(); });
    const auto = JSON.parse(datei()); delete auto.laborproben;
    await page.evaluate(t => asbestKitOeffnen(t, 'x.json'), JSON.stringify(auto)); await page.click('#lk-ak-ok');
    await page.evaluate(() => { const am = new Date().toISOString(); aktiv(asbestProben).filter(p => p.asbestKit && p.asbestKit.rolle === 'ep').forEach(p => { p.nrFest = { am, anlass: 'Etiketten' }; }); });
    const vorher = await page.evaluate(() => JSON.stringify(asbestProben));
    const gleich = JSON.parse(datei()); gleich.einheiten[2].matrix = PUTZ; gleich.laborproben = [{ nr: 1, aus: [{ einheit: 1, ep: 1 }, { einheit: 3, ep: 1 }] }];
    await page.evaluate(t => asbestKitOeffnen(t, 'x.json'), JSON.stringify(gleich)); await page.click('#lk-ak-ok');
    assert.match(await page.textContent('#lk-ak-fehler'), /Laborprobe 1 enthält Proben mit Etikett und verschiedener Matrix \(Putz \/ Spachtel, Bitumen \/ Kleber\)/);
    assert.equal(await page.evaluate(() => JSON.stringify(asbestProben)), vorher, 'nichts geändert');
    await page.locator('#lk-dlg-asbestkit [data-zu]').click();

    // Mehr als 5 Einzelproben in einer Laborprobe (Wahl Dr. S 16.12.2026): Hinweis im Dialog, Übernahme geht – z. B. zwei Einheiten mit je 4
    await page.evaluate(() => { asbestProben = []; feldprotokolle = []; renummerieren(); });
    const viel = JSON.parse(datei()); viel.einheiten = [E(1, 'Deckenputz', 'UG Hof', PUTZ, { stufe: 80, einzelproben: 4, entnommen: 4, jeMischprobe: [4] }), E(2, 'Deckenputz', 'UG Hof Mitte', PUTZ, { stufe: 80, einzelproben: 4, entnommen: 4, jeMischprobe: [4] })];
    viel.laborproben = [{ nr: 1, aus: [1, 2].flatMap(e => [1, 2, 3, 4].map(ep => ({ einheit: e, ep }))) }];
    await page.evaluate(t => asbestKitOeffnen(t, 'x.json'), JSON.stringify(viel));
    assert.match(await page.textContent('#lk-ak-lp-viel'), /Mehr als 5 Einzelproben in einer Mischprobe: Laborprobe 1 \(8\)/);
    await page.click('#lk-ak-ok');
    const st5 = await stand();
    assert.deepEqual(st5.p.map(p => [p.nr, p.z3]), [1, 2, 3, 4, 5, 6, 7, 8].map(n => [n, 'Deckenputz']).concat([[9, 'Mischprobe aus Proben 1–8']]));
    assert.deepEqual(st5.p[8].aus, [1, 2, 3, 4, 5, 6, 7, 8]); assert.deepEqual(st5.fp[0].map(w => w.probenNr), ['1–8 → 9']);
    assert.equal(await page.evaluate(() => pruefeAufDuplikate(asbestProben).size), 0);

    // Codex #93: 21 Einheiten je 2 Einzelproben, Etiketten gedruckt, dann nur noch Einheit 1 in der Datei – die 40 Einzelproben mit Etikett
    // stehen danach für sich (ihre Mischproben gehen): 41 Zeilen passen nicht ins Feldprotokoll → abgelehnt, bevor sich etwas ändert
    await page.evaluate(() => { asbestProben = []; feldprotokolle = []; renummerieren(); });
    const lang = JSON.parse(datei()); delete lang.laborproben; lang.einheiten = Array.from({ length: 21 }, (_, i) => E(i + 1, 'Wandputz', 'Raum ' + (i + 1), PUTZ));
    await page.evaluate(t => asbestKitOeffnen(t, 'x.json'), JSON.stringify(lang)); await page.click('#lk-ak-ok');
    assert.equal(await page.evaluate(() => aktiv(asbestProben).length), 63);
    await page.evaluate(() => { const am = new Date().toISOString(); aktiv(asbestProben).filter(p => p.asbestKit && p.asbestKit.rolle === 'ep').forEach(p => { p.nrFest = { am, anlass: 'Etiketten' }; }); });
    const davor = await page.evaluate(() => JSON.stringify([asbestProben, feldprotokolle]));
    lang.einheiten = lang.einheiten.slice(0, 1);
    await page.evaluate(t => asbestKitOeffnen(t, 'x.json'), JSON.stringify(lang)); await page.click('#lk-ak-ok');
    assert.match(await page.textContent('#lk-ak-fehler'), /Die Datei ergibt 41 untersuchte Proben \(Proben für sich und Laborproben\) – ein Feldprotokoll fasst höchstens 40/);
    assert.equal(await page.evaluate(() => JSON.stringify([asbestProben, feldprotokolle])), davor, 'nichts geändert');
    await page.locator('#lk-dlg-asbestkit [data-zu]').click();
    // mit 20 Einheiten (38 Einzelproben für sich + 1 Mischprobe = 39 Zeilen) geht es
    lang.einheiten = Array.from({ length: 20 }, (_, i) => E(i + 1, 'Wandputz', 'Raum ' + (i + 1), PUTZ));
    await page.evaluate(() => { asbestProben = []; feldprotokolle = []; renummerieren(); });
    await page.evaluate(t => asbestKitOeffnen(t, 'x.json'), JSON.stringify(lang)); await page.click('#lk-ak-ok');
    await page.evaluate(() => { const am = new Date().toISOString(); aktiv(asbestProben).filter(p => p.asbestKit && p.asbestKit.rolle === 'ep').forEach(p => { p.nrFest = { am, anlass: 'Etiketten' }; }); });
    lang.einheiten = lang.einheiten.slice(0, 1);
    await page.evaluate(t => asbestKitOeffnen(t, 'x.json'), JSON.stringify(lang)); await page.click('#lk-ak-ok');
    assert.equal(await page.evaluate(() => feldprotokolle[0].mp.length), 39);

    // Codex #93: Mischprobe mit fester Nummer bleibt, wie sie ist. Stellt die Datei danach anders zusammen (Laborprobe 1 = Einheit 2,
    // Laborprobe 2 = Einheit 1), stünde Einheit 1 in zwei Mischproben → abgelehnt, bevor sich etwas ändert
    const allesFest = () => page.evaluate(() => { const am = new Date().toISOString(); aktiv(asbestProben).forEach(p => { p.nrFest = { am, anlass: 'Laborübergabe' }; }); });
    await page.evaluate(() => { asbestProben = []; feldprotokolle = []; renummerieren(); });
    const um = JSON.parse(datei()); um.einheiten = um.einheiten.slice(0, 2); um.laborproben = [{ nr: 1, aus: [{ einheit: 1, ep: 1 }, { einheit: 1, ep: 2 }] }];
    await page.evaluate(t => asbestKitOeffnen(t, 'x.json'), JSON.stringify(um)); await page.click('#lk-ak-ok');
    await allesFest();
    const davor2 = await page.evaluate(() => JSON.stringify([asbestProben, feldprotokolle]));
    um.laborproben = [{ nr: 1, aus: [{ einheit: 2, ep: 1 }, { einheit: 2, ep: 2 }] }, { nr: 2, aus: [{ einheit: 1, ep: 1 }, { einheit: 1, ep: 2 }] }];
    await page.evaluate(t => asbestKitOeffnen(t, 'x.json'), JSON.stringify(um)); await page.click('#lk-ak-ok');
    assert.match(await page.textContent('#lk-ak-fehler'), /Laborprobe 2 enthält Proben, die schon zur Mischprobe \S+ mit fester Nummer gehören/);
    assert.equal(await page.evaluate(() => JSON.stringify([asbestProben, feldprotokolle])), davor2, 'nichts geändert');
    await page.locator('#lk-dlg-asbestkit [data-zu]').click();
    // ebenso ohne Laborproben in der Datei: die Mischprobe je Einheit enthielte dieselben Proben wie die feste Laborprobe
    delete um.laborproben;
    await page.evaluate(t => asbestKitOeffnen(t, 'x.json'), JSON.stringify(um)); await page.click('#lk-ak-ok');
    assert.match(await page.textContent('#lk-ak-fehler'), /Die Mischprobe zu „Wandputz“ enthält Proben, die schon zur Mischprobe \S+ mit fester Nummer gehören/);
    assert.equal(await page.evaluate(() => JSON.stringify([asbestProben, feldprotokolle])), davor2, 'nichts geändert');
    await page.locator('#lk-dlg-asbestkit [data-zu]').click();
    // dieselbe Zuordnung noch einmal, dazu eine neue Einheit 5 als Laborprobe 2, geht: keine Probe doppelt
    um.einheiten.push(E(5, 'Deckenputz', 'OG Flur', PUTZ));
    um.laborproben = [{ nr: 1, aus: [{ einheit: 1, ep: 1 }, { einheit: 1, ep: 2 }] }, { nr: 2, aus: [{ einheit: 5, ep: 1 }, { einheit: 5, ep: 2 }] }];
    await page.evaluate(t => asbestKitOeffnen(t, 'x.json'), JSON.stringify(um)); await page.click('#lk-ak-ok');
    assert.ok(!(await page.evaluate(() => document.getElementById('lk-dlg-asbestkit').open)));
    assert.equal(await page.evaluate(() => { const ids = aktiv(asbestProben).filter(istAsbestMischprobe).flatMap(m => m.mischAus); return ids.length - new Set(ids).size; }), 0);
    assert.equal(await page.evaluate(() => feldprotokolle[0].mp.length), 3);

    // Codex #93: Die feste Laborprobe 1 nimmt nichts mehr auf. Ordnet die Datei ihr danach 42 neue Einzelproben zu (Einheit 1 ist raus),
    // stehen die für sich: 43 Zeilen → abgelehnt, bevor sich etwas ändert. Mit 38 neuen (39 Zeilen) geht es, sie werden einzeln untersucht.
    await page.evaluate(() => { asbestProben = []; feldprotokolle = []; renummerieren(); });
    const voll = JSON.parse(datei()); voll.einheiten = [E(1, 'Wandputz', 'Raum 1', PUTZ)]; voll.laborproben = [{ nr: 1, aus: [{ einheit: 1, ep: 1 }, { einheit: 1, ep: 2 }] }];
    await page.evaluate(t => asbestKitOeffnen(t, 'x.json'), JSON.stringify(voll)); await page.click('#lk-ak-ok');
    await allesFest();
    const davor3 = await page.evaluate(() => JSON.stringify([asbestProben, feldprotokolle]));
    const zu = n => { voll.einheiten = Array.from({ length: n }, (_, i) => E(i + 2, 'Wandputz', 'Raum ' + (i + 2), PUTZ));
      voll.laborproben = [{ nr: 1, aus: voll.einheiten.flatMap(e => [1, 2].map(ep => ({ einheit: e.id, ep }))) }]; return JSON.stringify(voll); };
    await page.evaluate(t => asbestKitOeffnen(t, 'x.json'), zu(21)); await page.click('#lk-ak-ok');
    assert.match(await page.textContent('#lk-ak-fehler'), /Die Datei ergibt 43 untersuchte Proben \(Proben für sich und Laborproben\) – ein Feldprotokoll fasst höchstens 40/);
    assert.equal(await page.evaluate(() => JSON.stringify([asbestProben, feldprotokolle])), davor3, 'nichts geändert');
    await page.locator('#lk-dlg-asbestkit [data-zu]').click();
    await page.evaluate(t => asbestKitOeffnen(t, 'x.json'), zu(19)); await page.click('#lk-ak-ok');
    assert.ok(!(await page.evaluate(() => document.getElementById('lk-dlg-asbestkit').open)));
    assert.equal(await page.evaluate(() => feldprotokolle[0].mp.length), 39);
    assert.equal(await page.evaluate(() => aktiv(asbestProben).filter(p => p.asbestKit.rolle === 'ep' && !p.nrFest && (p.notiz === ASBEST_RUECKSTELLUNG || !p.asbestKit.einzeln)).length), 0, 'neue Einzelproben ohne Mischprobe werden einzeln untersucht');

    // Codex #93: Fotos, „gleiches Material auch in“ und Bemerkungen der Einheiten stehen an der Laborprobe (nur sie hat eine Zeile im Feldprotokoll)
    await page.evaluate(() => { asbestProben = []; feldprotokolle = []; renummerieren(); });
    const mitFoto = JSON.parse(datei());
    mitFoto.einheiten = [E(1, 'Wandputz', 'EG Flur', PUTZ, { foto: '12', analog: 'Keller', bemerkung: 'rissig' }), E(2, 'Wandputz', 'EG Küche', PUTZ, { foto: '14, 15', bemerkung: 'feucht' })];
    mitFoto.laborproben = [{ nr: 1, aus: [1, 2].flatMap(e => [1, 2].map(ep => ({ einheit: e, ep }))) }];
    await page.evaluate(t => asbestKitOeffnen(t, 'x.json'), JSON.stringify(mitFoto)); await page.click('#lk-ak-ok');
    const w1 = await page.evaluate(() => feldprotokolle[0].mp.map(m => m.w));
    assert.equal(w1.length, 1); assert.equal(w1[0].foto, '12, 14, 15'); assert.equal(w1[0].analog, 'Keller');
    assert.match(w1[0].anmerkung, /EG Flur: rissig; EG Küche: feucht/);
    mitFoto.einheiten[1].bemerkung = 'rissig';   // dieselbe Bemerkung steht einmal, ohne Raum davor
    await page.evaluate(t => asbestKitOeffnen(t, 'x.json'), JSON.stringify(mitFoto)); await page.click('#lk-ak-ok');
    const w2 = await page.evaluate(() => feldprotokolle[0].mp.map(m => m.w));
    assert.ok(/ · rissig$/.test(w2[0].anmerkung) && !/EG Flur:/.test(w2[0].anmerkung), w2[0].anmerkung);

    // Matrix-Prüfung: Laborprobe aus Einheiten mit verschiedener Matrix wird nicht übernommen
    await page.evaluate(() => { asbestProben = []; feldprotokolle = []; renummerieren(); });
    const bunt = JSON.parse(datei()); bunt.laborproben = [{ nr: 1, aus: [{ einheit: 1, ep: 1 }, { einheit: 3, ep: 1 }] }];
    await page.evaluate(t => asbestKitOeffnen(t, 'x.json'), JSON.stringify(bunt)); await page.click('#lk-ak-ok');
    assert.match(await page.textContent('#lk-ak-fehler'), /Laborprobe 1 enthält Proben mit verschiedener Matrix \(Putz \/ Spachtel, Bitumen \/ Kleber\)/);
    assert.equal(await page.evaluate(() => asbestProben.length), 0);
    await page.locator('#lk-dlg-asbestkit [data-zu]').click();

    assert.deepEqual(errors, []);
    console.log('asbestkit-laborproben-browser: ok (' + name + ')');
  } finally { await browser.close(); server.close(); }
})().catch(e => { console.error(e); process.exit(1); });
