// Nur synthetische Proben. Bestehende Eingabe-/Speicher-/Undo-Wege im echten Browser.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const playwright = require('./tempo.cjs');
const ui = require('./lk-ui.cjs');   // einfache Oberfläche (5.0): Geführte Eingabe und Karten-Ansicht unter „Mehr …“
const name = process.argv[2] || 'chromium';
(async () => {
  const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'));
  const server = http.createServer((req, res) => {if (req.url.split('?')[0] === '/spektron-ordner.js') { res.writeHead(200, {'content-type': 'application/javascript; charset=utf-8'}); res.end(require('node:fs').readFileSync(require('node:path').join(__dirname, '..', 'spektron-ordner.js'))); return; } res.writeHead(200, {'content-type': 'text/html; charset=utf-8'});res.end(html);});
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  let browser;
  try {
    browser = await playwright[name].launch();
    const context = await browser.newContext({viewport: {width: 1280, height: 900}, acceptDownloads: true});
    await context.addInitScript(() => localStorage.setItem('willkommen-gelesen', '1'));
    const page = await context.newPage(), errors = [], dialogs = [], downloads = [];
    let importExpected = false;
    page.on('pageerror', e => errors.push(e.message));
    page.on('dialog', d => {
      if (importExpected && d.message().startsWith('Diese JSON ersetzt')) {importExpected = false;d.accept();}
      else {dialogs.push(d.message());d.dismiss();}
    });
    page.on('download', d => downloads.push(d));
    await page.goto(`http://127.0.0.1:${server.address().port}/index.html`);
    await page.evaluate(() => {
      zeigWillkommen();
      document.querySelectorAll('.modal-overlay.open').forEach(m => m.classList.remove('open'));
      document.querySelectorAll('dialog[open]').forEach(d => d.close());
      switchMainTab('pak');
    });
    const state = () => page.evaluate(() => {
      const data = JSON.parse(buildProjektSaveData().content); delete data.gespeichertAm;
      return {data, nextId, undo: [...undoStack], status: {...projektStatus}};
    });
    const samples = () => page.evaluate(() => JSON.parse(JSON.stringify(proben)));
    const guided = page.locator('#modal-schnell'), panel = page.locator('#fokus-panel');
    const closePanel = () => panel.locator('.fokus-panel-header button').click();
    const cards = page.locator('.probe-karte'), edits = cards.locator('button.karte-bearbeiten');
    // 5.0: „Geführte Eingabe“ und „Karten-Ansicht“ stehen unter „Mehr …“ (unten links); im Leer-Zustand bleibt der große Knopf.
    const mehrKnopf = page.locator('#lk-mehr');
    const start = {click: () => ui.mehr(page, 'lk-m-gefuehrt')};
    assert.equal(await mehrKnopf.isVisible(), true);
    // Leerer Einstieg nutzt unverändert openSchnell(): genau eine neue Probe.
    await page.getByRole('button', {name: 'Geführte Eingabe starten', exact: true}).click();
    assert.equal(await guided.locator('h2').textContent(), 'Geführte Eingabe');
    assert.equal((await samples()).length, 1);
    await guided.getByRole('button', {name: 'Beenden', exact: true}).click();
    await page.evaluate(() => {
      applyProjektData({projekt: {nr: '26.0999'}, probenStartNr: 7,
        proben: [
          {id: 41, datum: '2026-10-19', z1: '26.0999', z2: 'EG Testflur', z3: 'mit Belag', z4: 'Aufsicht', matrix: 'Wischprobe', cm2: '600', notiz: 'Synthetisch A'},
          {id: 83, datum: '2026-10-18', z1: '26.0999', z2: 'OG Testraum', z3: 'gereinigt', z4: 'Ansicht', matrix: 'Bauschutt', cm2: '', notiz: 'Synthetisch B'},
          {id: 105, datum: '2026-10-17', z1: '26.0999', z2: '', z3: '', z4: '', matrix: 'Wischprobe', cm2: '140', notiz: ''}
        ], chloridProben: [{id: 301, datum: '', z1: '26.0999', z2: 'Chlorid Test', matrix: 'Wischprobe', cm2: '140'}],
        asbestProben: [{id: 401, z2: 'Asbest Test', matrix: 'Material (mineralisch)'}],
        sonstigeProben: [{id: 501, z2: 'Sonstige Test', matrix: 'Wasser'}]});
      // Zentrale Nummerierung, unabhängig von den IDs.
      setProbenStartNr(7); undoStack = []; projektStatus.dirty = false; updateProjektStatus();
    });
    let before = await state();
    await start.click();
    await page.waitForFunction(() => document.activeElement.id === 's-datum');
    assert.equal(await guided.isVisible(), true);
    assert.deepEqual(await state(), before, 'Öffnen vorhandener Proben verändert weder Daten noch Status/Undo');
    for (const [id, value] of Object.entries({'s-datum': '19.10.2026', 's-z2': 'EG Testflur', 's-z3': 'mit Belag', 's-z4': 'Aufsicht', 's-matrix': 'Wischprobe', 's-cm2': '600', 's-notiz': 'Synthetisch A'})) {
      assert.equal(await page.locator('#' + id).inputValue(), value);
    }
    assert.equal(await page.locator('#schnell-nr').textContent(), 'Probe 7');
    assert.equal(await page.locator('#schnell-prev-btn').isDisabled(), true);
    await page.locator('#s-z2').fill('EG Testflur geändert');
    await page.locator('#s-z2').press('Enter');
    await page.waitForFunction(() => schnellIdx === 1 && document.activeElement.id === 's-datum');
    assert.equal(await page.locator('#s-z2').inputValue(), 'OG Testraum');
    let changed = await samples();
    assert.deepEqual(changed, before.data.proben.map((p, i) => i === 0 ? {...p, z2: 'EG Testflur geändert'} : p));
    await page.locator('#schnell-prev-btn').click();
    await page.waitForFunction(() => document.activeElement.id === 's-datum');
    assert.equal(await page.locator('#s-z2').inputValue(), 'EG Testflur geändert');
    // Ab 5.20.1 (Entscheidung Dr. S): Beenden/Escape übernehmen die offene Probe; ohne Änderung bleibt alles, wie es war.
    changed = await samples();
    const mitZ2 = z2 => changed.map((p, i) => i === 0 ? {...p, z2} : p);
    await guided.getByRole('button', {name: 'Beenden', exact: true}).click();
    assert.deepEqual(await samples(), changed);
    assert.deepEqual((await state()).undo, before.undo, 'Beenden ohne Änderung legt keinen Undo-Schritt an');
    await start.click();
    await page.locator('#s-z2').fill('Mit Beenden übernommen');
    await guided.getByRole('button', {name: 'Beenden', exact: true}).click();
    assert.deepEqual(await samples(), mitZ2('Mit Beenden übernommen'));
    assert.match(await page.locator('#flash').textContent(), /Probe 7 übernommen/);
    await page.evaluate(() => undoLetzteAktion());
    assert.deepEqual(await samples(), changed, 'Rückgängig stellt den Stand vor Beenden wieder her');
    let zuletzt = 'EG Testflur geändert';
    for (const modifier of ['Control', 'Meta']) {
      await page.keyboard.press(`${modifier}+Shift+E`);
      assert.equal(await guided.isVisible(), true);
      await page.waitForFunction(() => document.activeElement.id === 's-datum');
      assert.equal(await page.locator('#s-z2').inputValue(), zuletzt);
      zuletzt = 'Mit Escape übernommen ' + modifier;
      await page.locator('#s-z2').fill(zuletzt);
      await page.keyboard.press('Escape');
      assert.equal(await guided.isVisible(), false);
      assert.deepEqual(await samples(), mitZ2(zuletzt));
    }
    await page.evaluate(() => { undoStack = []; });
    await start.click();
    for (let i = 0; i < 3; i++) await page.locator('#schnell-next-btn').click();
    assert.equal(await guided.isVisible(), false);
    assert.match(await page.locator('#flash').textContent(), /Geführte Eingabe abgeschlossen/);
    assert.equal((await samples()).length, 3);
    assert.deepEqual((await state()).undo, before.undo, 'Die Eingabe fügt wie bisher keinen eigenen Undo-Schritt hinzu');
    await ui.mehr(page, 'lk-m-karten');
    assert.equal(await cards.count(), 3); assert.equal(await edits.count(), 3);
    for (let i = 0; i < 3; i++) {
      const p = (await samples())[i];
      assert.equal(await edits.nth(i).isVisible(), true);
      assert.equal(await edits.nth(i).textContent(), 'Bearbeiten');
      assert.equal(await edits.nth(i).getAttribute('type'), 'button');
      before = await state();
      await edits.nth(i).click();
      await page.waitForFunction(() => document.activeElement.id === 'fp-z2');
      assert.equal(await page.locator('#fokus-titel').textContent(), `Probe ${p._nr} bearbeiten`);
      assert.equal(await page.locator('#fokus-untertitel').textContent(), ['PAK', p.z2, p.matrix].filter(Boolean).join(' · '));
      assert.equal(await page.locator('#fp-z2').inputValue(), p.z2);
      assert.equal(await page.locator('#fp-matrix').inputValue(), p.matrix);
      assert.deepEqual(await state(), before, 'Bloßes Öffnen bleibt vollständig lesend');
      await closePanel();
    }
    // Button-Ereignisse dürfen keine Kartenaktion auslösen. Auch dblclick bleibt am Button.
    await page.evaluate(() => {
      window.cardActions = [];
      document.querySelectorAll('.probe-karte').forEach(card => {
        for (const type of ['click', 'dblclick']) card.addEventListener(type, e => cardActions.push(e.type));
      });
    });
    await edits.nth(1).click();
    await edits.nth(1).dispatchEvent('dblclick');
    assert.deepEqual(await page.evaluate(() => cardActions), []);
    assert.equal(await page.locator('#fp-z2').inputValue(), 'OG Testraum');
    await closePanel();
    // Physischer Doppelklick auf „Bearbeiten“: dispatchEvent('dblclick') umgeht das Hit-Testing.
    // Hier zwei echte Zeigerklicks (page.mouse) mit geprüften Zielen: Klick 1 trifft den Knopf und
    // blendet das Overlay ein, Klick 2 (detail 2) trifft darum das Overlay – das Panel muss offen bleiben.
    await page.evaluate(() => {
      undoStack = []; projektStatus.dirty = false; updateProjektStatus();
      window.pointerLog = [];
      const describe = el => el.id ? '#' + el.id : el.tagName.toLowerCase() + '.' + String(el.className).split(' ')[0];
      for (const type of ['click', 'dblclick']) document.addEventListener(type, e => pointerLog.push({type: e.type, detail: e.detail, target: describe(e.target)}), true);
    });
    // Sofort (html hat scroll-behavior:smooth, sonst ändert sich die Lage während der Messung) in die
    // Fenstermitte: am unteren Rand läge die feste Leiste #lk-flow über dem Knopf.
    await edits.nth(1).evaluate(el => el.scrollIntoView({block: 'center', behavior: 'instant'}));
    await page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
    const editBox = await edits.nth(1).boundingBox(), dx = editBox.x + editBox.width / 2, dy = editBox.y + editBox.height / 2;
    before = await state();
    await page.mouse.move(dx, dy);
    await page.mouse.down({clickCount: 1}); await page.mouse.up({clickCount: 1});
    assert.deepEqual(await page.evaluate(() => pointerLog.slice()), [{type: 'click', detail: 1, target: 'button.btn'}], 'Klick 1 trifft den Knopf');
    assert.equal(await panel.evaluate(el => el.classList.contains('open')), true, 'Klick 1 öffnet das Panel');
    assert.equal(await page.evaluate(([x, y]) => document.elementFromPoint(x, y).id, [dx, dy]), 'fokus-overlay',
      'Nach Klick 1 liegt das Overlay über dem Knopf – sonst prüft der Test den Fehler nicht');
    const afterFirst = await state();
    await page.waitForTimeout(80);
    await page.mouse.down({clickCount: 2}); await page.mouse.up({clickCount: 2});
    await page.waitForTimeout(300);
    const pointerLog = await page.evaluate(() => pointerLog.splice(0));
    assert.deepEqual(pointerLog, [
      {type: 'click', detail: 1, target: 'button.btn'},
      // 5.21.0: der Klick auf das Overlay zählt nicht (zweiter Klick auf etwas, das der erste gerade gebracht hat) – er kommt gar nicht erst an
      {type: 'dblclick', detail: 2, target: '#fokus-overlay'}]);
    assert.equal(await panel.evaluate(el => el.classList.contains('open')), true, 'Doppelklick lässt das Panel offen');
    assert.equal(await page.locator('#fokus-overlay').evaluate(el => el.style.display), 'block');
    assert.equal(await page.locator('#fokus-titel').textContent(), 'Probe 8 bearbeiten');
    assert.equal(await page.locator('#fp-z2').inputValue(), 'OG Testraum');
    assert.deepEqual(await state(), afterFirst, 'Doppelklick ändert weder Daten noch Speicherstatus noch Undo');
    assert.deepEqual(afterFirst.data, before.data); assert.deepEqual(afterFirst.undo, before.undo);
    assert.equal(afterFirst.status.dirty, false, 'Öffnen und Doppelklick markieren nichts als ungespeichert');
    // Gewollt bleibt: ein einzelner Klick neben das Panel schließt es (und speichert wie bisher).
    await page.mouse.move(dx, dy); await page.waitForTimeout(600);   // außerhalb der Doppelklickzeit
    await page.mouse.down({clickCount: 1}); await page.mouse.up({clickCount: 1});
    assert.deepEqual((await page.evaluate(() => pointerLog.splice(0))).map(e => e.target + ':' + e.detail), ['#fokus-overlay:1']);
    assert.equal(await panel.evaluate(el => el.classList.contains('open')), false, 'Einzelklick auf das Overlay schließt weiterhin');
    assert.equal(await page.locator('#fokus-overlay').evaluate(el => el.style.display), 'none');
    assert.equal((await state()).status.dirty, true);
    // Echter Doppelklick auf die Karte und auf die Tabellenzeile öffnet dieselbe Probe.
    await cards.nth(1).locator('.karte-nr').dblclick();
    assert.equal(await page.locator('#fp-z2').inputValue(), 'OG Testraum');
    await closePanel();
    await ui.mehr(page, 'lk-m-karten');
    const zelle = page.locator('#proben-tbody tr').nth(1).locator('td').nth(1), zb = await zelle.boundingBox();
    await zelle.dblclick({position: {x: zb.width / 2, y: zb.height - 4}});   // 5.21.0: neben den Feldern
    assert.equal(await page.locator('#fp-z2').inputValue(), 'OG Testraum');
    await closePanel(); await ui.mehr(page, 'lk-m-karten');
    // Tab-Reihenfolge (WebKit richtet native Buttons nach der Plattform-Einstellung aus).
    await edits.first().focus();
    await page.keyboard.press('Tab');
    if (name === 'webkit' && !(await edits.nth(1).evaluate(el => el === document.activeElement))) {
      await edits.first().focus(); await page.keyboard.press('Alt+Tab');
    }
    assert.equal(await edits.nth(1).evaluate(el => el === document.activeElement), true);
    // Die vorhandene Panelöffnung fokussiert nach 150 ms. Ein Timer einer
    // zuvor rasch geschlossenen Probe darf die Testtaste nicht umleiten.
    await edits.nth(1).press('Enter');
    assert.equal(await panel.evaluate(el => el.classList.contains('open')), true, 'Enter öffnet das Panel');
    await page.waitForFunction(() => document.activeElement.id === 'fp-z2');
    before = await state();
    await page.locator('#fp-z2').fill('OG gezielt bearbeitet');
    await page.locator('#fp-notiz').fill('Nur diese Probe ändern');
    const panelSave = panel.getByRole('button', {name: '✓ Speichern & Schließen', exact: true});
    try {
      await panelSave.click();
    } catch (error) {
      // Linux-CI: einen außerhalb des Viewports liegenden Knopf diagnostizieren,
      // ohne Klick zu erzwingen, Assertion abzuschwächen oder zu wiederholen.
      console.error('Panel-Speicherdiagnose', JSON.stringify(await page.evaluate(() => {
        const info = selector => {
          const el = document.querySelector(selector);
          if (!el) return null;
          const style = getComputedStyle(el);
          return {className: el.className, rect: el.getBoundingClientRect().toJSON(),
            client: [el.clientWidth, el.clientHeight], scroll: [el.scrollLeft, el.scrollTop, el.scrollWidth, el.scrollHeight],
            position: style.position, transform: style.transform, overflow: style.overflow,
            minHeight: style.minHeight, flex: style.flex};
        };
        return {viewport: [innerWidth, innerHeight], pageScroll: [scrollX, scrollY],
          active: document.activeElement?.id, fonts: document.fonts.status,
          panel: info('#fokus-panel'), header: info('.fokus-panel-header'),
          body: info('.fokus-panel-body'), footer: info('.fokus-panel-footer'),
          button: info('.fokus-panel-footer > button'), overlay: info('#fokus-overlay')};
      })));
      throw error;
    }
    changed = await state();
    assert.deepEqual(changed.data.proben, before.data.proben.map((p, i) => i === 1 ? {...p, z2: 'OG gezielt bearbeitet', notiz: 'Nur diese Probe ändern'} : p));
    for (const key of ['chloridProben', 'asbestProben', 'sonstigeProben']) assert.deepEqual(changed.data[key], before.data[key]);
    assert.equal(changed.nextId, before.nextId); assert.deepEqual(changed.undo, before.undo);
    assert.equal(changed.status.dirty, true);
    // Auch Leertaste aktiviert den nativen Button.
    await edits.nth(1).focus(); await edits.nth(1).press('Space');
    assert.equal(await panel.evaluate(el => el.classList.contains('open')), true, 'Leertaste öffnet das Panel');
    await page.waitForFunction(() => document.activeElement.id === 'fp-z2');
    assert.equal(await page.locator('#fp-z2').inputValue(), 'OG gezielt bearbeitet');
    await panel.locator('#fp-prev-btn').click();
    assert.equal(await page.locator('#fokus-titel').textContent(), 'Probe 7 bearbeiten');
    await panel.locator('#fp-next-btn').click();
    assert.match(await page.locator('#fokus-untertitel').textContent(), /OG gezielt bearbeitet/);
    await closePanel();
    // Zwischenstand: reale UI-Speicherung mit synthetischem Ordner an der Browsergrenze.
    await page.evaluate(() => {
      window.testWritten = null;
      const disk = {};   // synthetischer Ordner: LabelKit liest vor dem Speichern, was schon dort liegt
      const handle = name => ({name, kind: 'file', async getFile() {return new File([disk[name] ?? ''], name);},
        async createWritable() {let t = ''; return {async write(content) {t = content; window.testWritten = {name, content};}, async close() {disk[name] = t;}, async abort() {}};}});
      window.showDirectoryPicker = async () => ({name: 'Testordner', async *values() {for (const n of Object.keys(disk)) yield handle(n);},
        async getFileHandle(name, o = {}) {if (!(name in disk)) {if (!o.create) throw new DOMException('fehlt', 'NotFoundError'); disk[name] = '';} return handle(name);}});
      letzterSpeicherOrdner = null;
    });
    const save = page.locator('#btn-zwischenstand-speichern');
    const status = page.locator('#header-save-status');
    before = await state(); await save.click();
    await page.waitForFunction(() => !speichernAktiv);
    assert.equal(await page.evaluate(() => projektStatus.dirty), false);
    assert.match(await status.textContent(), /^Gespeichert:/);
    const file = await page.evaluate(() => testWritten);
    const written = JSON.parse(file.content); delete written.gespeichertAm;
    assert.deepEqual(written, before.data);
    await edits.nth(1).click(); await page.locator('#fp-notiz').fill('Nach Speicherung geändert'); await closePanel();
    assert.match(await status.textContent(), /Änderungen noch nicht gespeichert/);
    importExpected = true;
    await page.locator('#import-file').setInputFiles({name: file.name, mimeType: 'application/json', buffer: Buffer.from(file.content)});
    await page.waitForFunction(() => projektStatus.geladen === 'Datei');   // geladen = noch nicht im Projektordner (4.50.0)
    assert.equal(importExpected, false);
    assert.deepEqual((await state()).data, written);
    if (!(await edits.count())) await ui.mehr(page, 'lk-m-karten');
    await edits.nth(1).click();
    assert.equal(await page.locator('#fp-z2').inputValue(), 'OG gezielt bearbeitet');
    assert.equal(await page.locator('#fp-notiz').inputValue(), 'Nur diese Probe ändern');
    await closePanel();
    // Entfernen, Hinzufügen, Startnummer ändern: Karte und Panel bleiben an derselben Probe.
    await page.evaluate(() => {removeProbe(proben[0].id); addProbe({z2: 'Neue Testprobe'});});
    await ui.mehr(page, 'lk-m-projnr'); await page.locator('#probe-startnr').fill('20'); await page.locator('#lk-dlg-projekt [data-zu]').click();   // 5.0: Dialog „Projektnummer und Startnummer“
    assert.equal(await cards.first().locator('.karte-nr').textContent(), 'Probe 20');
    await edits.first().click();
    assert.equal(await page.locator('#fokus-titel').textContent(), 'Probe 20 bearbeiten');
    assert.equal(await page.locator('#fp-z2').inputValue(), 'OG gezielt bearbeitet');
    assert.equal(await page.evaluate(() => proben[fokusIdx].id), 83);
    await closePanel();
    // Bestehendes Undo bleibt gleich: Startnummer, Hinzufügen und Entfernen rückgängig.
    await mehrKnopf.focus();
    await page.keyboard.press('Control+z');
    assert.equal(await cards.first().locator('.karte-nr').textContent(), 'Probe 7');
    await page.keyboard.press('Control+z');
    assert.equal(await cards.count(), 2);
    await page.keyboard.press('Control+z');
    assert.equal(await cards.count(), 3);
    await edits.nth(1).click();
    assert.equal(await page.evaluate(() => proben[fokusIdx].id), 83);
    assert.equal(await page.locator('#fokus-titel').textContent(), 'Probe 8 bearbeiten');
    await closePanel();
    // Lange und fehlende Ortsangaben; alle neuen Bedienelemente bei beiden Bürobreiten.
    await page.evaluate(() => {proben[0].z2 = 'SynthetischerRaum'.repeat(12); renderTable();});
    const inViewport = async locator => {
      const box = await locator.boundingBox(), width = page.viewportSize().width;
      assert.ok(box && box.width > 0 && box.x >= -1 && box.x + box.width <= width + 1,
        `${await locator.getAttribute('class')}: ${JSON.stringify(box)} bei ${width}px`);
    };
    for (const width of [1280, 390]) {
      await page.setViewportSize({width, height: 900});
      await page.evaluate(() => window.scrollTo({left: 0, top: scrollY}));
      await inViewport(mehrKnopf);
      for (let i = 0; i < 3; i++) {
        await cards.nth(i).scrollIntoViewIfNeeded();
        await inViewport(cards.nth(i)); await inViewport(edits.nth(i));
      }
      if (process.env.SCREENSHOT_DIR) {
        fs.mkdirSync(process.env.SCREENSHOT_DIR, {recursive: true});
        await edits.first().scrollIntoViewIfNeeded();
        await page.screenshot({path: path.join(process.env.SCREENSHOT_DIR, `pak-karten-${name}-${width}.png`)});
      }
      await edits.first().click();
      await page.waitForFunction(() => document.activeElement.id === 'fp-z2');
      // Auf dem Panel liegen weiterhin bestehende Übergänge; deren Ende für Geometrie abwarten.
      await page.waitForTimeout(400);
      for (const locator of [panel, panel.locator('.fokus-panel-header'), page.locator('#fokus-untertitel'), panel.getByRole('button', {name: '✓ Speichern & Schließen', exact: true})]) await inViewport(locator);
      assert.equal(await panel.evaluate(el => el.scrollWidth <= el.clientWidth + 1), true);
      if (process.env.SCREENSHOT_DIR) await page.screenshot({path: path.join(process.env.SCREENSHOT_DIR, `pak-panel-${name}-${width}.png`)});
      await closePanel();
      await start.click();
      await page.waitForFunction(() => document.activeElement.id === 's-datum');
      await inViewport(guided.locator('.modal'));
      for (const id of ['s-z2', 'schnell-prev-btn', 'schnell-next-btn']) await inViewport(page.locator('#' + id));
      if (process.env.SCREENSHOT_DIR) await page.screenshot({path: path.join(process.env.SCREENSHOT_DIR, `gefuehrte-eingabe-${name}-${width}.png`)});
      await page.keyboard.press('Escape');
    }
    assert.equal(downloads.length, 0, 'Keine unerwarteten Downloads/Exporte');
    assert.deepEqual(errors, []); assert.deepEqual(dialogs, []);
    console.log(`Geführte Eingabe/Karten (${name}): Einstieg, Tastatur, Feldübernahme, richtige Probe/Nummer, Klick/Doppelklick, Datenerhalt, JSON-Roundtrip, Undo und 1280/390px bestanden.`);
  } finally {if (browser) await browser.close(); server.close();}
})().catch(e => {console.error(e);process.exitCode = 1;});
