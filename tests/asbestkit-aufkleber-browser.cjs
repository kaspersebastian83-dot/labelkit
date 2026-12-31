// LabelKit 5.19.0 – Aufkleber am Beutel: Nummern aus AsbestKit (Fassung 2, Feld nummern) unverändert übernehmen, bei Konflikt nichts ändern;
// leere Etiketten A1 … A40 auf Bogen A4 und Rolle 50×30. (Wahl Dr. S 24.12.2026)
// node tests/asbestkit-aufkleber-browser.cjs [chromium]   (nur erfundene Werte – das Repo ist öffentlich)
const assert = require('node:assert/strict');
const fs = require('node:fs'), http = require('node:http'), path = require('node:path');
const playwright = require('./tempo.cjs');
const name = process.argv[2] || 'chromium';
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const PUTZ = 'Putze / Spachtelmassen';
// nrs = Nummern der Aufkleber; negativ = vor Ort nicht bestätigt; [] = nicht gezählt
const E = (id, bauteil, raum, nrs) => ({ id, bauteil, raum, bindung: 'fest gebunden', zustand: ['intakt'], foto: '', analog: '', bemerkung: '', stufe: 80, einzelproben: 4, mischproben: 1,
  entnommen: nrs.length, jeMischprobe: [nrs.length], matrix: PUTZ, _nrs: nrs });
const datei = (ein, o = {}) => JSON.stringify(Object.assign({
  format: 'asbestkit-probenahme', fassung: 2, id: 'ak-auf-1', erstellt: '2026-12-24T09:00:00.000Z', app: 'AsbestKit 1.29.0',
  kopf: { projektNr: '99.9010', objekt: 'Musterweg 10', datum: '24.12.2026', auftraggeber: '', probenehmer: 'Abc', labor: 'Testlabor', anlass: [], anlassSonstiges: '',
    baujahr: '', baujahrUnbekannt: false, schutz: [], entnahme: [], entnahmeSonstiges: '', verpackung: [], versiegelt: false, lage: [] },
  einheiten: ein.map(({ _nrs, ...e }) => e), nummern: ein.flatMap(e => e._nrs.map((n, i) => ({ einheit: e.id, ep: i + 1, nr: 'A' + Math.abs(n), geklebt: n > 0 }))) }, o));

(async () => {
  const server = http.createServer((req, res) => {
    if (req.url.split('?')[0].endsWith('/spektron-ordner.js')) { res.writeHead(200, { 'content-type': 'application/javascript; charset=utf-8' }); res.end(fs.readFileSync(path.join(__dirname, '..', 'spektron-ordner.js'))); return; }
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
    await page.evaluate(() => { document.getElementById('proj-nr').value = '99.9010'; });
    const leer = () => page.evaluate(() => { proben = []; asbestProben = []; feldprotokolle = []; asbestNummern = ''; renummerieren(); });
    const oeffnen = async t => { await page.evaluate(t => { document.getElementById('lk-dlg-asbestkit').close(); asbestKitOeffnen(t, 'x.json'); }, t);
      return page.evaluate(() => ({ info: document.getElementById('lk-ak-info').textContent, fehler: document.getElementById('lk-ak-fehler').hidden ? '' : document.getElementById('lk-ak-fehler').textContent,
        ok: !document.getElementById('lk-ak-ok').disabled, haken: !document.getElementById('lk-ak-nr-zeile').hidden })); };
    const ok = () => page.evaluate(() => asbestKitBestaetigen());
    const liste = () => page.evaluate(() => asbestProben.map(p => [nrKennung(p), p.z3, p.storniert ? 'storniert' : !p.nrFest ? '' : etikettGedruckt(p) ? 'gedruckt' : 'fest']));
    const alles = () => page.evaluate(() => JSON.stringify([asbestProben, feldprotokolle, asbestNummern]));

    // 1) Nummern vom Beutel genau so, auch mit Lücken und quer zur Reihenfolge der Einheiten; Projekt zählt danach mit A. Nicht bestätigt: fest, aber nicht gedruckt.
    let d1 = datei([E(1, 'Wandputz', 'EG Flur', [1, 4]), E(2, 'Deckenputz', 'EG Küche', [2]), E(3, 'Fliesenkleber', 'EG Bad', [-7])]);
    let o = await oeffnen(d1);
    assert.equal(o.fehler, ''); assert.equal(o.haken, false, 'kein Haken nötig – die Nummern stehen schon auf den Beuteln');
    assert.match(o.info, /Nummern von den Beuteln: A1, A2, A4, A7\./); assert.match(o.info, /nicht bestätigt: A7 – diese Etiketten bitte hier drucken/); assert.match(o.info, /zählen in diesem Projekt damit für sich als A1, A2/);
    await ok();
    assert.deepEqual(await liste(), [['A1', 'Wandputz', 'gedruckt'], ['A4', 'Wandputz', 'gedruckt'], ['A2', 'Deckenputz', 'gedruckt'], ['A7', 'Fliesenkleber', 'fest']]);
    assert.deepEqual(await page.evaluate(() => etikettAuswahl(asbestProben).map(nrKennung)), ['A7'], '„Nur neue“ druckt nur, was vor Ort fehlt');
    assert.deepEqual(await page.evaluate(() => feldprotokolle[0].mp.map(m => m.w.probenNr)), ['A1', 'A4', 'A2', 'A7']);

    // 2) Dieselbe Liste noch einmal: gleiche Nummern, nichts doppelt; A7 inzwischen bestätigt, A1 verworfen, A8 dazu
    await oeffnen(d1); await ok(); assert.equal((await liste()).length, 4);
    await oeffnen(datei([E(1, 'Wandputz', 'EG Flur', [4]), E(2, 'Deckenputz', 'EG Küche', [2, 8]), E(3, 'Fliesenkleber', 'EG Bad', [7])])); await ok();
    assert.deepEqual(await liste(), [['A1', 'Wandputz', 'gedruckt'], ['A4', 'Wandputz', 'gedruckt'], ['A2', 'Deckenputz', 'gedruckt'], ['A7', 'Fliesenkleber', 'gedruckt'], ['A8', 'Deckenputz', 'gedruckt']]);
    // Verworfene letzte Probe einer Einheit: keine Geisterprobe daneben. In LabelKit storniert: bleibt storniert
    await page.evaluate(() => probeStornieren(asbestProben.find(p => p._nr === 2), { grund: 'Test' }));
    o = await oeffnen(datei([E(1, 'Wandputz', 'EG Flur', [4]), E(2, 'Deckenputz', 'EG Küche', [2, 8]), E(3, 'Fliesenkleber', 'EG Bad', [])])); assert.match(o.info, /Hier storniert und bleibt es: A2/); await ok();
    assert.equal((await liste()).length, 5); assert.deepEqual((await liste())[2], ['A2', 'Deckenputz', 'storniert']);

    // 3) Andere Liste mit schon vergebener Nummer: wird genannt, nichts ändert sich
    let vor = await alles();
    o = await oeffnen(datei([E(1, 'Estrich', 'KG', [8, 9])], { id: 'ak-auf-2' }));
    assert.equal(o.ok, false); assert.match(o.fehler, /A8 gehört hier schon zu „Deckenputz, EG Küche“, in der Datei zu „Estrich, KG“\./); assert.match(o.fehler, /frei ab A10\./);
    assert.match(await page.evaluate(t => asbestKitUebernehmen(asbestKitLesen(t), {}).fehler, datei([E(1, 'Estrich', 'KG', [8, 9])], { id: 'ak-auf-2' })), /A8 gehört hier schon/);
    assert.equal(await alles(), vor, 'nichts geändert');
    // freie Nummern gehen (zweite Person ab A21)
    o = await oeffnen(datei([E(1, 'Estrich', 'KG', [21, 22])], { id: 'ak-auf-2' })); assert.equal(o.fehler, ''); await ok();
    assert.deepEqual((await liste()).slice(-2), [['A21', 'Estrich', 'gedruckt'], ['A22', 'Estrich', 'gedruckt']]);
    // dieselbe Nummer, aber bei einer anderen Einheit derselben Liste
    o = await oeffnen(datei([E(1, 'Wandputz', 'EG Flur', []), E(2, 'Deckenputz', 'EG Küche', [4])])); assert.match(o.fehler, /Aufkleber A4 gehörte bei der ersten Übernahme zu „Wandputz, EG Flur“, jetzt zu „Deckenputz, EG Küche“/);
    // Liste danach ohne Aufkleber
    const ohne = JSON.parse(datei([E(1, 'Wandputz', 'EG Flur', [4])], { fassung: 1 })); delete ohne.nummern;
    o = await oeffnen(JSON.stringify(ohne)); assert.equal(o.ok, false); assert.match(o.fehler, /schon mit Aufklebern übernommen/);

    // 4) Feste P-Nummern bei den Asbestproben: gesperrt mit Erklärung. Lose Asbestproben im Projekt: weichen dahinter aus, PAK bleibt
    await leer(); await page.evaluate(() => { addAsbest(); renummerieren(); nummernFestlegen([asbestProben], 'Etiketten'); }); vor = await alles();
    o = await oeffnen(d1); assert.equal(o.ok, false); assert.match(o.fehler, /schon feste Nummern der Reihe P \(P1\)/); assert.equal(await alles(), vor);
    await leer(); await page.evaluate(() => { addProbe(); addAsbest(); asbestProben[0].z3 = 'Altbestand'; renummerieren(); nummernFestlegen([proben], 'Etiketten'); });
    await oeffnen(d1); await ok();
    assert.deepEqual((await liste())[0], ['A8', 'Altbestand', '']); assert.deepEqual((await liste()).slice(1).map(x => x[0]), ['A1', 'A4', 'A2', 'A7']); assert.equal(await page.evaluate(() => nrKennung(proben[0])), 'P1');

    // 5) Erst ohne Aufkleber übernommen (nichts gedruckt), dann mit: dieselben Zeilen, keine doppelten. Mit Etikett: gesperrt, sagt wie weiter
    await leer(); const fass1 = JSON.parse(d1); fass1.fassung = 1; delete fass1.nummern;
    await oeffnen(JSON.stringify(fass1)); await ok(); assert.equal((await liste()).length, 4); await oeffnen(d1); await ok();
    assert.deepEqual((await liste()).map(x => x[0]), ['A1', 'A4', 'A2', 'A7']);
    await leer(); await oeffnen(JSON.stringify(fass1)); await page.evaluate(() => { document.getElementById('lk-ak-nr').checked = true; }); await ok(); await page.evaluate(() => nummernFestlegen([asbestProben], 'Etiketten'));
    o = await oeffnen(d1); assert.match(o.fehler, /Damit nichts doppelt ankommt: Probe A1 hier stornieren/);

    // 6) Laborprobe von Hand: Mischprobe ohne Etikett hinter den Aufklebern. Zweiter Termin mit deren Nummer: sie weicht aus, solange sie nicht beim Labor ist
    await leer(); const lp = { laborproben: [{ nr: 1, aus: [{ einheit: 1, ep: 1 }, { einheit: 2, ep: 1 }] }] };
    await oeffnen(datei([E(1, 'Wandputz', 'EG Flur', [1]), E(2, 'Wandputz', 'EG Bad', [2])], lp)); await ok();
    assert.deepEqual(await page.evaluate(() => asbestProben.map(p => nrKennung(p) + (istAsbestMischprobe(p) ? ' ' + p.z3 : ''))), ['A1', 'A2', 'A3 Mischprobe aus Proben A1, A2'], 'Mischprobe folgt');
    const zwei = datei([E(1, 'Wandputz', 'EG Flur', [1]), E(2, 'Wandputz', 'EG Bad', [2]), E(3, 'Estrich', 'KG', [3])], lp);
    o = await oeffnen(zwei); assert.match(o.info, /bekommt eine neue Nummer dahinter: A3/); await ok();
    assert.deepEqual((await page.evaluate(() => asbestProben.map(p => nrKennung(p) + (istAsbestMischprobe(p) ? ' MP' : '')))).sort(), ['A1', 'A2', 'A3', 'A4 MP']);

    // 6b) Schon übernommene Probe und neue Probe in einer Laborprobe, neue Matrix im Dialog: Die Matrix der früheren gilt für alle (Codex #97)
    await leer();
    const matrizes = await page.evaluate(([a, b, putz]) => { const neu = 'Bituminöse Proben / Kleber';
      asbestKitUebernehmen(asbestKitLesen(a), { 1: putz }); const r = asbestKitUebernehmen(asbestKitLesen(b), { 1: neu, 2: neu });
      return [r.fehler || '', r.matrixFest, asbestProben.map(p => [nrKennung(p), p.matrix])]; },
      [datei([E(1, 'Wandputz', 'EG Flur', [1])]), datei([E(1, 'Wandputz', 'EG Flur', [1]), E(2, 'Deckenputz', 'EG Küche', [2])], lp), PUTZ]);
    assert.deepEqual(matrizes, ['', 1, [['A1', PUTZ], ['A2', PUTZ], ['A3', PUTZ]]]);

    // 7) Kaputte Datei: nie still anders nummerieren
    for (const [k, re] of [[x => { x.nummern.pop(); }, /ohne Nummer/], [x => { x.nummern[1].nr = 'A1'; }, /A1 doppelt/], [x => { delete x.nummern; }, /keine Nummern/], [x => { x.nummern[0].nr = 'P1'; }, /„P1“/], [x => { x.fassung = 3; }, /kennt nur Fassung 1 und 2/]]) {
      const x = JSON.parse(d1); k(x); o = await oeffnen(JSON.stringify(x)); assert.match(o.fehler, re); assert.equal(o.ok, false);
    }
    await page.evaluate(() => document.getElementById('lk-dlg-asbestkit').close());

    // 8) Leere Etiketten auf dem Bogen: keine Proben, 12 je Seite ab dem Startfeld, danach rückt das Feld weiter
    await leer(); await page.evaluate(() => { window.__html = ''; window.open = () => ({ document: { write: h => { window.__html += h; }, close() {} } }); bogenStartSetzen(3); druckZielSetzen('bogen'); leereEtikettenOeffnen(); });
    assert.deepEqual(await page.evaluate(() => [document.getElementById('lk-leer-von').value, document.getElementById('lk-leer-bis').value, document.getElementById('lk-leer-zahl').textContent]), ['1', '40', '40 Etiketten, 4 Bogen']);
    await page.click('#lk-leer-ok');
    const b = await page.evaluate(() => { const x = new DOMParser().parseFromString(window.__html, 'text/html'); return { n: [...x.querySelectorAll('.e .n')].map(e => e.textContent), s: x.querySelectorAll('.s').length, frei: x.querySelectorAll('.s:first-of-type .l').length,
      t: x.querySelector('.e').textContent, proben: asbestProben.length, a: asbestNummern, feld: bogenStartFeld() }; });
    assert.deepEqual([b.n.length, b.n[0], b.n[39], b.s, b.proben, b.a, b.feld], [40, 'Probe A1', 'Probe A40', 4, 0, '', 7]);
    assert.match(b.t, /99\.9010.*Probe A1.*Asbestverdacht.*Datum: _+/);
    // Rolle: PDF mit einer Seite je Etikett
    await page.evaluate(() => { bogenStartSetzen(1); leereEtikettenOeffnen(); }); await page.check('input[name="lk-leer-ziel"][value="rolle"]'); await page.fill('#lk-leer-von', '21'); await page.fill('#lk-leer-bis', '23');
    await page.click('#lk-leer-ok'); await page.waitForFunction(() => !document.getElementById('rpdf-speichern').disabled);
    const pdf = await page.evaluate(async () => ({ name: rollePdfDatei.name, seiten: ((await rollePdfDatei.text()).match(/\/Type \/Page(?!s)/g) || []).length, proben: asbestProben.length }));
    assert.deepEqual(pdf, { name: '99.9010_Leere_Etiketten_A21-A23.pdf', seiten: 3, proben: 0 });
    assert.ok(await page.evaluate(() => { const e = leerRolleEtikett(100); return rolleBreiteMm(e.links, rolleGroessen(e).unten, 400) <= ROLLE_PLATZ_MM && /Datum: _{6,}$/.test(e.links); }), 'Zeile passt');
    await page.evaluate(() => document.getElementById('lk-dlg-rolle-pdf').close());
    // schon vergebene Nummern und feste P-Nummern: gesperrt
    await oeffnen(d1); await ok(); await page.evaluate(() => leereEtikettenOeffnen()); assert.equal(await page.inputValue('#lk-leer-von'), '8');
    await page.fill('#lk-leer-von', '1'); assert.match(await page.textContent('#lk-leer-fehler'), /A1, A2, A4, A7 sind in diesem Projekt schon vergeben\. Frei ab A8\./); assert.equal(await page.isDisabled('#lk-leer-ok'), true);
    await page.evaluate(() => document.getElementById('lk-dlg-leer').close());
    await leer(); await page.evaluate(() => { addAsbest(); renummerieren(); nummernFestlegen([asbestProben], 'Etiketten'); leereEtikettenOeffnen(); }); assert.match(await page.textContent('#lk-leer-fehler'), /feste Nummern der Reihe P/);
    assert.deepEqual(errors, []);
    console.log('asbestkit-aufkleber-browser: ok (' + name + ')');
  } finally { await browser.close(); server.close(); }
})().catch(e => { console.error(e); process.exit(1); });
