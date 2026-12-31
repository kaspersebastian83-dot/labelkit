// LabelKit 5.7.3 – Gegenprobe: Ein Projekt ohne die Fälle aus 5.7.3 (keine zwei Fenster, Asbest mit Matrix, Brandgeruch-Datum von
// Hand eingetragen) speichert dieselbe Projektdatei wie LabelKit 5.7.2 (1baf139) – bis auf „version“ und „gespeichertAm“. Die
// Laborübergaben in „Laboraufträge“ sind byte-gleich; die Brandgeruch-Tabelle (RTF) unterscheidet sich nur in „Prüfung am“ statt
// „Probenahme“ (F16). Gleiche Schritte in beiden Fassungen, gleiche Uhr, derselbe Projektordner.
// node tests/gleich-572-browser.cjs [chromium] – braucht die Git-Geschichte (1baf139); ohne sie übersprungen (mit GLEICH_PFLICHT=1: Fehler).
'use strict';
const assert = require('node:assert/strict');
const cp = require('node:child_process');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const playwright = require('./tempo.cjs');

const name = process.argv[2] || 'chromium';
const tausche = h => h.replace(/Laborübergabe/g, 'Laboruebergabe').replace(/laborübergabe/g, 'laboruebergabe');
const neu = tausche(fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8'));
let alt = null; try { alt = tausche(cp.execFileSync('git', ['show', '1baf139:index.html'], {cwd: path.join(__dirname, '..'), encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 64 << 20})); } catch (e) { alt = null; }
if (!alt) { assert.ok(!process.env.GLEICH_PFLICHT, 'LabelKit 5.7.2 (1baf139) nicht aus git lesbar'); console.log('SKIP: LabelKit 5.7.2 (1baf139) nicht in der Git-Geschichte'); process.exit(0); }
assert.match(alt, /const APP_VERSION='5\.7\.2'/);
const P = '26.9996 Vergleichsort Ka', NR = '26.9996';

(async () => {
  const server = http.createServer((req, res) => {
    const p = req.url.split('?')[0];
    if (p.endsWith('/spektron-ordner.js')) { res.writeHead(200, {'content-type': 'application/javascript; charset=utf-8'}); res.end(fs.readFileSync(path.join(__dirname, '..', 'spektron-ordner.js'))); return; }
    res.writeHead(200, {'content-type': 'text/html; charset=utf-8'}); res.end(p.startsWith('/alt/') ? alt : neu);
  });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const basis = `http://127.0.0.1:${server.address().port}`;
  const browser = await playwright[name].launch();
  const ctx = await browser.newContext({viewport: {width: 1366, height: 900}});
  await ctx.addInitScript(() => { try { localStorage.setItem('willkommen-gelesen', '1'); localStorage.setItem('druckprofil-skip', '1'); localStorage.setItem('mosaik-kuerzel', 'Ka'); } catch (e) {} });
  const errors = [];

  const runde = async adresse => {
    const page = await ctx.newPage();
    page.on('pageerror', e => errors.push(e.message));
    page.on('dialog', d => { errors.push('unerwartete Rückfrage: ' + d.message()); d.accept(); });
    await page.clock.setFixedTime(new Date('2026-12-03T10:00:00'));
    await page.goto(adresse);
    await page.evaluate(async proj => {
      document.querySelectorAll('.modal-overlay.open').forEach(m => m.classList.remove('open')); document.querySelectorAll('dialog[open]').forEach(d => d.close());
      window.open = () => ({document: {write() {}, close() {}}}); window.print = () => {};
      Object.defineProperty(navigator, 'clipboard', {configurable: true, value: {writeText: async () => {}}});
      const root = await navigator.storage.getDirectory();
      for await (const [n] of root.entries()) await root.removeEntry(n, {recursive: true});
      const dir = await root.getDirectoryHandle(proj, {create: true});
      await dir.getDirectoryHandle('Laboraufträge', {create: true});
      const sp = await dir.getDirectoryHandle('_Spektron', {create: true});
      const w = await (await sp.getFileHandle('_Projekt.json', {create: true})).createWritable();
      await w.write(JSON.stringify({format: 'mosaik-projekt', version: 1, objekt: 'Reihenhaus', ortstermin: '2026-11-18'})); await w.close();
      await PROJEKTORDNER.oeffnen(dir);
    }, P);
    await page.waitForFunction(() => PROJEKTORDNER.state.pj);
    await page.waitForTimeout(200);
    await page.evaluate(() => {
      addProbe({z1: '26.9996', z2: 'EG Küche', z3: 'verrußt', z4: 'Ansicht', datum: '2026-11-18'}, true);
      addProbe({z1: '26.9996', z2: 'EG Flur', z3: 'verrußt', z4: 'Untersicht', datum: '2026-11-18'}, true);
      addChloridProbe({z1: '26.9996', z2: 'EG Bad', z3: 'Fliese', z4: 'Ansicht', cm2: '100', datum: '2026-11-18'});
      addAsbest({z1: '26.9996', z2: 'OG Flur', z3: 'Putz', z4: 'fest gebunden', matrix: 'Putze / Spachtelmassen', notiz: asbestParameter('Putze / Spachtelmassen'), datum: '2026-11-18'}, true);
      addSonstige({z1: '26.9996', z2: 'Keller', z3: 'Estrich', datum: '2026-11-18'}, true);
      // Brandgeruch: Datum zuerst von Hand (so trägt auch 5.7.2 nichts von selbst ein), dann die Proben
      const d = document.getElementById('bg-datum'); d.value = '20.11.2026'; d.dispatchEvent(new Event('input'));
      document.getElementById('bg-proj-nr').value = '26.9996';
      addBrandgeruchProbe({z1: 'EG Wohnzimmer', z2: 'Sofa', p1: '+', p2: '+', p3: '(+)', p4: '-', p5: '+'});
      toggleBgBlind(false);
      renummerieren(); renderTable(); renderChloridTable(); renderAsbestTable(); renderSonstigeTable();
      nummernFestlegen([proben, chloridProben, asbestProben, sonstigeProben], 'Etiketten');
    });
    await page.evaluate(() => abschlussSpeichernGeprueft(true));
    await page.waitForFunction(() => /Projektdatei in/.test(document.getElementById('flash').textContent));
    const dateien = await page.evaluate(async proj => {
      const dir = await (await navigator.storage.getDirectory()).getDirectoryHandle(proj), o = {};
      const lies = async (d, p) => { for await (const [n, h] of d.entries()) { if (h.kind === 'file') o[p + n] = await (await h.getFile()).text(); else await lies(h, p + n + '/'); } };
      await lies(dir, ''); return o;
    }, P);
    await page.close({runBeforeUnload: false});
    return dateien;
  };
  const vorher = await runde(basis + '/alt/index.html'), nachher = await runde(basis + '/index.html');
  assert.deepEqual(Object.keys(nachher).sort(), Object.keys(vorher).sort(), 'dieselben Dateien');
  const ohne = t => JSON.stringify(Object.assign(JSON.parse(t), {version: 'x', gespeichertAm: 'x'}), null, 2);
  const pd = '_Spektron/LabelKit/' + NR + '_Daten.json';
  assert.equal(JSON.parse(vorher[pd]).version, '5.7.2');
  assert.equal(ohne(nachher[pd]), ohne(vorher[pd]), 'Projektdatei wie 5.7.2 (bis auf version/gespeichertAm)');
  assert.equal(JSON.parse(nachher[pd]).brandgeruchDatum, '20.11.2026');
  let rtf = 0;
  for (const n of Object.keys(vorher)) {
    if (n === pd || n.startsWith('_Spektron/LabelKit/_LabelKit_Sicherungen/')) continue;
    if (/Brandgeruch.*\.rtf$/.test(n)) {
      rtf++;
      assert.match(vorher[n], /\\fs24 Probenahme 20\.11\.2026\\par/);
      assert.equal(nachher[n], vorher[n].replace('\\fs24 Probenahme 20.11.2026\\par', '\\fs24 Pr\\u252?fung am 20.11.2026\\par'), n + ': nur „Prüfung am“ statt „Probenahme“');
    } else assert.equal(nachher[n], vorher[n], n + ' byte-gleich');
  }
  assert.equal(rtf, 1, 'Brandgeruch-Tabelle geprüft');
  assert.ok(Object.keys(vorher).filter(n => /Laboruebergabe\.xls$/.test(n)).length >= 4, 'Laborübergaben verglichen: ' + Object.keys(vorher).join(', '));
  assert.deepEqual(errors, [], 'keine Fehler, keine Rückfragen');
  console.log(`OK Gegenprobe (${name}): Projekt ohne die neuen Fälle – Projektdatei wie 5.7.2, Laborübergaben byte-gleich, Brandgeruch-RTF nur „Prüfung am“`);
  await browser.close(); server.close();
})().catch(async e => { console.error(e); process.exitCode = 1; process.exit(1); });
