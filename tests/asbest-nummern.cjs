// LabelKit 5.12.0 – eigene Asbest-Nummern A1, A2 … (Wunsch Dr. S 15.12.2026, Vertrag asbest-nummern/plan.md).
// Echte Funktionen aus index.html, erfundene Proben (Testprojekt 99.9002).
// Ohne Schalter wie bisher; mit asbestNummern 'A' zwei Nummernkreise (P: PAK → Chlorid → Sonstige ab Startnummer, A: Asbest ab 1),
// Nummernschutz je Kreis, Umschalten nur ohne feste Asbestprobe, Schlüssel/Texte, Nachauftrag mit „asbest:[…]“, Laden der Liste.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const between = (a, b) => { const i = html.indexOf(a), j = html.indexOf(b, i + a.length); assert.ok(i >= 0 && j > i, a); return html.slice(i, j); };
const code = between('function renummerieren(){', 'function editProbeNr(')
  + between('function fmtDatum(iso){', 'function esc(s){');   // Datum und der Block „NACHAUFTRAG (5.5.0)“
const plain = x => JSON.parse(JSON.stringify(x));

function welt() {
  const c = {
    console, probenStartNr: 1, proben: [], chloridProben: [], asbestProben: [], sonstigeProben: [], undoStack: [], APP_VERSION: '5.12.0',
    markUnsaved() {}, projektArchivAutoSave() {}, fbeKuerzel: () => 'Ka', window: {}, localStorage: {getItem: () => null},
    flash(t) { c.meldung = t; }, confirm() { return true; }, alert() {}, document: {getElementById: () => null},
    PROJEKTORDNER: {state: {proj: null, pj: null}, projektdaten: () => ({})}, PROJEKT_URL: {},
    beschreibung: p => p.z2 || '', beschreibungChlorid: p => p.z2 || '', beschreibungAsbest: p => p.z2 || '', beschreibungSonstige: p => p.z2 || ''
  };
  vm.createContext(c);
  vm.runInContext(code + '\n;globalThis.__get=n=>eval(n);globalThis.__set=(n,v)=>eval(n+"=v");', c);
  vm.runInContext(`(()=>{const T=new Date('2026-12-15T10:00:00').getTime(),D=Date;Date=class extends D{constructor(...a){super(...(a.length?a:[T]));}static now(){return T;}};})()`, c);
  return c;
}
const probe = (id, extra) => ({id, z1: '99.9002', z2: 'Raum ' + id, datum: '2026-12-15', ...extra});
const fest = (anlass) => ({am: '2026-12-10T10:00:00.000Z', anlass});
const nrs = l => plain(l.map(p => p._nr));
let n = 0; const ok = m => { n++; if (process.env.VERBOSE) console.log('  ✓ ' + m); };

// 1. Ohne Schalter: alles fortlaufend wie bis 5.11.0, Texte „P…“
{
  const c = welt();
  c.proben = [probe(1), probe(2)]; c.chloridProben = [probe(1)]; c.asbestProben = [probe(1), probe(2)]; c.sonstigeProben = [probe(1)];
  c.renummerieren();
  assert.deepEqual([nrs(c.proben), nrs(c.chloridProben), nrs(c.asbestProben), nrs(c.sonstigeProben)], [[1, 2], [3], [4, 5], [6]]);
  assert.equal(c.nrSchl(c.asbestProben[0]), 4);
  assert.equal(c.nrKennung(c.asbestProben[0]), 'P4');
  assert.equal(c.nrListeText([1, 2, 3, 5]), 'P1–P3, P5');
  assert.equal(c.asbestEigeneNr(), false);
  ok('ohne Schalter wie bisher');
}

// 2. Umschalten ohne feste Nummern: Asbest A1, A2 …, P-Kreis ohne Asbest
{
  const c = welt();
  c.proben = [probe(1), probe(2)]; c.chloridProben = [probe(1)]; c.asbestProben = [probe(1), probe(2), probe(3)]; c.sonstigeProben = [probe(1)];
  c.renummerieren();
  assert.equal(c.setAsbestNummern('A'), true);
  assert.equal(c.__get('asbestNummern'), 'A');
  assert.deepEqual([nrs(c.proben), nrs(c.chloridProben), nrs(c.asbestProben), nrs(c.sonstigeProben)], [[1, 2], [3], [1, 2, 3], [4]]);
  assert.equal(c.chloridProben[0].chloridNr, 3);
  assert.equal(c.nrSchl(c.asbestProben[1]), 'A2');
  assert.equal(c.nrKennung(c.asbestProben[1]), 'A2');
  assert.equal(c.nrKennung(c.proben[1]), 'P2');
  assert.equal(c.nrListeText([2, 1, 'A2', 'A1', 'A3', 4]), 'P1–P2, P4, A1–A3', 'erst P, dann A');
  assert.equal(c.asbestPfx(), 'A');
  // Startnummer gilt nur für den P-Kreis
  c.probenStartNr = 10; c.renummerieren();
  assert.deepEqual([nrs(c.proben), nrs(c.asbestProben), nrs(c.sonstigeProben)], [[10, 11], [1, 2, 3], [13]]);
  // zurück: Asbest zählt wieder hinter Chlorid mit
  c.probenStartNr = 1;
  assert.equal(c.setAsbestNummern(''), true);
  assert.deepEqual([nrs(c.proben), nrs(c.chloridProben), nrs(c.asbestProben), nrs(c.sonstigeProben)], [[1, 2], [3], [4, 5, 6], [7]]);
  ok('umschalten ohne feste Nummern, Startnummer nur für P');
}

// 3. Frühere Proben dieses Projekts sind fest (P1–P4): neue Asbestproben beginnen trotzdem bei A1, P-Kreis zählt weiter
{
  const c = welt();
  c.proben = [1, 2, 3].map(i => probe(i, {_nr: i, nrFest: fest('Laborübergabe')}));
  c.chloridProben = [probe(1, {_nr: 4, nrFest: fest('Laborübergabe')})];
  c.asbestProben = [probe(1, {_nr: 5}), probe(2, {_nr: 6})];   // aus AsbestKit übernommen, noch ohne Etikett
  c.sonstigeProben = [probe(1, {_nr: 7})];
  c.renummerieren();
  assert.deepEqual(nrs(c.asbestProben), [5, 6], 'Nummernschutz: unverändert');
  assert.equal(c.asbestNummernMoeglich(), true);
  assert.equal(c.setAsbestNummern('A'), true);
  assert.deepEqual([nrs(c.proben), nrs(c.chloridProben), nrs(c.asbestProben), nrs(c.sonstigeProben)], [[1, 2, 3], [4], [1, 2], [7]], 'Sonstige behält ihre Nummer');
  c.asbestProben.push(probe(3)); c.proben.push(probe(4)); c.renummerieren();
  assert.equal(c.asbestProben[2]._nr, 3, 'neue Asbestprobe A3');
  assert.equal(c.proben[3]._nr, 8, 'neue PAK-Probe hinter der höchsten P-Nummer');
  // eine Asbestprobe wird fest → Umschalten gesperrt
  c.nummernFestlegen([c.asbestProben], 'Etiketten', {neuZeichnen: false, archiv: false});
  assert.equal(c.asbestNummernMoeglich(), false);
  assert.equal(c.setAsbestNummern(''), false);
  assert.equal(c.__get('asbestNummern'), 'A');
  assert.match(c.meldung, /lassen sich nicht mehr umstellen/);
  // fest im A-Kreis: Löschen = Storno, neue Asbestprobe bekommt A4 (nie neu vergeben)
  c.probeStornieren(c.asbestProben[2], {kuerzel: 'Ka', grund: 'Test'});
  c.asbestProben.push(probe(4)); c.renummerieren();
  assert.equal(c.asbestProben[3]._nr, 4);
  ok('frühere feste Proben: Asbest ab A1, Schutz je Kreis, Sperre');
}

// 4. Gesperrt, wenn eine Asbestprobe storniert ist (storniert setzt fest voraus)
{
  const c = welt();
  c.asbestProben = [probe(1, {_nr: 1, nrFest: fest('storniert'), storniert: {am: 'x', kuerzel: 'Ka', grund: ''}})];
  c.renummerieren();
  assert.equal(c.setAsbestNummern('A'), false);
  assert.equal(c.__get('asbestNummern'), '');
  ok('Storno sperrt');
}

// 5. Nachauftrag: A-Nummern stehen in „asbest“, P-Nummern in „proben“; gleiche Zahl in beiden Kreisen ist eine andere Probe
{
  const c = welt();
  c.__set('asbestNummern', 'A');
  c.proben = [1, 2, 3].map(i => probe(i, {_nr: i, nrFest: fest('Etiketten')})).concat([probe(4, {_nr: 4})]);
  c.asbestProben = [probe(1, {_nr: 1}), probe(2, {_nr: 2})];
  c.renummerieren();
  vm.runInContext('auftraegeAnwenden({proben,asbestProben,asbestNummern:"A"});festBeimLadenMerken()', c);
  c.__get('auftragBefund').dateien = [{name: '99.9002_PAK_10.12.2026_Laborübergabe.xls', datum: '2026-12-10', nummern: [1, 2, 3]}];
  const v = c.auftragBestandVorschlag();
  assert.deepEqual(plain(v.auftraege[0].proben), [1, 2, 3]);
  assert.deepEqual(plain(v.neu), [4, 'A1', 'A2']);
  c.auftragVorschlagUebernehmen(v.auftraege);
  assert.equal(c.auftragVon(c.asbestProben[0]), null, 'A1 gehört nicht zu Auftrag 1, obwohl P1 dort steht');
  assert.deepEqual(nrs(c.auswahl(c.asbestProben)), [1, 2]);
  const r = c.nachauftragFestmachen('Kopieren');
  assert.deepEqual(plain(r.nrs), [4, 'A1', 'A2']);
  assert.equal(c.festmachenText(r), ' · Auftrag 2 fest (P4, A1–A2)');
  const d = plain(c.auftraegeFuerDatei());
  assert.deepEqual(d.weitereAuftraege, [{id: 'a2', am: '2026-12-15', von: 'Ka', proben: [4], asbest: [1, 2]}]);
  assert.deepEqual(d.auftrag1.proben, [1, 2, 3]);
  assert.equal('asbest' in d.auftrag1, false, 'ohne A-Nummern kein Feld');
  assert.deepEqual(plain(c.auftragListe('a2')), [4, 'A1', 'A2']);
  assert.equal(c.auftragVon(c.asbestProben[1]), 'a2');
  assert.equal(c.mehrereAuftraege(), true);
  // wieder laden: asbest wird gelesen, Merkmale gelten
  const datei = JSON.parse(JSON.stringify({proben: c.proben, asbestProben: c.asbestProben, ...d, asbestNummern: 'A'}));
  const c2 = welt();
  c2.__set('asbestNummern', 'A');
  c2.proben = datei.proben; c2.asbestProben = datei.asbestProben;
  vm.runInContext('auftraegeAnwenden(' + JSON.stringify(datei) + ')', c2);
  assert.equal(c2.__get('auftragAufgebaut'), '', 'Liste vollständig');
  assert.deepEqual(plain(c2.asbestProben.map(p => c2.auftragVon(p))), ['a2', 'a2']);
  assert.equal(c2.schonBeimLaborText(), 'P1–P3 (Auftrag 1 vom 10.12.) und P4, A1–A2 (Auftrag 2 vom 15.12.) sind schon beim Labor.');
  // nur Asbest im Nachauftrag: Auftrag mit leerer P-Liste zählt
  c2.asbestProben.push(probe(3)); c2.renummerieren();
  c2.__set('lkSichtWahl', 'neu');
  const r3 = c2.nachauftragFestmachen('Kopieren');
  assert.deepEqual(plain(r3.nrs), ['A3']);
  assert.deepEqual(plain(c2.auftraegeFuerDatei().weitereAuftraege[1]), {id: 'a3', am: '2026-12-15', von: 'Ka', proben: [], asbest: [3]});
  ok('Nachauftrag mit asbest:[…], Laden, nur Asbest');
}

// 6. Liste fehlt (älteres Fenster): aus den Merkmalen neu aufgebaut, A-Nummern getrennt
{
  const c = welt();
  c.__set('asbestNummern', 'A');
  c.proben = [probe(1, {_nr: 1, nrFest: fest('Nachauftrag'), auftrag: 'a2'})];
  c.asbestProben = [probe(1, {_nr: 1, nrFest: fest('Nachauftrag'), auftrag: 'a2'})];
  vm.runInContext('auftraegeAnwenden({proben,asbestProben,asbestNummern:"A"})', c);
  assert.deepEqual(plain(c.auftraegeFuerDatei().weitereAuftraege), [{id: 'a2', am: '2026-12-10', von: '', proben: [1], asbest: [1], quelle: 'neu aufgebaut'}]);
  assert.match(c.__get('auftragAufgebaut'), /Auftrag 2 P1, A1/);
  ok('neu aufgebaut mit A-Nummern');
}

// 7. Schlüssel aus Text und Datei, Sortierung
{
  const c = welt();
  assert.equal(c.schlAus('A7'), 'A7');
  assert.equal(c.schlAus('a7'), 'A7');
  assert.equal(c.schlAus('7'), 7);
  assert.deepEqual(plain(['A2', 3, 'A1', 1].sort(c.schlSort)), [1, 3, 'A1', 'A2']);
  assert.deepEqual(plain(c.auftragNrFelder([3, 'A2', 1, 'A1'])), {proben: [1, 3], asbest: [1, 2]});
  assert.deepEqual(plain(c.auftragNrFelder([3, 1])), {proben: [1, 3]});
  ok('Schlüssel');
}

// 8. Quelltext: Datei, Rückgängig, Zurücksetzen, Freigabe
{
  assert.match(html, /\.\.\.\(asbestNummern==='A'\?\{asbestNummern:'A'\}:\{\}\)/, 'Projektdatei: Feld nur mit eigenen Nummern');
  assert.match(html, /asbestNummern=data\.asbestNummern==='A'\?'A':''/, 'Laden');
  assert.match(html, /pn98NextId,pn98Projekt,feldprotokolle,asbestNummern\n/, 'Rückgängig');
  assert.match(html, /if\(!festBleibt\)\{probenStartNr=1;asbestNummern='';\}/, 'Zurücksetzen');
  assert.match(html, /'feldprotokolle',\.\.\.AUFTRAG_FELDER,'asbestNummern',/, 'bekanntes Feld');
  assert.match(html, /<td>\\s\*Probe\\s\+\(A\?\\d\+\)\\s\*<\\\/td>/, 'Laborübergabe-Dateien lesen „Probe A5“');
  ok('Quelltext');
}

console.log('OK Eigene Asbest-Nummern: ' + n + ' Gruppen (ohne Schalter, Umschalten, Schutz je Kreis, Sperre, Nachauftrag, neu aufgebaut, Schlüssel, Quelltext)');
