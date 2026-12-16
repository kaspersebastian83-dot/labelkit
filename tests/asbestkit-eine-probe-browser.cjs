// LabelKit 5.17.0 – „Aus AsbestKit übernehmen“: Ein Beutel mit genau einer Einzelprobe ist diese eine Probe (Etikett, wird untersucht),
// ohne „Mischprobe aus Probe …“ dahinter (Dr. S 16.12.2026: nur übernehmen, was in AsbestKit angelegt ist, keine seltsamen Mischproben).
// Ebenso eine Laborprobe von Hand aus genau einer Einzelprobe. Mischproben gibt es nur noch aus mindestens zwei Einzelproben.
// node tests/asbestkit-eine-probe-browser.cjs [chromium]   (nur erfundene Werte – das Repo ist öffentlich)
const assert = require('node:assert/strict');
const fs = require('node:fs'), http = require('node:http'), path = require('node:path');
const playwright = require('playwright');
const name = process.argv[2] || 'chromium';
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const PUTZ = 'Putze / Spachtelmassen';
// 80 % → 4 Einzelproben nach Plan; n = in AsbestKit gezählt (0 = nicht gezählt)
const E = (id, bauteil, raum, n, o = {}) => Object.assign({ id, bauteil, raum, bindung: 'fest gebunden', zustand: ['intakt'], foto: '', analog: '', bemerkung: '',
  stufe: 80, einzelproben: 4, mischproben: 1, entnommen: n, jeMischprobe: [n], matrix: PUTZ }, o);
const datei = (einheiten, o = {}) => JSON.stringify(Object.assign({
  format: 'asbestkit-probenahme', fassung: 1, id: 'ak-eine-1', erstellt: '2026-12-16T09:00:00.000Z', app: 'AsbestKit 1.25.0',
  kopf: { projektNr: '99.9008', objekt: 'Musterweg 8', datum: '16.12.2026', auftraggeber: '', probenehmer: 'Abc', labor: 'Testlabor', anlass: [], anlassSonstiges: '',
    baujahr: '', baujahrUnbekannt: false, schutz: [], entnahme: [], entnahmeSonstiges: '', verpackung: [], versiegelt: false, lage: [] },
  einheiten }, o));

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
    await page.evaluate(() => { document.getElementById('proj-nr').value = '99.9008'; });
    const leer = () => page.evaluate(() => { asbestProben = []; feldprotokolle = []; renummerieren(); });
    const oeffnen = t => page.evaluate(t => asbestKitOeffnen(t, 'x.json'), t);
    const spalte = () => page.$$eval('#lk-ak-liste tbody tr td:nth-child(2)', t => t.map(x => x.textContent));
    const stand = () => page.evaluate(() => ({
      p: aktiv(asbestProben).map(p => ({ nr: p._nr, z2: p.z2, z3: p.z3, notiz: p.notiz, aus: (p.mischAus || []).map(id => asbestProben.find(q => q.id === id)._nr), ak: p.asbestKit })),
      fp: feldprotokolle.map(r => r.mp.map(m => m.w)), etiketten: etikettAuswahl(asbestProben).map(p => p._nr), dups: pruefeAufDuplikate(asbestProben).size
    }));

    // 1) Wie im Alltag: je Einheit eine Probe entnommen – so viele Proben wie Einheiten, keine Mischprobe
    const alle = [E(1, 'Sockel', 'EG Zimmer', 1, { foto: '3', analog: 'Flur', bemerkung: 'unten rechts' }), E(2, 'Wandputz', 'EG Zimmer', 1), E(3, 'Rohrbeschichtung', 'EG Flur', 1, { stufe: 98, einzelproben: 2 })];
    await oeffnen(datei(alle));
    assert.match(await page.textContent('#lk-ak-info'), /3 Einheiten → 3 Proben und ein Feldprotokoll/);
    assert.match(await page.textContent('#lk-ak-wie'), /^Je Einheit eine Probe \(Etikett, wird untersucht\) – keine Mischproben\.$/);
    assert.equal(await page.locator('#lk-ak-plan').count(), 0);
    assert.deepEqual(await spalte(), ['1 Probe80 %', '1 Probe80 %', '1 Probe98 %']);
    await page.click('#lk-ak-ok');
    assert.ok(!(await page.evaluate(() => document.getElementById('lk-dlg-asbestkit').open)));
    let st = await stand();
    assert.deepEqual(st.p.map(p => [p.nr, p.z3, p.aus.length]), [[1, 'Sockel', 0], [2, 'Wandputz', 0], [3, 'Rohrbeschichtung', 0]]);
    assert.ok(st.p.every(p => /VDI 3866-5/.test(p.notiz)), 'jede Probe wird untersucht');
    assert.deepEqual(st.etiketten, [1, 2, 3]); assert.equal(st.dups, 0);
    // Feldprotokoll: eine Zeile je Probe, mit Foto, Analog-Ort und Bemerkung der Einheit – kein Wort von Misch- oder Einzelproben
    assert.deepEqual(st.fp[0].map(w => w.probenNr), ['1', '2', '3']);
    assert.equal(st.fp[0][0].foto, '3'); assert.equal(st.fp[0][0].analog, 'Flur'); assert.equal(st.fp[0][0].bauteil, 'Sockel');
    assert.equal(st.fp[0][0].anmerkung, 'Trefferwahrscheinlichkeit 80 % · unten rechts'); assert.equal(st.fp[0][1].anmerkung, 'Trefferwahrscheinlichkeit 80 %');
    const rtf = await page.evaluate(() => asbestKitProtokollDateien(aktiv(asbestProben))[0].content);
    assert.match(rtf, /80 % \\u183\? wird untersucht/); assert.match(rtf, /Foto 3 \\u183\? Gleiches Material auch in: Flur \\u183\? unten rechts/);
    assert.match(rtf, /Je Einheit eine Probe; sie wird untersucht\./); assert.doesNotMatch(rtf, /Mischprobe|Einzelprobe|zur\\u252\?ckgestellt/);
    // zweite Übernahme ändert nichts
    await oeffnen(datei(alle)); await page.click('#lk-ak-ok');
    assert.deepEqual((await stand()).p.map(p => [p.nr, p.z3, p.aus.length]), st.p.map(p => [p.nr, p.z3, p.aus.length]));

    // 2) Gemischt: Einheiten mit einer Probe, eine mit vier gezählten Einzelproben (Mischprobe wie bisher), eine nicht gezählte (Planzahl, mit Namen im Hinweis)
    await leer();
    const gemischt = alle.concat([E(4, 'Deckenputz', 'EG Küche', 4), E(5, 'Fliesenkleber', 'EG Bad', 0)]);
    await oeffnen(datei(gemischt));
    assert.match(await page.textContent('#lk-ak-info'), /5 Einheiten → 3 Proben ohne Mischprobe, 8 Einzelproben und 2 Mischproben und ein Feldprotokoll/);
    assert.match(await page.textContent('#lk-ak-wie'), /Je Mischprobe erst ihre Einzelproben .* Wo es nur eine Probe gibt, bleibt es bei dieser einen Probe/);
    assert.match(await page.textContent('#lk-ak-plan'), /dort gilt die Planzahl: Fliesenkleber\. Bitte prüfen\./);
    assert.deepEqual(await spalte(), ['1 Probe80 %', '1 Probe80 %', '1 Probe98 %', '4 EP → 1 MP80 %', '4 EP → 1 MP (Plan)80 %']);
    await page.click('#lk-ak-ok');
    st = await stand();
    assert.deepEqual(st.p.map(p => [p.nr, p.z3]), [[1, 'Sockel'], [2, 'Wandputz'], [3, 'Rohrbeschichtung'], [4, 'Deckenputz'], [5, 'Deckenputz'], [6, 'Deckenputz'], [7, 'Deckenputz'], [8, 'Mischprobe aus Proben 4–7'],
      [9, 'Fliesenkleber'], [10, 'Fliesenkleber'], [11, 'Fliesenkleber'], [12, 'Fliesenkleber'], [13, 'Mischprobe aus Proben 9–12']]);
    assert.deepEqual(st.p.filter(p => /^Rückstellung/.test(p.notiz)).map(p => p.nr), [4, 5, 6, 7, 9, 10, 11, 12]);
    assert.deepEqual(st.fp[0].map(w => w.probenNr), ['1', '2', '3', '4–7 → 8', '9–12 → 13']);
    assert.deepEqual(st.etiketten, [1, 2, 3, 4, 5, 6, 7, 9, 10, 11, 12]);

    // 3) Einheit mit zwei Beuteln, im ersten nur eine Probe gezählt: die eine Probe für sich, der zweite Beutel als Mischprobe
    await leer();
    await oeffnen(datei([E(1, 'Fliesenkleber', 'OG Bad', 5, { stufe: 50, einzelproben: 8, mischproben: 2, jeMischprobe: [1, 4] })]));
    assert.deepEqual(await spalte(), ['1 + 4 EP → 1 MP · 1 einzeln50 %']);
    await page.click('#lk-ak-ok');
    st = await stand();
    assert.deepEqual(st.p.map(p => [p.nr, p.z3]), [[1, 'Fliesenkleber'], [2, 'Fliesenkleber'], [3, 'Fliesenkleber'], [4, 'Fliesenkleber'], [5, 'Fliesenkleber'], [6, 'Mischprobe aus Proben 2–5']]);
    assert.deepEqual(st.fp[0].map(w => w.probenNr), ['1', '2–5 → 6']); assert.match(st.fp[0][0].anmerkung, /Probe 1\/2 der Einheit/);

    // 4) Laborproben von Hand bei je einer Probe: drei Einheiten zusammen = Mischprobe; eine Einheit allein in einer Laborprobe = diese Probe;
    //    Einheit ohne Laborprobe = diese Probe
    await leer();
    const hand = [1, 2, 3, 4, 5].map(i => E(i, 'Wandputz', 'Raum ' + i, 1));
    const lp = [{ nr: 1, aus: [1, 2, 3].map(e => ({ einheit: e, ep: 1 })) }, { nr: 2, aus: [{ einheit: 4, ep: 1 }] }];
    await oeffnen(datei(hand, { laborproben: lp }));
    assert.match(await page.textContent('#lk-ak-info'), /5 Einheiten → 2 Proben ohne Mischprobe, 3 Einzelproben, 1 Laborprobe \(in AsbestKit von Hand zusammengestellt\) und ein Feldprotokoll/);
    assert.deepEqual(await spalte(), ['1 EP → LP 180 %', '1 EP → LP 180 %', '1 EP → LP 180 %', '1 Probe80 %', '1 Probe80 %']);
    await page.click('#lk-ak-ok');
    st = await stand();
    assert.deepEqual(st.p.map(p => [p.nr, p.z3, p.aus.join()]), [[1, 'Wandputz', ''], [2, 'Wandputz', ''], [3, 'Wandputz', ''], [4, 'Wandputz', ''], [5, 'Wandputz', ''], [6, 'Mischprobe aus Proben 1–3', '1,2,3']]);
    assert.deepEqual(st.p.filter(p => /^Rückstellung/.test(p.notiz)).map(p => p.nr), [1, 2, 3]);
    assert.deepEqual(st.fp[0].map(w => w.probenNr), ['4', '5', '1–3 → 6']);
    assert.equal(st.fp[0][0].anmerkung, 'Trefferwahrscheinlichkeit 80 %');

    // 5) Projekt, das mit 5.16.0 übernommen wurde (je Einheit Einzelprobe + „Mischprobe aus Probe …“): erneute Übernahme räumt die
    //    Mischproben aus einer Probe weg, solange sie keine feste Nummer haben; mit fester Nummer bleibt alles, wie es ist.
    const alt516 = () => page.evaluate(t => {
      aktiv(asbestProben).slice().forEach(ep => { const a = ep.asbestKit; delete a.einzeln; ep.notiz = ASBEST_RUECKSTELLUNG;
        asbestProben.splice(asbestProben.indexOf(ep) + 1, 0, { id: asbestNextId++, datum: ep.datum, z1: ep.z1, z2: ep.z2, z3: '', z4: ep.z4, zustand: ep.zustand, matrix: ep.matrix, cm2: '', notiz: asbestParameter(ep.matrix), mischAus: [ep.id],
          asbestKit: Object.assign({}, a, { rolle: 'mp', bauteil: ep.z3 }) }); });
      renummerieren(); asbestKitFeldprotokoll(asbestKitLesen(t)); }, datei(alle));
    await leer();
    await oeffnen(datei(alle)); await page.click('#lk-ak-ok');
    await alt516();
    st = await stand();
    assert.deepEqual(st.p.map(p => [p.nr, p.aus.join()]), [[1, ''], [2, '1'], [3, ''], [4, '3'], [5, ''], [6, '5']]); assert.deepEqual(st.fp[0].map(w => w.probenNr), ['1 → 2', '3 → 4', '5 → 6']);
    await oeffnen(datei(alle)); await page.click('#lk-ak-ok');
    st = await stand();
    assert.deepEqual(st.p.map(p => [p.nr, p.z3, p.aus.length]), [[1, 'Sockel', 0], [2, 'Wandputz', 0], [3, 'Rohrbeschichtung', 0]]);
    assert.ok(st.p.every(p => /VDI 3866-5/.test(p.notiz))); assert.deepEqual(st.fp[0].map(w => w.probenNr), ['1', '2', '3']);
    // mit festen Nummern (Etiketten gedruckt): nichts wird umgebaut
    await alt516();
    await page.evaluate(() => { const am = new Date().toISOString(); aktiv(asbestProben).forEach(p => { p.nrFest = { am, anlass: 'Etiketten' }; }); });
    const davor = await page.evaluate(() => JSON.stringify(aktiv(asbestProben).map(p => [p._nr, p.notiz, p.mischAus || []])));
    await oeffnen(datei(alle)); await page.click('#lk-ak-ok');
    assert.ok(!(await page.evaluate(() => document.getElementById('lk-dlg-asbestkit').open)));
    assert.equal(await page.evaluate(() => JSON.stringify(aktiv(asbestProben).map(p => [p._nr, p.notiz, p.mischAus || []]))), davor);
    assert.deepEqual((await stand()).fp[0].map(w => w.probenNr), ['1 → 2', '3 → 4', '5 → 6']);

    // 6) Codex #94: Übernahme vor 5.11.0 (je Mischprobe EINE Probe, ohne Einzelproben) mit fester Nummer – diese Probe ist bei einem Beutel
    //    mit einer Probe schon die Probe. Erneute Übernahme legt keine zweite untersuchte Probe daneben; ohne feste Nummer wird sie ersetzt.
    const alt510 = fest => page.evaluate(fest => { const am = new Date().toISOString();
      aktiv(asbestProben).forEach(p => { const a = p.asbestKit; delete a.rolle; delete a.epNr; delete a.epVon; delete a.einzeln; if (fest) p.nrFest = { am, anlass: 'Etiketten' }; else delete p.nrFest; }); renummerieren(); }, fest);
    await leer();
    await oeffnen(datei(alle)); await page.click('#lk-ak-ok');
    await alt510(true);
    const ids510 = await page.evaluate(() => aktiv(asbestProben).map(p => p.id));
    await oeffnen(datei(alle)); await page.click('#lk-ak-ok');
    assert.ok(!(await page.evaluate(() => document.getElementById('lk-dlg-asbestkit').open)));
    assert.deepEqual(await page.evaluate(() => aktiv(asbestProben).map(p => p.id)), ids510, 'keine zweite Probe neben der festen');
    st = await stand();
    assert.deepEqual(st.p.map(p => [p.nr, p.z3, p.aus.length]), [[1, 'Sockel', 0], [2, 'Wandputz', 0], [3, 'Rohrbeschichtung', 0]]);
    assert.deepEqual(st.fp[0].map(w => w.probenNr), ['1', '2', '3']);
    await alt510(false);   // ohne feste Nummer: die alte Probe wird durch die eine Probe ersetzt – weiter drei Proben
    await oeffnen(datei(alle)); await page.click('#lk-ak-ok');
    st = await stand();
    assert.deepEqual(st.p.map(p => [p.nr, p.z3, p.aus.length]), [[1, 'Sockel', 0], [2, 'Wandputz', 0], [3, 'Rohrbeschichtung', 0]]);
    assert.equal(await page.evaluate(() => asbestProben.filter(p => !istStorniert(p)).length), 3);
    assert.ok(await page.evaluate(() => aktiv(asbestProben).every(p => asbestKitIstEp(p) && p.asbestKit.einzeln)));

    assert.deepEqual(errors, []);
    console.log('asbestkit-eine-probe-browser: ok (' + name + ')');
  } finally { await browser.close(); server.close(); }
})().catch(e => { console.error(e); process.exit(1); });
