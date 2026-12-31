// Tests klicken schneller als ein Mensch. Seit 5.21.0 zählt ein zweiter Klick an derselben Stelle binnen 0,5 s (Knopf unten rechts 0,8 s) als Doppelklick.
// Damit die Tests ihre Klicks wie einzelne meinen, laden sie Playwright über diese Datei: Vor jedem Klick kommt ein Tastendruck (Umschalt), der den
// Doppelklick beendet. Doppelklicks selbst prüft tests/feinschliff-browser.cjs (mit dem unveränderten Playwright).
'use strict';
const playwright = require('playwright');
const einzeln = page => page.evaluate(() => { document.dispatchEvent(new KeyboardEvent('keydown', {key: 'Shift'})); }).catch(() => {});
let fertig = false;
const anpassen = page => {
  if (fertig) return page; fertig = true;
  for (const [o, seite] of [[Object.getPrototypeOf(page), p => p], [Object.getPrototypeOf(page.locator('body')), l => l.page()]])
    for (const k of ['click', 'dblclick', 'tap', 'check', 'uncheck', 'setChecked']) { const alt = o[k]; o[k] = async function (...a) { await einzeln(seite(this)); return alt.apply(this, a); }; }
  return page;
};
for (const name of ['chromium', 'firefox', 'webkit']) {
  const typ = playwright[name], launch = typ.launch.bind(typ);
  typ.launch = async (...a) => {
    const browser = await launch(...a), nc = browser.newContext.bind(browser), np = browser.newPage.bind(browser);
    browser.newPage = async (...b) => anpassen(await np(...b));
    browser.newContext = async (...b) => { const c = await nc(...b), p = c.newPage.bind(c); c.newPage = async (...d) => anpassen(await p(...d)); return c; };
    return browser;
  };
  const fest = typ.launchPersistentContext.bind(typ);
  typ.launchPersistentContext = async (...a) => { const c = await fest(...a), p = c.newPage.bind(c); c.pages().forEach(anpassen); c.newPage = async (...d) => anpassen(await p(...d)); return c; };
}
module.exports = playwright;
