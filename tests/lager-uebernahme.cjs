// LabelKit 5.6.0 – Aus LagerKit übernehmen (Plan claude/lagerkit-0.3.0-plan.md, PR B): echte Funktionen aus index.html, erfundene Daten.
// Briefkasten lesen (fremde Nummer, Fassung 3, fremdes Format, aufgehoben, schon übernommen, storniert übernommen), Zuordnung der Texte je
// Art (keine LagerKit-Texte in der Notiz), Datum unbekannt, Kopie ohne „aus dem Lager“ (ohneNrStatus).
// Mit ../lagerkit (oder LAGERKIT_DIR) daneben: die LagerKit-Datei schreibt der echte LagerKit-Kern (LAGERKIT_PFLICHT=1: muss da sein).
'use strict';
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm'), assert = require('node:assert/strict');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const between = (a, b) => { const i = html.indexOf(a), j = html.indexOf(b, i + a.length); assert.ok(i >= 0 && j > i, a); return html.slice(i, j); };
const code = between('/* --- LAGER-KERN', '/* --- Ende LAGER-KERN --- */')
  + between('function ohneNrStatus(p){', '\n') + '\n'
  + between('const ASBEST_NACHWEISGRENZE', 'const ASBEST_IST_LUFT');
const c = { console }; vm.createContext(c); vm.runInContext(code + '\n;globalThis.__f={lagerDateiLesen,lagerOffen,lagerUebernommenAls,lagerVorbelegung,lagerTitel,lagerProbeDaten,ohneNrStatus,asbestParameter};', c);
const F = c.__f;
const plain = x => JSON.parse(JSON.stringify(x));
let n = 0; const ok = () => { n++; };

// LagerKit-Kern daneben (gleicher Zweig in der CI) – schreibt die Datei wie die App
const LK_DIR = [process.env.LAGERKIT_DIR, path.join(__dirname, '..', '..', 'Lagerkit'), path.join(__dirname, '..', '..', 'lagerkit')].filter(Boolean).find(d => fs.existsSync(path.join(d, 'index.html')));
if (!LK_DIR) assert.ok(!process.env.LAGERKIT_PFLICHT, 'LagerKit fehlt daneben (LAGERKIT_PFLICHT)');
const KERN = LK_DIR ? (() => {
  const h = fs.readFileSync(path.join(LK_DIR, 'index.html'), 'utf8'), x = { console, Intl, Date }; vm.createContext(x);
  const la = path.join(LK_DIR, 'laborauftraege.js'); if (fs.existsSync(la)) vm.runInContext(fs.readFileSync(la, 'utf8'), x);
  vm.runInContext(h.slice(h.indexOf('/* ===== LAGERKIT-KERN'), h.indexOf('/* ===== Ende LAGERKIT-KERN ===== */')), x);
  return x.LagerKern;
})() : null;
const KERN030 = KERN && typeof KERN.briefEintrag === 'function' ? KERN : null;   // LagerKit vor 0.3.0 daneben (L10: LabelKit zuerst gemergt) → nachgebaut
if (KERN && !KERN030) console.log('  (LagerKit daneben ist älter als 0.3.0 – Datei nachgebaut)');

const probe = o => Object.assign({ id: 'r2', nr: 2, was: 'Putz', ort: 'EG Flur', attribute: 'Wand', art: 'Materialprobe', probenahme: '2026-08-12', ansLabor: [] }, o || {});
const U = o => Object.assign({ id: 'u-1', art: 'teil', am: '2026-11-29T11:00:00.000Z', wer: 'Tst', untersuchen: 'PAK' }, o || {});
/** Datei so, wie LagerKit sie schreibt (echter Kern, sonst nachgebaut nach README LagerKit 0.3.0) */
function lagerDatei(nr, eintraege, o) {
  if (KERN030) { const d = KERN030.mergen('projekt', null, { eintraege: [], ansLabor: eintraege, felder: { werte: { projekt: { nr, ordner: nr + ' Teststadt Ka' } }, am: '1970-01-01T00:00:00.000Z' } }); return JSON.stringify(Object.assign(d, o || {}), null, 1); }
  return JSON.stringify(Object.assign({ format: 'spektron-lagerkit', version: 2, app: { name: 'LagerKit', version: '0.3.0' }, projekt: { nr }, proben: [], ansLabor: eintraege }, o || {}), null, 1);
}
const brief = (u, p) => KERN030 ? KERN030.briefEintrag(u, p, '26.0999', '26.0999 Teststadt Ka')
  : { id: u.id, art: u.art, am: u.am, wer: u.wer, geaendert: u.am, untersuchen: u.untersuchen, probe: { id: p.id, nr: p.nr, projekt: '26.0999', ordner: '26.0999 Teststadt Ka' }, texte: { was: p.was, ort: p.ort, attribute: p.attribute, probenahme: p.probenahme || '', unbekannt: !p.probenahme, art: p.art } };

/* ---------- Datei lesen ---------- */
const b1 = brief(U(), probe());
let r = F.lagerDateiLesen(lagerDatei('26.0999', [b1]), '26.0999');
assert.equal(r.eintraege.length, 1); assert.equal(r.eintraege[0].id, 'u-1'); ok();
if (KERN030) assert.equal(JSON.parse(lagerDatei('26.0999', [b1])).version, 2, 'vom echten LagerKit-Kern: Fassung 2');
assert.equal(F.lagerDateiLesen(null, '26.0999'), null, 'keine Datei'); ok();
assert.deepEqual(plain(F.lagerDateiLesen(lagerDatei('26.1001', [b1]), '26.0999')), { fremd: true }, 'fremde Projektnummer: nichts'); ok();
assert.deepEqual(plain(F.lagerDateiLesen(lagerDatei('26.0999', [b1], { version: 3 }), '26.0999')), { fassung: '3' }, 'Fassung 3: ruhige Zeile'); ok();
assert.deepEqual(plain(F.lagerDateiLesen(lagerDatei('26.1001', [b1], { version: 3 }), '26.0999')), { fremd: true }, 'fremd und Fassung 3: nichts, keine Warnung (Codex)'); ok();
assert.equal(F.lagerDateiLesen(lagerDatei('26.0999', [b1], { version: 1 }), '26.0999').eintraege.length, 1, 'Fassung 1 geht auch'); ok();
assert.ok(F.lagerDateiLesen('{kaputt', '26.0999').fehler); assert.ok(F.lagerDateiLesen(JSON.stringify({ format: 'spektron-lagerkit-index', version: 1, projekte: [] }), '26.0999').fehler); ok();
assert.equal(F.lagerDateiLesen(lagerDatei('26.0999', [{ id: 'x', art: 'irgendwas', probe: {} }, b1]), '26.0999').eintraege.length, 1, 'ungültige Einträge übergangen'); ok();

/* ---------- offen / schon übernommen ---------- */
const auf = Object.assign({}, b1, { id: 'u-2', aufgehoben: { am: '2026-11-30T10:00:00Z', wer: 'Tst', warum: 'doch nicht' } });
const b3 = brief(U({ id: 'u-3', art: 'ganz' }), probe({ id: 'r3', nr: 3, was: 'Gips' }));
const listen = [[], [], [{ id: 1, _nr: 14, ausLager: { id: 'u-1', probe: 'R2', projekt: '26.0999' } }], [{ id: 2, _nr: 15, storniert: { am: 'x' }, ausLager: { id: 'u-3', probe: 'R3', projekt: '26.0999' } }]];
assert.deepEqual(F.lagerOffen([b1, auf, b3], [[], [], [], []]).map(e => e.id), ['u-1', 'u-3'], 'aufgehoben: nicht offen'); ok();
assert.deepEqual(F.lagerOffen([b1, auf, b3], listen).map(e => e.id), [], 'schon übernommen (auch storniert)'); ok();
assert.equal(F.lagerUebernommenAls('u-3', listen)._nr, 15); ok();

/* ---------- Vorbelegung und Zuordnung der Texte je Art ---------- */
const v = F.lagerVorbelegung(b1);
assert.deepEqual(plain(v), { z2: 'EG Flur', z3: 'Putz', z4: 'Wand', datum: '2026-08-12', ausLager: { id: 'u-1', probe: 'R2', projekt: '26.0999' } }); ok();
assert.equal(F.lagerTitel(b1), 'R2 Putz (Teil, aus 26.0999)'); assert.equal(F.lagerTitel(b3), 'R3 Gips (ganz, aus 26.0999)'); ok();
const unbek = brief(U({ id: 'u-4' }), probe({ probenahme: '', probenahmeUnbekannt: true }));
assert.equal(F.lagerVorbelegung(unbek).datum, '', 'Datum unbekannt: leer (Pflicht im Dialog)'); ok();
const f = { z2: 'EG Flur', z3: 'Putz', z4: 'Wand', datum: '2026-08-12', matrix: 'Putze / Spachtelmassen', param: 'PAK', cm2: '' };
const as = F.lagerProbeDaten('asbest', b1, f);
assert.equal(as.notiz, F.asbestParameter('Putze / Spachtelmassen'), 'Asbest: Notiz = Untersuchungsparameter aus der Matrix'); assert.match(as.notiz, /VDI 3866-5/); ok();
assert.deepEqual(plain(as.ausLager), { id: 'u-1', probe: 'R2', projekt: '26.0999' }); assert.equal(as.datum, '2026-08-12'); ok();
const so = F.lagerProbeDaten('sonstige', b1, Object.assign({}, f, { matrix: 'Bauschutt' }));
assert.equal(so.notiz, 'PAK', 'Sonstige: Untersuchungsparameter aus „Untersuchen auf …“'); ok();
for (const art of ['pak', 'chlorid']) assert.equal(F.lagerProbeDaten(art, b1, Object.assign({}, f, { matrix: 'Bauschutt' })).notiz, '', art + ': keine Notiz');
ok();
for (const art of ['asbest', 'sonstige', 'pak', 'chlorid']) {
  const d = JSON.stringify(F.lagerProbeDaten(art, b1, f));
  assert.ok(!/Rückstellprobe|nicht analysieren|LagerKit|R2 vom/.test(d.replace(/"probe":"R2"/, '')), art + ': kein LagerKit-Text in den Feldern');
}
ok();
assert.deepEqual(Object.keys(plain(F.lagerProbeDaten('asbest', b1, f))).sort(), ['ausLager', 'datum', 'matrix', 'notiz', 'z2', 'z3', 'z4'], 'nur diese Felder (ohne Notiz-Zusätze)'); ok();

/* ---------- Kopie ---------- */
assert.deepEqual(plain(F.ohneNrStatus({ id: 1, _nr: 14, nrFest: {}, storniert: { am: 'x' }, auftrag: 'a2', ausLager: { id: 'u-1' }, z2: 'EG' })), { id: 1, z2: 'EG' }, 'Kopie ohne „aus dem Lager“ (nie zweimal)'); ok();

console.log(`OK LagerKit-Übernahme (Node): ${n} Prüfungen${KERN030 ? ' – Datei vom echten LagerKit-Kern (' + path.basename(LK_DIR) + ')' : ' (ohne LagerKit 0.3.0 daneben)'}`);
