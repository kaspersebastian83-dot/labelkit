// LabelKit 5.20.0: Nach dem Speichern leuchten nur die Zeilen auf, die seit dem letzten Speichern neu oder geändert sind.
// Ausschließlich erfundene Daten; Ordnerzugriff im privaten Browser-Speicher, Browserdialog nicht nötig.
'use strict';
const assert = require('node:assert/strict'), fs = require('node:fs'), http = require('node:http'), path = require('node:path');
const playwright = require('./tempo.cjs'), ui = require('./lk-ui.cjs');
const name = process.argv[2] || 'chromium', root = path.join(__dirname, '..'), P = '99.9002 Teststadt';

(async () => {
  const server = http.createServer((q, r) => {
    const f = path.join(root, decodeURIComponent(new URL(q.url, 'http://x').pathname).slice(1) || 'index.html');
    if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
    r.writeHead(200, {'content-type': f.endsWith('.html') ? 'text/html; charset=utf-8' : f.endsWith('.js') ? 'application/javascript; charset=utf-8' : 'application/octet-stream'}); r.end(fs.readFileSync(f));
  });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const browser = await playwright[name].launch();
  try {
    for (const ruhig of [false, true]) {
      const ctx = await browser.newContext({viewport: {width: 1440, height: 900}, reducedMotion: ruhig ? 'reduce' : 'no-preference'});
      await ctx.addInitScript(() => {
        localStorage.setItem('willkommen-gelesen', '1');
        window.geleuchtet = [];   // jede grüne Zelle: Tabelle, Zeile, Dauer, Verlauf
        const a = Element.prototype.animate;
        Element.prototype.animate = function (k, o) {
          if (JSON.stringify(k).includes('43,157,99')) {
            const tr = this.closest('tr'); window.geleuchtet.push({wo: tr ? tr.parentElement.id + ':' + tr.dataset.idx : this.className, ms: o.duration, verlauf: o.easing});
          }
          return a.call(this, k, o);
        };
      });
      const page = await ctx.newPage(), errors = [];
      page.on('pageerror', e => errors.push(e.message));
      page.on('dialog', d => d.accept());
      await page.goto(`http://127.0.0.1:${server.address().port}/index.html`);
      const kann = await page.evaluate(async () => { try { const r = await navigator.storage.getDirectory(); const h = await r.getFileHandle('p', {create: true}); if (!h.createWritable) return false; const w = await h.createWritable(); await w.write('x'); await w.close(); await r.removeEntry('p'); return !!window.showDirectoryPicker; } catch (e) { return false; } });
      if (!kann) { console.log(`SKIP (${name}): kein schreibbarer Ordnerzugriff`); return; }
      await page.evaluate(async P => {
        const r = await navigator.storage.getDirectory(), dir = await r.getDirectoryHandle(P, {create: true});
        await dir.getDirectoryHandle('Laboraufträge', {create: true});
        await PROJEKTORDNER.oeffnen(dir);
      }, P);
      const holen = async () => { await page.waitForTimeout(150); return page.evaluate(() => { const g = window.geleuchtet; window.geleuchtet = []; return {zeilen: [...new Set(g.map(x => x.wo))].sort(), g}; }); };
      const speichern = async () => { await page.evaluate(() => { window.geleuchtet = []; }); await page.keyboard.press('Control+s'); await page.waitForFunction(() => /^(Alles gespeichert|Gespeichert)/i.test(document.getElementById('header-save-status').textContent.trim())); return holen(); };

      // 1) Neue Zeilen leuchten – nur in der Tabelle, die gerade zu sehen ist
      await ui.art(page, 'pak');
      await page.evaluate(() => { for (const z2 of ['Küche', 'Bad', 'Flur']) { addProbe(); const p = proben[proben.length - 1]; Object.assign(p, {z2, z3: BEAUFSCHLAGUNG[0], z4: OBERFLAECHEN[0]}); } addChloridProbe(); chloridProben[0].z2 = 'Bad'; renderTable(); renderChloridTable(); markUnsaved(); });
      let r = await speichern();
      assert.deepEqual(r.zeilen, ['proben-tbody:0', 'proben-tbody:1', 'proben-tbody:2'], 'alle neuen Zeilen der sichtbaren Tabelle');
      assert.ok(r.g.every(x => x.ms === 900 && x.verlauf === (ruhig ? 'steps(1, end)' : 'ease-out')), 'ohne Animationen: ruhige Fläche');

      // 2) Nur eine Zeile geändert → nur sie leuchtet; das Auswahl-Häkchen zählt nicht
      await page.evaluate(() => { proben[0].checked = true; proben[1].z2 = 'Bad OG'; renderTable(); markUnsaved(); });
      assert.deepEqual((await speichern()).zeilen, ['proben-tbody:1']);

      // 3) Gleich noch einmal speichern: nichts Neues, nichts leuchtet
      assert.deepEqual((await speichern()).zeilen, []);

      // 4) Misslingt das Speichern, leuchtet nichts – beim nächsten geglückten schon
      await page.evaluate(() => { proben[2].z2 = 'Flur EG'; renderTable(); markUnsaved(); window.echt = FileSystemFileHandle.prototype.createWritable; FileSystemFileHandle.prototype.createWritable = async () => { throw new DOMException('kein Schreibrecht', 'NotAllowedError'); }; window.geleuchtet = []; });
      await page.keyboard.press('Control+s'); await page.waitForTimeout(900);
      assert.deepEqual((await holen()).zeilen, [], 'nichts gespeichert, nichts grün');
      await page.evaluate(() => { FileSystemFileHandle.prototype.createWritable = window.echt; });
      assert.deepEqual((await speichern()).zeilen, ['proben-tbody:2']);

      // 5) Kartenansicht: die Karte leuchtet
      await page.evaluate(() => { toggleKartenAnsicht(); proben[0].z2 = 'Küche EG'; renderTable(); markUnsaved(); });
      r = await speichern(); assert.equal(r.g.length, 1, 'eine Karte'); assert.match(r.zeilen[0], /probe-karte/);
      await page.evaluate(() => toggleKartenAnsicht());

      // 6) Projekt neu öffnen: Geladenes leuchtet nicht, danach nur das Geänderte
      await page.reload();
      await page.evaluate(async P => { await PROJEKTORDNER.oeffnen(await (await navigator.storage.getDirectory()).getDirectoryHandle(P)); }, P);
      await page.waitForFunction(() => proben.length === 3);
      assert.deepEqual((await holen()).zeilen, [], 'beim Öffnen leuchtet nichts');
      await ui.art(page, 'pak');
      await page.evaluate(() => { proben[2].z2 = 'Flur KG'; renderTable(); markUnsaved(); });
      assert.deepEqual((await speichern()).zeilen, ['proben-tbody:2']);
      assert.deepEqual(errors, []);
      await page.evaluate(async P => { try { await (await navigator.storage.getDirectory()).removeEntry(P, {recursive: true}); } catch (e) {} }, P);
      await ctx.close();
    }
    console.log(`OK (${name}): nach dem Speichern leuchten nur neue und geänderte Zeilen`);
  } finally { await browser.close(); server.close(); }
})().catch(e => { console.error(e); process.exit(1); });
