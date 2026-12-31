// LabelKit 5.7.3 – F7 (Fehlersuche Dezember 2026, Lauf 1): Gelbe Zeile „Ungespeicherte Eingaben vom …“ am Handy (390 px).
// Vorher stand der Text links in einer schmalen Spalte, die Knöpfe rechts daneben; „Verwerfen“ lag außerhalb, die Seite scrollte seitlich.
// Jetzt bei schmaler Ansicht die Knöpfe unter dem Text, ohne seitliches Scrollen – beide Fassungen der Zeile („Wiederherstellen“ und
// „Als Datei herunterladen“). Ab 820 px (iPad) unverändert: Knöpfe rechts neben dem Text in einer Zeile.
// node tests/entwurf-handy-browser.cjs [chromium]
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const playwright = require('./tempo.cjs');

const name = process.argv[2] || 'chromium';
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'));

(async () => {
  const server = http.createServer((req, res) => {
    if (req.url.split('?')[0] === '/spektron-ordner.js') { res.writeHead(200, {'content-type': 'application/javascript; charset=utf-8'}); res.end(fs.readFileSync(path.join(__dirname, '..', 'spektron-ordner.js'))); return; }
    res.writeHead(200, {'content-type': 'text/html; charset=utf-8'}); res.end(html);
  });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const url = `http://127.0.0.1:${server.address().port}/index.html`;
  const browser = await playwright[name].launch();
  const errors = [];
  const messen = async (breite, passt) => {
    const ctx = await browser.newContext({viewport: {width: breite, height: 844}});
    await ctx.addInitScript(() => { try { localStorage.setItem('willkommen-gelesen', '1'); } catch (e) {} });
    const page = await ctx.newPage();
    page.on('pageerror', e => errors.push(e.message));
    await page.clock.setFixedTime(new Date('2026-12-03T10:00:00'));
    await page.goto(url);
    await page.evaluate(() => { document.querySelectorAll('.modal-overlay.open').forEach(m => m.classList.remove('open')); document.querySelectorAll('dialog[open]').forEach(d => d.close()); });
    // Angebot wie nach einem geschlossenen Fenster mit ungespeicherten Eingaben (10 Proben, Projekt 26.9999)
    // Seite fertig aufgebaut abwarten (die Leiste mit den gelben Zeilen entsteht beim Start), dann die Zeile zeichnen – bis sie da ist
    await page.waitForSelector('#lk-warnungen', {state: 'attached'});
    await page.waitForFunction(passt => { entwurfAngebot = {k: 'lk-entwurf:test', o: {zeit: '2026-12-03T09:00:00.000Z', anzahl: 10, nr: '26.9999'}, passt}; entwurfZeile();
      const z = document.getElementById('lk-entwurf'); return !!z && !z.hidden && z.querySelectorAll('button').length === 2; }, passt);
    await page.waitForTimeout(100);
    const m = await page.evaluate(() => {
      const z = document.getElementById('lk-entwurf'), t = z.querySelector('span').getBoundingClientRect(), k = [...z.querySelectorAll('button')].map(b => b.getBoundingClientRect());
      return {sichtbar: !z.hidden, seite: document.documentElement.scrollWidth, fenster: window.innerWidth, zeile: Math.round(z.getBoundingClientRect().right),
        knoepfeRechts: Math.round(Math.max(...k.map(r => r.right))), knoepfeOben: Math.round(Math.min(...k.map(r => r.top))), textUnten: Math.round(t.bottom), textOben: Math.round(t.top), anzahl: k.length};
    });
    await ctx.close();
    return m;
  };
  for (const passt of [true, false]) {
    const art = passt ? '„Wiederherstellen“' : '„Als Datei herunterladen“';
    const h = await messen(390, passt);
    assert.ok(h.sichtbar, 'Zeile sichtbar');
    assert.equal(h.anzahl, 2);
    assert.ok(h.seite <= h.fenster, `390 px, ${art}: kein seitliches Scrollen (Seite ${h.seite} px)`);
    assert.ok(h.knoepfeRechts <= h.fenster, `390 px, ${art}: „Verwerfen“ im Bild (rechts ${h.knoepfeRechts} px)`);
    assert.ok(h.knoepfeOben >= h.textUnten, `390 px, ${art}: Knöpfe unter dem Text`);
    for (const breite of [820, 1366]) {
      const b = await messen(breite, passt);
      assert.ok(b.seite <= b.fenster, `${breite} px: kein seitliches Scrollen`);
      assert.ok(b.knoepfeOben < b.textUnten, `${breite} px, ${art}: Knöpfe weiter rechts neben dem Text (unverändert)`);
    }
  }
  assert.deepEqual(errors, [], 'keine Fehler');
  console.log(`OK Ungespeicherte Eingaben am Handy (${name}): 390 px Knöpfe unter dem Text, kein seitliches Scrollen; 820/1366 px unverändert neben dem Text`);
  await browser.close(); server.close();
})().catch(async e => { console.error(e); process.exitCode = 1; process.exit(1); });
