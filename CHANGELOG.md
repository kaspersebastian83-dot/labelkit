# Änderungen

## 5.21.0 – 31. Dezember 2026 · Doppelklick, cm² und Löschen

Feinschliff nach einer Prüfung am PC (Auswahl Dr. S: alle fünf Punkte).

- **Zweiter schneller Klick:** Der Knopf unten rechts bleibt am Platz. Ein Doppelklick auf „Weiter zu Etiketten“ hat deshalb gleich gedruckt und alle Nummern festgelegt, einer auf „Weiter zum Laborauftrag“ hat gespeichert, einer auf „löschen“ zwei Proben entfernt. Ein zweiter Klick an derselben Stelle (0,5 s, am Knopf unten 0,8 s) zählt jetzt nicht, wenn dort inzwischen etwas anderes steht, und nie bei Löschen, Drucken und Speichern. „+ Probe“, Häkchen, Felder und die Tastatur bleiben, wie sie sind.
- **PAK-Tabelle:** Ein Doppelklick in ein Feld bleibt in diesem Feld. Vorher öffnete sich das Seitenpanel, und das Getippte landete in „Raum/Ort“. Neben den Feldern öffnet der Doppelklick das Panel weiterhin.
- **cm²:** Mausrad und Pfeiltasten ändern den Wert nicht mehr (vorher 600 → 595 ohne Hinweis, so auch auf dem Etikett). Das Mausrad scrollt Tabelle oder Seite, das gilt für alle Zahlenfelder.
- **Löschen:** Meldung mit „Rückgängig“, 20 Sekunden lang oder bis zur nächsten Änderung. Meldungen bleiben je nach Länge 2,5 bis 7 Sekunden stehen, Hinweise auf ein Problem 7 Sekunden.
- **Schritt 2** nennt vor dem Drucken, bei welchen Proben etwas fehlt; „Zur Probe …“ führt zum leeren Feld. Drucken bleibt möglich.
- **Unverändert:** Projektdatei, Etiketten, Laborübergabe, Reihenfolge der Proben.

## 5.20.2 – 30. Dezember 2026 · Rohrdämmung ist kein Faserzement

- **Übernahme aus AsbestKit (Freigabe Dr. S):** „Rohrdämmungen“ oder „Rohrisolierung“ bekamen als Vorschlag Faserzement, weil „Rohr“ im Namen steht. Jetzt ist nichts vorgewählt, und der Dialog nennt die beiden passenden Einträge: Diatomeen- oder Gips-Basis. Steht „Gips“, „Diatomeen“ oder „Kieselgur“ im Namen, wird genau dieser vorgeschlagen. Rohre selbst („Abwasserrohr“) bleiben Faserzement.
- **Gleich in AsbestKit 1.30.0.** Eine dort gewählte Matrix gilt wie bisher.
- **Unverändert:** Projektdatei, Übergabedatei, Etiketten und Laborübergabe.

## 5.20.1 – 29. Dezember 2026 · Geführte Eingabe behält die offene Probe

- **Geführte Eingabe (Entscheidung Dr. S):** „Beenden“ und Esc übernehmen jetzt auch die gerade offene Probe; bisher wurden diese Angaben verworfen. Gespeichert wird nur, was sich geändert hat, „Rückgängig“ nimmt es zurück.
- **Brandgeruch:** Tabelle im Blind-Modus schmaler (Punkt unter den Knöpfen, Status zweizeilig). Status und „löschen“ sind ab 1280 px Bildschirmbreite ohne seitliches Schieben zu sehen. Knöpfe gleich groß, Handy-Ansicht unverändert.
- **Auftragsübersicht (Word):** Spaltenbreiten nach Inhalt statt alle gleich, Seitenränder schmaler. „Wischprobe“ oder „Untersuchungsparameter“ brechen nicht mehr mitten im Wort um.
- **Unverändert:** Projektdatei, Etiketten und Laborübergabe.

## 5.20.0 – 29. Dezember 2026 · Gespeicherte Zeilen leuchten kurz auf

- **Speichern (Wunsch Dr. S):** Zeilen, die seit dem letzten Speichern neu oder geändert sind, leuchten danach kurz grün auf (0,9 s) – PAK, Chlorid, Asbest, Sonstige und Brandgeruch, bei PAK auch in der Kartenansicht. Klappt das Speichern nicht oder wird die Datei nur heruntergeladen, leuchtet nichts.
- **Technik:** `element.animate` des Browsers, kein Zusatzpaket; nur Zeilen im Bild. Sind Animationen in Windows abgeschaltet, erscheint eine ruhige Farbfläche ohne Verlauf.
- **Unverändert:** Projektdatei, Etiketten und Laborübergabe.

## 5.19.5 – 29. Dezember 2026 · Durchsicht: kleine Fehler behoben

**Eingaben, die falsch landeten**

- **Geführte Eingabe:** Nach Esc zeigte die Tabelle die schon mit „Weiter“ übernommenen Angaben nicht an, bis sie neu gezeichnet wurde. Unverändert: „Beenden“ und Esc übernehmen die gerade offene Probe nicht.
- **Startnummer:** Esc beim Ändern einer Probennummer übernahm die Eingabe trotzdem und zählte alle Nummern neu.
- **Vorlage laden:** überschrieb die Nummer des offenen Projektordners, die Fußzeile meldete weiter „gespeichert“, „Rückgängig“ ging auf einen früheren Stand. Jetzt bleibt die Projektnummer, auch in den Proben der Vorlage.
- **Enter in der PAK-Tabelle:** sprang in die falsche Spalte, wenn die Probe darunter keine Wischprobe ist, und blieb an stornierten Proben hängen.
- **PN 98 „von oben übernehmen“** lässt sich rückgängig machen.

**Laborübergabe und Auftragsübersicht**

- **Raumluft- und Kontaktproben:** Eine vor der Wahl der Matrix eingetragene Bindung stand in der Laborübergabe („… fest gebunden“), obwohl die Tabelle „–“ zeigt.
- **Asbestproben** standen unter „Beaufschlagung“ und „Oberflächenart“; jetzt „Bauteil / Material“ und „Bindung“.
- **Bohrkerne** im Word-Dokument: Bezeichnung, Tiefe und Rückstellung fehlten. In der Ansicht und im PDF fehlte der Raum bei Kernen aus dem Wandblatt.

**Anzeige**

- Die erste Spalte vieler Tabellen war blassgrau (Nummern der Auftragsübersicht, Beschriftungen der PN 98-Vorschau, Staffelung im Rechner): Das Aussehen des Ziehgriffs galt für jede Tabelle. Griffe ohne Funktion bei Chlorid, Asbest und Sonstige entfallen.
- PN 98: Vorschau und Druck mit ganzer Tabellenbreite; der Löschen-Knopf war leer; „&“ in der Proben-Nr. erschien als „&amp;“.
- Asbest: Die Marken „MP“ und „→ 4“ verschwanden beim Tippen; „löschen“ war bei 1366 px abgeschnitten.
- Bohrkerne: Die Seite zeigte nach dem Anlegen weiter „0 Kerne“; Tiefen wie 3,33 waren abgeschnitten; „2 Schnittplanpläne“ heißt „2 Schnittpläne“; Kasten „Schnittpläne“ ohne Rand.
- **Test:** Fälle in `tests/nummern-fest-browser.cjs` und `tests/laborproben-haekchen-browser.cjs`.

## 5.19.4 – 28. Dezember 2026 · PN 98: Tabelle 2 geht bis 1.200 m³

- **Hinweis:** Der Rechner nannte 700 m³ als Tabellenende und bat darüber um fachliche Prüfung. LAGA PN 98, Tabelle 2 hat Zeilen bis 1.200 m³ und gibt danach eine Regel vor (je angefangene 100 m³ 1 Mischprobe, je angefangene 300 m³ 1 Sammelprobe). Der Hinweis kommt jetzt erst über 1.200 m³ und nennt diese Regel. Zahlen unverändert, sie stimmten schon mit den Zeilen bis 1.200 m³ überein.
- **Staffelung:** letzte Zeile „über 700 m³“ mit der Fortschreibung.
- **Test:** Fälle in `tests/feldprotokolle.cjs`.

## 5.19.3 – 28. Dezember 2026 · PN 98: „Sammelprobenkonzept nach Tabelle 2“

Hinweis Dr. S (28.12.2026): Die Laborproben in LAGA PN 98, Tabelle 2 sind laut Fußnote der Regelfall und keine Reduzierung der Analysenzahl. Zahlen unverändert.

- **Bezeichnung:** über 700 m³ „Sammelprobenkonzept nach Tabelle 2 (bei nachgewiesener Homogenität)“ statt „Reduzierter Ausnahmefall“. Die Anzahl ohne Sammelproben heißt dort nicht mehr „Regelfall“.
- **Probenbildung** steht eigens und richtet sich nach der Zahl der Mischproben. „Ab der 11. Mischprobe je 3“ passte bei 750 m³ nicht (12 Mischproben, nach den ersten 10 bleiben 2). Dazu der Weg der Handlungshilfe (S. 14): so viele gleich große Sektoren wie Laborproben.
- **Reduzierung der Analysenzahl** (begründeter Einzelfall) getrennt genannt, nicht berechnet. „I.d.R. zustimmungspflichtig“ entfällt; an den angegebenen Stellen steht das nicht.
- **Test:** Fälle in `tests/feldprotokolle.cjs`.

## 5.19.2 – 28. Dezember 2026 · PN 98: reduzierte Laborproben genau nach Tabelle 2

Entscheidung Dr. S (28.12.2026): genau wie LAGA PN 98, Tabelle 2 (Stand Oktober 2024, S. 20; gleiche Zahlen im Stand Dezember 2001, S. 18).

- **Reduzierter Ausnahmefall:** 11 Laborproben bis 900 m³, 12 bis 1.200 m³, danach 1 mehr je angefangene 300 m³. Bisher 9 + 1 je angefangene 300 m³ ab 500 m³; das war bei 601–800, 901–1.100, 1.201–1.400 m³ usw. eine zu wenig.
- Bis 700 m³ nennt Tabelle 2 so viele Laborproben wie Mischproben, der Hinweis erscheint deshalb erst darüber.
- Unverändert: Einzelproben, Mischproben und der Regelfall. AsbestKit 1.29.1 rechnet gleich.
- **Test:** Fälle in `tests/feldprotokolle.cjs`.

## 5.19.1 – 27. Dezember 2026 · Durchsicht: drei Korrekturen

- **„→ Laborprobe“ ohne Datum:** Hatte die erste angekreuzte Asbestprobe kein Datum, brach `asbestLpZuweisen` mit einem Fehler ab (unbekannte Variable), nachdem die Proben schon aus ihrer alten Mischprobe genommen waren. Jetzt gilt das Datum wie bei jeder neuen Probe.
- **PN 98-Rechner:** Volumen aus Masse ÷ Dichte wird auf 0,1 m³ aufgerundet statt gerundet. 30,04 m³ zählte als 30 m³ und damit eine Stufe zu niedrig. AsbestKit rechnet schon so.
- **Kalender:** Die Markierung „heute“ nahm die Weltzeit und stand nach Mitternacht noch auf gestern.
- **Test:** Fälle in `tests/laborproben-haekchen-browser.cjs` und `tests/pn98-bruecke-browser.cjs`.

## 5.19.0 – 24. Dezember 2026 · Asbest: Aufkleber am Beutel, Nummern vom Ortstermin

Wahl Dr. S (24.12.2026): „Nummern und vorgedruckte Etiketten zuerst“. Bisher vergab erst LabelKit die Nummern; ein vor Ort geklebtes Etikett hätte nach einer weiteren Probe nicht mehr gepasst.

- **Leere Etiketten:** Dialog „Leere Etiketten …“ in der Asbest-Tabelle, Nummern von/bis (Vorschlag: nächste freie, 40 Stück, höchstens 200), Bogen A4 ab dem Startfeld oder Etiketten-PDF 50×30. Legt keine Proben an und macht keine Nummer fest. Schon vergebene Nummern und Projekte mit festen P-Nummern bei Asbest sind gesperrt.
- **Übernahme Fassung 2:** `asbestKitLesen` liest `nummern:[{einheit, ep, nr, geklebt}]` (AsbestKit ab 1.29.0). Die Probe bekommt `_nr` und `nrFest` sofort, `asbestKit.vorOrt` merkt den Aufkleber. `geklebt` = Etikett gedruckt (`nrFest.etikett`), sonst nur fest. Fehlt eine Nummer oder ist eine doppelt, wird die Datei abgelehnt. Das Projekt stellt auf eigene Asbest-Nummern um. Fassung 1 bleibt wie bisher.
- **Konflikte** (`asbestKitPlan`, vor jeder Änderung, schon im Dialog): Nummer gehört einer anderen festen Probe, Aufkleber wechselt die Einheit, Projekt hat feste P-Nummern bei Asbest, Liste kommt nach Aufklebern ohne Nummern. Proben ohne feste Nummer weichen hinter die Aufkleber aus; der Dialog nennt sie.
- **Noch einmal dieselbe Liste:** Zugeordnet wird nach der Nummer auf dem Beutel, nicht nach der Reihenfolge. In LabelKit stornierte bleiben storniert.
- **Test:** `tests/asbestkit-aufkleber-browser.cjs` (neu).

## 5.18.1 – 21. Dezember 2026 · Bogen A4: Etiketten beginnen am angezeigten Feld

Rückmeldung Dr. S (21.12.2026): Nach dem Auswählen des Startfelds kamen die Etiketten nicht wie gewählt, sondern „durcheinander“ aus dem Drucker (gewählt Feld 11, die erste Probe stand in Feld 12).

- **Ursache:** Nach einem Bogen-Druck merkt sich LabelKit das nächste freie Feld (`bogenNachDruck`, seit 5.10.0). Die Zeile „Beginnen bei Feld“ wurde aber vorher neu gezeichnet (`etikettenGedrucktMerken`) und zeigte danach weiter das alte Feld. Beim erneuten Druck über „Alle Etiketten drucken“ neben „Weiter zum Laborauftrag“ wurde gar nicht neu gezeichnet. Der nächste Druck begann dann an einem anderen Feld als angezeigt. Ebenso, wenn ein zweites LabelKit-Fenster gedruckt hatte.
- **Anzeige zieht sofort mit:** `bogenNachDruck` zeichnet nach dem Merken neu; ein `storage`-Ereignis für `lk-bogen-feld` aus einem anderen Fenster ebenso.
- **„Nicht gedruckt? Wieder ab Feld …“:** Das Startfeld rückt schon beim Öffnen des Druckfensters weiter, auch wenn im Druckdialog abgebrochen wird. Der Link stellt das Startfeld des letzten Drucks in diesem Fenster wieder her (`bogenVorDruck`, nur im Speicher). Er entfällt, sobald ein Feld von Hand gewählt wird oder ein anderes Fenster das Feld ändert. War es ein neuer Bogen, heißt er „Nicht gedruckt? Wieder neuer Bogen“ und ersetzt „Neuer Bogen“.
- Der Druck selbst (Verteilung auf die Felder, Reihenfolge PAK, Chlorid, Asbest, Sonstige) ist unverändert.
- **Test:** `tests/bogen-startfeld-anzeige-browser.cjs` (neu).

## 5.18.0 – 16. Dezember 2026 · Asbest: Laborproben per Häkchen zusammenstellen

Wunsch Dr. S (16.12.2026): Die Laborproben-Bildung aus AsbestKit soll es auch in LabelKit geben, Mischproben sollen aber nicht automatisch entstehen.

- **„Laborproben zusammenstellen“** in der Asbest-Leiste schaltet die Häkchen ein (nur Oberfläche, nicht gespeichert): je Probe ein Häkchen statt des Griffs, darüber eine Leiste, die beim Rollen stehen bleibt („3 gewählt · Proben 1, 3, 4“, „→ Laborprobe“, „zu Mischprobe …“, „wieder einzeln“, „Fertig“). Darunter die vorhandenen Laborproben mit „auflösen“.
- **„→ Laborprobe“** legt am Ende der Tabelle die Probe „Mischprobe aus Proben …“ an (`mischAus`, ohne Etikett, Untersuchungsparameter). Die angekreuzten Proben werden zurückgestellt und tragen in ihrer Zeile „→ <Nr>“. Räume aufgezählt, Bindung und Zustand, wenn bei allen gleich.
- **Regeln:** mindestens zwei Proben, nur gleiche Matrix (Proben ohne Matrix bekommen die der Mischprobe), keine Raumluft- und Kontaktproben. Mehr als 5 Einzelproben: nur Hinweis. Eine Mischprobe mit fester Nummer lässt sich nicht mehr anders zusammenstellen. Bleibt einer Mischprobe weniger als zwei Proben, geht sie (storniert, wenn im Projekt Nummern fest sind).
- **„+ Mischprobe“ entfällt** (`addAsbestMischprobe`): Es nahm die Proben seit der letzten Mischprobe von selbst zusammen.
- **Proben aus AsbestKit:** Eine in LabelKit zusammengestellte Mischprobe hat kein eigenes `asbestKit`; ihre Angaben (Bauteile, Fotos, „gleiches Material auch in“, Bemerkungen, Stufe) ergeben sich aus ihren Proben (`asbestKitAngaben`). Feldprotokoll und Word-Protokoll ziehen nach, Anmerkung „in LabelKit zusammengestellt“. Im Feldprotokoll bleiben der Kopf und alles, was in den Zeilen von Hand berichtigt wurde: Die Zeilen werden abgeglichen, nicht neu aufgebaut (jede Zeile kennt ihre Probe; neue Zeile für die neue Mischprobe, die Zeilen ihrer Proben gehen). Nach dem Abschluss steht jede Änderung im Änderungsprotokoll, eine Prüfung der Übertragung ist dann aufgehoben. Ergäbe das Umstellen oder Auflösen mehr als 40 untersuchte Proben in einem Feldprotokoll, ändert sich nichts (Hinweis). Eine Laborprobe aus der Datei, die in LabelKit umgestellt wird, ist ab dann eine aus LabelKit.
- **Erneute Übernahme derselben Datei:** Mischproben aus LabelKit bleiben, wie sie sind, und zählen als Zeile im Feldprotokoll. Ordnet die Datei eine ihrer Proben einer eigenen Laborprobe zu, wird nichts übernommen (Hinweis: erst in LabelKit auflösen).
- **Tests:** `tests/laborproben-haekchen-browser.cjs` (neu), `tests/asbestkit-uebernahme-browser.cjs` (statt „+ Mischprobe“).

## 5.17.0 – 16. Dezember 2026 · Aus AsbestKit: keine Mischproben mehr von selbst

Rückmeldung Dr. S (16.12.2026): Bei einer Probe je Einheit legte LabelKit je Einheit zusätzlich eine „Mischprobe aus Probe …“ an (21 Einheiten → 24 Einzelproben und 21 Mischproben). Übernommen werden soll nur, was in AsbestKit angelegt ist; Mischproben nur noch für Laborproben, die in AsbestKit zusammengestellt wurden.

- **Keine Mischprobe je Einheit:** Jede in AsbestKit gezählte Probe wird als Probe für sich angelegt: Etikett, Untersuchungsparameter, eigene Zeile im Feldprotokoll. Schlüssel wie die Einzelprobe bisher (`Datei|Einheit|Beutel|e<Nr>`).
- **Gezählt ist gezählt:** Es gilt die Zählung aus AsbestKit (`jeMischprobe`, ohne das Feld `entnommen`). Die Planzahl zählt nicht mehr. Eine Einheit ganz ohne Zählung steht für eine Probe; der Dialog nennt sie („In AsbestKit nicht gezählt: …“).
- **Mischproben** nur für Laborproben von Hand (`laborproben`, AsbestKit ab 1.23.0) aus mindestens zwei Einzelproben. Eine Laborprobe aus einer einzigen Probe ist diese Probe.
- **Dialog:** zählt, was angelegt wird („21 Einheiten → 21 Proben“ bzw. „5 Proben ohne Laborprobe, 3 Einzelproben, 1 Laborprobe“), Spalte „1 Probe“ / „4 Proben einzeln“ / „2 EP → LP 1“.
- **Feldprotokoll und Word-Protokoll:** eine Zeile je untersuchter Probe mit Foto, „gleiches Material auch in“ und Bemerkung ihrer Einheit; bei mehreren Proben einer Einheit „Probe 2/4 der Einheit – wird einzeln untersucht“. Ein Feldprotokoll fasst weiter höchstens 40 Zeilen; die Meldung verweist jetzt auf Laborproben in AsbestKit.
- **Schon übernommene Projekte:** Erneute Übernahme derselben Datei entfernt die Mischproben, die die Datei nicht mehr bildet (bzw. storniert sie, wenn im Projekt schon Nummern fest sind); eine Mischprobe mit fester Nummer bleibt, wie sie ist. Eine Probe mit fester Nummer aus einer Übernahme vor 5.11.0 steht weiter für ihren Beutel, es kommen keine Proben daneben. Die Zugehörigkeit der Einzelproben wird erst bestimmt, wenn die alten Mischproben weg sind.
- **„+ Mischprobe“** in LabelKit bleibt unverändert (ab 5.18.0 „Laborproben zusammenstellen“).
- **Tests:** `tests/asbestkit-eine-probe-browser.cjs` (neu). `tests/asbestkit-bis-516.cjs` stellt für die Tests des Bestands aus 5.11.0 bis 5.16.0 (feste Nummern, zweite Übernahme, Storno, A-Nummern) die alte Bildung in der Seite her.

## 5.16.0 – 16. Dezember 2026 · Laborproben von Hand aus AsbestKit

Anlass: Dr. S will in AsbestKit selbst festlegen, welche Einheiten zusammen eine Laborprobe bilden (z. B. Einheiten 1, 2 und 3 → Laborprobe 1), statt automatisch je Einheit.

- **AsbestKit 1.23.0** schreibt die Zuordnung als Zusatzfeld `laborproben: [{nr, aus: [{einheit, ep}]}]` in die Datei (`ep` = n-te Einzelprobe der Einheit). Format „asbestkit-probenahme“ bleibt Fassung 1. Ohne das Feld bleibt alles wie bisher.
- **Übernahme mit Zuordnung:** AsbestKit fasst ganze Einheiten zu einer Laborprobe zusammen. Deren Einzelproben stehen an ihrer Stelle (Etikett, zurückgestellt), am Ende der Tabelle folgt je Laborprobe eine Probe „Mischprobe aus Proben …“ (ohne Etikett, mit Untersuchungsparameter, `mischAus`). Einheiten ohne Laborprobe wie bisher (je Beutel eine Mischprobe direkt dahinter). Einzelproben einer nur teilweise zugeordneten Einheit werden einzeln untersucht. Alle Einzelproben behalten ihre Schlüssel wie bei der automatischen Übernahme: Proben mit Etikett bleiben bei einer erneuten Übernahme dieselben.
- **Regeln:** nur gleiche Matrix je Laborprobe (sonst Hinweis im Dialog, nichts wird übernommen). Mehr als 5 Einzelproben in einer Laborprobe sind erlaubt, der Dialog weist darauf hin (Wahl Dr. S: nur Hinweis). „+ Mischprobe“ in LabelKit bleibt bei höchstens 5.
- **Erneute Übernahme nach festen Nummern:** Eine Mischprobe mit fester Nummer behält ihre Einzelproben. Stellt die Datei so um, dass eine ihrer Proben in eine andere Mischprobe käme, wird nichts übernommen (Hinweis im Dialog). Einzelproben, die die Datei einer festen Mischprobe neu zuordnet, werden einzeln untersucht und zählen im Feldprotokoll mit.
- **Dialog:** zeigt „… Laborproben (in AsbestKit von Hand zusammengestellt)“ und je Einheit „2 EP → LP 1“.
- **Feldprotokoll und Word-Protokoll:** eine Zeile je untersuchter Probe, also je Laborprobe („1–3 → 13“) und je einzeln untersuchter Einzelprobe. Anmerkung „in AsbestKit von Hand zusammengestellt“. Fotos, „gleiches Material auch in“ und Bemerkungen der Einheiten stehen an der Laborprobe (verschiedene Bemerkungen mit dem Raum davor).
- **Tests:** `tests/asbestkit-laborproben-browser.cjs`.

## 5.15.0 – 15. Dezember 2026 · Matrix aus AsbestKit übernehmen

Anlass: Dr. S musste nach „Aus AsbestKit übernehmen“ die Matrix jeder Einheit prüfen, weil LabelKit sie nur aus Bauteil und Raum vorschlägt.

- **AsbestKit 1.18.0** wählt die Matrix vor Ort (gleiche Werte wie `ASBEST_MATRICES`) und schreibt sie als Zusatzfeld `einheiten[].matrix` (voller Name, nur wenn gewählt) in die Datei. Format „asbestkit-probenahme“ bleibt Fassung 1.
- **Übernahme-Dialog:** Eine bekannte Matrix aus der Datei ist vorgewählt, darunter „aus AsbestKit“, und über der Tabelle steht „Matrix aus AsbestKit übernommen: n von m Einheiten“. Fehlt sie oder ist sie unbekannt, kommt wie bisher der Vorschlag aus Bauteil und Raum („Vorschlag – bitte prüfen“) bzw. „bitte wählen“. Unbekannte Werte werden nie übernommen. Die Auswahl bleibt änderbar.
- **Tests:** `tests/asbestkit-matrix-browser.cjs`.

## 5.14.0 – 15. Dezember 2026 · Mehrere Stornierungen auf einmal aufheben

Anlass: Dr. S hat versehentlich alle Proben eines Projekts storniert („Ganzes Projekt zurücksetzen“ bzw. „Alle … löschen“ stornieren in einem Projekt mit festen Nummern alles außer ganz leeren Zeilen). Zurückholen ging nur Probe für Probe mit „Storno aufheben“.

- **Dialog „Stornierungen aufheben“:** listet alle stornierten Proben (PAK, Chlorid, Asbest, Sonstige) mit Nummer, Art und Ort, gruppiert nach Vorgang (gleiche Minute, Grund und Kürzel – z. B. „Projekt zurückgesetzt · TST (12 Proben)“), jüngster zuerst. Vorgewählt ist der jüngste Vorgang; ältere, gewollte Stornos bleiben, wenn man sie nicht anhakt. „Alle wählen“, „Keine“, Haken je Vorgang und je Probe.
- **Aufrufen:** „Mehr …“ › „Stornierungen aufheben … (n)“ (nur, wenn es Stornos gibt) und „Mehrere aufheben …“ neben „Storno aufheben“ an jeder stornierten Zeile (ab zwei Stornos im Projekt).
- **Wirkung** je Probe wie „Storno aufheben“ (`stornoAufheben`): Nummer bleibt, Probe zählt wieder auf Etiketten, in Laborübergabe und Zählungen. Ein Rückgängig-Schritt für alles (Strg+Z).
- Nicht betroffen: Brandgeruch, PN 98 und Feldprotokolle werden beim Zurücksetzen gelöscht, nicht storniert – die holt nur Strg+Z (bzw. die zuletzt gespeicherte Projektdatei) zurück.
- **Tests:** `tests/storno-alle-browser.cjs`.

## 5.13.0 – 15. Dezember 2026 · Eigene Asbest-Nummern A1, A2 … freigegeben

Alle lesenden Spektron-Apps kennen jetzt A-Nummern (Projektzentrale 1.69.1, BerichtKit 1.34.0, LagerKit 0.5.1, ResultKit 2.9.0, FotoKit 2.10.0, PlanKit 2.12.0). Darum ist die Wahl aus 5.12.0 jetzt sichtbar (`ASBEST_A_FREI = true`).

- **Aus AsbestKit übernehmen:** Häkchen „Asbestproben bekommen eigene Nummern A1, A2 …“ (nie vorgewählt).
- **Projektnummer und Startnummer:** Abschnitt „Asbestproben“ mit derselben Wahl, gesperrt, sobald eine Asbestprobe fest ist.
- Ohne Häkchen bleibt alles wie bisher.
- In-App-Änderungsliste: der Eintrag zu Einzel-/Mischproben heißt wieder v5.11.0.
- **Tests:** `tests/asbest-nummern-browser.cjs` prüft „ohne Freigabe“ mit einer Kopie, in der `ASBEST_A_FREI` aus ist, und dass die echte Datei freigegeben ist.

## 5.12.0 – 15. Dezember 2026 · Asbestproben mit eigenen Nummern A1, A2 … (vorbereitet, Wahl noch versteckt)

Anlass: Dr. S übernimmt eine AsbestKit-Datei in ein Projekt mit früheren Proben – LabelKit zählt dahinter weiter (P21 …). Gewünscht: Asbestproben beginnen bei 1, ohne neues Projekt. Entscheidung 15.12.2026: eigene Nummern A1, A2 … in allen Spektron-Apps, Schritt für Schritt; die Wahl erscheint erst, wenn alle lesenden Apps A-Nummern kennen (`ASBEST_A_FREI`). Bis dahin ändert sich nichts.

- **Projektdatei:** oben `asbestNummern: "A"` (nur dann – ohne das Feld bleibt die Datei wie bisher). `_nr` bleibt eine Zahl; Kennung `A`+`_nr` für Asbestproben, sonst `P`+`_nr`.
- **Zwei Nummernkreise** (`nummernKreise`, `kreisNummerieren`): PAK → Chlorid → Sonstige ab der Startnummer, Asbest ab 1. Nummernschutz (fest/storniert) je Kreis.
- **Umschalten** (`setAsbestNummern`) nur, solange keine Asbestprobe fest oder storniert ist; die Asbestproben bekommen dabei neue Nummern im gewählten Kreis. Zurücksetzen ohne feste Proben stellt auf „fortlaufend“ zurück. Rückgängig kennt die Wahl.
- **Laboraufträge:** `proben` = P-Nummern wie bisher, neu `asbest` = A-Nummern (nur wenn es welche gibt). Intern Schlüssel `nrSchl` (Zahl oder 'A5'), Texte „P1–P3, A1–A2“ (`nrListeText`). Laborübergabe-Dateien werden mit „Probe A5“ gelesen.
- **Überall „A5“:** Tabelle, Etiketten (Bogen, Rolle), Laborübergabe (Probenreferenz „Probe A5“), Mischprobentext „Mischprobe aus Proben A1–A3“, Feldprotokoll „A1–A3 → A4“, Word-Protokoll, gelbe Zeilen, Rückfragen, Projektprüfung (A5 und P5 sind keine doppelte Nummer).
- **Wahl** (nur mit Freigabe; zum Ausprobieren je Browser `localStorage['lk-asbest-a-test']='1'`): Häkchen im Dialog „Aus AsbestKit übernehmen“ (nie vorgewählt) und Abschnitt „Asbestproben“ im Dialog „Projektnummer und Startnummer“ (gesperrt, sobald eine Asbestprobe fest ist).
- **Tests:** `tests/asbest-nummern.cjs` (Node) und `tests/asbest-nummern-browser.cjs`.

## 5.11.0 – 15. Dezember 2026 · Asbest: Einzelproben einzeln, je Mischprobe eine Probe „Mischprobe aus Proben …“

Anlass: Dr. S legt Asbestproben für den Auftrag so an: Probe 1–3 Wandputz (Einzelproben), Probe 4 „Mischprobe aus Proben 1 bis 3“ als „leere“ Probe. Entscheidung 15.12.2026 (Variante A): untersucht wird nur die Mischprobe, die Einzelproben werden zurückgestellt, Etiketten nur für die Einzelproben. Gegenstück: AsbestKit 1.15.0.

- **Neu an der Probe:** `mischAus` (ids der Einzelproben) macht eine Asbestprobe zur Mischprobe. Ihr Bauteil-Text „Mischprobe aus Proben 1–3“ folgt nach jeder Neunummerierung den aktuellen Nummern (`asbestMischAktualisieren`, nur solange der Text LabelKits eigener ist). Kopien verlieren `mischAus`.
- **Untersuchungsparameter:** Mischprobe wie bisher nach Matrix (`asbestParameter`), Einzelproben „Rückstellung – einzeln nur bei positivem Befund der Mischprobe“ (`asbestNotiz`). Wird die Mischprobe storniert, bekommen ihre Einzelproben den Parameter zurück.
- **Etiketten:** Mischproben bekommen keins (`ohneEtikett` in `etikettAuswahl`, `etikettZahlen`, Rolle). Sie stehen im Laborauftrag und bekommen ihre Nummer wie jede Probe.
- **Duplikat-Hinweis:** Einzelproben einer Mischprobe sind absichtlich gleich und zählen nicht als Duplikat.
- **„+ Mischprobe“** in der Asbest-Leiste: aus den Einzelproben seit der letzten Mischprobe (höchstens 5), dahinter eingefügt. Raum, Bindung und Zustand, wenn bei allen gleich, sonst leer; Matrix und Datum der ersten.
- **Aus AsbestKit übernehmen:** je Mischprobe ihre Einzelproben, dann die Mischprobe. Anzahl je Mischprobe aus dem neuen Zusatzfeld `jeMischprobe` (AsbestKit 1.15.0, Fassung 1 bleibt; Beutel ohne Zählung und ältere Dateien: Planzahl, gleichmäßig verteilt wie in AsbestKit, der Dialog sagt das). `asbestKit` an der Probe: `rolle` 'ep'/'mp', `epNr`, `epVon`, `bauteil`. Schlüssel der Mischprobe wie bisher Datei|Einheit|Mischprobe (Proben älterer Übernahmen gelten als Mischprobe), Einzelprobe zusätzlich |e<Nr>.
- **Feldprotokoll** `asbestmat`: eine Zeile je Mischprobe (Proben-Nr. „1–3 → 4“, Bauteil, Anmerkung „Einzelproben 1–3 einzeln verpackt, Mischprobe 4 bildet das Labor“). Die Grenze von 40 Zeilen gilt damit je Mischprobe wie bisher.
- **Word-Protokoll** „Probenahmeprotokoll Asbest“: alle Proben, Einzelproben „Einzelprobe 2/3 … zurückgestellt“, Mischprobe „Mischprobe aus P1–3 · wird untersucht“, Erklärung unter der Tabelle.
- **Tests:** `tests/asbestkit-uebernahme-browser.cjs` neu gefasst (Übernahme, Etiketten, Parameter, zweite Übernahme mit festen Nummern, „+ Mischprobe“).

## 5.10.1 – 15. Dezember 2026 · Feldbogen „Materialprobe Asbest“: Häkchen „Einzelproben einzeln verpackt“

Anlass: Dr. S möchte, dass im Protokoll deutlich wird, dass Asbest-Einzelproben einzeln verpackt werden und die Mischprobe erst im Labor entsteht (so kann das Labor bei positivem Befund die Einzelproben nachuntersuchen). AsbestKit 1.13.0 hat dasselbe Häkchen im Protokollkopf.

- **Feldbogen `asbestmat`, Abschnitt C:** Verpackung hat die dritte Auswahl „Einzelproben einzeln verpackt“. Sie erscheint im digitalen Feldprotokoll, auf dem gedruckten Bogen und im Word-Protokoll „Probenahmeprotokoll Asbest“ (dort wie bisher als Liste der gewählten Verpackungen). Auf dem gedruckten Bogen steht „Entnahmestellen versiegelt / gekennzeichnet“ dafür in einer eigenen Zeile „Kennzeichnung“, damit die Verpackungszeile nicht umbricht.
- **Aus AsbestKit übernehmen:** unverändert, Format `asbestkit-probenahme` Fassung 1. Der Wert kam schon bisher als Text in `kopf.verpackung` mit und wird jetzt als Häkchen angezeigt.
- **Tests:** `tests/asbestkit-uebernahme-browser.cjs` prüft die neue Verpackung im Feldprotokoll und im Word-Protokoll.

## 5.10.0 – 10. Dezember 2026 · Nur neue Etiketten drucken, Startfeld auf dem Bogen

Anlass: Rückmeldung aus dem Team (Projektzentrale 1.65.0, 09.12.2026): Nach Nachträgen druckt LabelKit immer alle Etiketten, weil alte und neue auf denselben Bogenseiten stehen; die Seitenauswahl im Druckdialog greift über den Terminalserver nicht. Varianten A (nur neue), B (A + Startfeld), C (Haken von Hand) am 10.12.2026 vorgelegt, Entscheidung Dr. S: **B**. Nur `index.html`, README, Tests und CI. Etikett-Inhalt, Rolle, Nummernregel und `spektron-ordner.js` unverändert.

- **Gedruckt (`etikettGedruckt`):** `p.nrFest.etikett` (Zeitpunkt) oder – für Projekte von vor 5.10.0 und den Normalfall – Anlass der festen Nummer beginnt mit „Etiketten“. `etikettenGedrucktMerken` setzt `nrFest.etikett` nur bei Proben, deren Nummer anders fest wurde (z. B. „Kopieren“, „Laborübergabe“) – beim normalen Druck bleibt die Projektdatei wie in 5.9.0. Aufgerufen neben jedem `nummernFestlegen(…,'Etiketten'|'Etiketten-PDF')`: Bogen je Art, „Alle“, „Als PDF“ je Art, Rolle (Druck, „Als PDF“, Etiketten-PDF, Etiketten-Datei). Kopien (`ohneNrStatus`) sind neu, stornierte zählen nie. Die F3-Rückfrage vergleicht `nrFest` weiter nur nach Anlass.
- **„Welche Etiketten? Nur neue (n) P9–P13 · Alle (m)“** (`#lk-z-welche`, Radios `lk-etikettwahl`): erst, wenn es gedruckte gibt. `etikettWahl()` ist „neu“, solange es gedruckte und neue gibt und nicht „Alle“ gewählt ist; ohne neue: „Nur neue (0)“ gesperrt, Satz „Alle Etiketten sind schon gedruckt – „Alle“ druckt sie noch einmal.“ Nach jedem Druck gilt wieder die Vorwahl. `etikettAuswahl()` statt `auswahl()` in den vier `render…Etiketten`, `rolleAuswahl`, Zählern und Fußleiste von Schritt ②. Zähler „4 neue Etiketten“ bei „Nur neue“. Großer Knopf „Neue Etiketten drucken →“; sind alle gedruckt (auch aus einer früheren Sitzung), „Weiter zum Laborauftrag →“ mit „Alle Etiketten drucken“ daneben. Die Ansicht „Welche Proben?“ (Aufträge) gilt weiter davor.
- **„Beginnen bei Feld …“** (`#lk-z-bogen`, nur Bogen A4): 12 Knöpfe (`data-bogen-feld`, zeilenweise), Satz „9 · Felder 9–12 dieses Bogens, dann 1 neuer Bogen – den angebrochenen Bogen wieder einlegen“, Knopf „Neuer Bogen“. Gemerkt je PC in `localStorage` `lk-bogen-feld` (der Bogen liegt am Drucker, nicht im Projekt); nach jedem Bogen-Druck das nächste freie Feld, bei vollem Bogen gelöscht (= 1). `bogenSeitenHtml(ids)` baut die Seiten für alle Bogen-Ausgaben (Druck je Art, „Alle“, „Als PDF“) aus den gezeichneten Etiketten, mit leeren Feldern vor dem Startfeld; mit Feld 1 byte-gleich wie bisher (`rolle-bogen-gleich-browser`). Die Vorschau je Art zeigt die Etiketten ohne Leerfelder.
- **Rolle:** Die Wahl „Nur neue / Alle“ gilt auch dort; kein Startfeld. Die Etiketten-PDF liest nach dem Festlegen dieselben Proben wieder (`rolleAuswahl(arten, nur)`), auch wenn „Nur neue“ dann leer ist.
- **Nach dem Codex-Review (PR #86, P1):** Die Etiketten-PDF liest nach dem Festlegen genau die erfassten Proben wieder, ohne „Nur neue“ erneut anzuwenden – sonst war die PDF leer, wenn man am Handy nur eine Art ausgab, während eine andere noch neue Etiketten hatte. Test dazu (ohne die Änderung rot).
- **Nach dem Codex-Review (P2):** Merkt `etikettenGedrucktMerken` neu „gedruckt“ (Nummer war schon fest), leert es wie `nummernFestlegen` den Rückgängig-Stapel – ein älterer Stand hätte die Marke sonst wieder entfernt und die Etiketten als neu gezählt.
- **Tests:** neu `tests/nur-neue-etiketten-browser.cjs` (ohne Gedruckte wie bisher, Nachtrag druckt nur P9–P13 ab Feld 9, Feld merken/voll, „Alle“, Startfeld von Hand und „Neuer Bogen“, Nummer fest durch „Kopieren“ → `nrFest.etikett` in der Projektdatei, Kopie/Storno, Rolle, Projektdatei von 5.9.0). Angepasst: `nummern-fest(-browser)` (Quelltextprüfung kennt `etikettAuswahl`; Storno-Prüfung mit „Alle“), `rolle-pdf-browser` (nach „Als PDF“ der PAK-Etiketten enthält die Etiketten-PDF nur die neuen, mit „Alle“ alle 4), `rolle-bogen-gleich-browser` (vor jedem Druck Startfeld 1).

## 5.9.0 – 8. Dezember 2026 · Aus AsbestKit übernehmen (Probenahmeprotokoll Asbest)

Anlass: Dr. S möchte aus AsbestKit direkt ein Probenahmeprotokoll erstellen, das in Spektron eingebunden ist, und mit der Asbest-Probenahme anfangen. Vorschlag am 08.12.2026 bestätigt („passt so“): Übergabe per Datei, Feldprotokoll „Materialprobe Asbest“ plus je Mischprobe eine Asbestprobe, eine Mischprobe (≤ 5 Einzelproben) = eine Laborprobe, Wiederholung ersetzt nur Proben ohne Etikett, Word-Protokoll beim Laborauftrag. Gegenstück: AsbestKit 1.7.0.

- **Format `asbestkit-probenahme`, Fassung 1** (`asbestKitLesen`): `id` (je Vor-Ort-Liste), `kopf` mit den Feldern des Feldbogens `asbestmat` (projektNr, objekt, datum TT.MM.JJJJ, auftraggeber, probenehmer, labor, anlass[], anlassSonstiges, baujahr, baujahrUnbekannt, schutz[], entnahme[], entnahmeSonstiges, verpackung[], versiegelt, lage[]), `einheiten[]` (id, bauteil, raum, bindung, zustand[], foto, analog, bemerkung, stufe, einzelproben, mischproben, entnommen). Andere Fassung, fremdes Format oder fehlende Projekt-Nr. → Meldung im Dialog, nichts geändert.
- **Knopf „Aus AsbestKit …“** in der Leiste der Asbestproben, Dialog `#lk-dlg-asbestkit`: Zusammenfassung, je Einheit Matrix-Auswahl mit Vorschlag (`asbestKitMatrixVorschlag`, Stichwörter → `ASBEST_MATRICES`), Pflicht vor „Übernehmen“. Projekt-Nr. in LabelKit gesetzt und anders als in der Datei → gesperrt. Versionssperre (N8) gilt. Eingaben im Dialog machen das Projekt nicht „ungespeichert“.
- **Proben** (`asbestKitProbenDaten`, `asbestKitUebernehmen`): je Mischprobe eine Asbestprobe; `z3` = Bauteil (bei mehreren Mischproben „(Mischprobe i/n)“), `z2` Raum, `z4` Bindung, `zustand`, Matrix und Untersuchungsparameter, Datum aus dem Kopf. Neu an der Probe: `asbestKit {datei, einheit, mp, von, stufe, ep, foto, analog, bem}`; Kopien (`ohneNrStatus`) verlieren es. Zweite Übernahme derselben Datei: Schlüssel Datei|Einheit|Mischprobe – ohne feste Nummer an Ort und Stelle aktualisiert, mit fester Nummer unverändert, neue ans Ende; nicht mehr enthaltene: entfernt bzw. storniert (`probeStornieren`, Grund „nicht mehr in der AsbestKit-Datei“), sobald im Projekt Nummern fest sind (Regel 5.1.0). Stornierte zählen nicht als vorhanden.
- **Feldprotokoll** (`asbestKitFeldprotokoll`): Typ `asbestmat`, Formular-ID `<Nr>-AM-<lfd>` (nächste freie), Kopf aus der Datei, je Probe probenNr, foto, raum, bauteil, bindung, zustand[], analog, anmerkung (Trefferwahrscheinlichkeit, Einzelproben, Mischprobe, Bemerkung); `rec.asbestKit`. Gleiche Datei → gleiches Protokoll ersetzt (ID bleibt).
- **Word-Protokoll** (`asbestKitProtokollDateien`, `asbestKitProtokollRtf`): beim „Laborauftrag speichern“ (nicht bei „nur diese Art“) je übernommener Datei, deren Proben hinausgehen: `<Nr>_Probenahmeprotokoll_Asbest_<Formular-ID>_<T-M-JJJJ>.rtf` (Formular-ID im Namen, damit mehrere Übernahmen sich nicht überschreiben) mit Briefkopf, Kopfdaten, Probentabelle (LabelKit-Nummer, Raum, Bauteil, Bindung, Zustand, Matrix, Stufe/EP/MP; Foto, „gleiches Material auch in“, Bemerkung als Zusatzzeile) und Unterschriftszeile.
- **Tests:** neu `tests/asbestkit-uebernahme-browser.cjs` (Matrix-Vorschläge, Format-/Fassungs-/Projektsperre, 2 Einheiten → 4 Proben, Feldprotokoll-Inhalt, Wiederholung ohne und mit festen Nummern inkl. Storno, Kopie ohne `asbestKit`, RTF). `export-flow`, `feldprotokolle(-browser)`, `nummern-fest(-browser)`, `oberflaeche-browser`, `laboruebergabe-browser`, `asbest-ohne-matrix-browser` grün.

## 5.8.0 – 7. Dezember 2026 · Rolle vom Handy: Etiketten-PDF 50 × 30 mm

Anlass: Der Phomemo M110 (Bluetooth/USB, nicht netzwerkfähig) lässt sich laut IT nicht am Terminalserver einbinden. Neben dem Laptop mit USB soll das Handy ein zweiter Weg sein (LabelKit im Handy-Browser → PDF → Phomemo-App „Print Master“, die laut Phomemo-Hilfe PDF-Dateien für den M110 druckt). Test am 07.12.2026 in Chromium mit iPhone-/Android-Ansicht: Erfassen und Wahl der Rolle gehen gut, aber der Druckdialog des Handys bestimmt das Papier selbst (A4/Letter) – erzwungenes A4 ergibt je Etikett eine A4-Seite. Entscheidung Basti 07.12.2026: „A und B bauen“. Nur `index.html`, README, Tests und CI. Etikett, `@page`, Bogen A4, Projektdatei, Nummernregel und `spektron-ordner.js` unverändert.

- **A – Etiketten-PDF von LabelKit selbst (`rolleEtikettenPdf`, `rollePdfErzeugen`, `rolleAufCanvas`, `rollePdfAusBildern`).** Jedes Etikett wird mit `rolleEtikettHtml` und `ROLLE_ETIKETT_CSS` unsichtbar in echter Größe gesetzt (wie Vorschau und Druckfenster), dann auf ein Canvas mit 16 px/mm (406 dpi, 800 × 480) gezeichnet: Linien aus den Rahmen, Text Zeichen für Zeichen an der Stelle, die der Browser gemessen hat (`Range.getClientRects`), Grundlinie über `fontBoundingBoxAscent`; was `overflow` abschneidet, bleibt weg, „…“ für `text-overflow` und `line-clamp` wird ergänzt. Daraus eine PDF 1.4 ohne Bibliothek: je Etikett eine Seite `MediaBox` 141,7323 × 85,0394 pt (50 × 30 mm), Bild DeviceGray 8 bit, `FlateDecode` über `CompressionStream` (sonst unkomprimiert). Name `<Projektnr>_Etiketten_Rolle_<TT.MM.JJJJ>.pdf`.
- **Dialog `#lk-dlg-rolle-pdf`:** „PDF wird erstellt …“, dann Name, Anzahl, „je Etikett eine Seite 50 × 30 mm“. Knöpfe „Teilen …“ (nur, wenn `navigator.canShare({files})`; `navigator.share` direkt im Tippen, ohne `await` davor – sonst verweigert Safari) und „PDF speichern“ (Download). Hinweis am Handy: Print Master, Papier 50 × 30 mm, noch nicht am echten M110 erprobt, Rückfall „Bogen A4“; am Laptop: PDF mit „50 x 30mm“ · Querformat · „An Druckbereich anpassen“ drucken.
- **Gleiche Regeln:** Nummern fest beim Öffnen des Dialogs (Anlass „Etiketten-PDF“, wie „Als PDF“), danach wird die Liste neu gelesen – in der PDF steht der feste Stand. Schritt ② gilt als gedruckt (`alleDrucken` zählt den Dialog wie ein aufgegangenes Fenster, `rolleTeilenZaehler`).
- **Handy = `(pointer:coarse) and (hover:none)` (`rolleHandy`).** Dort führen `rolleDrucken` und `rollePdf` (also „Alle Etiketten drucken“, „Nur diese drucken“, „Als PDF“ aller Arten) zum PDF-Dialog statt zu Druckfenster bzw. Seite; Schritt ② zeigt „Etiketten-PDF teilen …“ statt „Etiketten-Datei speichern (für den Laptop)“ und neben der Überschrift `ROLLE_HINWEIS_HANDY`. Am Laptop: Druckwege und Hinweise unverändert, zusätzlich Knopf „Etiketten-PDF 50×30 speichern“ (`data-rolle-pdf`).
- **B – Kleinigkeiten am Handy:** Rollen-Dokument (Druckfenster, „Als PDF“-Seite, Etiketten-Datei) mit `<meta name="viewport">` – vorher 980 px breit, Text winzig. Willkommensfenster: Fußzeile bricht unter 720 px um, „Los geht's“ in voller Breite statt über den Rand.
- **Tests:** neu `tests/rolle-pdf-browser.cjs` (Handy-Ansicht: Dialog statt Fenster, 4 Seiten 50 × 30 mm, Bild 800 × 480, Rand frei, Schwärzung je Bereich, Bild gleicht dem Screenshot des Etiketts, Nummern fest, ② erledigt, Teilen nachgestellt; Willkommensfenster; Laptop unverändert + neuer Knopf). In der CI für Chromium und zusätzlich WebKit (Safari-Engine). `rolle-browser`, `rolle-bogen-gleich-browser`, `gleich-572-browser`, `entwurf-handy-browser`, `oberflaeche-browser`, `leiste-browser`, `nummern-fest(-druck)-browser` grün.
- **Nach dem Codex-Review (PR #84, P2):** Wird der Dialog geschlossen und gleich eine andere Auswahl angefordert, schreibt ein älterer, langsamerer Lauf nichts mehr (`rollePdfLauf`) – sonst konnte „Teilen …“ die PDF der vorigen Auswahl schicken. Test dazu in `rolle-pdf-browser.cjs` (ohne die Änderung rot).
- **Browser-Hinweis am Handy weg (Entscheidung Basti 07.12.2026):** `zeigBrowserHinweis` zeigt bei `(pointer:coarse) and (hover:none)` nichts – Handy-Browser haben nie `showDirectoryPicker`, das Fenster „Dieser Browser unterstützt keine Ordnerauswahl … in Chrome oder Edge öffnen“ kam dort bei jedem Start. Am PC (Firefox, Safari) unverändert. Tests: `browser-hint.cjs` (Handy: kein Hinweis, Willkommen kommt), `rolle-pdf-browser.cjs` (Handy ohne Ordnerauswahl: kein Hinweis).
- **Nicht prüfbar:** echtes iPhone/Android, Print Master und der M110.

## 5.7.3 – 3. Dezember 2026 · Fehlersuche Dezember, Lauf 1 (F3, F4, F7, F16; Tests F9, F10, F11)

Befunde und Entscheidungen: `spektron-bugrun-2026-12-1-feld-befunde.md` (Projekt „Spektron“, Entscheidungen 3, 4 und 7 vom 03.12.2026). Nur `index.html`, Tests und CI. Projektdatei ohne neues Feld; ein Projekt ohne die Fälle unten speichert dieselbe Projektdatei wie 5.7.2 (bis auf `version`/`gespeichertAm`, Test `gleich-572-browser.cjs`). Eurofins-Spalten, Nummernregel, Nachauftrag N1–N10, µg/cm², MOSAIK-LEISTE, SPEKTRON-LOOK und `spektron-ordner.js` unverändert.

- **F16 – Brandgeruch-Datum ist das Prüfdatum (Entscheidung 7).** Beschriftung „Prüfdatum (Brandgeruch)“ (`label for="bg-datum"`) mit Hinweis „Tag der Geruchsprüfung – steht so im Bericht“. Kein Ortstermin mehr von selbst: `addBrandgeruchProbe` trägt bei der ersten Probe nichts ein (bis 5.7.2: A12), `heuteInLeereDatumsfelder` füllt `brandgeruchDatum` nicht mehr (für PAK, Chlorid, Asbest, Sonstige und PN 98 wie bisher; Tooltip des Menüeintrags nennt das). Knopf „Heute“ bleibt. RTF-Tabelle an beiden Stellen (`exportBrandgeruchRTF`, `buildBrandgeruchRtfFile` in „Laborauftrag speichern“) und die Vorschau: „Prüfung am …“ statt „Probenahme …“. Projektprüfung (`pruefeAbschlussKonsistenz`): gelb „Prüfdatum Brandgeruch fehlt“, wenn es Brandgeruch-Proben gibt und das Datum leer ist – keine Sperre. Feld `brandgeruchDatum`, Format (freier Text, meist TT.MM.JJJJ) und vorhandene Daten bleiben; ein eingetragenes Datum wird nie geändert. BerichtKit und Projektzentrale unverändert (lesen das Feld schon als Prüftag).
- **Brandgeruch-Protokoll: Knopf „Anlage für den Bericht erstellen →“ entfällt (Entscheidung Basti 03.12.2026, Vorschlag B; Folgearbeit aus BerichtKit 1.25.0).** Der Knopf führte zur Projektzentrale, deren Word-Anlage BerichtKit seit 1.25.0 nicht mehr anhängt. Die Hinweiszeile sagt jetzt: „Im Gutachten steht die Brandgeruch-Tabelle bei den Ergebnissen in Abschnitt 5 – BerichtKit liest sie aus der gespeicherten Projektdatei. Dafür nur speichern.“ – gelb „Erst „Ergebnisse aufdecken“ und speichern – sonst fehlt die Tabelle im Gutachten.“ (verdeckt) bzw. „Erst speichern – BerichtKit liest nur den gespeicherten Stand.“ (ungespeichert); ohne Projektordner „… Dafür das Projekt öffnen und speichern.“ `bgAnlageOeffnen`/`bgAnlageZiel` entfernt. „Nur Tabelle (RTF)“ bleibt (Zusatz jetzt „als Word-Datei, z. B. zum Weitergeben“). Projektzentrale und BerichtKit unverändert. Test `brandgeruch-anlage-browser.cjs` entsprechend (kein Knopf, Sätze, gelb).
- **F3 – zwei Fenster: Rückfrage nennt, was verloren geht (Entscheidung 3).** `projektdateiSpeichern`: Ist die Datei im Ordner fremd geändert (`festFremd`), vergleicht `verloreneProben(platte, content, stand.fest)` je Probennummer (PAK, Chlorid, Asbest, Sonstige) – genannt wird, was in der Datei steht und hier fehlt (auch: andere Probenart unter derselben Nummer) oder unter derselben Nummer anders ist; was in der Datei seit dem letzten Lesen/Speichern dieses Fensters gleich geblieben ist, zählt nicht (eigene Änderung). Dann neuer Dialog `#lk-dlg-verlust` (`verlustFragen`): erster Satz wie bisher, „Im anderen Fenster gespeichert und hier nicht vorhanden: P8 (EG Flur, Wand, Ansicht · PAK · Etiketten gedruckt)“, „Beim Überschreiben geht das verloren.“; hat eine davon eine feste Nummer (oder ist storniert): „Lieber abbrechen und das Projekt neu öffnen.“ und „Abbrechen“ vorgewählt (Enter, Esc). Höchstens 8 Proben, dann „… und n weitere“. Nichts verloren → `confirm` wie bisher (wörtlich). Nichts wird gesperrt oder zusammengeführt; Sicherung des dortigen Stands, Zweitvergleich direkt vor dem Schreiben und alle anderen Rückfragen unverändert. Ohne Dialog-Element (Test ohne Seite) dieselbe Liste als `confirm`. (Vergleich nach dem Review verfeinert, siehe unten.)
- **Nach dem unabhängigen Review (Subagent):**
  - F3 vergleicht Proben ohne feste Nummer nach Inhalt statt nach Nummer – fügt das andere Fenster eine Probe ein oder löscht eine leere Zeile, rücken die Nummern dahinter; das ist kein Verlust mehr. Mit fester Nummer zählen Inhalt und Nummer. „fest“/„storniert“ ohne Zeitpunkt (dieselbe Probe in beiden Fenstern gedruckt = nichts verloren). Gleiche Nummer in zwei Listen (F14): beide Proben werden betrachtet.
  - F3 nennt zusätzlich als Bereich, wenn dort Brandgeruch (Proben, Bewertungen, Prüfdatum, Ort), PN 98, Feldprotokolle oder übrige Projektangaben geändert wurden („Außerdem im anderen Fenster geändert: …“). Zähler, Ansicht (`ui`), Blind-Modus, Fassung und Speicherzeit zählen nicht; eine Datei ohne Probenlisten wird nicht verglichen (Rückfrage wie bisher).
  - Hinter dem Dialog „Projektdatei überschreiben?“ wirken keine Tastenkürzel (Strg+Z änderte sonst den Stand, der gerade gespeichert wird) – wie bei den anderen Bestätigungsdialogen.
  - F4: Die Asbest-Frage kommt vor den anderen Rückfragen von `nachauftragVorAusgabe` (die sich ihre Antwort merken – ein Abbrechen bei Asbest soll sie nicht still erledigen). „Einmal“ gilt erst, wenn die Übergabe wirklich hinausging; scheitert sie (Zwischenablage abgelehnt, Speichern abgebrochen), kommt die Frage wieder (Stelle nach dem Codex-Review korrigiert, siehe unten).
  - Drucken einer Übergabe abgebrochen: `lkDruckTeil` nimmt die Teildruck-Markierung sofort zurück (die `print…Uebergabe`-Funktionen geben `false` zurück) – sonst druckte Strg+P bis zu 60 s nur diesen Teil.
  - Tests: F9 prüft wieder alle Schlüssel außer `raumorte-history`; `asbest-ohne-matrix-browser` über den Druckweg des Knopfs und `exportAsbestExcel`, Frage nach gescheitertem Kopieren; `verlust-rueckfrage(-browser)` mit verschobenen Nummern, Bereichen, Strg+Z.
- **Nach dem Codex-Review (PR #83, zwei Befunde P2, beide umgesetzt):**
  - F3 zählt eins zu eins: Dupliziert das andere Fenster eine Probe ohne feste Nummer, hat die Kopie denselben Inhalt wie ihr Original – der Vergleich nach Inhalt hielt sie für „schon vorhanden“ und nannte sie nicht. `verloreneProben` zählt jetzt je Schlüssel (Art + Inhalt, bei fester Nummer auch die Nummer): verloren = in der Datei seit dem Lesen dazugekommen (dort − vorher), höchstens so viele, wie hier fehlen (dort − hier); genannt werden die mit der höchsten Nummer. In beiden Fenstern dupliziert oder hier selbst eine von zwei gleichen gelöscht = nichts verloren.
  - F4: „Laborauftrag speichern“ (und „Excel“ im Projektordner) macht die Nummern fest, bevor die Dateien geschrieben werden – die Bestätigung der Asbest-Frage hing an `nummernFestlegen` und galt damit auch, wenn das Speichern danach abgebrochen wurde oder scheiterte. Jetzt eigene Funktion `asbestOhneMatrixHinaus` an den Stellen, an denen die Ausgabe wirklich hinaus ist: nach dem Kopieren, nach dem Excel-Download, beim Start des Drucks, nach dem Schreiben aller Dateien (bzw. dem Start der Downloads). `nummernFestlegen` ist wieder wie in 5.7.2. Ein „OK“ aus einem gescheiterten Versuch gilt nicht weiter.
  - Tests: `verlust-rueckfrage.cjs` (Kopie genannt, zwei Kopien/eine hier, beide dupliziert, eigene Löschung, ohne Basis), `verlust-rueckfrage-browser.cjs` (anderes Fenster dupliziert Chlorid P8 → „P9 … hier nicht vorhanden“), `asbest-ohne-matrix-browser.cjs` (Speichern nach „Trotzdem“ abgebrochen → zweiter Versuch fragt wieder → danach nicht mehr). Alle drei auf dem Stand davor (`6608b13`) rot.
- **F4 – Asbest ohne Matrix (Entscheidung 4: Rückfrage, keine Sperre).** Am Ende von `nachauftragVorAusgabe` (gemeinsamer Weg von „Kopieren (für Eurofins)“, „Excel“, „Drucken“ und „Laborauftrag speichern“): `asbestOhneMatrixFragen` fragt einmal „Probe 5 hat keine Matrix – Eurofins bekommt keinen Untersuchungsparameter. Trotzdem?“ (mehrere: „Proben 5 und 7 haben …“) für ausgehende, nicht stornierte Asbestproben ohne Matrix und ohne Untersuchungsparameter. Abbrechen = nichts kopiert, gedruckt oder gespeichert, keine Nummer fest. OK gilt je Probe für die Sitzung, sobald die Übergabe hinausging. PAK, Chlorid, Sonstige und Asbest mit Parameter: keine Rückfrage. Gelbe Zeilen unverändert.
- **F7 – Handy.** `@media (max-width:600px)`: Zeile `#lk-entwurf` („Ungespeicherte Eingaben vom …“) bricht um, Text über die volle Breite, Knöpfe darunter. Bei 390 px kein seitliches Scrollen mehr; ab 601 px (iPad 820 px) unverändert.
- **Tests (nur Testaufbau, App unverändert):**
  - F9 `browser-kopie-browser.cjs`: „Kopie entfernt“ prüft alle Schlüssel außer `raumorte-history`. Die Vorschlagsliste `raumorte-history` (seit 4.34.0 über alle Projekte, gemerkt beim Verlassen des Feldes) bleibt absichtlich – neuere Chrome-Fassungen verlassen das Feld beim Neuladen und merken den Raum dort.
  - F10 `leiste-browser.cjs` und `browser-kopie-browser.cjs` (beide mit festem Profil – dort liest Google Chrome das Manifest): Der Testserver liefert `manifest.webmanifest` und die Icons als echte Dateien (wie FotoKit 2.7.2) statt der Seite – kein „Manifest: Syntax error“ mehr in Google Chrome.
  - F11 `feldprotokolle-browser.cjs`: Nach „Ablage prüfen“ erst warten, bis die Vorschau den Scan fertig geladen hat, dann die Datei „von außen“ ändern; ab dieser absichtlichen Änderung zählt `ERR_UPLOAD_FILE_CHANGED` nicht als Konsolenfehler (eine ältere, noch ladende Vorschau kann sie unter Last trotzdem melden – lokal einmal in einem vollen Lauf gesehen). Die App liest einen Scan erst nach dem Schließen des Schreibens und überschreibt abgelegte Scans nie – kein App-Fehler.
  - `nachauftrag-browser.cjs` (zwei Fenster): erwartet jetzt den neuen Dialog mit P2 und dem Rat zum Abbrechen.
  - `pak-reset-browser.cjs`: die Asbestprobe bekommt eine Matrix – sonst fragt „Laborauftrag speichern“ nach F4 (der Test lehnt alle Rückfragen ab).
  - Neu: `verlust-rueckfrage.cjs` (Node), `verlust-rueckfrage-browser.cjs`, `asbest-ohne-matrix-browser.cjs`, `brandgeruch-pruefdatum-browser.cjs`, `entwurf-handy-browser.cjs`, `gleich-572-browser.cjs` (Projektdatei und Laborübergaben wie 5.7.2 aus `git show 1baf139`). Alle neuen Tests sind auf 5.7.2 rot (außer der Gegenprobe), alle in der CI.

## 5.7.2 – 3. Dezember 2026 · Druckhinweise für die Rolle (Phomemo M110)

Druckversuch am echten M110 am 03.12.2026 (Stand `labelkit-rolle-druckversuch-stand.md`, Projekt „Spektron“): Der erste Versuch kam 1,4-fach vergrößert und über zwei Etiketten verteilt heraus – falsches Papierformat im Druckdialog, nicht das Layout. Erprobt und richtig: am Laptop, PDF-Druckdialog in Edge, Papierformat „50 x 30mm“ · Querformat · Skalierung „An Druckbereich anpassen“ · Seiten pro Blatt 1. Nur Hinweistexte, `index.html`, `docs/rolle-testetiketten/` und Test.

- **Dialog „Druckeinstellungen“, Block „Etiketten auf der Rolle“:** Papierformat „50 x 30mm“ (wörtlich wie im Druckdialog), Layout Querformat, Skalierung (PDF) „An Druckbereich anpassen“, Seiten pro Blatt 1; Satz zur Vorschau („eine breite Seite je Etikett – hoch oder abgeschnitten: nicht drucken“); erprobt ist der Weg über die PDF, Direktdruck aus LabelKit noch nicht. „Ränder keine · 100 % · Kopf-/Fußzeilen aus“ entfällt, bis der Direktdruck am Drucker erprobt ist. Link zum Prüf-Etikett.
- **Streifen** der Etiketten-Datei und der „Als PDF“-Seite: ein Text `ROLLE_HINWEIS` (PDF speichern, PDF mit den Einstellungen oben drucken, Vorschau, Direktdruck nicht erprobt); wörtlich gleich in `docs/rolle-testetiketten/Testetiketten_Rolle_50x30.html`. Meldung nach „Als PDF“ entsprechend.
- **Schritt ②:** der Hinweis neben „PAK-Wischproben“ usw. zeigt bei „Rolle“ `ROLLE_HINWEIS_KURZ` statt „Drucken mit Skalierung 100 % · Ränder: keine“ (bei „Bogen“ unverändert).
- **Neu `docs/rolle-testetiketten/Pruefetikett_Rolle_50x30.html`:** ein Etikett 50 × 30 mm – Rahmen 1,5 mm vom Rand, vier Ecken beschriftet, „Probe 7“ in 23 pt, Strich 40 mm mit „Strich = 40 mm · Etikett 50 × 30“, Schrift eingebettet, derselbe Streifen. Für einen neuen PC oder Drucker: ein Etikett statt sechs.
- Unverändert: Rollen-Etikett, `@page`, Druckwege, Nummern, Projektdatei, Bogen A4 (byte-gleich, `rolle-bogen-gleich-browser.cjs` grün).
- Test `rolle-browser.cjs`: neuer Dialogtext (ohne „100 %“/„Ränder“), Hinweis in Schritt ② je Wahl, Streifen der Datei = `ROLLE_HINWEIS`, beide Dateien unter `docs/rolle-testetiketten/` mit demselben Hinweis; Prüf-Etikett 50 × 30 mm, Rahmen 1,5 mm, Strich 40,0 mm, 23 pt, PDF eine Seite 50 × 30 mm.

## 5.7.1 – 2. Dezember 2026 · Probenahmedatum und mehrere Ortstermine (Fehler 4b)

Spektron-Tour „Zweiter Ortstermin“, Plan `spektron-tour-ortstermin2-plan.md` Abschnitt 4b (Projekt „Spektron“). Nur `index.html`, Tests und CI.

- **Behoben:** `datumOhneTermin` (gelbe Zeile in Schritt ①, nur bei mehreren Ortsterminen) verglich das gespeicherte Probenahmedatum als Text mit den Terminen (JJJJ-MM-TT). Proben mit Datum TT.MM.JJJJ – ältere Projektdateien, Übungsvorlage der Projektzentrale bis 1.62 – galten deshalb als „passt zu keinem Ortstermin“, auch wenn das Datum passte.
- **Jetzt:** neues `probenDatumIso(v)` wandelt nur für den Vergleich um (JJJJ-MM-TT unverändert, TT.MM.JJJJ und T.M.JJJJ über `parseDatum`, ungültige Kalenderdaten und Unlesbares bleiben, wie sie sind → weiter gelb). Gespeichert wird nichts anders; die Zeile zeigt das Datum wie bisher über `fmtDatum`.
- **Nach dem unabhängigen Review, gleiche Regel:** N10 „Schon beim Labor – im Eurofins-Portal steht der alte Text“ (`eurofinsZeile`) und die Duplikat-Prüfung (`pruefeAufDuplikate`) vergleichen das Datum ebenfalls über `probenDatumIso`. Vorher meldete N10 eine Änderung, wenn jemand dasselbe Datum neu eintippte (TT.MM.JJJJ → JJJJ-MM-TT), und dieselbe Probe in zwei Schreibweisen galt nicht als doppelt. Beide merken sich nichts in der Datei.
- **Geprüft, unverändert:** die übrigen Datumsvergleiche (`ortsterminVorschlag`/`neuesProbenDatum` „neuester Termin bis heute“, Laborübergaben nach Datum im Dateinamen) vergleichen nur JJJJ-MM-TT. `neuesProbenDatum` übernimmt bei einem Termin wie bisher das Datum der vorigen Probe, wie es gespeichert ist.
- Tests: `nachauftrag.cjs` (N10 und Duplikate mit beiden Schreibweisen; Datum in beiden Schreibweisen, ohne führende Null, mit Leerzeichen, ungültig, zweistellige Jahreszahl; Datei nicht umgeschrieben), neu `datum-termine-browser.cjs` (echte Projektdatei mit TT.MM.JJJJ, zwei Termine → keine Zeile; daneben gelb in beiden Schreibweisen; Datei beim Öffnen byte-gleich; ein Termin wie bisher) – beide auf 5.7.0 rot. Browser-Test in der CI.

## 5.7.0 – 2. Dezember 2026 · Etiketten auf der Rolle (Phomemo M110, 50 × 30 mm)

Plan und Entscheidungen D1–D13: `labelkit-rolle-plan.md` (Projekt „Spektron“, freigegeben 02.12.2026). Nur `index.html`. Projektdatei ohne neues Feld; Laborübergabe, Excel, Auftragsübersicht, Schnittpläne, Feldbögen, Brandgeruch, PN 98 unverändert.

- **Wahl (D1):** Schritt ② oben „Drucken auf: Bogen A4 (12 Etiketten) / Rolle 50×30 (M110)“, Radioknöpfe, vorbelegt Bogen. Gemerkt in `localStorage` `lk-druckziel` (`bogen`/`rolle`), nicht in der Projektdatei.
- **Alle Druckwege folgen der Wahl (D2):** `drucken`, `druckenChlorid`, `druckenAsbest`, `druckenSonstige`, `druckenAlleEtiketten`, `exportPDF`, `exportChloridPDF`, `exportAsbestPDF`, `exportSonstigePDF` fragen als erste Zeile `druckZiel()`; bei „Rolle“ `rolleDrucken(arten)` bzw. `rollePdf(arten)`. Die Bogen-Zweige sind unverändert.
- **Eine Stelle für die Rolle:** `ROLLE_ETIKETT_CSS` (Aussehen) und `ROLLE_CSS` (`@page{size:50mm 30mm;margin:0}`, Seitenumbruch je Etikett, Streifen nur am Bildschirm), `rolleDokument()` baut aus den gewählten, nicht stornierten Proben (`auswahl`) das Dokument. Inhalt: Projektnummer fett + Projektname aus dem Projektordner (`PROJEKTORDNER.state.proj.ort`, ohne Kürzel, nur wenn die Nummer passt; höchstens zwei Zeilen, dann „…“) · „Probe n“ (`Probe ${probeNr(p)}` wie die Probenreferenz der Übergabe), bei Bohrkernen dahinter `bkId`/`bkBez` · Probenart · Probenahmedatum · rechts fett Wischfläche (Bohrmehl: Tiefe) · „SV Dr. Schiffers & Partner · Würselen“. Rein schwarz, keine Flächen. Schriftgrößen 10/8,5 · 23 · 9,5 · 6,5 pt (IBM Plex Sans, eingebettet); „Probe n“ und die untere Zeile werden je Etikett kleiner, falls sie sonst nicht in 44 mm passen (Canvas-Messung).
- **Projektnummer je Art wie in der Laborübergabe** (nach Codex-Review): Asbest und Sonstige nehmen ihre eigene Projektnummer, falls eingetragen (Regel wie `uebergabeDateiname`), sonst die des Projekts; der Projektname steht nur, wenn die Nummer zum geöffneten Projektordner passt. Gelbe Zeile „Projektnummer fehlt“, sobald eine Art mit Etiketten keine Nummer hat.
- **Vorschau** in Schritt ②: bei „Rolle“ die Etiketten in echter Größe (`.lk-rolle-vorschau`), die A4-Ausgabe bleibt unverändert, nur verdeckt.
- **Gelbe Zeilen** (nur bei „Rolle“, keine Sperre): Projektnummer fehlt · Projektname gekürzt.
- **Druckeinstellungen (D7):** eigener Block „Etiketten auf der Rolle“ (Phomemo M110 · 50 × 30 mm · Ränder keine · 100 % · Kopf-/Fußzeilen aus); der A4-Block bleibt für „Bogen“.
- **Gleiche Regeln (D6):** Rollen-Druck macht die Nummern fest (`nummernFestlegen`, Anlass „Etiketten“, PDF „Etiketten-PDF“) und hakt Schritt ② ab (gleicher Merker, nur wenn das Fenster aufging).
- **Etiketten-Datei für den Laptop (D13):** Knopf in Schritt ② bei „Rolle“. `rolleDateiSpeichern()` schreibt `<Projektnr>_Etiketten_Rolle_<TT.MM.JJJJ>.html` (`safeFilename`) mit `showSaveFilePicker` (Ort frei, `id` merkt den Ordner; kein Projektordner nötig), sonst als Download. Eine Datei: Schrift eingebettet, kein Skript zum Drucken, kein Netz. Oben ein Streifen (nur Bildschirm): Projekt, Zahl der Etiketten, gespeichert am/um, Druckeinstellungen, Knopf „Drucken“. Speichern macht die Nummern fest und hakt Schritt ② ab; Ortswahl abgebrochen → nichts.
- **Nach dem unabhängigen Review:** Wahl in einem anderen LabelKit-Fenster wird sofort angezeigt (`storage`-Ereignis) – sonst zeigte ein zweites Fenster „Bogen“ und druckte „Rolle“. Etiketten-Datei: Inhalt wird erst nach der Ortswahl gebaut (genau der Stand beim Speichern); geht die Ortswahl oder das Schreiben schief, fragt LabelKit, ob stattdessen heruntergeladen werden soll – „Nein“ = nichts fest. Bei Chlorid-Bohrmehl steht auf dem Etikett „Bohrmehl“ statt „Sonstige“ („Chlorid-Bohrmehl“ passt mit Datum und Tiefe nicht in die Breite).
- Tests: `rolle-browser.cjs` (Seitenzahl, 50 × 30 mm im PDF, Inhalt je Etikett gegen die Übergabe, nichts läuft über, Nummern fest, Schritt ②, Wahl übersteht Neuladen, Etiketten-Datei allein von `file://` ohne JavaScript als PDF), `rolle-bogen-gleich-browser.cjs` (Wahl „Bogen A4“ → Druckfenster und PDF-Seite aller vier Arten und „Alle“ byte-gleich mit 5.6.4 aus `git show 8d9bc40:index.html`).

## 5.6.4 – 30. November 2026 · Aus dem Lager: Probenart wechseln

Prüffall (Basti, 30.11.2026, mit Testdaten nachgestellt): Im Dialog „Aus dem Lager übernehmen“ erst Asbest, „Strukturputz“ / „fest gebunden“ eingetippt, dann PAK/Wischprobe → die Texte standen als Beaufschlagung und Oberflächenart in der Zeile. Ursache: 5.6.3 ließ selbst Eingetipptes beim Artwechsel stehen, auch wenn das Feld dabei seine Bedeutung wechselt (z3/z4 = Bauteil/Bindung bei Asbest, Beaufschlagung/Oberflächenart sonst). Nur `index.html` (+ Test).

- **Gleiche Bedeutung** (PAK ↔ Chlorid ↔ Sonstige): Eingaben bleiben wie bisher.
- **Neue Bedeutung** (Asbest ↔ PAK/Chlorid/Sonstige): z3/z4 werden neu belegt. Ein eingetipptes Bauteil zieht als Zusatz an „Raum / Ort“ um (und zurück ins Bauteil); Bindung, Beaufschlagung und Oberflächenart haben kein Gegenstück und starten leer. Ein selbst geänderter „Raum / Ort“ bleibt stehen. Vor der Artwahl geänderte „Was“/„Attribute“ werden übernommen.
- Zustand im Dialog: `L.basis` (Ort, Zusatz, Raum/Ort fest), `L.art`, `L.auto`; beim Öffnen zurückgesetzt.
- **Nach dem Review (Codex):** Selbst geänderter „Raum / Ort“ bei PAK/Chlorid/Sonstige wird beim Wechsel zu Asbest in Raum und Zusatz getrennt, solange er noch auf „ – <Zusatz>“ endet – so hängt ein danach bei Asbest geändertes Bauteil beim Zurückwechseln am geänderten Raum (vorher blieb der alte Text wörtlich stehen und das neue Material fehlte). Wurde der Zusatz selbst entfernt oder umgeschrieben, bleibt der Text wörtlich, bis bei Asbest Raum oder Bauteil geändert wird.
- Test `lager-uebernahme-browser.cjs`: PAK → Chlorid (bleibt) → Asbest (Bauteil passend, Bindung leer); Asbest mit eigenen Eingaben → PAK → Sonstige, gespeicherte Zeile geprüft (Raum / Ort „EG Flur, Boden – Strukturputz“, Listenfelder leer). Zusätzlich im Browser nachgestellt: Asbest → PAK/Wischprobe und PAK → Asbest, Projektdatei gelesen.

## 5.6.3 – 30. November 2026 · Asbest-Matrix lesbar, Karten bündig

Restpunkte aus dem Spektron-Sweep. Nur `index.html`. Daten, Exporte und Eurofins-Spalten unverändert.

- **Asbest-Matrix:** Das Auswahlfeld in der Tabelle zeigt kurze Namen (`ASBEST_MATRIX_KURZ`: Faserzement, Promabest, Cushion-Vinyl, Flexplatten, Rohr, Diatomeen, Rohr, Gips, Bitumen / Kleber, Putz / Spachtel; die übrigen unverändert). `value` und gespeicherter Wert bleiben der volle Name (Laborübergabe, „Kopieren (für Eurofins)“, Nachweisgrenze), der volle Name steht als Tooltip an Option und Feld. Spaltenbreiten: Matrix 130 → 202 px, dafür Bauteil 200 → 180, Zustand 150 → 140, Untersuchungsparameter 160 → 118 (wird automatisch gefüllt, bricht um). Gemessen bei 1366 px: alle 19 Matrixwerte voll lesbar, Tabelle ohne Querscrollen.
- **Karten-Ansicht:** Feldnamen 104 px breit (vorher 80) – „Beaufschlagung“ passt, alle Werte stehen bündig.
- **Aus dem Lager übernehmen:** Eingaben im Dialog `#lk-dlg-lager` lösen kein `markUnsaved` mehr aus – Öffnen, Probenart klicken, „Abbrechen“ ließ das Projekt „Änderungen noch nicht gespeichert“ (mit Rückfrage beim Schließen), obwohl nichts übernommen war. „Als neue Probe übernehmen“ speichert wie bisher selbst.
- **Aus dem Lager übernehmen – Felder je Art (Entscheidung Basti 30.11.2026, ersetzt z3 ← Was / z4 ← Attribute für alle Arten):** LagerKit hat Raum/Ort, „Was“ und „Attribute“; LabelKit hat je Art andere Felder. Neu `lagerFelder(art, v)`, beim Wählen der Probenart: **Asbest** – Was + Attribute → Bauteil / Material („Putz, Wand“), Bindung leer. **PAK, Chlorid, Sonstige** – Was + Attribute an Raum / Ort angehängt („EG Küche – Putz, Wand“), Beaufschlagung und Oberflächenart leer (feste Listen; vorher z. B. Beaufschlagung „Putz“, Oberflächenart „Wand“ – PlanKit liest die Oberflächenart). Selbst Eingetipptes bleibt beim Artwechsel stehen. `lagerVorbelegung` unverändert. Eurofins-Beschreibung bei Asbest unverändert („EG Flur, Putz, Wand“). Test `lager-uebernahme-browser.cjs` auf die neue Zuordnung angepasst.

## 5.6.2 – 30. November 2026 · Tabellen passen auf den Bildschirm

Gefunden beim Durchklicken (Spektron-Sweep, 1366 und 1920 px). Nur `index.html`. Daten, Exporte und Eurofins-Reihenfolge unverändert.

- **„kopieren · löschen“ verdeckt nichts mehr:** Die Spalte schwebte rechts über der Tabelle (`position:sticky`). Asbest, Chlorid und Sonstige waren breiter als die Karte – bei 1366 px lag sie über **Matrix** und Untersuchungsparameter, bei 1920 px über dem Untersuchungsparameter. In Schritt ① steht sie jetzt am Zeilenende (wie schon auf schmalen Bildschirmen), die zwei Links untereinander (84 px statt rund 150 px).
- **Einklappen ab der ersten Probe:** Datum, Projekt (und bei PAK/Chlorid Matrix) stehen schon bei einer Probe einmal über der Tabelle – Zeile „Für die Probe: …“, ab zwei Proben wie bisher „Für alle Proben gleich: …“. „Spalten zeigen“ unverändert.
- **Auswahlfelder breiter:** Beaufschlagung 145 → 170 px, Oberflächenart 115 → 140 px (PAK, Chlorid, Sonstige) – „leicht verrußt“, „mit Kondensat“, „Untersicht“ werden nicht mehr abgeschnitten.
- Ergebnis gemessen: Alle vier Tabellen (PAK, Chlorid, Asbest, Sonstige) passen mit einer und mit zwei Proben bei 1366 und 1920 px ohne Querscrollen, keine Spalte verdeckt. Offen: lange Asbest-Matrixnamen („Faserzementprodukte (z.B. Eternit)“) bleiben im Feld gekürzt.
- **Nach dem Review (Codex):** Der Vergleich „noch nichts erfasst“ zählt jetzt auch die Angaben unter `ui` mit (Projektnummern je Art, Eilige Proben, Projektnotizen) – wer ohne Projekt nur dort etwas einträgt, bekommt wieder „ungespeichert“ und die Rückfrage beim Schließen. Das grüne Häkchen in Schritt ③ richtet sich nach denselben Proben wie die Karte darüber (gewählter Auftrag, ohne stornierte).
- **Schritt ③ ohne Proben:** „Noch keine Proben erfasst“ als neutrale (graue) Karte statt grün; „✓ Keine kritischen Probleme“ erst, wenn es Proben gibt. „Laborauftrag speichern“ bleibt (speichert auch ohne Proben die Projektdatei).

## 5.6.1 – 30. November 2026 · Leerer Start ohne „ungespeichert“

Gefunden beim Durchklicken (Spektron-Sweep). Nur `index.html`.

- LabelKit ohne Projekt geöffnet (z. B. direkt über den Link statt aus der Projektzentrale) zeigte sofort „Änderungen noch nicht gespeichert“ und fragte beim Schließen nach, obwohl nichts eingegeben war. Ursache: der Vergleichsstand „noch nichts erfasst“ (`leerStand`) wurde beim Start nie gemerkt – nur beim Öffnen eines Projektordners. `initApp` merkt ihn jetzt einmal (`leerStandMerken()`); danach unten „Noch nichts erfasst“, keine Rückfrage. Sobald etwas eingegeben wird, gilt es wie bisher als ungespeichert.

## 5.6.0 – 29. November 2026 · Aus LagerKit übernehmen

Plan `claude/lagerkit-0.3.0-plan.md` (Befund, Abschnitt 5 PR B, Entscheidungen L1–L10, Basti 29.11.2026); gehört zu LagerKit 0.3.0 „Ans Labor geben“ (gleicher Zweig `ans-labor-geben`). **Zuerst LabelKit mergen, direkt danach LagerKit** (L10). Nur `index.html` (+ Tests, CI).

- **Lesen (nur lesen):** `<Projekt>/_Spektron/LagerKit/<Nr>_Lager.json` beim Öffnen des Projekts, mit „Projektdaten neu einlesen“ und beim Zurückkommen ins Fenster. Nur Format `spektron-lagerkit`, Fassung 1 oder 2 und `projekt.nr` = eigene Nummer (sonst nichts, keine Zeile – m2); unbekannte Fassung: eine ruhige Zeile. Offen = Eintrag im Briefkasten (`ansLabor` oben) ohne `aufgehoben`, zu dem keine Probe der Datei (auch keine stornierte) dieselbe `ausLager.id` trägt. `spektron-ordner.js` unverändert (fester Weg).
- **Schritt ①:** gelbe Zeile „1 Rückstellprobe aus dem Lager soll ans Labor: R2 Putz (Teil, aus 26.0999) – übernehmen …“ · „nicht jetzt“ (nur diese Sitzung). `#projekt=…&lager=<id>` (aus LagerKit) öffnet den Dialog gleich; schon übernommen → nur „schon übernommen als P14“. Bei Versionssperre (N8) nichts zum Übernehmen.
- **Dialog:** Probenart Asbest · Sonstige · PAK · Chlorid (keine Vorwahl), Matrix Pflicht (Asbest setzt wie gewohnt den Untersuchungsparameter; Sonstige ohne „Bohrkern“), vorbelegt Raum/Ort (z2) ← Raum/Ort, z3 ← „Was“, z4 ← Oberfläche/Attribute, **Probenahmedatum ← ursprüngliches Datum** (bei „unbekannt“ leer und Pflicht). Sonstige: Untersuchungsparameter vorbelegt aus „Untersuchen auf …“, das oben als Hinweis steht. Wortwahl „aus dem Lager“.
- **Neue Probe** über `addProbe`/`addChloridProbe` (nimmt jetzt Vorgaben an)/`addAsbest`/`addSonstige` mit der nächsten freien Nummer, dazu nur `ausLager: { id, probe: "R2", projekt: "26.0999" }`. **Kein LagerKit-Text in die Notiz** (L5) – einzige Ausnahme wie in L5 entschieden: bei Sonstige steht „Untersuchen auf …“ als änderbarer Vorschlag im Untersuchungsparameter; nie „Rückstellprobe – nicht analysieren“. Danach gleich gespeichert (wie Strg+S), damit LagerKit „in LabelKit“ sieht.
- **Danach** eine normale neue Probe (Etiketten, Nachauftrag N1–N10 unverändert, Eurofins-Kopie, „Laborauftrag speichern“); in der Nummernspalte klein „aus Lager R2“.
- **Datum (L6):** Die gelbe Zeile „passt zu keinem Ortstermin“ nennt bei solchen Proben „aus dem Lager – ursprüngliches Datum, nicht auf den Termin ändern“.
- **Nie zweimal:** `ohneNrStatus` löscht auch `ausLager` (Kopie, → Chlorid, Vorlagen); die Brücken PN 98 / Bohrkern behalten es.
- Unverändert: Nummernregel, Storno, Nachauftrag, **Eurofins-Spalten und -Reihenfolge**, Name der ersten Laborübergabe und „…_Auftrag-n_…“, Etikettenbogen, `_Projekt.json` nur lesen, Sicherungen. **Projekt ohne Übernahme: Projektdatei byte-gleich mit 5.5.0** (bis auf `version`/`gespeichertAm`). LabelKit schreibt die LagerKit-Datei nie.
- **Nach dem unabhängigen Review:** vor dem Anlegen wird auch die Projektdatei auf der Platte geprüft (in einem anderen Fenster schon übernommen → nichts angelegt); PAK-Wischprobe aus dem Lager bekommt wie „+ Probe“ 600 cm²; die Zeile zieht auch nach, wenn das Neuzeichnen einen Fehler hatte.
- Tests: neu `tests/lager-uebernahme.cjs` (Node, echte Funktionen) und `tests/lager-uebernahme-browser.cjs` (Vorlage vom echten LagerKit-Kern geschrieben; CI holt `Lagerkit` mit gleichem Zweig, Pflicht).

## 5.5.0 – 27. November 2026 · Nachauftrag: nur die neuen Proben ans Labor

Plan `claude/labelkit-nachauftrag-plan.md` (Befund F1–F7, Entscheidungen N1–N10, Basti 27.11.2026); gehört zu `spektron-mehrere-ortstermine-plan.md` (Stufe 2, E10) und `projektzentrale-mitteilungen-plan.md` (Entscheidung 4). Nur `index.html` (+ Tests, CI).

- **Befund auf `main` (5.4.0) bestätigt** (Testprojekt „26.0999 Teststadt Ka“, Runde 1 am 14.08.: 8 PAK + 5 Chlorid → P1–P13; Runde 2 am 22.08.: 4 PAK + 4 Asbest; Ortstermine 12.08./20.08.): Runde 2 übergab alle Proben (PAK-Datei P1–P8 + P14–P17), Chlorid ein zweites Mal mit P9–P13; neue Proben bekamen den 12.08.; ein Feld oben in der Projektdatei ging beim Speichern verloren, ein Merkmal an der Probe blieb, „kopieren“ kopierte es mit; eine Datei mit `version: "9.0.0"` wurde ohne Warnung überschrieben.
- **Datensatz (N1, 4.2)** – erst ab dem zweiten Auftrag: je Probe `auftrag: "a1" | "a2" …` (alle Proben, die mit einem Auftrag hinausgingen); oben `weitereAuftraege: [{id, am, von, proben}]`, `auftragZaehler`, `auftrag1: {am, quelle, proben}`. Ein Merkmal gilt nur mit fester Nummer **und** Eintrag in der Liste, sonst „neu“ mit gelber Zeile. Kennungen nach O13 (Zähler + 1, sinkt nie, im selben Speichern). Fehlen Liste/Zähler (älteres LabelKit hat gespeichert): aus den Merkmalen neu aufgebaut, gelbe Zeile. `ohneNrStatus` löscht auch `auftrag` (Kopie = neue Probe); beim Ersetzen über Brücken (PN 98, Bohrkerne) bleibt es. **Unbekannte Felder oben in der Datei bleiben ab jetzt erhalten** (frühere Angaben, die in `ui` gelesen werden, wie bisher nicht).
- **Fest werden (N2, 4.3):** beim ersten „Kopieren (für Eurofins)“, „Excel“, „Drucken“ der Übergabe oder „Laborauftrag speichern“ in der Ansicht „Nachauftrag“ – für alle neuen Proben des Projekts (macht ihre Nummern fest). Etiketten machen nichts fest. Danach dazugekommene Proben: gelbe Zeile in Schritt ③ („Nach Auftrag 2 vom 22.08. dazugekommen: P22 – eigener Nachauftrag oder versehentlich?“).
- **Zurücknehmen (N9):** nur der neueste Nachauftrag, solange in „Laboraufträge“ keine „…_Auftrag-n_Laborübergabe.xls“ liegt; Rückfrage; Nummern bleiben fest, die Kennung bleibt verbraucht.
- **Erster Nachauftrag (N3, 4.4):** beim ersten Öffnen von Schritt ② oder ③ einmal „Welche Proben sind schon beim Labor?“ – Vorschlag aus den Probennummern der Laborübergabe-Dateien (früheste Datei je Probe; mehrere Tage → mehrere Aufträge), ohne lesbare Datei aus den beim Öffnen schon festen Nummern (Übergabe-Tage), sonst Haken je Probe („ändern …“). Quelle steht dabei; „Später“ → gelbe Zeile „Festhalten …“. Geschrieben wird erst mit dem Nachauftrag. Was in dieser Sitzung fest wird, zählt nicht als früherer Auftrag (Art für Art kopieren bleibt ein Auftrag).
- **Oberfläche (N4, N5, 4.5):** Zeile „Welche Proben?“ in Schritt ② und ③ nur bei früherem Auftrag und neuen Proben (bzw. mehr als einem Auftrag): „Nachauftrag: nur die 8 neuen (P14–P21)“ vorgewählt · „alle Proben“ (Rückfrage „P1–P13 … sind schon beim Labor – trotzdem alle?“); bei mehreren Aufträgen „Neu · Auftrag 1 (14.08.) · Auftrag 2 (22.08.) · Alle“. Etiketten, Kopie, Excel, Drucken, Auftragsübersicht und Projektprüfung folgen der Wahl (`auswahl()` statt `aktiv()` an diesen Stellen). **Spalten und Reihenfolge der Eurofins-Übergabe unverändert.** Arten ohne Proben in der Wahl: kein Abschnitt, keine Datei. „A1“/„A2“ in der Nummernspalte nur bei mehr als einem Auftrag.
- **Dateinamen (N6, 4.6):** Auftrag 1 wie bisher; ab Auftrag 2 `<Nr>_<Art>_<T.M.JJJJ>_Auftrag-<n>_Laborübergabe.xls` mit dem Tag des Auftrags (erneutes Speichern trifft denselben Namen → bisherige Rückfrage). Endung, Datum, Projektnummer bleiben (Projektzentrale `datumAusName`, `_Laborübergabe\.xls$` geprüft).
- **Datum neuer Proben (N7, 4.7):** bei mehreren Ortsterminen (`weitereOrtstermine`) der neueste bis heute statt des Datums der vorigen Probe (auch Vorbelegung, Bohrkern, „Ortstermin/heute in leere Datumsfelder“); gelbe Zeile in Schritt ①, wenn ein Datum zu keinem Termin passt. Mit einem Termin wie bisher.
- **Geänderter Text nach dem Auftrag (N10):** gelber Hinweis „Schon beim Labor – im Eurofins-Portal steht der alte Text“ (Vergleich mit dem Stand beim Öffnen bzw. beim Festwerden), keine Sperre.
- **Versionssperre (N8, 4.8):** Projektdatei mit höherer `version` → nur ansehen (Zeile oben), kein Speichern, kein Übergeben, keine Browser-Kopie; beim Schreiben wird die Datei auf der Platte noch einmal geprüft (wie FotoKit).
- **Link (4.9):** `#projekt=…&mitteilung=m2` wählt den Auftrag aus `weitereMitteilungen[].auftraege` vor (genau einer), sonst die Vorwahl; nur gelesen, `_Projekt.json` wird nie geschrieben.
- Unverändert: `spektron-ordner.js` (byte-gleich), Ort/Name der Projektdatei, Sicherungen, Nummernregel, Storno, Etikettenbogen, Feldbögen, PN 98, Bohrkerne, Brandgeruch-Export, Name der ersten Laborübergabe. Ein Projekt mit einem Auftrag: Projektdatei mit genau den Feldern von 5.4.0.
- **Nach dem unabhängigen Review** (Befunde umgesetzt): ohne Laborübergabe-Datei und ohne Übergabe-Anlass (Etiketten gedruckt, dann nur kopiert) fragt LabelKit trotzdem – unsicherer Vorschlag mit Haken und „Noch nichts beim Labor“; nach einem vollständigen „Laborauftrag speichern“ gilt dieser Auftrag schon in derselben Sitzung als früherer; „alle Proben“ (bestätigt) macht die mitgehenden neuen Proben ebenfalls zu einem Auftrag; einen früheren Auftrag noch einmal übergeben nur mit Rückfrage (nicht den in dieser Sitzung festgemachten); `mitteilung=` gilt nur für das Projekt aus dem Link; neue Proben, deren Nummer schon bei einer Übergabe fest wurde (Merkmal von einem älteren Fenster entfernt), nur mit Rückfrage; „mögliche Duplikate“ vergleicht wieder mit allen aktiven Proben; Browser-Archiv nach dem Festwerden; Anlass „Nachauftrag“ für die übrigen Arten; neu aufgebaute Aufträge bekommen den Tag aus den festen Nummern; Laborübergaben mit „ (2)“ und abweichender Projektnummer einer Art werden mitgelesen; Vorbelegung ersetzt auch einen früheren Termin.
- Tests: neu `tests/nachauftrag.cjs` (Node, echte Funktionen) und `tests/nachauftrag-browser.cjs` (Szenario F2 im privaten Dateisystem, in der Testseite „Laboruebergabe“) – beide auf `main` rot; `nummern-fest.cjs` erkennt `auswahl()` als Filter der stornierten Proben.

## 5.4.0 – 26. November 2026 · Brandgeruch: Weg zur Anlage für den Bericht

Rückmeldung R-20261126-135349-SK; Plan `claude/brandgeruch-tabelle-plan.md`, Teil A; Entscheidungen Basti 26.11.2026 (ungespeichert: Variante 2 – gesperrt, kein Dialog, kein automatisches Speichern). Nur `index.html`.

- **„Anlage für den Bericht erstellen →“** (`#bg-anlage-knopf`, Reiter Brandgeruch › Export): öffnet `../Projektzentrale/#projekt=<Ordnername>` (`encodeURIComponent`) über `MosaikLeiste.oeffnen` im Fenster „projektzentrale“ – wie die Sprünge der Leiste. LabelKit erzeugt keine Anlage; die Projektzentrale erstellt sie aus der gespeicherten Projektdatei in „Mitteilungen“.
- **Zeile darunter** (`#bg-anlage-satz`, `bgAnlageStand`, Reihenfolge fest): ohne Projektordner kein Knopf, nur „Die Anlage für den Bericht erstellt die Projektzentrale.“ · Blind-Modus → Knopf gesperrt, „Erst „Ergebnisse aufdecken“ und speichern – verdeckt kann die Projektzentrale keine Anlage erstellen.“ · ungespeichert (`projektStatus.dirty`, dieselbe Quelle wie „Weiter: Fotos →“) → gesperrt, „Erst speichern – die Projektzentrale liest nur den gespeicherten Stand.“ · sonst aktiv, „Die Projektzentrale erstellt daraus die Word-Anlage in „Mitteilungen“ – BerichtKit hängt sie an den Bericht.“ Kein Dialog, nichts wird still gespeichert oder verworfen. Neu gezeichnet aus `updateProjektStatus`, `updateBgBlindUi` und `renderBrandgeruchExport` – nach dem Speichern ohne Neuladen aktiv.
- **„Nur Tabelle (RTF)“** (früher „Als Word (RTF)“), Zusatz „nicht die Anlage für den Bericht“, als Nebenknopf. Speicherdialog mit `startIn` = „Laboraufträge“ des Projekts, sonst Projektordner; ohne Projektordner wie bisher; lehnt der Browser den Startordner ab, Dialog ohne `startIn`. Meldung „Brandgeruch-Tabelle (RTF) gespeichert in „Laboraufträge“ ✓“ (Ordner über `resolve`, nur innerhalb des Projekts; sonst ohne Ordner). Download-Rückfall, Inhalt und Dateiname unverändert (RTF gegen `main` bytegleich geprüft).
- Unverändert: `_Daten.json`, alle Dateiformate und Dateinamen, Laborübergabe, „Alle EOL + Projektdateien speichern“, `spektron-ordner.js`.
- Neu `tests/brandgeruch-anlage-browser.cjs` (in CI).

## 5.3.2 – 21. November 2026 · Raumkürzel KIZ/TRH auf dem Wandblatt (Audit Lauf 4, D14 – 5/5)

Plan `claude/spektron-audit-2026-11-4-text-plan.md`, PR 6e; Weg (a), Entscheidung Basti 20.11.2026. Die Raumliste selbst kommt seit AidKit 0.31.0 (#43) aus `konventionen.js`.

- **Legende** auf Blatt 1 des Bohrkern-Wandblatts: „mehrere gleiche Räume: KIZ1, KIZ2 …“ statt „KZ1, KZ2 …“. Die Liste davor ist `RAEUME` aus AidKit (nur neue Schreibweise).
- **Doppelte Wandkennung bei gemischt alt/neu:** `fbeBohrkernPlausi` fasst mit AidKit `RAEUME_ALT` die Kennungen nach der neuen Schreibweise zusammen (KZ→KIZ, TH→TRH, Nummer bleibt: KZ2→KIZ2) – wie PlanKit 2.6.1 die Wandansichten. `EG-KZ-B` und `EG-KIZ-B` auf zwei Wandblättern → „Wandkennung EG-KZ-B / EG-KIZ-B steht auf mehreren Wandblättern (Wand 1, 2). KZ ist die frühere Schreibweise von KIZ – beides ist derselbe Raum.“ Vorher kein Hinweis.
- Unverändert: Kennungen und Kern-IDs werden nie umgeschrieben; reine Alt- oder Neudateien melden wie bisher; ohne AidKit (nicht geladen) wird wie bisher der genaue Text verglichen; KZ und KZ2 bleiben verschiedene Räume.
- Test `wandblatt-bohrkerne.cjs` (neuer Fall „KIZ/TRH …“) auf `main` rot.

## 5.3.1 – 20. November 2026 · Tabellenbreiten (Audit A15, nur CSS)

- Raum/Ort-Spalte (`th.col-ort`) in Schritt 1: `width:32%`, mindestens 240 px; Notiz (`th.col-notiz`) 14 %, mindestens 100 px. Bei 1190 px ist „EG Küche Brandraum Decke“ ganz sichtbar (vorher „… Decl“).
- Bis 960 px Breite (iPad hoch): „kopieren · löschen“ klebt nicht mehr rechts, sondern scrollt mit (verdeckte Oberflächenart, cm², Notiz); Raum/Ort mindestens 200 px; Übergabetabellen in Schritt 3 ohne `min-width:950px` der Erfassungstabellen, Zellen brechen um (Probenreferenz nicht), Karte scrollt seitlich, falls nötig – das Probenahmedatum ist bei 820 px sichtbar.
- Nur CSS und zwei Klassen an Kopfzellen; Logik, Daten, Leiste und Look unverändert.

## 5.3.0 – 20. November 2026 · Browser-Kopie der Eingaben (Audit A2)

Plan `claude/spektron-audit-2026-11-1-feld-plan.md`, PR 4; Entscheidung Basti 20.11.2026 („ja“). E8 bleibt: in den Projektordner wird nichts automatisch geschrieben.

- **Kopie im Browser:** `markUnsaved` → `entwurfVormerken` → nach 0,8 s (sofort bei `visibilitychange: hidden`/`pagehide`) `entwurfSchreiben`: vollständiger Stand (`buildProjektSaveData().content`) in `localStorage` unter `lk-entwurf:ordner:<Projektordner>|<Sitzung>` bzw. `lk-entwurf:nr:<Projektnummer>|<Sitzung>`, mit Zeit, Anzahl, `basis` (= `gespeichertAm` der Projektdatei, auf der die Sitzung aufsetzt; gesetzt beim Öffnen und in `projektdateiSpeichern`). Zurückgelesen; nichts erfasst → keine Kopie; gesperrtes Projekt → keine Kopie. Höchstens 12 Einträge, gesicherte nach 14 Tagen weg.
- **Gesichert:** `markSaved` (Projektordner) und der Download ohne Ordnerzugriff markieren die Kopie dieser Sitzung als gesichert. Kopien früherer Sitzungen bleiben, bis sie angeboten und übernommen oder verworfen sind – je Sitzung ein eigener Eintrag, eine angebotene Kopie wird nie überschrieben.
- **Angebot:** beim Öffnen eines Projekts (`PROJEKTORDNER.oeffnen`) bzw. beim Start ohne Projekt im Link die neueste ungesicherte Kopie einer früheren Sitzung: gelbe Zeile `#lk-entwurf` in `#lk-warnungen` – „Wiederherstellen“ (nur wenn `basis` = Projektdatei; Rückfrage, wenn schon Proben angezeigt werden; `projektZuordnungPruefen`; danach „nicht gespeichert“) · „Verwerfen“ (Rückfrage). Wurde die Projektdatei seitdem gespeichert: nur „Als Datei herunterladen“ (`<Nr>_ungespeichert_<Zeit>_Daten.json`) · „Verwerfen“. Gleicher Inhalt wie geladen → still entfernt.
- **Speicher voll/nicht beschreibbar:** rote Zeile „⚠ Eingaben NICHT im Browser gesichert (…). Bitte bald speichern …“.
- Neu `tests/browser-kopie-browser.cjs` (in CI). Projektdatei-Format unverändert.

## 5.2.0 – 20. November 2026 · Audit Feldarbeit (Lauf 1)

Plan `claude/spektron-audit-2026-11-1-feld-plan.md`, Befunde A3, A5, A6, A7, A8, A10, A12, A13, A14, A16, A20, A21.

- **Ortstermin als Probenahmedatum (A12):** Neue Proben (PAK, Chlorid, Asbest, Sonstige – „+ Probe“, „+ 5“, Geführte Eingabe) bekommen das Datum der vorigen Probe der Liste, sonst den **Ortstermin** aus `_Projekt.json`, sonst heute (bisher: vorige oder heute). Vorbelegungs-Dialoge, Bohrkern-Datum und die erste Brandgeruch-Probe ebenso; „Mehr …“ › „Ortstermin/heute in leere Datumsfelder“. Vorhandene Proben werden nie geändert (`ortsterminISO`, `neuesProbenDatum`).
- **„Excel“ in Schritt 3 (A7):** `excelSpeichern(art)` – mit Projektordner über `alleUebergabenSpeichernMitWord({nurArt})` nach „Laboraufträge“: dieselbe Datei und dieselbe Rückfrage bei vorhandener Datei wie „Laborauftrag speichern“, Projektdatei zuerst (die Nummern werden fest). Ohne Projektordner Download unter demselben Namen (`uebergabeDateiname`).
- **Kopieren (für Eurofins) (A3):** über `inZwischenablage` mit Fehlerzweig – scheitert die Zwischenablage, Rückfrage-Fenster und Meldung „Nicht kopiert“, Nummern werden nicht fest.
- **Kein „nicht gespeichert“ ohne Eingaben (A5):** `nichtsZuSichern()` – nichts erfasst, nie gespeichert/geladen → Status „Noch nichts erfasst“, keine Rückfrage beim Verlassen.
- **Probenart springt nicht zurück (A6):** das 1-s-Intervall ist weg; `PROJEKTORDNER.oeffnen` ruft `lkProjektGeoeffnet()`, sobald das Projekt übernommen ist. Damit ist `tests/feldprotokolle-browser.cjs` nicht mehr zeitabhängig.
- **Speicherort richtig genannt (A8):** Meldung und Status nach „Laborauftrag speichern“: „✓ 2 Dateien in „Laboraufträge“, Projektdatei in „_Spektron/LabelKit“ gespeichert“; „Speichern“ nennt „_Spektron/LabelKit“ statt „Projektordner“.
- **Schritt 3 (A14):** Projektprüfung nur mit Arten, die Proben haben; „unvollständig“ nennt die Felder („Es fehlt: cm² (Proben 4, 5)“, `fehlendeFelder`).
- **„+ Probe“ (A16):** Cursor im Feld Raum/Ort der neuen Zeile.
- **RTF (A10):** Zeilenumbrüche in Notizen als `\line`. **Download ohne Ordnerzugriff (A13):** Meldung nennt den Weg ins Projekt („Mehr …“ › „Projektdatei laden …“).
- **CI (A20, A21):** `tests.yml` auch bei `push` auf `main`; `wandblatt-bohrkerne.cjs` bekommt `AIDKIT_DIR` (der AidKit-Teil lief in der Node-Stufe nie).
- Projektdatei-Format, Eurofins-Reihenfolge, feste Nummern, `spektron-ordner.js`, Leiste und Look unverändert.

### Kompakte Probenart-Leiste (nur Layout, #65)

- **Kacheln „Welche Proben hast du genommen?“ → Leiste:** Die Probenarten sind 44 px hohe Knöpfe statt 92 px hoher Kacheln; Name und Zähler stehen in einer Zeile. Leere Arten zeigen nur den Namen („noch keine“ steht nur noch für Screenreader da), Zusatzangaben wie „1 Wandblatt“ bei Bohrkernen ohne Kerne bleiben sichtbar; Arten mit Proben bekommen eine grüne Zählerpille. Die gewählte Art ist hell hinterlegt mit dunklem Rand. „+ Weitere Art …“ bleibt gestrichelt und kürzt die Liste der übrigen Arten mit „…“, bevor die Reihe umbricht.
- Layout in `index.html`: CSS und in `kachelnZeichnen()` nur das Markup einer Kachel („noch keine“ in eigenem Element `.lk-k-leer`); Zählung, Klicklogik und Datenfluss unverändert. Bei 1190 px Breite mit allen Arten und 5 PAK-Proben: Kachelblock 215 → 94 px, Tabelle beginnt rund 125 px höher.

### Schmalere Leisten oben und unten (nur Layout, #66, #67)

- **Kopfband kompakt:** LabelKit startet die Spektron-Leiste mit `kompakt: true` (56 statt 84 px) – der gemeinsame Block MOSAIK-LEISTE v3 bleibt byte-gleich, nur der Aufruf ändert sich.
- **Drei Schritte und Frage:** Kreise 28 statt 40 px, Schrift 15 statt 17 px; „Welche Proben hast du genommen?“ 22 statt 28 px; weniger Abstand über und unter beiden.
- **Fußleiste:** 60 statt 84 px (Knöpfe 40/44 statt 48/56 px).
- **Frage und Schritte in einer Zeile:** ab 1150 px Fensterbreite steht die Frage links, die drei Schritte stehen rechts daneben (alle drei Schritte); schmaler bleibt es untereinander wie bisher.
- Bei 1190 × 760 px beginnt die Probentabelle rund 105 px höher, unten sind 24 px mehr frei – zusammen knapp 130 px mehr Arbeitsfläche. Nur CSS und der eine Aufruf; Logik, Daten und Tests unverändert.

## 5.1.1 – 11. November 2026 · LabelKit-Dateiregel in allen Apps (Audit o7, o8)

- **`spektron-ordner.js` (o7):** Als LabelKit-Hauptdatei in „_Spektron/LabelKit“ zählt nur noch eine Datei dieses Projekts (Name beginnt mit der Projektnummer). Eine fremde `…_Daten.json` dort schaltet das Projekt nicht mehr um: LabelKit lädt und speichert die eigene Datei in „Laboraufträge“, die Zeile „Dateien an zwei Orten“ nennt die fremde Datei („… liegt nur „25.0100_Daten.json“ – nach dem Namen nicht von diesem Projekt; keine App liest sie.“). In der Projektzentrale holt „Umzug erneut ausführen“ die eigene Datei nach „_Spektron“, die fremde bleibt liegen.
- **Sperre aus 5.1.0 bleibt als Sicherheitsnetz:** erreichbar nur noch bei einem unterbrochenen LabelKit-Umzug (eigene Datei nur in „_Spektron/LabelKit“, fremde am früheren Ort). Ist der Umzug vermerkt und liegt in „_Spektron/LabelKit“ nur eine fremde Datei, die eigene aber wieder am früheren Ort (ältere App-Fassung), gilt ebenfalls der frühere Ort (Codex).
- **Leiste v3 (o8):** „Proben ✓“ nur für eine Datei dieses Projekts – byte-gleich in LabelKit, FotoKit, ResultKit, PlanKit, BerichtKit (LabelKit zuerst mergen).

## 5.1.0 – 11. November 2026 · Audit Kernkette (M6, fremde Projektdatei, gelbe Zeilen)

- **M6 – angezeigte Nummern bleiben:** Sobald im Projekt eine Probennummer fest ist (`nrFest` oder `storniert`), behält jede Probe die Nummer, die sie zeigt – auch nicht gedruckte Proben anderer Arten („Nur diese drucken“, Übergabe einer Art). Wirklich neue Proben bekommen die höchste Nummer im Projekt (stornierte eingeschlossen) + 1; keine Nummer wird zweimal vergeben. Vorher rückten die nicht festen Nummern hinter einer ergänzten Probe nach (PAK 1–3 gedruckt, + 1 PAK → Chlorid 4, 5 wurde 5, 6).
- Löschen in einem solchen Projekt storniert (Dialog nennt den Grund; die Probe bekommt `nrFest` mit Anlass „storniert“). Nur eine **ganz leere** Zeile (nicht fest, kein Text in einem Feld; Datum, Projektnr., Matrix, cm² und Häkchen zählen nicht) wird gelöscht. Gleiches gilt für „Alle … löschen“, „PAK-Proben zurücksetzen“, „Projekt zurücksetzen“; Vorlage laden ersetzt dann keine PAK-Proben. Bohrkern-/PN-98-Aktualisieren: Proben, die es weiter gibt, behalten Zeile und Nummer, nur wirklich weggefallene werden storniert; ein Aktualisieren ohne Änderung storniert nichts. Nicht feste Zeilen bleiben verschiebbar (die Nummer wandert mit), zeigen kein 🔒, ihr Knopf heißt „stornieren“.
- **Fremde Projektdatei (m2, K1-Punkt):** Projektdatei = Name beginnt mit der Projektnummer des Ordners (auch datierte). Andere `…_Daten.json` werden nicht geladen, überschrieben, verschoben oder gesichert; eine gelbe Zeile nennt sie. Vorher konnte eine später gespeicherte fremde Datei das Öffnen blockieren („Projektzuordnung blockiert“). Liegt am geltenden Ort keine eigene, am anderen Ort aber eine (fremde Datei in `_Spektron/LabelKit` schaltet den Bereich in `spektron-ordner.js` um): nichts geladen, Speichern und Erfassen gesperrt (`inert`, Tastenkürzel, Archiv-Autosave), Zeile mit „Neu prüfen“.
- **Gelbe Zeilen:** `#pj-warning`, `#zwei-orte` und die neue `#fremd-daten` liegen in einem klebenden Block `#lk-warnungen` untereinander statt übereinander. Die K1-Zeile nennt bei LabelKit zuerst `<Nr>_Daten.json` (dann datierte dieses Projekts, dann fremde); „ist neuer“ vergleicht nur Hauptdateien. `spektron-ordner.js` unverändert.
- Projektdatei-Format unverändert (nur vorhandene Felder `_nr`, `nrFest`, `storniert`; Versionsstempel 5.1.0).

## 5.0.1 – 10. November 2026 · Projektdatei an zwei Orten (Audit K1)

- `spektron-ordner.js` byte-gleich mit Projektzentrale 1.43.0: liegt die Projektdatei in `_Spektron/LabelKit`, gilt sie – auch wenn in „Laboraufträge“ eine weitere `…_Daten.json` liegt (vorher schaltete die das Projekt auf „Laboraufträge“ zurück, ohne Hinweis). Laden und Speichern gehen nach `_Spektron`.
- Neue Zeile unter dem Kopf (`#zwei-orte`, Stil wie `#pj-warning`), wenn LabelKit- oder Projektdateien an beiden Orten liegen: beide Dateien mit Datum, welche gilt; Text aus `SpektronOrdner.zweiOrteText`. Wird beim Öffnen und bei Fokus neu geprüft. Gelöscht wird nichts.

## 5.0.0 – 1. November 2026 · einfache Oberfläche (Spektron Schritt 3)

Neue Oberfläche nach dem Entwurf „Spektron – einfache Oberfläche“ (Artboards „LabelKit“ und „Grundmuster“), Plan `labelkit-schritt3-plan.md` (Entscheidungen E1–E16). **Nur die Oberfläche** – Daten, Nummern, Exporte und die Verbindung zu den anderen Apps sind unverändert.

- **Kopfband** wie in BerichtKit und FotoKit (Spektron-Leiste v3 mit `kopfband: true`); eigener App-Kopf, Wasserzeichen und die schwebende Workflow-Leiste entfallen.
- **Drei Schritte statt 9 Reiter × 3 Unter-Reiter:** ① Proben erfassen – Probenart als große Kachel mit Zähler (erfasst · unvollständig · storniert), darunter eine Tabelle; Sonstige, Bohrkerne, PN 98 und Feldbögen unter „+ Weitere Art …“, bis sie etwas enthalten. ② Etiketten drucken – alle Arten untereinander, Hauptaktion „Alle Etiketten drucken“, Schnittpläne hier. ③ Laborauftrag abschließen – Projektprüfung, je Art „Kopieren (für Eurofins)“ · Excel · Drucken, Auftragsübersicht, Brandgeruch- und PN 98-Protokolle, Hauptaktion „Laborauftrag speichern“ (= bisher „Alle EOL + Projektdatei speichern“, dieselben Dateien).
- **Fußleiste** mit „Mehr …“ (Vorbelegung, Geführte Eingabe, Karten-Ansicht, Vorlagen, Alle <Art> löschen, Projektnummer und Startnummer, Projektdatei laden, Archiv, Projektordner, Projektdaten neu einlesen, Projekt zurücksetzen, Druckeinstellungen, Kurzanleitung, Version; Handbuch/Rückmeldung/Alle Projekte von der Leiste), Speicherstand + „Speichern“ (Strg+S, wie bisher „Zwischenstand speichern“), gelbe Pille „n Proben unvollständig“ (springt zur nächsten gelben Stelle), einer Hauptaktion.
- **Tabelle:** Datum, Projektnummer und (PAK/Chlorid) Matrix stehen einmal über der Tabelle, wenn sie bei allen Proben gleich sind („Spalten zeigen“ blendet sie ein); „kopieren · löschen“ als Wörter (bei fester Nummer „stornieren“); Griff und „↑ von oben“ beim Überfahren; Ampel-Punkt entfällt (gelbe Felder + Zähler).
- **Vorbelegung** je Art als Dialog mit den bisherigen Feldern und Knöpfen; „+ 10“ geht darin auf. „Chlorid-Bohrmehl“ bleibt sichtbar über der Sonstige-Tabelle. Angehakte PAK-Proben: Leiste „→ Als Chlorid-Wischproben übernehmen“.
- Zusammengelegt: 6× „Laden“ → „Projektdatei laden …“; „Neue Proben“/„Alle löschen“/„PAK-Proben zurücksetzen …“ → „Alle <Art> löschen …“; „☑ Alle“ → Kopf-Häkchen; „💾 Speichern“ im Feldprotokoll → „Speichern“ unten.
- Entfallen (nur Darstellung): Panel „Erscheinungsbild“, Effekte (Ripple, Kippen, Filmkorn, Scroll-Fortschritt …), schwebende Workflow-Leiste samt „Willkommen zurück“-Streifen (das Wiederöffnen steht unter „Mehr …“ › „Zuletzt bearbeitete Projekte“), nummerierte Blöcke, Statistik-Karten, 7× „→ Abschließen“.
- Spektron-Look v1 (byte-gleich mit BerichtKit/FotoKit), Leistenfarbe #5469b8. IBM Plex bleibt eingebettet (Feldbogendruck).
- Kleinigkeit: fehlende Öffnungs-Tags im Changelog-Fenster ergänzt (der „Schließen“-Knopf stand sonst unten auf der Seite).
- Projektdatei unverändert (Versionsstempel 5.0.0).

## 4.52.1 – 1. November 2026

- Spektron-Leiste v3 (Block `MOSAIK-LEISTE v3`, byte-gleich mit BerichtKit): kann das neue Kopfband (`MosaikLeiste.start(…, {kopfband: true})`) und das Menü „Mehr …“ (`MosaikLeiste.mehr`). LabelKit schaltet das Kopfband **nicht** ein – Optik und Verhalten der Leiste bleiben wie 4.52.0. Projektdatei unverändert.

## 4.52.0 – 1. November 2026

- Spektron-Leiste v2: Schritt „BerichtKit · Brandbericht“ bzw. „· Asbestbericht“, wenn BerichtKit sich die Berichtsart des Projekts gemerkt hat (der Link öffnet genau diese); Haken bei BerichtKit nur für einen gespeicherten Bericht dieser Art, dessen Datei noch in „Mitteilungen“ liegt (Projekte ohne BerichtKit-Angaben wie bisher nach dem Dateinamen). Nach dem gespeicherten Bericht heißt der Knopf „Weiter: Ans Büro übergeben →“ (Projektzentrale, eigenes Fenster). „Weiter“ nennt im Tooltip Ziel und Grund. Keine Nummern mehr an den Schritten (✓ reicht), die eigene App ist deutlicher markiert, „Aktuelles Projekt“ im Projektmenü lädt nicht mehr neu.
- Oben links „← Projektzentrale“ entfernt (es öffnete die Projektzentrale im LabelKit-Fenster) – „⌂ Projektzentrale“ in der Leiste öffnet sie im eigenen Fenster.
- Projektdatei unverändert.

## 4.51.0 – 31. Oktober 2026

- **Auftragsübersicht und Schnittplan machen Nummern fest** (Entscheidung zum Workflow-Review, Befund 1): Beim Erzeugen der Auftragsübersicht (PDF/HTML) wird die Nummer aller darin stehenden Proben fest (🔒), beim Schnittplan („→ P{Nr}“) die der Proben, die im Schnittplan vorkommen. Gezeichnet wird mit den aktuellen Nummern – genau denen, die beim Festlegen bleiben; fest werden sie erst, wenn die Übersicht bzw. der Schnittplan wirklich gespeichert, heruntergeladen oder geöffnet wird. Abbrechen im Auswahlfenster, eine geschlossene Ordnerauswahl oder ein blockiertes Fenster ändern nichts (kein „ungespeichert“, Rückgängig bleibt). Ist das Fenster der Auftragsübersicht blockiert, sagt LabelKit das jetzt, statt still nichts zu öffnen. Anlass in der Projektdatei (`nrFest.anlass`): „Auftragsübersicht“ bzw. „Schnittplan“. Sonst unverändert: neue Proben bekommen max + 1, ✕ an einer festen Probe storniert, stornierte Proben stehen weder in der Übersicht noch im Schnittplan.
- Die Hinweise zu festen Nummern nennen jetzt auch Auftragsübersicht und Schnittplan als Grund.
- Projektdatei: unverändert (`nrSchutz: 1`), keine Migration nötig.

## 4.50.0 – 31. Oktober 2026

- **Eine feste Projektdatei:** Im Projektordner heißt die Projektdatei jetzt immer `<Nr>_Daten.json` (z. B. `26.0560_Daten.json`; nur die Projektnummer, auch wenn im Feld die Adresse mitsteht – ohne Nummer der ganze Text wie bisher), am selben Ort wie bisher (`_Spektron/LabelKit` oder `Laboraufträge`). Bisher hieß sie `<Nr>_<Datum>_Daten.json`: Die Konfliktprüfung verglich nur mit der Datei gleichen Namens, also nur innerhalb eines Tages – speicherte Rechner A am 30. aus einem älteren Stand, entstand eine neue Datei und die Arbeit von Rechner B vom 29. blieb still liegen (Workflow-Review Befund 7).
- **Konfliktprüfung über Tage:** Beim Öffnen merkt sich LabelKit den Inhalt der festen Datei und der noch liegenden datierten Dateien. Ist beim Speichern etwas anders (anderes Fenster, anderer Rechner, älteres LabelKit) oder wurde aus dem Ordner nie geladen, kommt die Rückfrage – auch am nächsten Tag. „OK“ überschreibt, der dortige Stand kommt vorher in die Sicherungen. Beim Öffnen wird die feste Datei geladen; eine andere `…_Daten.json` nur, wenn sie laut `gespeichertAm` später gespeichert wurde (dann mit Hinweis) – das Änderungsdatum zählt neben der festen Datei nicht, weil Kopieren, Umzug und Sync es neu setzen.
- **Sicherungen** in `_LabelKit_Sicherungen` neben der Projektdatei, Namen `<Nr>_<JJJJ-MM-TT>_Sicherung.json` (endet nicht auf `_Daten.json` – ResultKit, BerichtKit, PlanKit, FotoKit und die Leiste sehen sie nicht, spektron-ordner.js auch nicht): je Arbeitstag der letzte Stand (geschrieben beim ersten Speichern des nächsten Tages); dazu `<Nr>_<JJJJ-MM-TT_HHMM>_Sicherung.json`, wenn ein Stand ersetzt wird, den dieses Fenster nicht gelesen hat (auch beim ersten Speichern nach „Archiv“ oder „JSON laden“). Gleicher Name mit anderem Inhalt → „ (2)“, nie überschrieben. Von beiden Arten bleiben getrennt je die neuesten 30 (viele Rückfragen an einem Tag verdrängen keine Arbeitstage); ohne Projektnummer wird nichts aufgeräumt, andere Dateien im Ordner werden nie angefasst. Schlägt die Sicherung fehl, wird nicht gespeichert.
- **Übergang:** Hat ein Projekt nur datierte Dateien, wird wie bisher die neueste geladen. Beim ersten Speichern entsteht die feste Datei; danach werden die datierten Dateien desselben Projekts als `<Nr>_<JJJJ-MM-TT>_Altdatei.json` in die Sicherungen verschoben – kopieren, zurücklesen, Original nur löschen, wenn es noch genau so ist (Regeln wie beim Spektron-Umzug); eine leere Datei wird direkt vor dem Löschen noch einmal gelesen (ein älteres LabelKit könnte gerade schreiben). Altdateien werden nie aufgeräumt. Was nicht klappt, bleibt liegen und wird gemeldet; das nächste Speichern versucht es wieder. Datierte Dateien anderer Projektnummern, ohne Projektnummer und ältere Namensformen bleiben unberührt. Schreibt ein noch offenes älteres LabelKit danach wieder eine datierte Datei, die später gespeichert wurde als die feste, wird sie geladen und ein Hinweis erscheint; die bisherige feste Datei kommt beim Speichern mit Uhrzeit in die Sicherungen.
- JSON-Downloads (ohne Ordnerzugriff) behalten das Datum im Namen.
- **Status nach „Archiv“ oder „JSON laden“:** oben steht „Geladen (Archiv|Datei) – noch nicht im Projektordner“ statt „Gespeichert … · Archiv/geladen“, und beim Schließen kommt die Warnung, bis wirklich in den Projektordner gespeichert wurde (Befund 21).

**Für die anderen Apps:**
- ResultKit merkt sich die Quelldatei (`auftrag.quelle`) und bildet daraus seinen Fingerabdruck. Nach der Umstellung heißt die Datei anders – ResultKit zeigt deshalb **einmal „geändert“**; „Erneut übernehmen“ genügt, die Werte ändern sich nicht.
- Wer die neueste `…_Daten.json` nach Änderungsdatum sucht, findet ab dem ersten Speichern nur noch die feste Datei.
- Offen für die Projektzentrale (Master von spektron-ordner.js): Der Umzug sollte `_LabelKit_Sicherungen` mitnehmen, z. B. nur in der Umzugsliste (`umzugListe`). **Nicht** als `ordner('_LabelKit_Sicherungen')` in den Bereich `labelkit` aufnehmen: Dann zählt der Sicherungsordner für die Ortswahl, und ein Projekt mit Projektdatei in `_Spektron/LabelKit` und übrig gebliebenem Sicherungsordner in „Laboraufträge“ würde als „alt“ erkannt – LabelKit läge dann eine zweite feste Datei an. Bis dahin bleiben die Sicherungen beim Umzug in „Laboraufträge“ liegen (harmlos).

## 4.49.0 – 30. Oktober 2026

- **Feste Probennummern:** Eine Probennummer wird fest, sobald die Probe auf Etiketten (Drucken, „Alle Etiketten drucken“), im Etiketten-PDF oder in einer Laborübergabe erscheint (Excel, „Kopieren“, Übergabe drucken, „Alle EOL + Projektdatei speichern“) – je Probe, je nachdem, was zuerst passiert. Feste Nummern ändern sich nie mehr; bisher rückten nach Ergänzen, Löschen oder Verschieben alle späteren Nummern auf, auch nach dem Etikettendruck (FotoKit, PlanKit, ResultKit und BerichtKit hängen an dieser Nummer). Proben ohne feste Nummer werden wie bisher fortlaufend nummeriert; hinter festen Nummern geht es mit der nächsten freien weiter (neue Probe = höchste Nummer + 1). Feste Nummern zeigen ein 🔒.
- **Storno statt Löschen:** ✕ an einer Probe mit fester Nummer öffnet „Probe stornieren?“ (Grund optional, Kürzel aus „Ihr Kürzel“). Die Probe bleibt mit ihrer Nummer durchgestrichen und gesperrt in der Liste und fehlt auf Etiketten, in Excel-Übergabe, Kopie, gedruckter Übergabe, Auftragsübersicht, Abschluss-Prüfungen, Zählungen und Reiter-Zählern. „Storno aufheben“ holt sie zurück. Proben ohne feste Nummer werden weiter direkt gelöscht.
- „Neue Proben“ (Chlorid, Asbest, Sonstige), „PAK-Proben zurücksetzen …“ und „Projekt zurücksetzen“: feste Proben werden storniert statt gelöscht (die Rückfrage sagt es); „Vorlage laden“ ersetzt keine PAK-Proben mit fester Nummer. Vorbelegung, Sammeländerungen, „↑ von oben“, Fokus-Panel und geführte Eingabe lassen stornierte Proben aus.
- **Brücken:** Aktualisieren aus Bohrkern-Bogen, PN-98-Laborproben und Bohrkern bearbeiten – eine neu berechnete Probe übernimmt Platz, Nummer und Status der alten; fällt eine feste Probe weg, wird sie storniert („beim Aktualisieren weggefallen“). Kommt sie später zurück, wird dieses Storno aufgehoben (gleiche Nummer); von Hand storniert bleibt storniert. Bohrkern-Assistent, Bohrkern-Reiter und Bogen-Status zählen nur nicht stornierte Proben.
- Feste Proben lassen sich nicht mehr ziehen, Startnummer und Nummernklick sind gesperrt, sobald es feste Nummern gibt. Duplizieren, „→ Chlorid“ und Vorlagen übernehmen Nummer und Status nie. Beim Festlegen wird die Rückgängig-Historie geleert (ein älterer Stand würde die Nummern sonst wieder lösen).
- **Ältere Projektdateien** (ohne `nrSchutz`): Beim Öffnen aus dem Projektordner gelten die vorhandenen Proben als fest, wenn in „Laboraufträge“ schon eine `…Laborübergabe….xls` liegt oder der Ordner nicht lesbar ist. Beim JSON-Import und aus dem Archiv ohne geöffneten Projektordner: im Zweifel fest. Die Meldung sagt es; danach ist die Erfassung „nicht gespeichert“.

**Neue Datenfelder für die anderen Apps** (`…_Daten.json`, Listen `proben`, `chloridProben`, `asbestProben`, `sonstigeProben`):
- `nrFest: {am, anlass}` an jeder Probe mit fester Nummer – `am` ISO-Zeit, `anlass` = `Etiketten` · `Etiketten-PDF` · `Laborübergabe` · `Laborübergabe (Drucken)` · `Kopieren` · `Abschluss` · `Bestand` (ältere Datei) · `Storno aufgehoben`. `_nr` dieser Probe ändert sich nie mehr.
- `storniert: {am, kuerzel, grund}` – Probe ist storniert, behält `_nr` (die Nummer bleibt vergeben) und hat immer auch `nrFest`. **Stornierte Proben sind keine Proben mehr:** FotoKit, PlanKit, ResultKit und BerichtKit sollten sie wie gelöscht behandeln (nicht anbieten, nicht zählen), die Nummer aber nicht neu vergeben.
- Oben in der Datei `nrSchutz: 1` – Dateien ab 4.49.0; fehlt es, ist es eine ältere Datei (Nummern evtl. noch nicht fest).

## 4.48.1 – 30. Oktober 2026

- **Projektnummer mit Adresse:** Steht im Feld „Projektnummer“ zusätzlich die Adresse (ältere Projekte, z. B. „26.0512 Stegerwaldstraße Leverkusen“), wurde die Projektdatei beim Öffnen aus dem Projektordner, beim JSON-Import und aus dem Archiv als „fremdes Projekt“ blockiert, und „Speichern“ in den Projektordner meldete „Nicht gespeichert“. Verglichen wird jetzt nur die Projektnummer; eine andere Nummer blockiert weiter, Freitext ohne Nummer wie bisher. Gleiche Regel in ResultKit 1.12.1 und BerichtKit 1.4.1.

## 4.48.0 – 30. Oktober 2026

- **Probenehmer aus der Mitarbeiterliste:** In den Feldprotokollen (Probenehmer bzw. Messtechniker laut Bogen) und im PN-98-Probenprotokoll schlägt das Feld jetzt die Namen der aktiven Personen aus der Projektzentrale vor (`_Spektron-Mitarbeiter.json`). Freitext bleibt möglich (Fremdpersonen, mehrere Namen). Mit dem genauen Namen aus der Liste ordnet BerichtKit die Person sicher zu, statt zu raten.

## 4.47.0 – 30. Oktober 2026

- Spektron-Leiste: neuer Schritt „BerichtKit“ (Asbest-Untersuchungsbericht) zwischen PlanKit und BelegKit – Haken, sobald ein Bericht in „Mitteilungen“ liegt. Gemeinsames Modul spektron-ordner.js: neuer Bereich „BerichtKit“ (Angaben zum Bericht in „_Spektron/BerichtKit“).

## 4.46.0 – 29. Oktober 2026

- **Projektdatei:** Hat ein anderes LabelKit-Fenster oder ein anderer Rechner die …_Daten.json inzwischen geändert (oder wurde sie in dieser Sitzung nie von dort geladen), fragt LabelKit vor dem Speichern, statt still zu überschreiben. Abbrechen lässt die Datei unverändert, die Erfassung bleibt offen.
- **Übergaben (Excel, Auftragsübersicht, Schnittplan, RTF):** Gibt es die Datei schon (z. B. am selben Tag von Hand nachbearbeitet), fragt LabelKit einmal: ersetzen – oder die neue Fassung daneben als „… (2)“ speichern.
- **Projektwechsel:** Wird ein Projekt noch gelesen und inzwischen ein anderes geöffnet und bearbeitet, ersetzt das verspätete Laden die neuen Eingaben nicht mehr.
- Meldungen nennen den tatsächlichen Ort der Projektdatei („_Spektron/LabelKit“ oder „Laboraufträge“).

## 4.45.1 – 29. Oktober 2026

- Gemeinsames Modul spektron-ordner.js: Beim Umzug und bei der Ortswahl zählen in „Abrechnung“ nur noch die Dateien, die BelegKit selbst schreibt (Aufwand_<Kürzel>.json, _Abrechnung.json, <Nr>_Aufwand_<Datum>.json, _BelegKit_Sicherungen) – andere JSON dort bleiben liegen. Für LabelKit ändert sich nichts.

## 4.45.0 – 28. Oktober 2026

- **Spektron-Ordner ist da:** Neue Projekte (ab 26.0560) und per Projektzentrale umgezogene Projekte haben ihre Projektdatei (`…_Daten.json`) und das Ablage-Protokoll jetzt im Unterordner `_Spektron`. Noch nicht umgezogene Projekte werden weiter am bisherigen Ort gelesen und geschrieben (`spektron-ordner.js`, Umstellung aktiv). Excel-Übergaben, Protokolle und Scans bleiben, wo sie sind.

## 4.44.0 – 28. Oktober 2026

- **Vorbereitung „Spektron-Ordner“:** Die App-Daten eines Projekts ziehen später in den Unterordner `_Spektron`. LabelKit liest und schreibt die Projektdatei (`…_Daten.json`), liest die Projektdaten und schreibt das Ablage-Protokoll der Feldprotokolle jetzt über `spektron-ordner.js`. Excel-Übergaben, Protokolle und Scans bleiben in „Laboraufträge“ bzw. „Feldprotokolle“. Bis zum Umzug ändert sich nichts.

## 4.43.0 – 26. Oktober 2026

- **Probennummern bleiben beim Aktualisieren**: „Proben aktualisieren“ im Bohrkern-Bogen, erneutes „→ Laborproben anlegen“ im Reiter PN 98 und erneutes Übernehmen eines PN 98-Feldbogens setzten die ersetzten Proben bisher ans Ende – später angelegte Proben (z. B. Materialproben) rückten davor und bereits etikettierte Proben bekamen neue Nummern (Etikett und Laborbericht passten nicht mehr zusammen). Jetzt übernimmt eine neu berechnete Probe Platz und Nummer der alten mit derselben Probenbezeichnung (`bkId`) bzw. demselben Protokoll (`pn98Quelle`, Proben-Nr.); nur wirklich neue kommen ans Ende.
- **Rückgängig nur im geöffneten Projekt**: Beim Öffnen eines Projektordners und beim Laden einer Projektdatei wird der Rückgängig-Verlauf geleert. Bisher holte Strg+Z nach einem Projektwechsel die Proben des vorigen Projekts zurück, Strg+S schrieb sie dann in die Laboraufträge des neuen. Zusätzlich lehnt Strg+S das Speichern in den Laboraufträge-Ordner ab, wenn die Projektnummer der Daten nicht zum geöffneten Projektordner passt.
- **PN 98-Probenahmedatum**: „24.10.26“ (zweistellige Jahreszahl, wie auf dem Feldbogen) wird gelesen. Bisher wurde daraus beim Anlegen der Laborproben stillschweigend das heutige Datum; ein nicht lesbares Datum bleibt jetzt leer (gelbe Pflichtzelle).
- Probenahmedatum aus einer Projektdatei wird in Tabellen, Etiketten und Excel-Übergaben maskiert ausgegeben (kein HTML aus Dateiinhalt).
- Zeilenumbrüche in „Untersuchungsparameter“ (Sonstige, Asbest) werden in der kopierten Laborübergabe zu „, “ – bisher entstanden beim Einfügen ins Laborsystem zusätzliche Zeilen. Spaltenreihenfolge unverändert.
- **PN 98 – Schadendatum „nicht bekannt“**: Knopf neben dem Kalender trägt „nicht bekannt“ ein; so steht es auf den Protokollen.

## 4.42.0 – 26. Oktober 2026

- Spektron-Leiste mit fünftem Schritt **ResultKit** (zwischen FotoKit und PlanKit): Laborergebnisse des Projekts – was zur Laborübergabe zurück ist und was noch fehlt. Haken, sobald die Ergebnisse in ResultKit übernommen sind (`Laborergebnisse/_Ergebnisse.json`). Die Leiste ist in allen Apps gleich; an LabelKit selbst ändert sich nichts.

## 4.41.0 – 26. Oktober 2026

- Spektron-Leiste oben: rechts „💬 Rückmeldung“ (bei schmalem Fenster nur 💬, auf dem Handy im Projektmenü ▾). Öffnet das Rückmeldeformular in einem eigenen Fenster; Programm, Version und – bei geöffnetem Projekt – die Projektnummer sind schon eingetragen (nur die Nummer, kein Ort). Die Leiste ist in allen Apps gleich.

## 4.40.0 – 26. Oktober 2026

- Hilfe-Knöpfe ins Handbuch (AidKit), öffnen dasselbe Handbuch-Fenster direkt am Kapitel: oben „📘 Hilfe“ (LabelKit Schritt für Schritt); bei „Proben erfassen“ der PAK- und Chlorid-Wischproben „📘 Probenbezeichnung Wischproben“; bei den Sonstigen Proben und im Reiter Bohrkerne „📘 Probenbezeichnung Bohrkerne“ (im Reiter Bohrkerne zusätzlich „Schritt für Schritt“). Nur Links, an der Eingabe ändert sich nichts.

## 4.39.1 – 24. Oktober 2026

- Hilfetexte: Willkommen-Fenster und Chlorid-Reiter nennen die heutigen Knöpfe („→ Ausgewählte übertragen“, „→ Alle übertragen“) und beschreiben das Speichern wie es ist (Strg+S = Zwischenstand, „Alle EOL + Projektdatei speichern“ beim Abschluss).

## 4.39.0 – 24. Oktober 2026

- Pflichtangaben wie in Projektzentrale und FotoKit: leere Pflichtfelder je Probe sind gelb hervorgehoben – Projektnummer, Probenahmedatum, Raum/Ort (bei Bohrkernen die BK-Bezeichnung), bei „Sonstige Proben“ auch die Untersuchungsparameter (Labor und Abrechnung brauchen sie). Dieselben Felder wie die Prüfung „kritisch“ beim Abschluss. Ausgefüllt wieder normal; nichts wird blockiert.

## 4.38.1 – 24. Oktober 2026

- Leiste oben in allen Apps wieder identisch (FotoKit-Projektzuordnung und offenes Menü wie in FotoKit, aktuelle Projektdaten wie in LabelKit/PlanKit); Speicherkandidaten und Kopien von PlanKit zählen nicht als Plan.

## 4.38.0 – 24. Oktober 2026

- Bohrkerne: „Proben anlegen“ aus dem Wandblatt übernimmt Abstand zur linken Ecke (`bkEcke`), Höhe über OKFF (`bkOkff`), Wandlänge und -höhe (`bkWandL`, `bkWandH`, alle in m) und Geruch (`bkGeruch`) in die Probe – für die Wandansicht in PlanKit. Leere oder unlesbare Maße bleiben leer. Projektdatei nur ergänzt.

## 4.37.1 – 24. Oktober 2026

- Reiter „Probenprotokoll PN 98“ heißt kurz „PN 98“ (voller Name als Tooltip): Die Reiterleiste passt jetzt auch bei 1280 px Breite, „Probenerfassung abschließen“ wird nicht mehr abgeschnitten.
- Willkommen-Fenster: Schritt 1 „Projekt öffnen“ (über die Projektzentrale; ohne sie Projektnummer oben eintragen).

## 4.37.0 – 24. Oktober 2026

- **PN 98 → Laborproben**: Im Reiter „Probenprotokoll PN 98“ legt „→ Laborproben anlegen“ aus jedem Protokoll eine Probe unter „Sonstige Proben“ an (Etikett, Laborauftrag). Matrix und Untersuchungsparameter werden einmal für alle gewählt (nicht geraten; die letzte Wahl wird vorgeschlagen). Raum/Ort = Probenahmestelle, Beschreibung = Art der Probe · „PN 98 Nr. …“, damit Etikett, Laborauftrag und Protokoll zueinander passen. Datum = Probenahmedatum. Erneutes Anlegen ersetzt diese Proben (Verweis `pn98Quelle`) statt sie zu verdoppeln.
- **PN 98-Feldbogen → Protokolle**: Im übertragenen PN 98-Feldbogen übernimmt „Als PN 98-Protokolle übernehmen“ alle ausgefüllten Proben in den Reiter PN 98 (für das Word-Protokoll je Probe). Zuordnung: Proben-Nr., Uhrzeit, Entnahmestelle, Material, Mischprobe/Einzelprobe, Menge, Haufwerk, Farbe, Geruch, Konsistenz/Feuchte, Bemerkung und Foto-Nr.; aus Blatt 1 Schadstoffe, Witterung, Gerät, Gefäß/Transport, Lagerung. „unleserlich“ wird mitgeführt. Nicht auf dem Bogen und darum leer: Schadendatum, Witterungseinfluss, Hinweis an Untersuchungsstelle. Projektangaben (Schaden, Datum, Ort, Probenehmer, Grund, Labor) nur in leere Felder. Erneut ausführen ersetzt die Protokolle dieses Bogens.
- Bestehende Funktionen unverändert: direkte Eingabe im Reiter PN 98, Probenrechner, Word-Export, Feldbogen-Erfassung mit Prüfung und Scan-Ablage. Neue Felder in der Projektdatei nur ergänzend (`pn98Quelle`).
- Test: `tests/pn98-bruecke-browser.cjs`.

## 4.36.0 – 24. Oktober 2026

- Reiter **Textbausteine** entfernt (Funktion war nicht fertig entwickelt): Vorschau, Word-Export „Probenahmetexte“, Freigabe und Stile. Der Reiter „Probenerfassung abschließen“ passt wieder in die Leiste.
- **Alle EOL + Projektdatei speichern** (vorher „… inkl. Textbausteine …“): keine Textbaustein-Freigabe mehr vor dem Speichern, keine Datei `…_Probenahmetexte_….docx` mehr. Laborübergaben, Protokolle und Projektdatei werden unverändert gespeichert; die Prüfung kritischer Probleme bleibt.
- Projektdatei unverändert: Die vier früheren Angaben `pakPruefberichtNr`, `textblockLabor`, `textblockHeadings`, `textblockBrandTabelle` werden weiter gelesen (auch aus älteren Dateien) und beim Speichern unverändert zurückgeschrieben; ein neues Projekt startet leer. Geprüft: dieselbe Datei in 4.35.0 und 4.36.0 geladen und gespeichert ergibt denselben Inhalt (bis auf Zeitstempel und Version). Test: `tests/projektdatei-altwerte-browser.cjs`.
- Titel und Versionsknopf folgen jetzt `APP_VERSION` (zeigten seit 4.34.0 noch „v4.33.0“).

## 4.35.0 – 24. Oktober 2026

- Neuer Feldbogen **Bohrkerne (Wandblatt)** (Formular-ID …-BK-…) für systematische Bohrkerne aus Wänden, Böden und Decken, z. B. nach Heizölschäden. Blatt 1: Projekt, Untersuchung (Standard MKW C10–C40 und C10–C22), Tiefenstufen (bis drei, Standard 0–2 / 2–6 / 6–12 cm), Vorgabe Analyse/Rückstellung, Bohrung und Gefäß, Begehung mit Raumkürzeln und Wand A. Danach ein Wandblatt je Wand: Geschoss und Fläche zum Ankreuzen, Wandkennung, Raster 1–9 (Telefontastatur, von vorn gesehen), Tabelle mit vorgedruckten Endungen -1 … -9 und zwei freien Zeilen, je Kern Lage (Ecke, OKFF), Kernlänge, Material je Tiefe, Geruch und A/R je Tiefe.
- Probenbezeichnung nach AidKit: Wandkennung + Endung + Tiefe, z. B. `EG-WZ-B-7-T2`.
- Erfassung am Schreibtisch wie bei den anderen Bögen (Änderungsprotokoll, Prüfung, Scan-Ablage). Hinweise: Wandkennung unvollständig oder doppelt, Kernlänge fehlt, A/R unklar, Tiefenstufe länger als der Kern, Lage außerhalb der Wand, Raumkürzel nicht in der Liste.
- „Proben anlegen“ erzeugt aus dem übertragenen Bogen alle Segmente als Bohrkernproben im Reiter „Sonstige“: volle Bezeichnung, Tiefe (letztes Segment endet am Kernende), Material, Raum, Untersuchung bzw. „Rückstellung“. Erneutes Anlegen ersetzt die Proben dieses Bogens statt sie zu verdoppeln. Etikett, Beschreibung und Laborübergabe zeigen die volle Bezeichnung.
- Neuer Reiter **Bohrkerne**: Arbeitsplatz für alles rund um Bohrkerne – Wandblätter drucken, übertragene Bögen mit Status, Übersicht je Wand mit allen Kernen und Segmenten (A/R), Schnittpläne, Etiketten und Übergabe. Keine eigenen Daten: Proben bleiben unter „Sonstige Proben“, Bögen bei den Feldprotokollen. Hinweis, wenn ein Bogen nach dem Anlegen der Proben geändert wurde oder Proben noch fehlen.
- **Schnittplan** (je Kern, nach Eurofins-Vorlage): Segmente aus dem Wandblatt zeigen Tiefenstufe, Probe und Auftrag – „analysieren“ oder fett „nur sägen und aufbewahren“ –, dazu die Untersuchung. „Ungebrochene Rückstellung des halben Bohrkerns“ kommt aus dem Wandblatt (neue Frage auf Blatt 1); ohne Angabe bleibt sie leer statt „Nein“. Im Bogen: „Schnittpläne dieses Bogens“.
- Zurückgestellte Segmente heißen „Rückstellprobe – nicht analysieren“ (Untersuchungsparameter in der Laborübergabe), damit sie nicht mit dem halben Kern verwechselt werden.
- Tabellen in der Erfassung können eigene Spalten haben (bisher fest die Schimmel-Probentabelle).
- Raumkürzel und ID-Regeln lädt LabelKit aus AidKit (`../aidkit/konventionen.js`); ohne AidKit (offline) funktioniert alles, nur ohne diese Prüfungen.

## 4.34.0 – 24. Oktober 2026

- **Raum / Ort**: Die Vorschläge zeigen zuerst die Räume dieses Projekts (genau so geschrieben wie bei den bisherigen Proben), danach die zuletzt benutzten aus anderen Projekten. So heißt die Küche in allen Proben gleich – wichtig für das Raumbuch in PlanKit. Neue Räume lassen sich weiterhin frei eintippen.
- Gemerkt wird ein Raum erst beim Verlassen des Feldes; halb getippte Einträge wie „EG Kü“ landen nicht mehr in der Vorschlagsliste.

## 4.33.0 – 23. Oktober 2026

- Asbestproben: Die Spalten „Beaufschlagung“ und „Oberflächenart“ (aus der PAK-Wischprobe übernommen) sind ersetzt durch **Bauteil / Material**, **Bindung** (fest / schwach / unklar) und **Zustand** (intakt, brandbeaufschlagt, geplatzt / zerstört, Bruchstücke im Brandschutt). Alle drei sind Textfelder mit Vorschlägen; eigene Bauteile werden im Browser gemerkt. Gilt auch im Bearbeiten-Panel.
- Die Asbest-Matrix führt nur noch Materialien mit Nachweisgrenze nach VDI 3866-5, dazu Raumluft und „Sonstige“: Wischprobe, Material (mineralisch), Material (hoher org. Anteil), Bauschutt und Wasser entfallen (alte Werte bleiben in bestehenden Projekten sichtbar). „Wischprobe“ ist damit keine Asbest-Matrix mehr; neue Asbestproben starten ohne Matrix (Ampel rot, bis eine gewählt ist). Raumluft erhält „Asbestfasern REM/EDX · VDI 3492“, die neue Matrix „Kontaktprobe“ „Asbestfasern REM/EDX · VDI 3877-1“ als Untersuchungsparameter; Bindung und Zustand entfallen bei beiden.
- Etikett zeigt Raum und Bauteil, die Laborübergabe Raum, Bauteil und Bindung. Gespeichert wird weiter in z3/z4 (plus neues Feld `zustand`), daher übernimmt PlanKit die Beschreibung ohne Änderung. Ältere Projektdateien behalten ihre Werte, auch eine alte Matrix „Wischprobe“.
- Neuer Feldbogen **Materialprobe Asbest** (Formular-ID …-AM-…): Projekt, Anlass und Baujahr, Probenahme (Schutz, Entnahme, Verpackung, Versiegelung), je Probe Raum, Bauteil, Bindung, Zustand, „Gleiches Material auch in“ und Bemerkung. Blatt 1 mit zwei Proben, Folgeblätter mit je vier. Erfassung am Schreibtisch mit Scan-Ablage, Vier-Augen-Prüfung und Hinweisen (fehlende/doppelte Proben-Nr., fehlendes Bauteil oder Bindung).

## 4.32.0 – 23. Oktober 2026

- Projektordner „26.0123 Köln Nad“: Liegt im Archivordner die Mitarbeiterliste der Projektzentrale, steht der Ort ohne Kürzel – in der Kopfzeile und als Vorbelegung „Ort der Probenahme“ (PN 98) bei neuen Projekten. Bereits gespeicherte Angaben bleiben unverändert.
- „Ihr Kürzel“: Ist noch keines gespeichert und wurde in der Projektzentrale „Ich bin …“ gewählt, übernimmt LabelKit beim Öffnen eines Projekts das App-Kürzel aus der Mitarbeiterliste (Hinweis in der Meldung). Ein vorhandenes Kürzel wird nie überschrieben. Das Kürzelfeld bietet die Kürzel der Liste zur Auswahl an.

## 4.31.0 – 23. Oktober 2026

- Die Spektron-Leiste oben zeigt „Nr. Ort · zuständige Person“: Liegt im Archivordner die Mitarbeiterliste der Projektzentrale, wird das Kürzel am Ende des Projektordners erkannt und mit Namen angezeigt; eine in der Projektzentrale abweichend gewählte Person hat Vorrang.

## 4.30.10 – 20. Oktober 2026

- Projektzentrale und Spektron-Leiste übergeben Projekte jetzt über #projekt im Fragment. Sonderzeichen bleiben erhalten; alte ?projekt-Links funktionieren weiterhin und werden nach dem Laden bereinigt. Projektwechsel laden auch bereits geöffnete App-Fenster neu; eine Warnung vor ungesicherten Eingaben kann den Wechsel abbrechen.

## 4.30.9 – Oktober 2026

- „Schnelleingabe“ heißt in der Oberfläche konsistent „Geführte Eingabe“. Bestehende Felder, Strg+Umschalt+E sowie Weiter-/Zurück-/Beenden-Verhalten bleiben erhalten.
- Jede PAK-Karte bietet eine sichtbare, per Tastatur bedienbare Schaltfläche „Bearbeiten“ zum vorhandenen Panel; Klicks lösen keine zusätzliche Kartenaktion aus. Doppelklick bleibt möglich.
- Der PAK-Panelkopf zeigt dieselbe fortlaufende Nummer wie Karte/Tabelle sowie Raum/Ort und Matrix. Karten und Panel bleiben auch bei schmalen Fenstern nutzbar.
- Browserregressionen prüfen synthetische Proben, Tastatur, korrekte Auswahl nach Listen- und Nummerierungsänderungen, Daten-/Status-Erhalt beim Öffnen, gezielte Bearbeitung, JSON-Speichern/Laden und bestehendes Undo bei 1280/390 px. Datenformat und Speicher-/Bearbeitungslogik bleiben unverändert.

## 4.30.8 – Oktober 2026

- Zwischenstand und Abschluss verwenden eine gemeinsame Speichersperre. Veraltete Vorgänge nach Daten-, Projekt- oder Zielordnerwechseln bestätigen keinen aktuellen Speichererfolg; Regressionstests prüfen beide Startrichtungen und die tatsächlich geschriebenen Dateiinhalte.
- Gut sichtbares „Zwischenstand speichern“ in allen Reitern, über denselben Speicherweg wie Strg/⌘+S. Unvollständige Erfassungen werden ausschließlich als JSON-Projektdatei gespeichert.
- Ohne Ordnerzugriff verwendet Strg/⌘+S jetzt den bestehenden JSON-Download statt des Abschlusswegs; es entstehen keine Laborunterlagen. Abschlussprüfungen bleiben unverändert.
- Speicherstatus zeigt laufendes Speichern, Abbruch und Fehler. Änderungen während des Schreibens werden nicht als gespeichert gekennzeichnet; parallele Zwischenstand-Speicherungen werden verhindert. Datenformat, Ordnerstruktur, Nummerierung und Undo bleiben erhalten.

## 4.30.7 – Oktober 2026

- PAK-Vorbelegung: Hinzufügen neuer Proben, Ergänzen leerer Angaben und Ändern bestehender Angaben sind jetzt getrennte Aktionen. Hinzufügen überschreibt keine vorhandenen Angaben mehr.
- Vor Sammeländerungen zeigt eine Bestätigung die betroffenen PAK-Probennummern, Felder, neuen Werte und Überschreibungen. Abbrechen verändert keine Daten, Undo-Historie oder Speicherstatus; tatsächliche Änderungen bleiben in einem Schritt rückgängig machbar.
- Ungültige Anzahl, Datum und Fläche werden vor der Aktion abgefangen; wirkungslose Ergänzungen erzeugen keinen Undo-Eintrag und keinen geänderten Speicherstatus. Datenformat, andere Probenarten und gemeinsame Nummerierungsregel bleiben erhalten.

## 4.30.6 – Oktober 2026

- PAK-Erfassung: „Neue Proben“ heißt jetzt „PAK-Proben zurücksetzen …“ und steht getrennt von der Probenerfassung unter „Weitere Aktionen“. Ohne PAK-Proben ist die Aktion deaktiviert.
- Die Bestätigung nennt Anzahl und Projekt, erklärt den Verlust der PAK-Angaben und die bestehende Neunummerierung. „Abbrechen“ ist vorausgewählt; Abbrechen und Escape lassen alle Daten unverändert. Andere Probenarten und Projektangaben bleiben erhalten.

## 4.30.5 – Oktober 2026

- Behoben: Die Leiste oben zeigt jetzt das Objekt aus der Projektzentrale neben dem Projekt. Sie suchte es bisher an einer Stelle in „_Projekt.json“, an der die Projektzentrale es nicht ablegt.

## 4.30.4 – Oktober 2026

- Behoben: In Browsern ohne Ordnerzugriff (Safari) speicherte „💾 Speichern“ im Reiter „Ausgefüllte Bögen erfassen“ nichts, solange nur Feldprotokolle vorhanden waren („Keine Proben vorhanden“). Jetzt wird die Projektdatei heruntergeladen und lässt sich über „Laden“ wieder öffnen.
- „📎 Scan ablegen“ nennt in Safari den wahren Grund (Browser darf keine Ordner beschreiben) statt „Projekt öffnen“.
- Neue Erfassung: Wechselt man das Formular (Asbest, Schimmelpilze, PN 98), springt die laufende Nummer auf die erste freie dieses Formulars statt auf die des zuvor gewählten.

## 4.30.3 – Oktober 2026

- Behoben: Feldbögen drucken in Safari (Mac) nicht mehr mit einer Leerseite nach jedem Bogen. Die Bögen sind 296 mm statt 297 mm hoch (Safari rundet die druckbare Höhe knapp unter A4), und der Seitenumbruch steht nur noch zwischen den Bögen.
- Feldbögen: Die Auswahl des Formulars (Radio-Knöpfe) und „Leerformular ohne Projektdaten“ wirken nicht mehr überdimensioniert. Die Kästchen sind klein und stehen sauber neben ihrem Text, der Text erscheint nicht mehr in Großbuchstaben.

## 4.30.2 – Oktober 2026

- Die Leiste oben zeigt links den Namen der App-Suite „Spektron“ (die Büro-Apps Projektzentrale, LabelKit, FotoKit, PlanKit, BelegKit und SpesenKit). Sonst unverändert.

## 4.30.1 – Oktober 2026

- Behoben: Das Projektmenü der Leiste oben („Anderes Projekt“) schloss sich von selbst, wenn die Leiste sich im Hintergrund aktualisierte (alle 20 Sekunden und beim Zurückkehren ins Fenster).

## 4.30.0 – Oktober 2026

- Schalter „Liquid Glass“ und der Glas-Look entfernt, ebenso „Glas-Frost“ unter „Erscheinungsbild“, das Konfetti bei Erfolgsmeldungen und alle Töne (Klick-/Erfolgstöne, Ton-Schalter unten links). LabelKit erscheint immer im klassischen Design (bisher bei ausgeschaltetem Schalter); sonst unverändert.

## 4.29.0 – Oktober 2026

- Neue schmale Leiste oben, in allen vier Apps gleich: Projekt mit Wechsel zu den zuletzt geöffneten, die vier Arbeitsschritte (LabelKit, FotoKit, PlanKit, BelegKit) mit Haken bei erledigten Schritten, und ein Knopf „Weiter: …“ zum nächsten offenen Schritt – öffnet die App mit demselben Projekt. Ohne geöffnetes Projekt bietet die Leiste „Weiter mit <zuletzt geöffnetes Projekt>“ an. Die Leiste liest den Projektordner nur und schreibt nie hinein; ohne Ordnerrecht (oder in Safari) fehlen nur die Haken.

## 4.28.0 – Oktober 2026

- Projektdaten aus der Projektzentrale (`_Projekt.json`) werden im Schritt „Projektnummer“ angezeigt: Objekt, Auftraggeber, Schaden-Nr. Nur Anzeige, wird beim Zurückkehren in die App neu gelesen.
- Auf dem Auftragsschein (Bildschirm und RTF) steht zusätzlich das Objekt. Auftraggeber und Schaden-Nr. werden bewusst nicht auf den Laborauftrag gedruckt.

## 4.27.2 – Oktober 2026

- „Ihr Kürzel“ wird mit BelegKit geteilt: einmal eintragen, gilt in beiden Apps. Bisher eingetragene Kürzel werden übernommen.

## 4.27.1 – Oktober 2026

- Feldbögen leichter zu finden: Unterreiter heißen „① Bögen drucken (für vor Ort)“ und „② Ausgefüllte Bögen erfassen & Scans ablegen“; Hinweis mit Knopf oben im Reiter „Feldbögen“ und im PN 98-Reiter.

## 4.27.0 – Oktober 2026

- Neuer Feldbogen „Probenahme Feststoffe (PN 98)“ im Reiter „Feldbögen“ (bisher „Feldbögen Raumluft“): Probenahmeprotokoll zum Ausfüllen vor Ort, angelehnt an LAGA PN 98 Anhang C und bewusst kurz gehalten. Blatt 1: Projekt, Anlass und vermutete Schadstoffe, Labor, Vor-Ort-Bedingungen für alle Proben (Material, Lagerung, Witterung, Gerät, Gefäß, Transport, Lage der Probenahmestellen) und Probe 1; Folgeblätter mit je drei Proben. Unterschrift Probenehmer und Anwesende/Zeugen. Das Labor wird aus dem PN 98-Reiter vorgedruckt.
- Übertragung am Schreibtisch unter „Erfassen & Scans“ wie bei Asbest und Schimmel (Scan-Ablage mit SHA-256, Abschluss, Prüfung durch zweite Person, Änderungsprotokoll).
- Plausibilitätshinweise PN 98: fehlende oder doppelte Proben-Nr., Mischprobe aus weniger als 4 Einzelproben, „Einzelprobe“ mit mehreren Einzelproben, weniger Mischproben je Entnahmestelle als die PN 98-Staffelung des Probenrechners für die angegebene Menge, Übergabe vor dem Probenahmedatum. Hinweise ändern keine Werte.
- Absprung zum Feldbogen aus dem PN 98-Reiter und aus dem Probenrechner (mit der berechneten Zahl der Laborproben). Das bisherige PN 98-Protokoll am Bildschirm bleibt unverändert nutzbar.

## 4.26.0 – Oktober 2026

- Neuer Unterreiter „Erfassen & Scans“ im Reiter „Feldbögen Raumluft“: ausgefüllte Feldbögen am Schreibtisch übertragen, Eingabemaske in der Reihenfolge des Papierbogens, Scan daneben (JPEG/PNG direkt, PDF im eigenen Fenster).
- Scans werden in den Unterordner „Feldprotokolle“ des Projektordners kopiert: Dateiname aus Formular-ID und Datum (ERVV-tauglich), nie überschreibend, SHA-256-Prüfsumme der zurückgelesenen Kopie, fortlaufendes `_Ablage-Protokoll.txt`; Projektdaten werden danach gespeichert. „Ablage prüfen“ vergleicht die Prüfsummen erneut; falsche Scans werden als ungültig vermerkt statt gelöscht.
- Werte bleiben Text wie auf dem Bogen; leere Felder bleiben leer; Vermerk „unleserlich“ je Feld. Plausibilitätshinweise (Volumen gegen Volumenstrom × Dauer, Schließzeit vor Messbeginn, Luftfeuchte, Sammelhöhe, Versandtag) ändern keine Werte.
- „Erfassung abschließen“: danach wird jede Änderung mit altem und neuem Wert, Kürzel und Zeit protokolliert. „Übertragung geprüft“ durch eine zweite Person; eine spätere Änderung hebt die Prüfung auf. Messtechniker lt. Bogen und Erfasser werden getrennt geführt.
- Erfasste Feldprotokolle sind Teil der Projektdatei (`feldprotokolle` in `…_Daten.json`), inklusive Rückgängig.

## 4.25.0 – Oktober 2026

- Neuer Reiter „Feldbögen Raumluft“: druckfertige Feldprotokolle zum Ausfüllen von Hand für Raumluftmessungen auf Asbest/KMF (VDI 3492, TRGS 519) und auf Schimmelpilze (in Anlehnung an DIN ISO 16000-18/-19 und UBA-Schimmelleitfaden, Stand 2024).
- Blatt 1 mit Kopfdaten (beim Asbest zusätzlich Messpunkt 1), Folgeblätter mit je zwei Messpunkten; Anzahl der Messpunkte wählbar, Messpunkt-Nummern vorgedruckt.
- Projekt-Nr., Objekt, Auftraggeber und Ortstermin aus `_Projekt.json` des Projektordners (sonst aus den LabelKit-Angaben) in Schreibmaschinenschrift vorgedruckt; Formular-ID (z. B. `26.0142-AS-01`) und „Blatt x von n“ auf jedem Blatt; Leerformular möglich.
- Firmenlogo im Kopf und als Wasserzeichen; Druck mit den eingebetteten Schriften, ohne Nachladen.
- Automatische Tests auf GitHub bei jedem Pull Request (Node-Prüfungen sowie Browsertest der Feldbögen in Chromium und WebKit).

## 4.24.1 – Oktober 2026

- Sicherheit: Schriften (IBM Plex, DM Sans/Mono) in die Datei eingebettet statt von Google Fonts geladen – keine Übermittlung der IP-Adresse an Google, Druckbild auch offline gleich.
- Sicherheit: strenge Content Security Policy (`connect-src 'self'`) – kein fremder Code, keine Verbindungen zu anderen Servern.
- Die Etiketten-Druckfenster luden bisher IBM Plex, verwendeten aber „DM Sans“; der unnötige Abruf entfällt, das Druckbild bleibt unverändert.

## 4.24.0 – Oktober 2026

- Projektordner: Öffnen aus der Projektzentrale (`?projekt=<Ordnername>`) oder über „📁 Projekt“.
- Im Projekt ersetzt „Laboraufträge“ jeden Ordnerdialog (Speichern, Strg+S, Laborübergaben, Protokolle, Textbausteine).
- Neueste `…_Daten.json` aus „Laboraufträge“ wird beim Öffnen geladen; Projektnummer und Schadenort aus dem Ordnernamen.
- Kopfzeile: Projektkennung und „← Projektzentrale“ statt des alten Dashboard-Links.

## In Vorbereitung

- `index.html` als zentrale Startdatei für das Repository eingeführt.
- Sammel-Export öffnet die Ordnerauswahl vor der Dateierstellung.
- Textbaustein-Freigabe setzt den Export direkt im Klick-Ablauf fort.
- Fehler bei Ordnerauswahl oder Speichern starten keine automatischen Downloads.
- Browser ohne Ordnerauswahl bieten Downloads erst nach Bestätigung an.
- Browserhinweis mit Empfehlung für Chrome oder Edge hinzugefügt.
- Kopierbare App-Adresse und Edge-Link für Webadressen unter Windows ergänzt.
- Unvollständiges React-Erscheinungsbild-Panel durch native Browser-Steuerelemente ersetzt; Akzentfarbe, Dichte und Glas-Frost bleiben einstellbar.
- Automatische Prüfungen für Sammel-Export und Browserhinweis ergänzt.

## Ausgangsversion

LabelKit 4.23.5, bereitgestellt als einzelne HTML-Datei.
