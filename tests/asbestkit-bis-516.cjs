// Bestand aus Übernahmen mit LabelKit 5.11.0 bis 5.16.0: je Beutel (Mischprobe) einer Einheit erst ihre Einzelproben (zurückgestellt), dann
// eine „Mischprobe aus Proben …“, nicht gezählte Beutel nach Planzahl. Ab 5.17.0 bildet die Übernahme keine Mischproben mehr von selbst
// (Dr. S 16.12.2026) – Projekte mit solchen Proben gibt es aber weiter, und was danach mit ihnen geschieht (feste Nummern, zweite Übernahme,
// Storno, Word-Protokoll), muss weiter stimmen. Tests, die das prüfen, stellen damit die alte Bildung in der Seite her:
//   await page.evaluate(require('./asbestkit-bis-516.cjs'));          // ein
//   await page.evaluate(() => window.__asbestKitWie517());              // wieder wie 5.17.0
module.exports = () => {
  const neu = { je: window.asbestKitJeMischprobe, auto: window.asbestKitEinheitAuto };
  window.__asbestKitWie517 = () => { window.asbestKitJeMischprobe = neu.je; window.asbestKitEinheitAuto = neu.auto; };
  window.asbestKitJeMischprobe = e => {
    const von = Math.max(1, Math.floor(Number(e.mischproben)) || 1), soll = Math.max(von, Math.floor(Number(e.einzelproben)) || von);
    const plan = Array.from({ length: von }, (_, i) => Math.floor(soll / von) + (i < soll % von ? 1 : 0));
    const z = Array.isArray(e.jeMischprobe) && e.jeMischprobe.length === von ? e.jeMischprobe.map(n => Math.max(0, Math.floor(Number(n)) || 0)) : [];
    const je = plan.map((n, i) => z[i] > 0 ? z[i] : n);
    return { von, je, ungezaehlt: false };
  };
  window.asbestKitEinheitAuto = (d, e, matrix, datum, nr, r) => {
    const { von, je } = asbestKitJeMischprobe(e), m = (matrix && matrix[e.id]) || '', bt = String(e.bauteil || '').trim() || 'Asbest-Einheit ' + e.id;
    const basis = { datum, z1: nr, z2: String(e.raum || '').trim(), z4: String(e.bindung || ''), zustand: (Array.isArray(e.zustand) ? e.zustand : []).join(', '), matrix: m, cm2: '' };
    const ak = { datei: String(d.id), einheit: e.id, von, stufe: Number(e.stufe) || null, ep: je.reduce((a, b) => a + b, 0), foto: String(e.foto || ''), analog: String(e.analog || ''), bem: String(e.bemerkung || '') };
    for (let i = 1; i <= von; i++) {
      const aus = [];
      for (let j = 1; j <= je[i - 1]; j++) { const x = { ...basis, z3: bt, notiz: ASBEST_RUECKSTELLUNG, asbestKit: { ...ak, mp: i, rolle: 'ep', epNr: j, epVon: je[i - 1] } }; r.push(x); aus.push(asbestKitSchluessel(x)); }
      r.push({ ...basis, z3: '', notiz: asbestParameter(m), _aus: aus, asbestKit: { ...ak, mp: i, rolle: 'mp', epVon: je[i - 1], bauteil: bt } });
    }
  };
};
