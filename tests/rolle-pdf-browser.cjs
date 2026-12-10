// LabelKit 5.8.0 – Etiketten-PDF 50 × 30 mm, von LabelKit selbst gebaut (Handy → Teilen an die Phomemo-App „Print Master“).
// Ausschließlich erfundene Daten im isolierten Browserkontext. node tests/rolle-pdf-browser.cjs [chromium|webkit]
//  1. Handy (iPhone-/Android-Ansicht, Touch): „Alle Etiketten drucken“ bei Rolle öffnet den PDF-Dialog statt des Druckfensters;
//     die PDF hat je Etikett eine Seite von genau 50 × 30 mm, die Nummern werden fest (Anlass „Etiketten-PDF“), Schritt ② gilt als gedruckt.
//  2. Inhalt der Seiten: Bild 800 × 480 (406 dpi), Druck nur innerhalb des Etikettenrands, Kopf/Mitte/unten/Firmenzeile haben Schwärzung,
//     und das Bild gleicht dem Etikett, wie der Browser es selbst zeichnet (Screenshot des Etiketts, mittlere Abweichung klein).
//  3. „Teilen …“ übergibt genau diese PDF (navigator.share nachgestellt); ohne Teilen-Funktion nur „PDF speichern“.
//  4. Handy: Knopf „Etiketten-PDF teilen …“ statt „Etiketten-Datei speichern (für den Laptop)“; Willkommensfenster ohne Überstand.
//  5. Laptop (Maus): „Drucken“ und „Als PDF“ unverändert (Fenster), zusätzlich „Etiketten-PDF 50×30 speichern“ mit Laptop-Hinweis.
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const zlib = require('node:zlib');
const playwright = require('playwright');
const name = process.argv[2] || 'chromium';

// Seiten und Bilder einer PDF aus LabelKit (Aufbau bekannt: je Seite ein Bild /Im0, DeviceGray 8 bit, FlateDecode)
function pdfLesen(buf) {
  const t = buf.toString('latin1');
  const boxen = [...t.matchAll(/\/MediaBox\s*\[\s*([\d.]+)\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)\s*\]/g)].map(m => [(m[3] - m[1]) * 25.4 / 72, (m[4] - m[2]) * 25.4 / 72]);
  const bilder = [];
  const re = /\/Subtype \/Image \/Width (\d+) \/Height (\d+) \/ColorSpace \/DeviceGray \/BitsPerComponent 8( \/Filter \/FlateDecode)? \/Length (\d+) >>\nstream\n/g;
  let m;
  while ((m = re.exec(t))) {
    const start = m.index + m[0].length, roh = buf.subarray(start, start + Number(m[4]));
    bilder.push({ w: Number(m[1]), h: Number(m[2]), px: m[3] ? zlib.inflateSync(roh) : roh });
  }
  const xref = /startxref\n(\d+)\n%%EOF\n$/.exec(t);
  return { n: (t.match(/\/Type \/Page(?![s\w])/g) || []).length, boxen, bilder, xrefOk: !!xref && t.slice(Number(xref[1]), Number(xref[1]) + 4) === 'xref' };
}
// Schwärzung (Anteil Pixel < 128) in einem Bereich in mm
function schwarz(b, x0, y0, x1, y1) {
  const s = b.w / 50; let n = 0, d = 0;
  for (let y = Math.round(y0 * s); y < Math.round(y1 * s); y++) for (let x = Math.round(x0 * s); x < Math.round(x1 * s); x++) { n++; if (b.px[y * b.w + x] < 128) d++; }
  return n ? d / n : 0;
}

(async () => {
  const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'));
  const server = http.createServer((req, res) => {
    if (req.url.split('?')[0] === '/spektron-ordner.js') { res.writeHead(200, { 'content-type': 'application/javascript; charset=utf-8' }); res.end(fs.readFileSync(path.join(__dirname, '..', 'spektron-ordner.js'))); return; }
    res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }); res.end(html);
  });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const url = `http://127.0.0.1:${server.address().port}/index.html`;
  const browser = await playwright[name].launch();
  const errors = [];
  const handy = { viewport: { width: 393, height: 852 }, isMobile: name !== 'firefox', hasTouch: true, deviceScaleFactor: 2 };
  // Handy-Browser (Safari, Chrome Android) haben keine Ordnerauswahl – wie dort (seit 5.8.0 ohne Browser-Hinweis am Handy)
  const ohneOrdnerwahl = () => { try { delete window.showDirectoryPicker; window.showDirectoryPicker = undefined; } catch (e) {} };
  async function seite(opt, ziel) {
    const ctx = await browser.newContext({ ...opt, acceptDownloads: true });
    if (opt.hasTouch) await ctx.addInitScript(ohneOrdnerwahl);
    await ctx.addInitScript(z => { localStorage.setItem('willkommen-gelesen', '1'); localStorage.setItem('mosaik-kuerzel', 'TST'); localStorage.setItem('druckprofil-skip', '1'); if (z) localStorage.setItem('lk-druckziel', z); }, ziel);
    const page = await ctx.newPage();
    page.on('pageerror', e => errors.push(e.message));
    page.on('dialog', d => d.accept());
    await page.goto(url);
    await page.evaluate(() => document.fonts.ready);
    // Browser-Hinweis (ohne Ordnerauswahl) wie ein Nutzer mit „Weiter“ schließen, falls er kommt
    // (auch am Laptop in Browsern ohne Ordnerauswahl, z. B. WebKit/Safari)
    { const w = page.locator('#browser-hinweis-weiter'); await w.waitFor({ state: 'visible', timeout: 5000 }).then(() => w.click(), () => {}); }
    return { ctx, page };
  }
  const daten = page => page.evaluate(() => {
    document.querySelectorAll('.modal-overlay.open').forEach(m => m.classList.remove('open'));
    document.querySelectorAll('dialog[open]').forEach(d => d.close());
    document.getElementById('proj-nr').value = '26.0999';
    probenStartNr = 112;
    const t = k => ({ z2: 'RAUMORT-' + k, z3: 'gereinigt', z4: 'Aufsicht', datum: '2026-12-07', matrix: 'Wischprobe', cm2: '100' });
    addProbe(t('a')); addProbe({ ...t('b'), cm2: '600' });
    addChloridProbe(t('c'));
    addSonstige({ matrix: 'Bohrkern', bkBez: 'BK-7', bkId: 'BK-7.1-SEHR-LANGE-KENNUNG-XYZ', bkVon: 0, bkBis: 5, bkGesamt: 10, bkSegment: 1, datum: '2026-12-07' });
    renummerieren(); renderTable(); renderChloridTable(); renderSonstigeTable();
    lkSchritt(2);
  });
  const fest = page => page.evaluate(() => [proben, chloridProben, sonstigeProben].map(l => l.map(p => p.nrFest ? p.nrFest.anlass : null)));
  const fertig = page => page.waitForFunction(() => !document.getElementById('rpdf-speichern').disabled || /nicht erstellt/.test(document.getElementById('rpdf-stand').textContent), null, { timeout: 30000 });
  try {
    // ── 1. Handy: Hauptknopf → PDF-Dialog
    {
      const { ctx, page } = await seite(handy, 'rolle');
      assert.equal(await page.evaluate(() => rolleHandy()), true, 'Touch ohne Maus gilt als Handy');
      await daten(page);
      await page.waitForFunction(() => document.body.dataset.lkSchritt === '2');
      assert.deepEqual(await page.locator('#lk-s2-ziel button').allInnerTexts(), ['Etiketten-PDF teilen …'], 'Handy: kein Knopf für die Laptop-Datei');
      assert.match(await page.locator('#tab-etiketten .lk-druckhinweis').innerText(), /^Rolle am Handy: /);
      let fenster = 0; page.context().on('page', () => fenster++);
      assert.deepEqual(await fest(page), [[null, null], [null], [null]]);
      await page.locator('#lk-haupt').tap();
      await fertig(page);
      assert.equal(fenster, 0, 'kein Druckfenster am Handy');
      const stand = await page.locator('#rpdf-stand').innerText();
      assert.equal(stand, '26.0999_Etiketten_Rolle_' + await page.evaluate(() => new Date().toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' })) + '.pdf · 4 Etiketten · je Etikett eine Seite 50 × 30 mm');
      assert.ok(await page.locator('#rpdf-handy').isVisible() && !(await page.locator('#rpdf-laptop').isVisible()), 'Handy-Hinweis');
      assert.equal(await page.locator('#rpdf-teilen').isVisible(), await page.evaluate(() => { try { return !!(navigator.canShare && navigator.share && navigator.canShare({ files: [rollePdfDatei] })); } catch (e) { return false; } }), '„Teilen …“ nur, wenn der Browser Dateien teilen kann');
      assert.deepEqual(await fest(page), [['Etiketten-PDF', 'Etiketten-PDF'], ['Etiketten-PDF'], ['Etiketten-PDF']], 'Nummern fest wie bei „Als PDF“');
      const [dl] = await Promise.all([page.waitForEvent('download'), page.locator('#rpdf-speichern').tap()]);
      const buf = fs.readFileSync(await dl.path());
      assert.equal(dl.suggestedFilename(), stand.split(' · ')[0]);
      assert.equal(buf.subarray(0, 8).toString('latin1'), '%PDF-1.4');
      const pdf = pdfLesen(buf);
      assert.ok(pdf.xrefOk, 'Querverweistabelle an der angegebenen Stelle');
      assert.equal(pdf.n, 4, 'eine Seite je Etikett');
      for (const [w, h] of pdf.boxen) assert.ok(Math.abs(w - 50) < .01 && Math.abs(h - 30) < .01, 'Seite 50 × 30 mm: ' + w + ' × ' + h);
      assert.equal(pdf.bilder.length, 4);
      // ── 2. Inhalt
      for (const b of pdf.bilder) {
        assert.equal(b.w, 800); assert.equal(b.h, 480); assert.equal(b.px.length, 800 * 480);
        assert.equal(schwarz(b, 0, 0, 50, 1.2) + schwarz(b, 0, 28.8, 50, 30) + schwarz(b, 0, 0, 2.2, 30) + schwarz(b, 47.8, 0, 50, 30), 0, 'nichts im Rand');
        assert.ok(schwarz(b, 2.5, 1.5, 47.5, 6) > .03, 'Kopf (Projektnummer)');
        assert.ok(schwarz(b, 2.5, 9, 47.5, 19) > .08, 'Mitte („Probe n“)');
        assert.ok(schwarz(b, 2.5, 21, 47.5, 25.5) > .03, 'untere Zeile');
        assert.ok(schwarz(b, 8, 26, 42, 28.5) > .02, 'Firmenzeile');
      }
      await page.locator('#lk-dlg-rolle-pdf [data-zu]').tap();
      await page.waitForFunction(() => document.getElementById('lk-haupt').textContent.startsWith('Weiter zum Laborauftrag'));
      // gleich dem Etikett, wie der Browser es selbst zeichnet (Screenshot in 16 px/mm)
      const vergleich = await page.evaluate(async () => {
        const liste = rolleAuswahl(ROLLE_ARTEN);
        const h = document.createElement('div'); h.style.cssText = 'position:fixed;left:0;top:0;z-index:2147483647;background:#fff';
        h.innerHTML = rolleEtikettHtml(liste[3].e, liste[3].projekt); document.body.appendChild(h);
        const cv = rolleAufCanvas(h.firstChild, 16);
        return { url: cv.toDataURL('image/png') };
      });
      const shot = await page.locator('body > div:last-child > .rolle-etikett').screenshot({ scale: 'device' });
      const pruefer = await browser.newPage();
      const abw = await pruefer.evaluate(async ([a, b]) => {
        const lade = src => new Promise((ok, f) => { const i = new Image(); i.onload = () => ok(i); i.onerror = f; i.src = src; });
        const [x, y] = await Promise.all([lade(a), lade(b)]);
        const W = 400, H = 240, px = img => { const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); g.drawImage(img, 0, 0, W, H); return g.getImageData(0, 0, W, H).data; };
        const p = px(x), q = px(y); let s = 0, dunkelP = 0, dunkelQ = 0;
        for (let i = 0; i < p.length; i += 4) { s += Math.abs(p[i] - q[i]); if (p[i] < 128) dunkelP++; if (q[i] < 128) dunkelQ++; }
        return { mittel: s / (W * H), dunkelP, dunkelQ };
      }, [vergleich.url, 'data:image/png;base64,' + shot.toString('base64')]);
      await pruefer.close();
      if (process.env.LK_ZEIG) console.log(abw);
      assert.ok(abw.mittel < 25, 'PDF-Bild gleicht dem Etikett im Browser (mittlere Abweichung ' + abw.mittel.toFixed(1) + ')');
      assert.ok(Math.abs(abw.dunkelP - abw.dunkelQ) / abw.dunkelQ < .15, 'gleich viel Schwärzung: ' + abw.dunkelP + ' / ' + abw.dunkelQ);
      await page.evaluate(() => document.querySelector('body > div:last-child').remove());
      // ── 3. Teilen (nachgestellt) aus „Als PDF“ (nur Chlorid)
      await page.evaluate(() => { window.__geteilt = []; navigator.canShare = () => true; navigator.share = d => { window.__geteilt.push(d.files.map(f => [f.name, f.type, f.size])); return Promise.resolve(); }; });
      await page.locator('#tab-chlorid-etiketten button', { hasText: 'Als PDF' }).tap();
      await page.waitForFunction(() => !document.getElementById('rpdf-teilen').hidden, null, { timeout: 30000 });
      await page.locator('#rpdf-teilen').tap();
      const geteilt = await page.evaluate(() => window.__geteilt);
      assert.equal(geteilt.length, 1); assert.equal(geteilt[0].length, 1);
      assert.equal(geteilt[0][0][1], 'application/pdf');
      assert.equal(await page.evaluate(() => rollePdfDatei.size), geteilt[0][0][2]);
      assert.equal(fenster, 0);
      // Zwei Aufträge nacheinander, der ältere wird zuletzt fertig: es bleibt die PDF des jüngeren (Codex PR #84)
      const reihenfolge = await page.evaluate(async () => {
        document.getElementById('lk-dlg-rolle-pdf').close();
        const echt = rollePdfErzeugen;
        rollePdfErzeugen = async liste => { const b = await echt(liste); await new Promise(r => setTimeout(r, liste.length > 1 ? 400 : 0)); return b; };
        try {
          rolleEtikettenPdf(ROLLE_ARTEN); document.getElementById('lk-dlg-rolle-pdf').close();
          rolleEtikettenPdf(['chlorid']);
          await new Promise(r => setTimeout(r, 1500));
          return [rollePdfDatei.size, document.getElementById('rpdf-stand').textContent];
        } finally { rollePdfErzeugen = echt; }
      });
      assert.match(reihenfolge[1], / · 1 Etikett · /, 'Dialog zeigt den jüngeren Auftrag');
      assert.equal(reihenfolge[0], geteilt[0][0][2], 'es bleibt die PDF des jüngeren Auftrags (nur Chlorid)');
      await ctx.close();
    }
    // ── 4. Willkommensfenster am Handy: „Los geht's“ im Fenster
    {
      const ctx = await browser.newContext(handy);
      await ctx.addInitScript(ohneOrdnerwahl);
      const page = await ctx.newPage();
      await page.goto(url);
      const k = page.locator('#willkommen-fuss .btn');
      await k.waitFor();
      assert.equal(await page.evaluate(() => document.getElementById('modal-browser-hinweis').open), false, 'Handy: kein Fenster „keine Ordnerauswahl“');
      const [fuss, knopf] = await Promise.all([page.locator('#willkommen-fuss').boundingBox(), k.boundingBox()]);
      assert.ok(knopf.x >= fuss.x - .5 && knopf.x + knopf.width <= fuss.x + fuss.width + .5, '„Los geht\'s“ ragt nicht über den Rand');
      await ctx.close();
    }
    // ── 5. Laptop: Druckwege unverändert, zusätzlicher Knopf
    {
      const { ctx, page } = await seite({ viewport: { width: 1400, height: 900 } }, 'rolle');
      assert.equal(await page.evaluate(() => rolleHandy()), false);
      await daten(page);
      assert.deepEqual(await page.locator('#lk-s2-ziel button').allInnerTexts(), ['Etiketten-PDF 50×30 speichern', 'Etiketten-Datei speichern (für den Laptop)']);
      assert.equal(await page.locator('#tab-etiketten .lk-druckhinweis').innerText(), 'Rolle: Papierformat „50 x 30mm“ · Querformat – erprobt über „Als PDF“');
      const [pop] = await Promise.all([ctx.waitForEvent('page'), page.locator('#tab-etiketten button', { hasText: 'Als PDF' }).click()]);
      await pop.close();
      assert.equal(await page.evaluate(() => document.getElementById('lk-dlg-rolle-pdf').open), false, 'Laptop: „Als PDF“ wie bisher');
      // 5.10.0: „Als PDF“ hat die PAK-Etiketten ausgegeben – vorgewählt sind jetzt nur die neuen, „Alle“ nimmt wieder alle 4
      assert.match(await page.locator('#lk-z-welche').innerText(), /Nur neue \(2\)[\s\S]*Alle \(4\)/);
      await page.locator('#lk-s2-ziel [data-rolle-pdf]').click();
      await fertig(page);
      assert.ok(await page.locator('#rpdf-laptop').isVisible() && !(await page.locator('#rpdf-handy').isVisible()), 'Laptop-Hinweis');
      const [dl] = await Promise.all([page.waitForEvent('download'), page.locator('#rpdf-speichern').click()]);
      assert.equal(pdfLesen(fs.readFileSync(await dl.path())).n, 2, 'nur die neuen');
      await page.locator('#lk-dlg-rolle-pdf [data-zu]').click();
      await page.locator('input[name="lk-etikettwahl"][value="alle"]').check();
      await page.locator('#lk-s2-ziel [data-rolle-pdf]').click();
      await fertig(page);
      const [dl2] = await Promise.all([page.waitForEvent('download'), page.locator('#rpdf-speichern').click()]);
      assert.equal(pdfLesen(fs.readFileSync(await dl2.path())).n, 4, '„Alle“');
      await ctx.close();
    }
    assert.deepEqual(errors, [], 'keine Fehler in der Seite');
    console.log('✓ rolle-pdf-browser (' + name + ')');
  } finally {
    await browser.close();
    server.close();
  }
})().catch(e => { console.error(e); process.exit(1); });
