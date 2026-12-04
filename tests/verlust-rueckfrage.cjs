// LabelKit 5.7.3 – F3: Vergleich „was ginge beim Überschreiben verloren“ (verloreneProben, verlustAbschnitte) mit den echten Funktionen
// aus index.html, ohne Browser. Dazu projektdateiSpeichern ohne Dialog-Element (Rückfall auf confirm): Liste, Rat bei fester Nummer,
// nichts verloren → Text wie bisher. Ordner im Speicher, nur erfundene Daten.
'use strict';
const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const stueck = (von, bis) => { const a = html.indexOf(von), b = html.indexOf(bis, a + von.length); assert.ok(a >= 0 && b > a, 'Abschnitt ' + von); return html.slice(a, b); };
const zeile = von => stueck(von, '\n');

function ordner(name, dateien = {}){
  const d = { name, kind: 'directory', dateien, ordner: {},
    async *values(){ for (const n of Object.keys(dateien)) yield d.handle(n); for (const n of Object.keys(d.ordner)) yield d.ordner[n]; },
    handle(n){ return { name: n, kind: 'file', getFile: async () => ({ name: n, text: async () => dateien[n], lastModified: 1 }),
      createWritable: async () => { let t = ''; return { write: async v => { t = v; }, close: async () => { dateien[n] = t; }, abort: async () => {} }; } }; },
    async getFileHandle(n, o){ if (!(n in dateien)){ if (!(o && o.create)) throw Object.assign(Error('fehlt'), { name: 'NotFoundError' }); dateien[n] = ''; } return d.handle(n); },
    async getDirectoryHandle(n, o){ if (!d.ordner[n]){ if (!(o && o.create)) throw Object.assign(Error('fehlt'), { name: 'NotFoundError' }); d.ordner[n] = ordner(n); } return d.ordner[n]; },
    async removeEntry(n){ delete dateien[n]; } };
  return d;
}
function laden(antworten = []){
  const fragen = [];
  const ctx = { console, navigator: {}, DOMException: class extends Error { constructor(m, n){ super(m); this.name = n; } },
    confirm: m => { fragen.push(m); assert.ok(antworten.length, 'unerwartete Rückfrage: ' + m); return antworten.shift(); } };
  vm.createContext(ctx);
  vm.runInContext(zeile('function safeFilename(s){') + '\n' + zeile('function projektNummer(v){') + '\n'
    + stueck('function projektdateiName(nr){', '\n\n') + '\n' + stueck('/* Sicher speichern', 'const meldungAnhang='), ctx);
  return { ctx, fragen };
}
const pak = (nr, z2, extra) => ({ id: nr, _nr: nr, z2, z3: 'Wand', z4: 'Ansicht', matrix: 'Wischprobe', datum: '2026-11-18', ...extra });
const stand = (listen, am = '2026-12-03T09:00:00.000Z') => JSON.stringify({ gespeichertAm: am, projekt: { nr: '26.9999' }, proben: [], chloridProben: [], asbestProben: [], sonstigeProben: [], ...listen }, null, 2);
const ETIKETT = { am: '2026-12-03T08:00:00.000Z', anlass: 'Etiketten' };

(async () => {
  const { ctx } = laden();
  const v = (a, b, c) => JSON.parse(JSON.stringify(ctx.verloreneProben(a, b, c)));
  // 1. dort neu (fest), hier unter derselben Nummer eine andere Art → „fehlt“, Etiketten gedruckt
  const basis = stand({ proben: [pak(1, 'EG Raum 1', { nrFest: ETIKETT })] });
  const dort = stand({ proben: [pak(1, 'EG Raum 1', { nrFest: ETIKETT }), pak(2, 'EG Flur', { nrFest: ETIKETT })] });
  const hier = stand({ proben: [pak(1, 'EG Raum 1', { nrFest: ETIKETT })], chloridProben: [{ id: 1, _nr: 2, chloridNr: 2, z2: 'OG Bad', matrix: 'Wischprobe' }] });
  assert.deepEqual(v(dort, hier, basis), [{ nr: 2, art: 'PAK', ort: 'EG Flur, Wand, Ansicht', status: 'Etiketten gedruckt', fest: true, fehlt: true }]);
  assert.equal(ctx.verlustZeile(v(dort, hier, basis)[0]), 'P2 (EG Flur, Wand, Ansicht · PAK · Etiketten gedruckt)');
  // 2. eigene Änderung (Datei seit dem Lesen unverändert) zählt nicht; dort geänderte Probe zählt als „anders“
  const b2 = stand({ proben: [pak(1, 'A'), pak(2, 'B')] });
  const d2 = stand({ proben: [pak(1, 'A'), pak(2, 'B dort geändert')] });
  const h2 = stand({ proben: [pak(1, 'A hier geändert'), pak(2, 'B')] });
  assert.deepEqual(v(d2, h2, b2).map(x => [x.nr, x.fehlt, x.status]), [[2, false, '']]);
  // dieselbe Änderung in beiden Fenstern: nichts verloren; „id“ und „chloridNr“ zählen nicht; Reihenfolge der Schlüssel egal
  assert.deepEqual(v(d2, stand({ proben: [pak(1, 'A'), { ...pak(2, 'B dort geändert'), id: 99 }] }), b2), []);
  assert.deepEqual(v(stand({ proben: [{ z4: 'Ansicht', _nr: 1, z2: 'A', z3: 'Wand', matrix: 'Wischprobe', datum: '2026-11-18', id: 1 }] }), stand({ proben: [pak(1, 'A')] }), null), []);
  // 3. ohne Basis (nie von dort gelesen): alles, was dort anders ist oder fehlt
  assert.deepEqual(v(d2, h2, null).map(x => x.nr), [1, 2]);
  // 4. Status: storniert, ans Labor übergeben, Nummer fest; Bohrkern mit Kennung; feste Nummer nur dort
  const d4 = stand({ proben: [pak(1, 'A', { nrFest: { am: 'x', anlass: 'Kopieren' } }), pak(2, 'B', { nrFest: { am: 'x', anlass: 'storniert' }, storniert: { am: 'x', kuerzel: 'Ka', grund: '' } })],
    sonstigeProben: [{ id: 1, _nr: 3, matrix: 'Bohrkern', bkId: 'EG-WZ-B-7-T2', nrFest: { am: 'x', anlass: 'Schnittplan' } }] });
  assert.deepEqual(v(d4, stand({}), null).map(x => [x.nr, x.status, x.ort, x.art]),
    [[1, 'ans Labor übergeben', 'A, Wand, Ansicht', 'PAK'], [2, 'storniert', 'B, Wand, Ansicht', 'PAK'], [3, 'Nummer fest', 'EG-WZ-B-7-T2', 'Sonstige']]);
  // 5. Datei ohne Probenlisten oder nicht lesbar: nichts verloren (dann die Rückfrage wie bisher)
  assert.deepEqual(v('{"projekt":{"nr":"26.9999"},"von":"anderer Rechner"}', hier, basis), []);
  assert.deepEqual(v('kein JSON', hier, basis), []);
  // 6. viele Proben: höchstens 8 genannt, dann „… und n weitere“; Überschriften je nach Herkunft
  const viele = stand({ proben: Array.from({ length: 11 }, (_, i) => pak(i + 1, 'R' + (i + 1))) });
  const ab = JSON.parse(JSON.stringify(ctx.verlustAbschnitte(ctx.verloreneProben(viele, stand({}), null), true)));
  assert.equal(ab.length, 1); assert.equal(ab[0].titel, 'Im anderen Fenster gespeichert und hier nicht vorhanden:');
  assert.equal(ab[0].zeilen.length, 9); assert.equal(ab[0].zeilen[8], '… und 3 weitere');
  assert.equal(ctx.verlustAbschnitte(ctx.verloreneProben(viele, stand({}), null), false)[0].titel, 'Steht in der Datei im Ordner und fehlt hier:');
  assert.equal(ctx.verlustAbschnitte(ctx.verloreneProben(d2, h2, null), false)[0].titel, 'Steht in der Datei im Ordner unter derselben Nummer anders als hier:');
  // 6b. (Review) Nummern ohne feste Nummer verschieben sich: dort eine PAK-Probe eingefügt (Chlorid rutscht von P3/P4 auf P4/P5),
  //     hier nur P2 geändert → genannt wird nur die neue PAK-Probe, nicht die verschobenen Chlorid-Proben
  const cl = (nr, z2) => ({ id: nr, _nr: nr, chloridNr: nr, z2, matrix: 'Wischprobe' });
  const b6 = stand({ proben: [pak(1, 'A'), pak(2, 'B')], chloridProben: [cl(3, 'Bad'), cl(4, 'WC')] });
  const d6 = stand({ proben: [pak(1, 'A'), pak(2, 'B'), pak(3, 'neu dort')], chloridProben: [cl(4, 'Bad'), cl(5, 'WC')] });
  const h6 = stand({ proben: [pak(1, 'A'), pak(2, 'B hier')], chloridProben: [cl(3, 'Bad'), cl(4, 'WC')] });
  assert.deepEqual(v(d6, h6, b6).map(x => [x.nr, x.art, x.ort.split(',')[0], x.fehlt]), [[3, 'PAK', 'neu dort', true]]);
  //     dort eine leere Zeile gelöscht (alles rückt auf): nichts verloren
  const b7 = stand({ proben: [pak(1, 'A'), { id: 2, _nr: 2 }, pak(3, 'C'), pak(4, 'D')] });
  assert.deepEqual(v(stand({ proben: [pak(1, 'A'), pak(2, 'C'), pak(3, 'D')] }), b7, b7), []);
  //     dieselbe Probe in beiden Fenstern zu verschiedenen Zeiten gedruckt: nichts verloren; mit fester Nummer zählt die Nummer
  const b8 = stand({ proben: [pak(1, 'A')] });
  assert.deepEqual(v(stand({ proben: [pak(1, 'A', { nrFest: { am: '2026-12-03T08:00:00Z', anlass: 'Etiketten' } })] }), stand({ proben: [pak(1, 'A', { nrFest: { am: '2026-12-03T09:30:00Z', anlass: 'Etiketten' } })] }), b8), []);
  assert.deepEqual(v(stand({ proben: [pak(1, 'X'), pak(2, 'A', { nrFest: ETIKETT })] }), stand({ proben: [pak(1, 'A', { nrFest: ETIKETT })] }), null).map(x => x.nr), [1, 2], 'feste P2 unter anderer Nummer hier = verloren');
  //     dieselbe Nummer in zwei Listen (F14): beide Proben werden betrachtet
  assert.deepEqual(v(stand({ proben: [pak(8, 'EG Flur')], chloridProben: [cl(8, 'OG Bad')] }), stand({ proben: [pak(8, 'EG Flur')] }), null).map(x => [x.nr, x.art]), [[8, 'Chlorid']]);
  // 6d. (Codex-Review) Eins zu eins: dupliziert das andere Fenster eine Probe (gleicher Inhalt, neue Nummer), ist die Kopie eine
  //     eigene Probe, die verloren ginge – auch wenn ihr Inhalt schon in der Datei von vorher steht
  const bD = stand({ proben: [pak(1, 'A')] });
  assert.deepEqual(v(stand({ proben: [pak(1, 'A'), pak(2, 'A')] }), bD, bD).map(x => [x.nr, x.art, x.fehlt]), [[2, 'PAK', true]], 'Kopie im anderen Fenster wird genannt');
  assert.deepEqual(v(stand({ proben: [pak(1, 'A'), pak(2, 'A'), pak(3, 'A')] }), stand({ proben: [pak(1, 'A'), pak(2, 'A')] }), bD).map(x => x.nr), [3], 'zwei Kopien dort, eine hier: eine verloren');
  assert.deepEqual(v(stand({ proben: [pak(1, 'A'), pak(2, 'A')] }), stand({ proben: [pak(1, 'A'), pak(2, 'A')] }), bD), [], 'in beiden Fenstern dupliziert: nichts verloren');
  assert.deepEqual(v(stand({ proben: [pak(1, 'A'), pak(2, 'A')] }), stand({ proben: [pak(1, 'A hier geändert')] }), bD).map(x => x.nr), [2], 'Kopie dort, Original hier geändert: nur die Kopie');
  const b2D = stand({ proben: [pak(1, 'A'), pak(2, 'A')] });
  assert.deepEqual(v(b2D, bD, b2D), [], 'hier eine von zwei gleichen gelöscht (Datei unverändert): eigene Änderung');
  assert.deepEqual(v(stand({ proben: [pak(1, 'A'), pak(2, 'A')] }), bD, null).map(x => x.nr), [2], 'ohne Basis: die zweite gleiche fehlt hier');
  // 6c. (Review) Bereiche: Brandgeruch, PN 98, Feldprotokolle, übrige Projektangaben – Zähler, Ansicht, Blind-Modus nicht
  const b9 = stand({ proben: [pak(1, 'A')], brandgeruchProben: [], brandgeruchDatum: '', pn98Proben: [], feldprotokolle: [], nextId: 2, ui: { a: 1 }, bgBlind: true, probenStartNr: 1 });
  const d9 = stand({ proben: [pak(1, 'A')], brandgeruchProben: [{ id: 1, z1: 'Sofa', p1: '+' }], brandgeruchDatum: '04.12.2026', pn98Proben: [{ id: 1, probennr: 'MP1' }], feldprotokolle: [{ id: 'x' }], nextId: 5, ui: { a: 2 }, bgBlind: false, probenStartNr: 3 });
  const bereiche = v(d9, b9, b9);
  assert.deepEqual(bereiche, [{ bereich: 'Brandgeruch (Proben, Bewertungen, Prüfdatum oder Ort)' }, { bereich: 'PN 98 (Protokolle und Angaben)' }, { bereich: 'Feldprotokolle (am Schreibtisch erfasste Feldbögen)' }, { bereich: 'Weitere Projektangaben (z. B. Projektnummer, Startnummer oder Laboraufträge)' }]);
  assert.deepEqual(v(stand({ ...JSON.parse(b9), nextId: 9, ui: { a: 3 }, bgBlind: false }), b9, b9), [], 'nur Zähler, Ansicht, Blind-Modus: nichts verloren');
  assert.deepEqual(v(d9, stand({ ...JSON.parse(d9), proben: [pak(1, 'A hier')] }), b9), [], 'hier schon genauso: nichts verloren');
  const ab9 = JSON.parse(JSON.stringify(ctx.verlustAbschnitte(bereiche, true)));
  assert.deepEqual(ab9.map(t => t.titel), ['Im anderen Fenster geändert:']);
  assert.equal(ctx.verlustAbschnitte([...v(dort, hier, basis), bereiche[0]], true)[1].titel, 'Außerdem im anderen Fenster geändert:');
  console.log('OK Vergleich: fehlt/anders, eigene Änderung nicht, verschobene Nummern ohne feste Nummer nicht, duplizierte Probe eins zu eins, Druckzeit egal, gleiche Nummer in zwei Listen, Bereiche (Brandgeruch, PN 98, Feldprotokolle, Projektangaben), ohne Basis alles, Status je Anlass, Bohrkern, unlesbar = nichts, höchstens 8');

  // 7. projektdateiSpeichern ohne Dialog-Element: confirm mit Liste und Rat; Abbrechen lässt die Datei liegen
  {
    const { ctx, fragen } = laden([false, true]);
    const d = ordner('LabelKit', { '26.9999_Daten.json': basis });
    ctx.projektStandMerken(d, '26.9999_Daten.json', { fest: basis, gelesen: basis });
    d.dateien['26.9999_Daten.json'] = dort;   // anderes Fenster hat P2 gespeichert
    await assert.rejects(ctx.sicherSpeichern(d, '26.9999_Daten.json', hier), e => e.name === 'AbortError');
    assert.equal(d.dateien['26.9999_Daten.json'], dort, 'Abbrechen: Datei unverändert');
    assert.match(fragen[0], /^„26\.9999_Daten\.json“ in „LabelKit“ wurde inzwischen geändert/);
    assert.match(fragen[0], /Im anderen Fenster gespeichert und hier nicht vorhanden:\n• P2 \(EG Flur, Wand, Ansicht · PAK · Etiketten gedruckt\)\n\nBeim Überschreiben geht das verloren\. Lieber abbrechen und das Projekt neu öffnen\./);
    await ctx.sicherSpeichern(d, '26.9999_Daten.json', hier);
    assert.equal(d.dateien['26.9999_Daten.json'], hier, 'OK: überschrieben');
    assert.ok(Object.values(d.ordner._LabelKit_Sicherungen.dateien).includes(dort), 'der dortige Stand liegt in den Sicherungen');
  }
  // 8. nichts verloren → genau die Rückfrage von bisher
  {
    const { ctx, fragen } = laden([false]);
    const d = ordner('LabelKit', { '26.9999_Daten.json': basis });
    ctx.projektStandMerken(d, '26.9999_Daten.json', { fest: basis, gelesen: basis });
    d.dateien['26.9999_Daten.json'] = stand({ proben: [pak(1, 'EG Raum 1', { nrFest: ETIKETT })] }, '2026-12-03T09:30:00.000Z');
    await assert.rejects(ctx.sicherSpeichern(d, '26.9999_Daten.json', hier), e => e.name === 'AbortError');
    assert.equal(fragen[0], '„26.9999_Daten.json“ in „LabelKit“ wurde inzwischen geändert (anderes LabelKit-Fenster, anderer Rechner oder älteres LabelKit).\n\nOK = mit deiner aktuellen Erfassung überschreiben (der dortige Stand kommt als Sicherung nach „_LabelKit_Sicherungen“)\nAbbrechen = nicht speichern – deine Erfassung bleibt offen. Zum Vergleichen das Projekt in einem neuen Fenster öffnen.');
  }
  console.log('OK projektdateiSpeichern ohne Dialog: Liste und Rat im confirm, Abbrechen lässt die Datei, OK mit Sicherung, nichts verloren = Text wie bisher');
})().catch(e => { console.error(e); process.exitCode = 1; });
