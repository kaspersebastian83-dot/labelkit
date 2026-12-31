// LabelKit 5.21.0: ein schneller zweiter Klick druckt, speichert und löscht nicht; Doppelklick bleibt im Feld; cm² nur durch Tippen;
// „Rückgängig“ nach dem Löschen; fehlende Angaben vor dem Drucken. Ausschließlich erfundene Daten.
'use strict';
const assert = require('node:assert/strict'), fs = require('node:fs'), http = require('node:http'), path = require('node:path');
const playwright = require('playwright');
const name = process.argv[2] || 'chromium', root = path.join(__dirname, '..');

(async () => {
  const server = http.createServer((q, r) => {
    const f = path.join(root, decodeURIComponent(new URL(q.url, 'http://x').pathname).slice(1) || 'index.html');
    if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
    r.writeHead(200, {'content-type': f.endsWith('.html') ? 'text/html; charset=utf-8' : f.endsWith('.js') ? 'application/javascript; charset=utf-8' : 'application/octet-stream'}); r.end(fs.readFileSync(f));
  });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const browser = await playwright[name].launch(), errors = [];
  const neu = async () => {
    const ctx = await browser.newContext({viewport: {width: 1366, height: 768}, locale: 'de-DE'});
    await ctx.addInitScript(() => {
      localStorage.setItem('willkommen-gelesen', '1'); localStorage.setItem('druckprofil-skip', '1');
      window.gedruckt = 0; window.open = () => { window.gedruckt++; return {document: {write() {}, close() {}}, focus() {}, print() {}, closed: false, addEventListener() {}}; };
    });
    const page = await ctx.newPage(); page.setDefaultTimeout(8000);
    page.on('pageerror', e => errors.push(e.message)); page.on('dialog', d => d.accept());
    await page.goto(`http://127.0.0.1:${server.address().port}/index.html`);
    await page.waitForFunction(() => typeof window.lkSchritt === 'function' && document.getElementById('lk-haupt').textContent);
    await page.evaluate(() => {
      const nr = document.getElementById('proj-nr'); nr.value = '99.9002'; nr.dispatchEvent(new Event('change'));
      ['EG Küche', 'EG Wohnzimmer', 'EG Flur', 'OG Bad', 'OG Diele'].forEach(z2 => addProbe({z1: '99.9002', z2, z3: 'verrußt', z4: 'Ansicht', datum: '2026-12-15', matrix: 'Wischprobe', cm2: '600'}, true));
      for (let i = 0; i < 3; i++) { addChloridProbe(); Object.assign(chloridProben[i], {z1: '99.9002', z2: 'Raum ' + i, z4: 'Ansicht', datum: '2026-12-15', matrix: 'Wischprobe', cm2: '140'}); }
      undoStack = []; renummerieren(); renderTable(); renderChloridTable(); lkNachZeichnen();
    });
    await page.waitForTimeout(700);
    return page;
  };
  const st = page => page.evaluate(() => ({s: document.body.dataset.lkSchritt, pak: proben.map(p => p.z2), cl: chloridProben.map(p => p.z2), fest: proben.filter(p => p.nrFest).length, druck: gedruckt,
    meldung: document.getElementById('flash').style.display === 'block' ? document.getElementById('flash').textContent : ''}));
  // zwei Klicks an derselben Stelle, wie mit der Maus
  const doppel = async (page, ort, ms) => {
    await ort.scrollIntoViewIfNeeded(); const b = await ort.boundingBox();
    await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
    await page.mouse.down(); await page.mouse.up(); await page.waitForTimeout(ms);
    await page.mouse.down({clickCount: 2}); await page.mouse.up({clickCount: 2}); await page.waitForTimeout(350);
  };
  const zelle = (page, i, feld) => page.locator('#proben-tbody tr').nth(i).locator(feld);
  const faelle = {
    async 'Weiter zu Etiketten: der zweite Klick druckt nicht'() {
      for (const ms of [60, 200, 400]) {
        const page = await neu(); await doppel(page, page.locator('#lk-haupt'), ms);
        const z = await st(page); assert.deepEqual([z.s, z.druck, z.fest], ['2', 0, 0], ms + ' ms');
        if (ms === 400) { await page.waitForTimeout(900); await page.locator('#lk-haupt').click(); await page.waitForTimeout(300); const d = await st(page); assert.equal(d.druck, 1, 'ein einzelner Klick druckt'); assert.equal(d.fest, 5); }
        await page.context().close();
      }
    },
    async 'Drucken doppelt geklickt: einmal gedruckt, bleibt in Schritt 2'() {
      const page = await neu(); await page.evaluate(() => lkSchritt(2)); await page.waitForTimeout(200);
      await doppel(page, page.locator('#lk-haupt'), 250); const z = await st(page); assert.deepEqual([z.s, z.druck], ['2', 1]);
      await page.waitForTimeout(900); await page.locator('#lk-haupt').click(); await page.waitForTimeout(200); assert.equal((await st(page)).s, '3');
    },
    async 'löschen doppelt: nur eine Probe weg; Rückgängig bringt sie zurück'() {
      const page = await neu(), alle = (await st(page)).pak;
      await doppel(page, zelle(page, 1, 'button[title="Löschen"]'), 150);
      let z = await st(page); assert.deepEqual(z.pak, alle.filter(x => x !== 'EG Wohnzimmer')); assert.match(z.meldung, /^Probe 2 „EG Wohnzimmer“ gelöscht/);
      assert.equal(await page.evaluate(() => document.getElementById('fokus-panel').classList.contains('open')), false, 'kein Seitenpanel');
      await page.locator('#flash button').click(); z = await st(page); assert.deepEqual(z.pak, alle); assert.match(z.meldung, /Probe 2 ist wieder da/);
      await page.evaluate(() => switchMainTab('chlorid')); await page.waitForTimeout(600);
      await doppel(page, page.locator('#chlorid-tbody tr').nth(0).locator('button[title="Löschen"]'), 150);
      z = await st(page); assert.deepEqual(z.cl, ['Raum 1', 'Raum 2']); assert.match(z.meldung, /^Probe 6 „Raum 0“ gelöscht/);
    },
    async 'Rückgängig verschwindet mit der nächsten Eingabe'() {
      const page = await neu(); await zelle(page, 0, 'button[title="Löschen"]').click(); assert.equal(await page.locator('#flash button').isVisible(), true);
      await zelle(page, 0, 'input[oninput*="\'z2\'"]').fill('OG Flur'); assert.equal(await page.locator('#flash').isVisible(), false);
      assert.equal((await st(page)).pak[0], 'OG Flur');
    },
    async 'Alle übrigen Arten melden das Löschen'() {
      const page = await neu();
      for (const [neuFn, wegFn, wort] of [['addAsbest()', 'removeAsbest(0)', /^Probe \d+ gelöscht/], ['addSonstige()', 'removeSonstige(0)', /^Probe \d+ gelöscht/], ['addBrandgeruchProbe()', 'deleteBrandgeruchProbe(brandgeruchProben[0].id)', /^Brandgeruch-Probe gelöscht/]]) {
        await page.evaluate(([a, b]) => { (0, eval)(a); (0, eval)(b); }, [neuFn, wegFn]); assert.match((await st(page)).meldung, wort);
      }
    },
    async '+ Probe schnell hintereinander zählt weiter, Häkchen in der Beschriftung auch'() {
      const page = await neu(); await doppel(page, page.locator('.lk-artknoepfe button[onclick="addProbe()"]').first(), 150); assert.equal((await st(page)).pak.length, 7);
      await page.waitForTimeout(600);
      await page.evaluate(() => { const l = document.createElement('label'); l.id = 'probe-label'; l.style.cssText = 'position:fixed;left:300px;top:300px;z-index:99999;background:#fff;padding:10px'; l.innerHTML = '<input type="checkbox"> Beschriftung'; document.body.append(l); });
      const b = await page.locator('#probe-label').boundingBox(); await page.mouse.click(b.x + b.width - 15, b.y + b.height / 2); assert.equal(await page.locator('#probe-label input').isChecked(), true);
    },
    async 'Doppelklick auf cm² bleibt im Feld, daneben öffnet das Panel'() {
      const page = await neu(), c = zelle(page, 1, '.cm2-input'); await c.scrollIntoViewIfNeeded();
      const b = await c.boundingBox(); await page.mouse.dblclick(b.x + 14, b.y + b.height / 2); await page.waitForTimeout(300); await page.keyboard.type('100');
      assert.deepEqual(await page.evaluate(() => [proben[1].cm2, proben[1].z2]), ['100', 'EG Wohnzimmer']); assert.equal(await page.evaluate(() => document.getElementById('fokus-panel').classList.contains('open')), false);
      await page.waitForTimeout(600); const n = await zelle(page, 1, 'td:has(.probe-num)').boundingBox(); await page.mouse.dblclick(n.x + n.width / 2, n.y + n.height - 4); await page.waitForTimeout(400);
      assert.equal(await page.evaluate(() => document.getElementById('fokus-panel').classList.contains('open')), true);
    },
    async 'Mausrad und Pfeiltasten ändern cm² nicht, die Seite scrollt'() {
      const page = await neu(); await page.evaluate(() => { for (let i = 0; i < 20; i++) addProbe({z2: 'Raum', cm2: '100'}, true); renderTable(); });
      const c = zelle(page, 0, '.cm2-input'); await c.click(); const b = await c.boundingBox(); await page.mouse.move(b.x + 10, b.y + b.height / 2);
      const lage = () => page.evaluate(() => scrollY + document.activeElement.closest('.table-wrap').scrollTop), y = await lage(); await page.mouse.wheel(0, 120); await page.waitForTimeout(300);
      await page.keyboard.press('ArrowDown'); await page.keyboard.press('ArrowUp'); await page.keyboard.press('ArrowUp');
      assert.equal(await c.inputValue(), '600'); assert.ok(await lage() > y, 'Tabelle oder Seite scrollt');
      assert.equal(await page.evaluate(() => { const f = document.getElementById('vb-anzahl'); return new KeyboardEvent('keydown', {key: 'ArrowUp', cancelable: true, bubbles: true}) && f.dispatchEvent(new KeyboardEvent('keydown', {key: 'ArrowUp', cancelable: true, bubbles: true})); }), true, '„Anzahl“ zählt weiter mit den Pfeiltasten');
    },
    async 'Schritt 2 nennt fehlende Angaben und führt zum Feld'() {
      const page = await neu(); await page.evaluate(() => lkSchritt(2)); await page.waitForTimeout(300); assert.equal(await page.locator('#lk-z-fehlt').count(), 0, 'vollständig: keine Zeile');
      await page.evaluate(() => { proben[1].z2 = ''; proben[3].cm2 = ''; proben[4].cm2 = ''; renderTable(); lkSchritt(1); }); await page.waitForTimeout(300);
      await page.locator('#lk-haupt').click(); const t = await page.locator('#lk-z-fehlt').innerText();
      assert.match(t, /Probe 2 – Raum\/Ort fehlt · Proben 4–5 – cm² fehlt/); assert.match(t, /Zur Probe 2/);
      await page.waitForTimeout(900); await page.locator('#lk-z-fehlt button').click(); await page.waitForTimeout(900);
      await page.keyboard.type('EG Bad'); assert.equal(await page.evaluate(() => proben[1].z2), 'EG Bad'); assert.equal((await st(page)).s, '1');
      await page.evaluate(() => { lkSchritt(2); }); await page.waitForTimeout(300); await page.locator('#lk-haupt').click(); await page.waitForTimeout(200); assert.equal((await st(page)).druck, 1, 'Drucken bleibt möglich');
    },
    async 'Meldungen: kurze 2,5 s, Hinweise auf ein Problem 7 s'() {
      const page = await neu(); await page.clock.install(); await page.evaluate(() => flash('Gespeichert ✓')); await page.clock.runFor(2600); assert.equal(await page.locator('#flash').isVisible(), false);
      await page.evaluate(() => flash('Speichern nicht möglich')); await page.clock.runFor(6500); assert.equal(await page.locator('#flash').isVisible(), true); await page.clock.runFor(700); assert.equal(await page.locator('#flash').isVisible(), false);
    },
  };
  let rot = 0; const liste = Object.entries(faelle).filter(([t]) => !process.argv[3] || t.includes(process.argv[3]));
  await Promise.all([0, 1, 2].map(async () => { for (let f; (f = liste.shift());) try { await f[1](); console.log('ok', f[0]); } catch (e) { rot++; console.error('ROT', f[0], '\n', String(e.stack).slice(0, 900)); } }));
  await browser.close(); server.close();
  assert.deepEqual(errors, [], 'Skriptfehler'); assert.equal(rot, 0);
  console.log(`LabelKit 5.21.0 Feinschliff: ok (${name})`);
})().catch(e => { console.error(e); process.exit(1); });
