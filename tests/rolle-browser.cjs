// Etiketten auf der Rolle (5.7.0, Phomemo M110, 50 × 30 mm) – in der echten Oberfläche, mit PDF aus Chromium.
// Ausschließlich erfundene Daten im isolierten Browserkontext. node tests/rolle-browser.cjs [chromium]
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const os = require('node:os');
const path = require('node:path');
const playwright = require('./tempo.cjs');
const { schritt } = require('./lk-ui.cjs');
const name = process.argv[2] || 'chromium';

// Seiten eines PDF aus Chromium: Anzahl und MediaBox (pt), ohne zusätzliche Bibliothek
function pdfSeiten(buf) {
  const t = buf.toString('latin1');
  const n = (t.match(/\/Type\s*\/Page(?![s\w])/g) || []).length;
  const boxen = [...t.matchAll(/\/MediaBox\s*\[\s*([\d.]+)\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)\s*\]/g)].map(m => [m[3] - m[1], m[4] - m[2]]);
  return { n, boxen };
}
const mm = pt => pt * 25.4 / 72;

// Testdaten: alle vier Arten, eine stornierte Probe, Bohrkern, Bohrmehl, eindeutige Texte für Raum/Ort, Beaufschlagung, Oberfläche, Notiz
function daten() {
  zeigWillkommen();
  document.querySelectorAll('.modal-overlay.open').forEach(m => m.classList.remove('open'));
  document.querySelectorAll('dialog[open]').forEach(d => d.close());
  window.gedruckt = [];
  window.open = (url) => { if (url) { window.gedruckt.push(window.blobs[url]); return {}; } return { document: { write(h) { window.gedruckt.push(h); }, close() {} } }; };
  window.blobs = {};
  const alt = URL.createObjectURL.bind(URL);
  URL.createObjectURL = b => { const u = alt(b); window.blobs[u] = b; return u; };
  document.getElementById('proj-nr').value = '26.0999';
  probenStartNr = 109;
  const t = (k) => ({ z2: 'RAUMORT-' + k, z3: 'BEAUFSCHLAGUNG-' + k, z4: 'OBERFLAECHE-' + k, notiz: 'NOTIZ-' + k, datum: '2026-12-02', matrix: 'Wischprobe', cm2: '100' });
  addProbe(t('a')); addProbe({ ...t('b'), storniert: { am: '2026-12-01T10:00:00Z', kuerzel: 'TST', grund: 'Test' }, nrFest: { am: '2026-12-01T10:00:00Z', anlass: 'storniert' } }); addProbe({ ...t('c'), cm2: '600', datum: '2026-12-01' });
  addChloridProbe({ ...t('d') });
  addAsbest({ z2: 'RAUMORT-e', z3: 'BAUTEIL-e', z4: 'BINDUNG-e', notiz: 'NOTIZ-e', datum: '2026-12-02', matrix: 'Putz' }, true);
  addSonstige({ matrix: 'Bohrkern', bkBez: 'BK-7', bkId: 'BK-7.1', bkVon: 0, bkBis: 5, bkGesamt: 10, bkSegment: 1, notiz: 'NOTIZ-f', datum: '2026-12-02' });
  addSonstige({ matrix: 'Bohrkern', bkBez: 'BK-7', bkId: 'BK-7.2', bkVon: 5, bkBis: 10, bkGesamt: 10, bkSegment: 2, notiz: 'NOTIZ-g', datum: '2026-12-02' });
  addSonstige({ z2: 'RAUMORT-h', matrix: 'Bauschutt', tiefe: '2–5 mm', datum: '2026-12-02' });
  const bm = document.getElementById('svb-bohrmehl'); if (bm) bm.checked = true;
  renummerieren(); renderTable(); renderChloridTable(); renderAsbestTable(); renderSonstigeTable();
  lkSchritt(2);
}

(async () => {
  const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'));
  const server = http.createServer((req, res) => {
    if (req.url.split('?')[0] === '/spektron-ordner.js') { res.writeHead(200, { 'content-type': 'application/javascript; charset=utf-8' }); res.end(fs.readFileSync(path.join(__dirname, '..', 'spektron-ordner.js'))); return; }
    res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }); res.end(html);
  });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const url = `http://127.0.0.1:${server.address().port}/index.html`;
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'lk-rolle-'));
  let browser;
  try {
    browser = await playwright[name].launch();
    const context = await browser.newContext({ viewport: { width: 1400, height: 900 }, acceptDownloads: true });
    await context.addInitScript(() => { localStorage.setItem('willkommen-gelesen', '1'); localStorage.setItem('druckprofil-skip', '1'); localStorage.setItem('mosaik-kuerzel', 'TST'); });
    const errors = [];
    async function frisch() {
      const page = await context.newPage();
      page.on('pageerror', e => errors.push(e.message));
      page.on('dialog', d => d.accept());
      await page.goto(url);
      await page.evaluate(() => document.fonts.ready);
      await page.evaluate(daten);
      await page.waitForFunction(() => document.body.dataset.lkSchritt === '2');
      return page;
    }
    const status = page => page.evaluate(() => [proben, chloridProben, asbestProben, sonstigeProben].map(l => l.map(p => p.nrFest ? p.nrFest.anlass : null)));
    // Ein Rollen-Dokument in einer eigenen Seite prüfen: Inhalt, Maße, PDF
    const dokumente = [];
    async function pruefeDokument(doc, erwartet, mitStreifen) {
      dokumente.push(doc);
      const p = await context.newPage();
      await p.setContent(doc.replace(/<script>[\s\S]*?<\/script>/g, ''));
      await p.evaluate(() => document.fonts.ready);
      const r = await p.evaluate(() => [...document.querySelectorAll('.rolle-etikett')].map(e => {
        const box = e.getBoundingClientRect(), k = [...e.children].map(c => c.getBoundingClientRect());
        const nr = e.querySelector('.rolle-nr'), links = e.querySelector('.rolle-links'), proj = e.querySelector('.rolle-projekt');
        return {
          w: box.width, h: box.height, projekt: proj.innerText.replace(/\s+/g, ' ').trim(), gekuerzt: proj.scrollHeight > proj.clientHeight + 1,
          probe: nr.textContent, zusatz: e.querySelector('.rolle-probe small')?.textContent || '', links: links.textContent,
          rechts: e.querySelector('.rolle-rechts')?.textContent || '', firma: e.querySelector('.rolle-firma').textContent, text: e.textContent,
          innen: k.every(b => b.left >= box.left - .5 && b.right <= box.right + .5 && b.top >= box.top - .5 && b.bottom <= box.bottom + .5),
          folge: k.every((b, i) => i === 0 || b.top >= k[i - 1].bottom - .5),
          nrPasst: nr.getBoundingClientRect().right <= box.right && nr.scrollWidth <= nr.clientWidth + .5,
          untenPasst: links.scrollWidth <= links.clientWidth + .5 && e.querySelector('.rolle-unten').scrollWidth <= e.querySelector('.rolle-unten').clientWidth + .5,
          firmaPasst: e.querySelector('.rolle-firma').scrollWidth <= e.querySelector('.rolle-firma').clientWidth + .5,
          grau: [...e.querySelectorAll('*')].concat(e).some(x => { const s = getComputedStyle(x); return !/^rgba?\(0, 0, 0(, 1)?\)$/.test(s.color) || !/^(rgba\(0, 0, 0, 0\)|rgb\(255, 255, 255\))$/.test(s.backgroundColor); })
        };
      }));
      assert.equal(r.length, erwartet.length, 'genau so viele Etiketten wie gewählte, nicht stornierte Proben');
      r.forEach((x, i) => {
        const e = erwartet[i];
        assert.ok(Math.abs(x.w - 50 * 96 / 25.4) < 1 && Math.abs(x.h - 30 * 96 / 25.4) < 1, 'Etikett 50 × 30 mm');
        assert.equal(x.probe, e.probe, 'Probe n wie Probenreferenz der Übergabe');
        assert.equal(x.zusatz, e.zusatz ? '· ' + e.zusatz : '');
        assert.equal(x.links, e.links); assert.equal(x.rechts, e.rechts);
        assert.equal(x.projekt, e.projekt);
        assert.equal(x.firma, 'SV Dr. Schiffers & Partner · Würselen');
        assert.ok(!/RAUMORT|BEAUFSCHLAGUNG|OBERFLAECHE|BAUTEIL|BINDUNG|NOTIZ|Wischprobe|Materialprobe|Gouleystr|52146/.test(x.text), 'keine Beschreibung auf dem Etikett: ' + x.text);
        assert.ok(x.innen && x.folge, 'nichts läuft über, nichts überdeckt sich: ' + x.probe);
        assert.ok(x.nrPasst && x.untenPasst && x.firmaPasst, 'nichts abgeschnitten: ' + x.probe);
        assert.equal(x.grau, false, 'rein schwarz auf weiß');
        if (e.gekuerzt !== undefined) assert.equal(x.gekuerzt, e.gekuerzt);
      });
      assert.equal(await p.locator('.rolle-streifen').count(), mitStreifen ? 1 : 0);
      await p.emulateMedia({ media: 'print' });
      const pdf = pdfSeiten(await p.pdf({ preferCSSPageSize: true, printBackground: true }));
      assert.equal(pdf.n, erwartet.length, 'PDF: eine Seite je Etikett, keine leere');
      for (const [w, h] of pdf.boxen) assert.ok(Math.abs(mm(w) - 50) < .5 && Math.abs(mm(h) - 30) < .5, 'PDF-Seite 50 × 30 mm: ' + mm(w).toFixed(2) + ' × ' + mm(h).toFixed(2));
      await p.close();
    }
    // Erwartung aus den Laborübergaben (Spalten Probenreferenz und Probenahmedatum) – nicht aus dem Etikett-Code
    const ausUebergabe = page => page.evaluate(() => {
      renderUebergabe(); renderChloridUebergabe(); renderAsbestUebergabe(); renderSonstigeUebergabe();
      return ['uebergabe-output', 'chlorid-uebergabe-output', 'asbest-uebergabe-output', 'sonstige-uebergabe-output']
        .map(id => [...document.querySelectorAll('#' + id + ' tbody tr')].map(tr => [tr.cells[0].textContent, tr.cells[3].textContent]));
    });
    const ART = ['PAK', 'Chlorid', 'Asbest', 'Sonstige'];
    function erwartung(ueb, arten, projekt) {
      const rechts = { 'Probe 109': '100 cm²', 'Probe 111': '600 cm²', 'Probe 112': '100 cm²', 'Probe 116': '2–5 mm' };
      const art = { 'Probe 116': 'Bohrmehl' };
      const zusatz = { 'Probe 114': 'BK-7.1', 'Probe 115': 'BK-7.2' };
      const out = [];
      arten.forEach(a => ueb[a].forEach(([probe, datum]) => out.push({ probe, zusatz: zusatz[probe] || '', links: (zusatz[probe] ? 'Bohrkern' : art[probe] || ART[a]) + ' · ' + datum, rechts: rechts[probe] || '', projekt })));
      return out;
    }

    // ── 1. Wahl in Schritt ②: vorbelegt Bogen, Rolle gemerkt (Neuladen), nicht in der Projektdatei
    let page = await frisch();
    assert.equal(await page.locator('#lk-s2-ziel input[value="bogen"]').isChecked(), true, 'vorbelegt Bogen A4');
    assert.equal(await page.locator('.lk-rolle-vorschau:not([hidden])').count(), 0);
    await page.locator('#lk-s2-ziel label', { hasText: 'Rolle 50×30 (M110)' }).click();
    await page.waitForFunction(() => document.querySelectorAll('#lk-rolle-pak .rolle-etikett').length === 2);
    assert.equal(await page.evaluate(() => localStorage.getItem('lk-druckziel')), 'rolle');
    assert.equal(await page.evaluate(() => getComputedStyle(document.getElementById('etiketten-output')).display), 'none', 'A4-Seiten verdeckt');
    const vorschau = await page.evaluate(() => { const e = document.querySelector('#lk-rolle-pak .rolle-etikett').getBoundingClientRect(); return [e.width, e.height]; });
    assert.ok(Math.abs(vorschau[0] - 50 * 96 / 25.4) < 1 && Math.abs(vorschau[1] - 30 * 96 / 25.4) < 1, 'Vorschau in echter Größe');
    assert.ok(!/druckziel|rolle/i.test(await page.evaluate(() => JSON.stringify(buildProjektSaveData()))), 'Projektdatei ohne neues Feld');
    await page.evaluate(() => { druckprofilZiel(); });
    assert.deepEqual(await page.evaluate(() => [document.getElementById('druckprofil-bogen').hidden, document.getElementById('druckprofil-rolle').hidden]), [true, false], 'Druckeinstellungen: Block M110');
    // 5.7.2: nur, was am echten M110 erprobt ist (Basti, 03.12.2026) – Papierformat wörtlich wie im Edge-Druckdialog, Querformat
    const block = await page.locator('#druckprofil-rolle').innerText();
    assert.match(block, /Phomemo M110[\s\S]*„50 x 30mm“[\s\S]*Querformat[\s\S]*„An Druckbereich anpassen“[\s\S]*Seiten pro Blatt/);
    assert.match(block, /Vor dem Drucken auf die Vorschau schauen[\s\S]*hoch oder abgeschnitten[\s\S]*nicht drucken/);
    assert.match(block, /Direkt aus LabelKit drucken ist noch nicht erprobt/);
    assert.ok(!/100\s*%|Ränder|Kopf-/.test(block), 'Direktdruck-Einstellungen (Ränder, 100 %) erst nach dem Versuch am Drucker');
    assert.equal(await page.locator('#druckprofil-rolle a[href="docs/rolle-testetiketten/Pruefetikett_Rolle_50x30.html"]').count(), 1, 'Link zum Prüf-Etikett');
    assert.ok(fs.existsSync(path.join(__dirname, '..', 'docs/rolle-testetiketten/Pruefetikett_Rolle_50x30.html')), 'Prüf-Etikett liegt im Repo');
    // Hinweis neben der Überschrift in Schritt ② folgt der Wahl
    assert.equal(await page.locator('#tab-etiketten .lk-druckhinweis').innerText(), 'Rolle: Papierformat „50 x 30mm“ · Querformat – erprobt über „Als PDF“');
    await page.reload(); await page.evaluate(() => document.fonts.ready); await page.evaluate(daten);
    await page.waitForFunction(() => document.querySelector('#lk-s2-ziel input[value="rolle"]')?.checked === true);
    assert.equal(await page.locator('#lk-s2-ziel [data-rolle-datei]').count(), 1, 'Knopf Etiketten-Datei bei Rolle');
    // gelbe Zeile nur ohne Projektnummer
    assert.equal(await page.locator('#lk-z-rolle-nr').count(), 0);
    await page.close();

    // ── 2. „Als PDF“ (Chlorid) folgt der Wahl → Anlass „Etiketten-PDF“, nur Chlorid fest
    page = await frisch();
    await page.locator('#tab-chlorid-etiketten button', { hasText: 'Als PDF' }).click();
    await page.waitForFunction(() => window.gedruckt.length === 1 && window.gedruckt[0] instanceof Blob);
    let ueb = await ausUebergabe(page);
    await pruefeDokument(await page.evaluate(() => window.gedruckt[0].text()), erwartung(ueb, [1], '26.0999'), true);
    assert.deepEqual(await status(page), [[null, 'storniert', null], ['Etiketten-PDF'], [null], [null, null, null]], 'nur Chlorid fest, Anlass Etiketten-PDF');
    // „Nur diese drucken“ (PAK) → Druckfenster Rolle, Anlass „Etiketten“
    await page.locator('#tab-etiketten button', { hasText: 'Nur diese drucken' }).click();
    assert.equal(await page.evaluate(() => window.gedruckt.length), 2);
    await pruefeDokument(await page.evaluate(() => window.gedruckt[1]), erwartung(ueb, [0], '26.0999'), false);
    assert.match(await page.evaluate(() => window.gedruckt[1]), /window\.print\(\)/, 'Druckfenster druckt von selbst');
    assert.deepEqual((await status(page))[0], ['Etiketten', 'storniert', 'Etiketten']);
    await page.close();

    // ── 3. „Alle Etiketten drucken“ (Hauptaktion) mit Projektordner und langem Namen (engster Fall: zweizeilig + „Probe 112“)
    page = await frisch();
    await page.evaluate(() => { PROJEKTORDNER.state.proj = { nr: '26.0999', ort: 'Musterstraße 12 Beispielstadt-Nord, Halle 3 Ost, Werkstattgebäude hinten', name: 'x' }; lkNachZeichnen(); });
    await page.waitForFunction(() => !!document.getElementById('lk-z-rolle-name'));
    assert.match(await page.locator('#lk-z-rolle-name').innerText(), /Projektname gekürzt[\s\S]*Projektnummer steht vollständig/);
    assert.equal(await page.locator('#lk-haupt').innerText(), 'Alle Etiketten drucken →');
    await page.locator('#lk-haupt').click();
    ueb = await ausUebergabe(page);
    const alle = erwartung(ueb, [0, 1, 2, 3], '26.0999 Musterstraße 12 Beispielstadt-Nord, Halle 3 Ost, Werkstattgebäude hinten');
    alle.forEach(e => { e.gekuerzt = true; });
    assert.deepEqual(alle.map(e => e.probe), ['Probe 109', 'Probe 111', 'Probe 112', 'Probe 113', 'Probe 114', 'Probe 115', 'Probe 116'], 'Testdaten wie gedacht (storniert 110 fehlt)');
    assert.equal(alle.find(e => e.probe === 'Probe 113').rechts, '', 'Asbest ohne Fläche');
    await pruefeDokument(await page.evaluate(() => window.gedruckt[0]), alle, false);
    assert.deepEqual(await status(page), [['Etiketten', 'storniert', 'Etiketten'], ['Etiketten'], ['Etiketten'], ['Etiketten', 'Etiketten', 'Etiketten']], 'Nummern fest wie beim Bogen');
    await page.waitForFunction(() => document.getElementById('lk-haupt').textContent === 'Weiter zum Laborauftrag →');
    assert.equal(await page.locator('#lk-neben').innerText(), 'Alle Etiketten drucken', 'Schritt ② gilt als gedruckt');
    await page.close();

    // ── 4. Popup blockiert → nichts fest, Schritt ② offen
    page = await frisch();
    await page.evaluate(() => { window.open = () => null; });
    await page.locator('#lk-haupt').click();
    assert.deepEqual(await status(page), [[null, 'storniert', null], [null], [null], [null, null, null]]);
    assert.equal(await page.locator('#lk-haupt').innerText(), 'Alle Etiketten drucken →');
    await page.close();

    // ── 5. „Welche Proben?“: nur die gewählten (auswahl) – ohne Projektordner nur die Nummer
    page = await frisch();
    await page.evaluate(() => { const alt = window.auswahl; window.auswahl = l => alt(l).slice(0, 1); druckenAlleEtiketten(); });
    ueb = await ausUebergabe(page);
    await pruefeDokument(await page.evaluate(() => window.gedruckt[0]), erwartung(ueb, [0, 1, 2, 3], '26.0999'), false);
    assert.deepEqual(await status(page), [['Etiketten', 'storniert', null], ['Etiketten'], ['Etiketten'], ['Etiketten', null, null]], 'nur Gewählte werden fest');
    await page.close();

    // ── 5b. Eigene Projektnummer bei Asbest/Sonstige (wie im Namen der Laborübergabe) – Name nur, wo die Nummer zum Ordner passt
    page = await frisch();
    await page.evaluate(() => { document.getElementById('asbest-proj-nr').value = '26.0777'; PROJEKTORDNER.state.proj = { nr: '26.0999', ort: 'Musterweg 4 Beispielstadt', name: 'x' }; druckenAlleEtiketten(); });
    ueb = await ausUebergabe(page);
    const je = erwartung(ueb, [0, 1, 2, 3], '26.0999 Musterweg 4 Beispielstadt');
    je.find(e => e.probe === 'Probe 113').projekt = '26.0777';
    await pruefeDokument(await page.evaluate(() => window.gedruckt[0]), je, false);
    assert.match(await page.evaluate(() => uebergabeDateiname('asbest')), /^26\.0777_Asbest_/, 'Übergabe Asbest mit derselben Nummer');
    await page.close();

    // ── 6. Ohne Projektnummer: gelbe Zeile, Etikett ohne Nummer
    page = await frisch();
    await page.evaluate(() => { document.getElementById('proj-nr').value = ''; lkNachZeichnen(); });
    await page.waitForFunction(() => !!document.getElementById('lk-z-rolle-nr'));
    assert.match(await page.locator('#lk-z-rolle-nr').innerText(), /Projektnummer fehlt/);
    await page.evaluate(() => drucken());
    ueb = await ausUebergabe(page);
    await pruefeDokument(await page.evaluate(() => window.gedruckt[0]), erwartung(ueb, [0], ''), false);
    await page.close();

    // ── 7. Etiketten-Datei für den Laptop: Abbruch → nichts; gespeichert → fest, Schritt ② erledigt, Datei druckt allein
    page = await frisch();
    await page.evaluate(() => { window.showSaveFilePicker = () => Promise.reject(Object.assign(new Error('abgebrochen'), { name: 'AbortError' })); });
    await page.locator('#lk-s2-ziel [data-rolle-datei]').click();
    await page.waitForTimeout(300);
    assert.deepEqual(await status(page), [[null, 'storniert', null], [null], [null], [null, null, null]], 'Abbruch: nichts fest');
    assert.equal(await page.locator('#lk-haupt').innerText(), 'Alle Etiketten drucken →', 'Abbruch: Schritt ② offen');
    await page.evaluate(() => { window.showSaveFilePicker = async () => ({ name: 'x.html', createWritable: async () => { throw new Error('gesperrt'); } }); });
    page.removeAllListeners('dialog');
    let frage = '';
    page.on('dialog', d => { if (/konnte nicht geschrieben werden/.test(d.message())) { frage = d.message(); d.dismiss(); } else d.accept(); });
    await page.locator('#lk-s2-ziel [data-rolle-datei]').click();
    await page.waitForTimeout(300);
    assert.match(frage, /Stattdessen als Download speichern\?/, 'Schreibfehler wird gemeldet');
    assert.deepEqual(await status(page), [[null, 'storniert', null], [null], [null], [null, null, null]], 'Schreibfehler, Download abgelehnt: nichts fest');
    await page.evaluate(() => {
      window.datei = null;
      window.showSaveFilePicker = async (opt) => ({ name: opt.suggestedName, createWritable: async () => ({ async write(b) { window.datei = { name: opt.suggestedName, id: opt.id, text: await b.text() }; }, async close() {} }) });
    });
    await page.locator('#lk-s2-ziel [data-rolle-datei]').click();
    await page.waitForFunction(() => window.datei && document.getElementById('lk-haupt').textContent === 'Weiter zum Laborauftrag →');
    const datei = await page.evaluate(() => window.datei);
    assert.match(datei.name, /^26\.0999_Etiketten_Rolle_\d{2}\.\d{2}\.\d{4}\.html$/);
    assert.deepEqual(await status(page), [['Etiketten', 'storniert', 'Etiketten'], ['Etiketten'], ['Etiketten'], ['Etiketten', 'Etiketten', 'Etiketten']], 'gespeichert: Nummern fest');
    assert.ok(!/<script/i.test(datei.text), 'kein Skript in der Datei');
    assert.ok(!/(src|href)\s*=\s*["']?(https?:|\/\/)|url\(\s*(?!["']?data:)/i.test(datei.text), 'nichts aus dem Netz');
    assert.match(datei.text, /@font-face[^}]*IBM Plex Sans[^}]*data:font\/woff2/, 'Schrift eingebettet');
    const hinweis = await page.evaluate(() => ROLLE_HINWEIS);
    assert.ok(datei.text.includes(hinweis), 'Druckhinweis im Streifen der Datei');
    assert.match(hinweis, /„50 x 30mm“[\s\S]*Querformat[\s\S]*„An Druckbereich anpassen“[\s\S]*Vorschau/);
    ueb = await ausUebergabe(page);
    await pruefeDokument(datei.text, erwartung(ueb, [0, 1, 2, 3], '26.0999'), true);
    // geschriebene Datei allein öffnen: file://, ohne JavaScript, ohne Netz → PDF
    const f = path.join(tmp, datei.name);
    fs.writeFileSync(f, datei.text);
    const offline = await browser.newContext({ javaScriptEnabled: false, offline: true });
    const fp = await offline.newPage();
    await fp.goto('file://' + f);
    await fp.waitForTimeout(300);
    assert.equal(await fp.locator('.rolle-etikett').count(), 7);
    await fp.emulateMedia({ media: 'print' });
    const fpdf = pdfSeiten(await fp.pdf({ preferCSSPageSize: true, printBackground: true }));
    assert.equal(fpdf.n, 7, 'Datei allein: 7 Seiten');
    for (const [w, h] of fpdf.boxen) assert.ok(Math.abs(mm(w) - 50) < .5 && Math.abs(mm(h) - 30) < .5, 'Datei allein: 50 × 30 mm');
    await offline.close();
    await page.close();

    // ── 7b. Wahl in einem zweiten Fenster ändern: das erste zeigt sie sofort
    page = await frisch();
    const zweites = await frisch();
    await zweites.locator('#lk-s2-ziel label', { hasText: 'Bogen A4 (12 Etiketten)' }).click();
    await page.waitForFunction(() => document.querySelector('#lk-s2-ziel input[value="bogen"]')?.checked === true);
    await zweites.locator('#lk-s2-ziel label', { hasText: 'Rolle 50×30 (M110)' }).click();
    await page.waitForFunction(() => document.querySelector('#lk-s2-ziel input[value="rolle"]')?.checked === true);
    await zweites.close(); await page.close();

    // ── 8. Zurück auf Bogen: A4-Seiten wieder sichtbar, Knopf weg
    page = await frisch();
    await page.locator('#lk-s2-ziel label', { hasText: 'Bogen A4 (12 Etiketten)' }).click();
    await page.waitForFunction(() => getComputedStyle(document.getElementById('etiketten-output')).display !== 'none' && document.getElementById('lk-rolle-pak').hidden);
    assert.equal(await page.locator('#lk-s2-ziel [data-rolle-datei]').count(), 0);
    assert.equal(await page.evaluate(() => localStorage.getItem('lk-druckziel')), 'bogen');
    assert.equal(await page.locator('#tab-etiketten .lk-druckhinweis').innerText(), 'Drucken mit Skalierung 100 % · Ränder: keine', 'Bogen-Hinweis wie bisher');
    const rollenHinweis = await page.evaluate(() => ROLLE_HINWEIS);
    await page.close();

    // ── 9. Testetiketten und Prüf-Etikett (docs/rolle-testetiketten): derselbe Hinweis; Prüf-Etikett = eine Seite 50 × 30 mm, Strich 40 mm
    const docs = path.join(__dirname, '..', 'docs', 'rolle-testetiketten');
    for (const f of ['Testetiketten_Rolle_50x30.html', 'Pruefetikett_Rolle_50x30.html']) {
      const t = fs.readFileSync(path.join(docs, f), 'utf8');
      assert.ok(t.includes(rollenHinweis), f + ': derselbe Druckhinweis wie in LabelKit');
      assert.ok(!/Ränder <b>keine<\/b>|Skalierung <b>100 %<\/b>/.test(t), f + ': alter Hinweis weg');
      assert.match(t, /@font-face[^}]*IBM Plex Sans[^}]*data:font\/woff2/, f + ': Schrift eingebettet');
    }
    const pctx = await browser.newContext({ javaScriptEnabled: false, offline: true });
    const pp = await pctx.newPage();
    await pp.goto('file://' + path.join(docs, 'Pruefetikett_Rolle_50x30.html'));
    await pp.evaluate(() => document.fonts.ready);
    const masse = await pp.evaluate(() => { const r = s => document.querySelector(s).getBoundingClientRect(); return { e: r('.pruef'), rahmen: r('.rahmen'), strich: r('.strich'), probe: getComputedStyle(document.querySelector('.probe')).fontSize, ecken: [...document.querySelectorAll('.ecke')].map(x => x.textContent) }; });
    const px = v => v * 25.4 / 96;
    assert.ok(Math.abs(px(masse.e.width) - 50) < .1 && Math.abs(px(masse.e.height) - 30) < .1, 'Prüf-Etikett 50 × 30 mm');
    assert.ok(Math.abs(px(masse.rahmen.left - masse.e.left) - 1.5) < .05 && Math.abs(px(masse.e.bottom - masse.rahmen.bottom) - 1.5) < .05, 'Rahmen 1,5 mm vom Rand');
    assert.ok(Math.abs(px(masse.strich.width) - 40) < .05, 'Strich genau 40 mm');
    assert.equal(masse.probe, (23 * 96 / 72).toFixed(4).replace(/\.?0+$/, '') + 'px', '„Probe 7“ in 23 pt');
    assert.deepEqual(masse.ecken, ['oben links', 'oben rechts', 'unten links', 'unten rechts']);
    await pp.emulateMedia({ media: 'print' });
    const ppdf = pdfSeiten(await pp.pdf({ preferCSSPageSize: true, printBackground: true }));
    assert.equal(ppdf.n, 1, 'Prüf-Etikett: eine Seite');
    assert.ok(Math.abs(mm(ppdf.boxen[0][0]) - 50) < .5 && Math.abs(mm(ppdf.boxen[0][1]) - 30) < .5, 'Prüf-Etikett: PDF-Seite 50 × 30 mm');
    await pctx.close();

    if (process.env.ROLLE_DOKUMENTE) fs.writeFileSync(process.env.ROLLE_DOKUMENTE, JSON.stringify(dokumente));
    assert.deepEqual(errors, []);
    console.log('rolle-browser: OK');
  } finally {
    if (browser) await browser.close();
    server.close();
    fs.rmSync(tmp, { recursive: true, force: true });
  }
})().catch(e => { console.error(e); process.exit(1); });
