// LabelKit 5.18.0 – „Laborproben zusammenstellen“ bei den Asbestproben (Wunsch Dr. S 16.12.2026: die Laborproben-Bildung aus AsbestKit
// auch in LabelKit, aber keine Mischproben automatisch). Proben in der Tabelle ankreuzen, „→ Laborprobe“ legt am Ende der Tabelle die Probe
// „Mischprobe aus Proben …“ an; „zu Mischprobe …“, „wieder einzeln“, „auflösen“. Ersetzt „+ Mischprobe“. Bei Proben aus AsbestKit ziehen
// Feldprotokoll und Word-Protokoll nach, und die Mischprobe bleibt bei einer erneuten Übernahme der Datei, wie sie ist.
// node tests/laborproben-haekchen-browser.cjs [chromium]   (nur erfundene Werte – das Repo ist öffentlich)
const assert = require('node:assert/strict');
const fs = require('node:fs'), http = require('node:http'), path = require('node:path');
const playwright = require('./tempo.cjs');
const name = process.argv[2] || 'chromium';
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const PUTZ = 'Putze / Spachtelmassen', FZ = 'Faserzementprodukte (z.B. Eternit)';
const E = (id, bauteil, raum, o = {}) => Object.assign({ id, bauteil, raum, bindung: 'fest gebunden', zustand: ['intakt'], foto: '', analog: '', bemerkung: '',
  stufe: 80, einzelproben: 4, mischproben: 1, entnommen: 1, jeMischprobe: [1], matrix: PUTZ }, o);
const datei = (einheiten, o = {}) => JSON.stringify(Object.assign({
  format: 'asbestkit-probenahme', fassung: 1, id: 'ak-haken-1', erstellt: '2026-12-16T09:00:00.000Z', app: 'AsbestKit 1.25.0',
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
    await page.evaluate(() => { document.getElementById('proj-nr').value = '99.9008'; window.lkArtWaehlen && window.lkArtWaehlen('asbest'); });
    // n Proben von Hand, alle Putz
    const neu = n => page.evaluate(([n, M]) => {
      asbestProben = []; feldprotokolle = []; asbestLpUmschalten(false);
      for (let i = 1; i <= n; i++) asbestProben.push({ id: asbestNextId++, datum: '2026-12-16', z1: '99.9008', z2: i < 5 ? 'EG Zimmer' : 'OG Flur', z3: ['Sockel', 'Wandputz', 'Deckenputz', 'Fliesenkleber'][i % 4],
        z4: 'fest gebunden', zustand: i === 2 ? 'beschädigt' : 'intakt', matrix: M, cm2: '', notiz: asbestParameter(M) });
      renummerieren(); renderAsbestTable();
    }, [n, PUTZ]);
    const stand = () => page.evaluate(() => ({
      p: asbestProben.map(p => ({ nr: p._nr, z2: p.z2, z3: p.z3, z4: p.z4, zustand: p.zustand, matrix: p.matrix, notiz: p.notiz, st: istStorniert(p), aus: istAsbestMischprobe(p) ? asbestMischNrs(p) : null, ak: p.asbestKit || null })),
      etiketten: etikettAuswahl(asbestProben).map(p => p._nr),
      fp: feldprotokolle.map(r => r.mp.map(m => m.w))
    }));
    const zeile = nr => page.locator('#asbest-tbody tr').nth(nr - 1);
    const haken = async (...nrs) => { for (const n of nrs) await zeile(n).locator('.lk-lp-cb').check(); };
    const leiste = () => page.textContent('#lk-lp-leiste');
    const akt = a => page.click(`#lk-lp-leiste [data-lp-akt="${a}"]`);
    const pools = () => page.$$eval('#lk-lp-pools .lk-lp-chip', c => c.map(x => x.textContent.replace(/\s+/g, ' ').trim()));
    const marken = () => page.$$eval('#asbest-tbody tr', t => t.map(r => (r.querySelector('.lk-lp-in') || {}).textContent || ''));

    // 1) Knopf, Häkchen, Leiste – LabelKit bildet nichts von selbst
    await neu(12);
    assert.equal(await page.locator('#tab-asbest .lk-artknoepfe button', { hasText: '+ Mischprobe' }).count(), 0);
    assert.equal(await page.locator('#lk-lp-knopf').textContent(), 'Laborproben zusammenstellen');
    assert.equal(await page.locator('#lk-lp-leiste').isHidden(), true); assert.equal(await page.locator('.lk-lp-cb').count(), 0);
    await page.click('#lk-lp-knopf');
    assert.equal(await page.getAttribute('#lk-lp-knopf', 'aria-pressed'), 'true');
    assert.equal(await page.locator('.lk-lp-cb').count(), 12);
    assert.match(await leiste(), /^Proben ankreuzen, die das Labor zusammen als eine Probe untersucht – dann „→ Laborprobe“\. Nur gleiche Matrix\. Ohne Häkchen wird jede Probe für sich untersucht\.Fertig$/);
    assert.equal(await page.locator('#lk-lp-pools').isHidden(), true);
    assert.equal((await stand()).p.length, 12);
    await haken(3);
    assert.match(await leiste(), /^1 gewählt · Probe 3 · für eine neue Laborprobe mindestens zwei/);
    assert.equal(await page.locator('#lk-lp-leiste [data-lp-akt="neu"]').isDisabled(), true);
    assert.match(await page.getAttribute('#lk-lp-leiste [data-lp-akt="neu"]', 'title'), /Mindestens zwei Proben ankreuzen/);
    await haken(1, 4);
    assert.match(await leiste(), /^3 gewählt · Proben 1, 3, 4/);
    assert.equal(await page.locator('#asbest-tbody tr.lk-lp-gew').count(), 3);
    assert.equal(await page.locator('#lk-lp-leiste [data-lp-akt="ziele"]').count(), 0, 'noch keine Mischprobe');
    await akt('neu');
    let st = await stand();
    assert.equal(st.p.length, 13);
    assert.deepEqual([st.p[12].nr, st.p[12].z3, st.p[12].aus, st.p[12].z2, st.p[12].z4, st.p[12].zustand, st.p[12].matrix], [13, 'Mischprobe aus Proben 1, 3, 4', [1, 3, 4], 'EG Zimmer', 'fest gebunden', 'intakt', PUTZ]);
    assert.match(st.p[12].notiz, /VDI 3866-5/);
    assert.deepEqual(st.p.slice(0, 5).map(p => /^Rückstellung/.test(p.notiz)), [true, false, true, true, false]);
    assert.deepEqual(st.etiketten, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], 'die Mischprobe bekommt kein Etikett');
    assert.match(await page.textContent('#flash'), /Probe 13 „Mischprobe aus Proben 1, 3, 4“ am Ende der Tabelle angelegt/);
    assert.deepEqual((await marken()).slice(0, 5), ['→ 13', '', '→ 13', '→ 13', '']);
    assert.deepEqual(await pools(), ['Probe 13 aus 1, 3, 4 auflösen ✕']);
    assert.match(await leiste(), /^Proben ankreuzen/, 'Auswahl ist leer, die Häkchen bleiben an');
    assert.equal(await zeile(13).locator('.lk-lp-cb').count(), 0, 'die Mischprobe selbst hat kein Häkchen');

    // 2) „zu Mischprobe …“: Probe 2 dazu (anderer Zustand → Zustand der Mischprobe leer, weil er nur der erzeugte war)
    await haken(2);
    assert.equal(await page.locator('#lk-lp-leiste [data-lp-akt="ziel"]').count(), 0);
    await akt('ziele');
    assert.match(await page.textContent('#lk-lp-leiste [data-lp-akt="ziel"]'), /^Mischprobe 13 aus 1, 3, 4$/);
    await page.click('#lk-lp-leiste [data-lp-akt="ziel"]');
    st = await stand();
    assert.deepEqual([st.p[12].z3, st.p[12].aus, st.p[12].zustand], ['Mischprobe aus Proben 1–4', [1, 2, 3, 4], '']);
    assert.match(await page.textContent('#flash'), /Probe 13 „Mischprobe aus Proben 1–4“ ergänzt/);

    // 3) Umstellen: Probe 4 (in 13) mit 5 und 6 zu einer neuen Laborprobe – 13 behält 1–3
    await haken(4, 5, 6);
    assert.equal(await page.locator('#lk-lp-leiste [data-lp-akt="loesen"]').count(), 1, 'eine der gewählten gehört zu einer Mischprobe');
    await akt('neu');
    st = await stand();
    assert.deepEqual(st.p.slice(12).map(p => [p.nr, p.z3, p.z2]), [[13, 'Mischprobe aus Proben 1–3', 'EG Zimmer'], [14, 'Mischprobe aus Proben 4–6', 'EG Zimmer, OG Flur']]);
    assert.deepEqual((await marken()).slice(0, 7), ['→ 13', '→ 13', '→ 13', '→ 14', '→ 14', '→ 14', '']);
    // 5.19.5: Tippen in einer Zeile lässt die Marken stehen (die Duplikat-Prüfung nahm sie mit weg)
    const vorTippen = await page.$$eval('#asbest-tbody .dup-badge', b => b.map(x => x.textContent));
    await page.evaluate(() => aktualisiereDuplikate(asbestProben, 'asbest-tbody', p => p.id));
    assert.deepEqual(await page.$$eval('#asbest-tbody .dup-badge', b => b.map(x => x.textContent)), vorTippen);
    assert.ok(vorTippen.includes('MP') && vorTippen.includes('→ 13'));
    // 5.19.5: Bindung geht bei Raumluft und Kontaktprobe nicht ans Labor
    assert.deepEqual(await page.evaluate(() => ['Kitte', 'Luft (Raumluft)', 'Kontaktprobe'].map(matrix => beschreibungAsbest({matrix, z2: 'EG Flur', z3: 'Fenster', z4: 'fest gebunden'}))),
      ['EG Flur, Fenster, fest gebunden', 'EG Flur, Fenster', 'EG Flur, Fenster']);

    // 4) „wieder einzeln“: erst 6, dann 5 – einer Mischprobe mit einer Probe bleibt keine: 14 geht, Probe 4 wird wieder untersucht
    await haken(7); assert.equal(await page.locator('#lk-lp-leiste [data-lp-akt="loesen"]').count(), 0, 'Probe 7 gehört zu keiner Mischprobe');
    assert.match(await page.evaluate(() => asbestLpLoesen([asbestProben[6].id])), /Keine der angekreuzten Proben gehört zu einer Mischprobe/);
    await akt('abwahl'); await haken(6); await akt('loesen');
    st = await stand(); assert.deepEqual(st.p[13].aus, [4, 5]); assert.match(st.p[5].notiz, /VDI 3866-5/);
    assert.match(await page.textContent('#flash'), /Probe 6 wird wieder für sich untersucht/);
    await haken(5); await akt('loesen');
    st = await stand();
    assert.equal(st.p.length, 13); assert.deepEqual(st.p[12].aus, [1, 2, 3]);
    assert.deepEqual(st.p.slice(3, 6).map(p => /VDI 3866-5/.test(p.notiz)), [true, true, true]);
    assert.deepEqual((await marken()).slice(0, 6), ['→ 13', '→ 13', '→ 13', '', '', '']);

    // 5) Nur gleiche Matrix; Raumluft lässt sich nicht ankreuzen; Probe ohne Matrix bekommt die der Mischprobe
    await page.evaluate(FZ => { asbestProben[6].matrix = FZ; asbestProben[7].matrix = 'Luft (Raumluft)'; asbestProben[8].matrix = ''; asbestProben[8].notiz = ''; renderAsbestTable(); }, FZ);
    assert.equal(await zeile(8).locator('.lk-lp-cb').isDisabled(), true);
    assert.match(await zeile(8).locator('.lk-lp-cb').getAttribute('title'), /keine Materialproben/);
    await haken(7, 10);
    assert.equal(await page.locator('#lk-lp-leiste [data-lp-akt="neu"]').isDisabled(), true);
    assert.match(await page.textContent('#lk-lp-leiste .lk-lp-meld'), /^Eine Laborprobe nur aus gleicher Matrix \(.+, .+\)\.$/);
    assert.equal((await stand()).p.length, 13, 'nichts angelegt');
    await akt('ziele'); assert.equal(await page.locator('#lk-lp-leiste [data-lp-akt="ziel"]').isDisabled(), true, 'passt auch nicht zur Mischprobe 13');
    await akt('abwahl'); await haken(9, 10); await akt('neu');
    st = await stand();
    assert.deepEqual([st.p[8].matrix, /^Rückstellung/.test(st.p[8].notiz), st.p[13].matrix, st.p[13].aus], [PUTZ, true, PUTZ, [9, 10]]);

    // 6) Mehr als 5 Einzelproben: erlaubt, Hinweis in der Leiste, in der Meldung und an der Laborprobe
    await neu(8); await page.click('#lk-lp-knopf');
    await haken(1, 2, 3, 4, 5, 6);
    assert.match(await page.textContent('#lk-lp-leiste .lk-lp-viel'), /mehr als 5 Einzelproben – üblich sind höchstens 5/);
    await akt('neu');
    assert.match(await page.textContent('#flash'), /mehr als 5 Einzelproben, üblich sind höchstens 5/);
    assert.deepEqual(await pools(), ['Probe 9 aus 1–6 · mehr als 5 Einzelproben auflösen ✕']);

    // 7) „auflösen“ und Rückgängig
    await page.click('#lk-lp-pools [data-lp-akt="weg"]');
    st = await stand(); assert.equal(st.p.length, 8); assert.ok(st.p.every(p => /VDI 3866-5/.test(p.notiz)));
    assert.match(await page.textContent('#flash'), /Mischprobe 9 aufgelöst/);
    assert.equal(await page.locator('#lk-lp-pools').isHidden(), true);
    await page.evaluate(() => undoLetzteAktion());
    st = await stand(); assert.equal(st.p.length, 9); assert.deepEqual(st.p[8].aus, [1, 2, 3, 4, 5, 6]);

    // 8) Feste Nummern: Die Mischprobe und ihre Proben lassen sich nicht mehr umstellen; eine neue bekommt die nächste Nummer
    await page.evaluate(() => { nummernFestlegen([asbestProben], 'Etiketten gedruckt'); addAsbest(); addAsbest(); asbestProben.slice(-2).forEach(p => { p.z2 = 'DG'; p.z3 = 'Kitt'; p.matrix = asbestProben[0].matrix; p.notiz = asbestParameter(p.matrix); }); renummerieren(); renderAsbestTable(); });
    assert.equal(await zeile(1).locator('.lk-lp-cb').isDisabled(), true);
    assert.match(await zeile(1).locator('.lk-lp-cb').getAttribute('title'), /gehört zur Mischprobe 9 mit fester Nummer/);
    assert.equal(await page.locator('#lk-lp-pools [data-lp-akt="weg"]').count(), 0); assert.match((await pools())[0], /^Probe 9 aus 1–6 · mehr als 5 Einzelproben 🔒$/);
    await haken(7, 8); assert.equal(await page.locator('#lk-lp-leiste [data-lp-akt="ziele"]').count(), 0, 'eine feste Mischprobe ist kein Ziel');
    assert.match(await page.evaluate(() => asbestLpZuweisen(asbestProben[8], [asbestProben[6].id, asbestProben[7].id])), /Mischprobe 9 hat eine feste Nummer/);
    await haken(10, 11); await akt('neu');
    st = await stand(); assert.deepEqual(st.p.slice(-1).map(p => [p.nr, p.aus]), [[12, [7, 8, 10, 11]]]);
    // im Projekt sind Nummern fest: Auflösen storniert die Mischprobe (ihre Nummer bleibt vergeben)
    await page.click('#lk-lp-pools [data-lp-akt="weg"]');
    st = await stand(); assert.equal(st.p[11].st, true); assert.match(st.p[6].notiz, /VDI 3866-5/);
    assert.equal(await page.evaluate(() => asbestProben[11].storniert.grund), 'Laborprobe aufgelöst');

    // 9) „Fertig“: Häkchen weg, erste Spalte leer (5.19.5: kein Griff ohne Funktion)
    await akt('zu');
    assert.equal(await page.locator('.lk-lp-cb').count(), 0); assert.equal(await page.locator('#lk-lp-leiste').isHidden(), true);
    assert.equal(await page.getAttribute('#lk-lp-knopf', 'aria-pressed'), 'false');
    assert.equal(await zeile(1).locator('td').first().textContent(), '');

    // 10) Proben aus AsbestKit (je Einheit eine Probe): Feldprotokoll und Word-Protokoll ziehen nach
    await page.evaluate(() => { asbestProben = []; feldprotokolle = []; renummerieren(); });
    const ein = [E(1, 'Sockel', 'EG Zimmer', { foto: '3', analog: 'Flur', bemerkung: 'unten rechts' }), E(2, 'Wandputz', 'EG Zimmer'), E(3, 'Deckenputz', 'OG Flur', { foto: '7', bemerkung: 'über der Tür' }),
      E(4, 'Fliesenkleber', 'OG Bad', { stufe: 98, einzelproben: 2 }), E(5, 'Ausgleichsmasse', 'KG')];
    const uebernehmen = async t => { await page.evaluate(t => asbestKitOeffnen(t, 'x.json'), t); await page.click('#lk-ak-ok'); return page.evaluate(() => document.getElementById('lk-dlg-asbestkit').open); };
    assert.match(await (async () => { await page.evaluate(t => asbestKitOeffnen(t, 'x.json'), datei(ein)); return page.textContent('#lk-ak-wie'); })(), /in AsbestKit zusammengestellt oder hier über „Laborproben zusammenstellen“\.$/);
    await page.click('#lk-ak-ok');
    st = await stand(); assert.equal(st.p.length, 5); assert.deepEqual(st.fp[0].map(w => w.probenNr), ['1', '2', '3', '4', '5']);
    await page.click('#lk-lp-knopf'); await haken(1, 3); await akt('neu');
    st = await stand();
    assert.deepEqual([st.p[5].nr, st.p[5].aus, st.p[5].z2, st.p[5].ak], [6, [1, 3], 'EG Zimmer, OG Flur', null], 'die Mischprobe aus LabelKit hat kein eigenes asbestKit');
    assert.deepEqual([st.p[0].ak.einzeln, st.p[1].ak.einzeln, st.p[2].ak.einzeln], [undefined, true, undefined]);
    assert.deepEqual(st.fp[0].map(w => w.probenNr), ['2', '4', '5', '1, 3 → 6'], 'eine Zeile je untersuchter Probe');
    const z = st.fp[0][3];
    assert.deepEqual([z.raum, z.bauteil, z.foto, z.analog], ['EG Zimmer, OG Flur', 'Sockel, Deckenputz', '3, 7', 'Flur']);
    assert.equal(z.anmerkung, 'Trefferwahrscheinlichkeit 80 % · Einzelproben 1, 3 einzeln verpackt, Mischprobe 6 bildet das Labor, in LabelKit zusammengestellt · EG Zimmer: unten rechts; OG Flur: über der Tür');
    let rtf = await page.evaluate(() => asbestKitProtokollDateien().map(d => d.content.replace(/\\u(\d+)\?/g, (m, c) => String.fromCharCode(Number(c)))));
    assert.equal(rtf.length, 1);
    assert.match(rtf[0], /Mischprobe aus P1, 3 · wird untersucht/); assert.match(rtf[0], /Einzelprobe 1\/1 · zurückgestellt/);
    assert.match(rtf[0], /MP = Mischprobe \(in LabelKit zusammengestellt\)/); assert.match(rtf[0], /Sockel, Deckenputz/);
    // dieselbe Datei noch einmal: Die Mischprobe aus LabelKit bleibt, wie sie ist
    assert.equal(await uebernehmen(datei(ein)), false);
    st = await stand();
    assert.equal(st.p.length, 6); assert.deepEqual(st.p[5].aus, [1, 3]); assert.deepEqual(st.fp[0].map(w => w.probenNr), ['2', '4', '5', '1, 3 → 6']);
    assert.deepEqual(st.p.slice(0, 3).map(p => /^Rückstellung/.test(p.notiz)), [true, false, true]);
    // die Datei stellt Probe 1 jetzt selbst in eine Laborprobe: nichts wird übernommen, der Hinweis nennt die Mischprobe aus LabelKit
    assert.equal(await uebernehmen(datei(ein, { laborproben: [{ nr: 1, aus: [{ einheit: 1, ep: 1 }, { einheit: 2, ep: 1 }] }] })), true);
    assert.match(await page.textContent('#lk-ak-fehler'), /Laborprobe 1 enthält Proben, die in LabelKit schon zur Mischprobe 6 zusammengestellt sind\. Bitte die Mischprobe 6 hier erst auflösen/);
    await page.evaluate(() => document.getElementById('lk-dlg-asbestkit').close());
    assert.equal((await stand()).p.length, 6);
    // eigene Asbest-Nummern: der Text im Feldprotokoll zieht mit
    assert.equal(await page.evaluate(() => { const ok = setAsbestNummern('A'); const t = feldprotokolle[0].mp.map(m => m.w.probenNr); setAsbestNummern(''); return ok && t.join('|'); }), 'A2|A4|A5|A1, A3 → A6');
    assert.deepEqual((await stand()).fp[0].map(w => w.probenNr), ['2', '4', '5', '1, 3 → 6']);
    // auflösen: wieder fünf Zeilen, jede Probe für sich
    await page.click('#lk-lp-pools [data-lp-akt="weg"]');
    st = await stand();
    assert.equal(st.p.length, 5); assert.deepEqual(st.fp[0].map(w => w.probenNr), ['1', '2', '3', '4', '5']); assert.ok(st.p.every(p => p.ak.einzeln === true && /VDI 3866-5/.test(p.notiz)));
    assert.equal(st.fp[0][0].anmerkung, 'Trefferwahrscheinlichkeit 80 % · unten rechts');

    // 11) Laborprobe aus der Datei (Einheiten 1 und 2), in LabelKit um Probe 3 ergänzt: ab dann eine aus LabelKit
    await page.evaluate(() => { asbestProben = []; feldprotokolle = []; asbestLpUmschalten(false); renummerieren(); });
    const mitLp = datei(ein, { id: 'ak-haken-2', laborproben: [{ nr: 1, aus: [{ einheit: 1, ep: 1 }, { einheit: 2, ep: 1 }] }] });
    assert.equal(await uebernehmen(mitLp), false);
    st = await stand();
    assert.deepEqual([st.p[5].aus, st.p[5].ak.einheit, st.p[5].ak.lp], [[1, 2], 'lp', 1]); assert.deepEqual(st.fp[0].map(w => w.probenNr), ['3', '4', '5', '1, 2 → 6']);
    assert.match(st.fp[0][3].anmerkung, /in AsbestKit von Hand zusammengestellt/);
    await page.click('#lk-lp-knopf'); await haken(3); await akt('ziele'); await page.click('#lk-lp-leiste [data-lp-akt="ziel"]');
    st = await stand();
    assert.deepEqual([st.p[5].aus, st.p[5].ak, st.p[5].z3], [[1, 2, 3], null, 'Mischprobe aus Proben 1–3']);
    assert.deepEqual(st.fp[0].map(w => w.probenNr), ['4', '5', '1–3 → 6']);
    assert.deepEqual([st.fp[0][2].bauteil, st.fp[0][2].foto], ['Sockel, Wandputz, Deckenputz', '3, 7']); assert.match(st.fp[0][2].anmerkung, /in LabelKit zusammengestellt/);
    assert.deepEqual(st.p.slice(0, 3).map(p => p.ak.lp), [undefined, undefined, undefined]);
    // die Datei noch einmal: Ihre Laborprobe 1 träfe auf die Mischprobe aus LabelKit – nichts wird übernommen
    assert.equal(await uebernehmen(mitLp), true);
    assert.match(await page.textContent('#lk-ak-fehler'), /in LabelKit schon zur Mischprobe 6 zusammengestellt/);
    await page.evaluate(() => document.getElementById('lk-dlg-asbestkit').close());
    // Mischprobe aus Proben der Datei und einer Probe von Hand: Zeile im Feldprotokoll, die Probe von Hand mit ihrem Bauteil
    await page.evaluate(M => { addAsbest(); const p = asbestProben[asbestProben.length - 1]; p.z2 = 'DG'; p.z3 = 'Spachtel'; p.matrix = M; p.notiz = asbestParameter(M); renummerieren(); renderAsbestTable(); }, PUTZ);
    await haken(5, 7); await akt('neu');
    st = await stand();
    assert.deepEqual(st.fp[0].map(w => w.probenNr), ['4', '1–3 → 6', '5, 7 → 8']); assert.equal(st.fp[0][2].bauteil, 'Ausgleichsmasse, Spachtel');

    // 12) Codex #95: Was im Feldprotokoll von Hand berichtigt wurde, bleibt beim Umstellen – auch in Zeilen, die das Umstellen nicht betrifft.
    //     Nach dem Abschluss läuft jede Änderung über das Änderungsprotokoll, eine Prüfung der Übertragung ist aufgehoben.
    await page.evaluate(() => { asbestProben = []; feldprotokolle = []; asbestLpUmschalten(false); renummerieren(); });
    assert.equal(await uebernehmen(datei(ein, { id: 'ak-haken-3' })), false);
    await page.evaluate(() => {
      const r = feldprotokolle[0], ctx = { von: 'Abc', jetzt: '2026-12-16T10:00:00.000Z' };
      fbeSetze(r, 'mp.1.raum', 'EG Küche', ctx); fbeSetze(r, 'mp.3.anmerkung', 'nachgemessen', ctx); fbeSetzeUnleserlich(r, 'mp.4.foto', true, ctx);
      fbeAbschliessen(r, ctx); fbePruefen(r, { von: 'Xyz', jetzt: '2026-12-16T11:00:00.000Z' });
    });
    const fp = () => page.evaluate(() => { const r = feldprotokolle[0]; return { nr: r.mp.map(m => m.nr), probe: r.mp.map(m => m.probe), w: r.mp.map(m => m.w), unl: Object.keys(r.unl), pruefung: !!r.pruefung, abgeschlossen: !!r.abgeschlossen, aend: r.aenderungen.map(a => [a.feld, a.alt, a.neu]) }; });
    let f0 = await fp(); assert.equal(f0.pruefung, true); assert.deepEqual(f0.aend, []);
    await page.click('#lk-lp-knopf'); await haken(1, 3); await akt('neu');
    let f1 = await fp();
    assert.deepEqual(f1.w.map(w => w.probenNr), ['2', '4', '5', '1, 3 → 6']); assert.deepEqual(f1.nr, [1, 2, 3, 4]);
    assert.deepEqual([f1.w[0].raum, f1.w[1].anmerkung], ['EG Küche', 'nachgemessen'], 'Berichtigungen in den übrigen Zeilen bleiben');
    assert.deepEqual(f1.unl, ['mp.2.foto'], 'der Vermerk „unleserlich“ zieht mit seiner Zeile um');
    assert.equal(f1.abgeschlossen, true); assert.equal(f1.pruefung, false, 'die Prüfung der Übertragung ist aufgehoben');
    assert.deepEqual(f1.aend.map(a => a[0] + ' ' + a[2]), ['Probe 1 entfernt (Laborproben in LabelKit umgestellt)', 'Prüfung der Übertragung aufgehoben wegen Änderung',
      'Probe 3 entfernt (Laborproben in LabelKit umgestellt)', 'Probe 4 hinzugefügt: 1, 3 → 6 (Laborproben in LabelKit umgestellt)']);
    assert.deepEqual(f1.probe, await page.evaluate(() => [1, 3, 4, 5].map(i => asbestProben[i].id)), 'jede Zeile kennt ihre Probe');
    // wieder auflösen: die berichtigten Zeilen bleiben, die beiden Proben bekommen neue Zeilen an ihrem Platz
    await page.click('#lk-lp-pools [data-lp-akt="weg"]');
    f1 = await fp();
    assert.deepEqual(f1.w.map(w => w.probenNr), ['1', '2', '3', '4', '5']); assert.deepEqual([f1.w[1].raum, f1.w[3].anmerkung], ['EG Küche', 'nachgemessen']); assert.deepEqual(f1.unl, ['mp.4.foto']);
    // Feldprotokoll aus der Zeit vor 5.18.0 (Zeilen ohne Bezug zur Probe): gefunden über die Proben-Nr.; eine von Hand ergänzte Zeile bleibt am Ende
    await page.evaluate(() => { const r = feldprotokolle[0]; r.mp.forEach(m => { delete m.probe; }); fbeMpHinzu(r, {}); r.mp[5].w.raum = 'Nachtrag'; });
    await haken(4, 5); await akt('neu');
    f1 = await fp();
    assert.deepEqual(f1.w.map(w => w.probenNr), ['1', '2', '3', '4, 5 → 6', '']); assert.deepEqual([f1.w[1].raum, f1.w[4].raum], ['EG Küche', 'Nachtrag']); assert.deepEqual(f1.nr, [1, 2, 3, 4, 5]);
    await akt('zu');

    // 13) Codex #95: Ein Feldprotokoll fasst höchstens 40 untersuchte Proben. Ergäbe das Auflösen bzw. Umstellen mehr, ändert sich nichts.
    await page.evaluate(() => { asbestProben = []; feldprotokolle = []; asbestLpUmschalten(false); renummerieren(); });
    const viele = Array.from({ length: 41 }, (_, i) => E(i + 1, 'Putz ' + (i + 1), 'Raum ' + (i + 1)));
    assert.equal(await uebernehmen(datei(viele, { id: 'ak-haken-4', laborproben: [{ nr: 1, aus: [{ einheit: 1, ep: 1 }, { einheit: 2, ep: 1 }] }] })), false);
    st = await stand(); assert.equal(st.p.length, 42); assert.equal(st.fp[0].length, 40); assert.equal(st.fp[0][39].probenNr, '1, 2 → 42');
    const vorher = await page.evaluate(() => JSON.stringify([asbestProben, feldprotokolle, undoStack.length]));
    await page.click('#lk-lp-knopf');
    await page.click('#lk-lp-pools [data-lp-akt="weg"]');
    assert.match(await leiste(), /Das Feldprotokoll \S+ fasst höchstens 40 untersuchte Proben – so wären es 41\. Bitte erst andere Proben zu einer Laborprobe zusammenstellen\./);
    assert.equal(await page.evaluate(() => JSON.stringify([asbestProben, feldprotokolle, undoStack.length])), vorher, 'nichts geändert, kein Rückgängig-Schritt');
    assert.match(await page.evaluate(() => asbestLpLoesen([asbestProben[0].id])), /fasst höchstens 40 untersuchte Proben – so wären es 41/);
    assert.equal(await page.evaluate(() => JSON.stringify([asbestProben, feldprotokolle, undoStack.length])), vorher);
    // erst zwei andere zusammenstellen (39 untersuchte Proben), dann lässt sich die erste Mischprobe auflösen (40)
    await haken(3, 4); await akt('neu');
    st = await stand(); assert.equal(st.fp[0].length, 39);
    await page.locator('#lk-lp-pools [data-lp-akt="weg"]').first().click();
    st = await stand(); assert.equal(st.fp[0].length, 40); assert.deepEqual(st.fp[0].slice(0, 3).map(w => w.probenNr), ['1', '2', '5']); assert.equal(st.fp[0][39].probenNr, '3, 4 → 42');
    await akt('zu');

    // 14) Codex #95: Fällt eine Mischprobe weg, rücken die Proben dahinter auf – auch die einer anderen Datei. Ihr Feldprotokoll zieht mit.
    await page.evaluate(() => { asbestProben = []; feldprotokolle = []; asbestLpUmschalten(false); renummerieren(); });
    assert.equal(await uebernehmen(datei(ein.slice(0, 2), { id: 'ak-haken-5', laborproben: [{ nr: 1, aus: [{ einheit: 1, ep: 1 }, { einheit: 2, ep: 1 }] }] })), false);
    assert.equal(await uebernehmen(datei(ein.slice(2, 4), { id: 'ak-haken-6' })), false);
    await page.evaluate(() => fbeSetze(feldprotokolle[1], 'mp.1.raum', 'OG Bad links', {}));
    st = await stand(); assert.deepEqual(st.fp.map(f => f.map(w => w.probenNr)), [['1, 2 → 3'], ['4', '5']]);
    await page.click('#lk-lp-knopf'); await page.click('#lk-lp-pools [data-lp-akt="weg"]');
    st = await stand(); assert.deepEqual(st.p.map(p => p.nr), [1, 2, 3, 4]);
    assert.deepEqual(st.fp.map(f => f.map(w => w.probenNr)), [['1', '2'], ['3', '4']], 'auch das Feldprotokoll der zweiten Datei nennt die neuen Nummern');
    assert.equal(st.fp[1][1].raum, 'OG Bad links');
    await akt('zu');

    // 15) 5.19.1: Die erste angekreuzte Probe hat kein Datum – die Laborprobe entsteht trotzdem (vorher Abbruch mitten in der Änderung)
    await neu(3);
    const ohneDatum = await page.evaluate(() => {
      asbestProben[0].datum = ''; asbestProben[1].datum = '2026-12-10'; asbestProben[2].datum = '2026-12-10';
      const f = asbestLpZuweisen(null, asbestProben.slice(0, 2).map(p => p.id));
      return { f, n: asbestProben.length, datum: asbestProben[3] && asbestProben[3].datum, aus: asbestProben[3] && asbestProben[3].mischAus.length };
    });
    assert.deepEqual([ohneDatum.f, ohneDatum.n, ohneDatum.aus], ['', 4, 2]); assert.match(ohneDatum.datum, /^\d{4}-\d\d-\d\d$/);

    assert.deepEqual(errors, []);
    console.log('laborproben-haekchen-browser: ok (' + name + ')');
  } finally { await browser.close(); server.close(); }
})().catch(e => { console.error(e); process.exit(1); });
