# LabelKit

Deutschsprachige Browser-App für Probenerfassung, Etiketten und Laborübergaben – Schritt ① der Büro-App-Suite **Spektron** (Projektzentrale, LabelKit, FotoKit, PlanKit, BelegKit, SpesenKit; Übersicht im [README der Projektzentrale](https://github.com/kaspersebastian83-dot/Projektzentrale#readme)).

**App öffnen:** https://kaspersebastian83-dot.github.io/labelkit/ · aktuelle Version **5.21.0** (Änderungen in `CHANGELOG.md`)

## Neu in 5.19.0 · 24.12.2026 – Asbest: Aufkleber am Beutel, Nummern vom Ortstermin

- **„Leere Etiketten …“** bei den Asbestproben druckt Aufkleber wie A1 bis A40 zum Mitnehmen, auf den Bogen A4 (ab dem angezeigten Startfeld) oder als PDF für die Rolle 50×30. Darauf stehen Projekt, Nummer, „Asbestverdacht“ und Platz für das Datum. Es entstehen dabei keine Proben.
- **„Aus AsbestKit …“** übernimmt die Nummern von den Beuteln unverändert (AsbestKit ab 1.29.0). Sie sind sofort fest. Vor Ort beklebte Etiketten gelten als gedruckt; nicht bestätigte druckt „Nur neue“ mit.
- Gehört eine Nummer im Projekt schon zu einer anderen Probe mit fester Nummer, nennt LabelKit sie und übernimmt nichts. Projekte mit festen Asbest-Nummern der Reihe P können keine A-Aufkleber übernehmen.

## Neu in 5.18.1 · 21.12.2026 – Bogen A4: Etiketten beginnen am angezeigten Feld

- **„Beginnen bei Feld“** zeigt nach jedem Druck sofort das Feld, an dem der nächste Druck beginnt. Bisher blieb dort oft das alte Feld stehen (vor allem beim erneuten Druck über „Alle Etiketten drucken“ neben „Weiter zum Laborauftrag“), und der nächste Druck begann an einer anderen Stelle als angezeigt.
- Das Startfeld rückt schon beim Öffnen des Druckfensters weiter. Wurde nicht gedruckt (abgebrochen, Fehldruck), stellt **„Nicht gedruckt? Wieder ab Feld …“** es zurück.
- Druckt ein zweites LabelKit-Fenster oder ändert dort das Feld, zieht die Anzeige mit.

## Neu in 5.18.0 · 16.12.2026 – Asbest: Laborproben per Häkchen zusammenstellen

- Bei den Asbestproben gibt es **„Laborproben zusammenstellen“**: Jede Zeile der Tabelle bekommt ein Häkchen. Proben ankreuzen, **„→ Laborprobe“** antippen. Am Ende der Tabelle steht dann die Probe „Mischprobe aus Proben …“ (ohne Etikett, wird untersucht). Die angekreuzten Proben behalten ihr Etikett und werden zurückgestellt; in ihrer Zeile steht „→ 13“.
- Ändern geht genauso: Proben ankreuzen und **„zu Mischprobe …“** oder **„wieder einzeln“** wählen. Unter der Leiste stehen die vorhandenen Laborproben mit **„auflösen“**. Nur gleiche Matrix; bei mehr als 5 Einzelproben kommt ein Hinweis.
- LabelKit bildet keine Mischprobe von selbst. **„+ Mischprobe“** entfällt, die Häkchen ersetzen es.
- Bei Proben aus AsbestKit ziehen Feldprotokoll und Word-Protokoll nach. Die Laborprobe bleibt auch bei einer erneuten Übernahme der Datei, wie sie ist.

## Neu in 5.17.0 · 16.12.2026 – Aus AsbestKit: keine Mischproben mehr von selbst

- **„Aus AsbestKit übernehmen“** legt nur noch an, was in AsbestKit angelegt ist: jede dort gezählte Probe als eine Probe für sich (Etikett, wird untersucht). Eine Mischprobe gibt es nur noch für eine **Laborprobe, die in AsbestKit zusammengestellt wurde**. Bisher kam je Einheit von selbst eine „Mischprobe aus Proben …“ dazu.
- Eine Einheit, bei der in AsbestKit nichts gezählt wurde, steht für eine Probe (bisher die Planzahl). Der Dialog nennt diese Einheiten.
- Schon übernommene Projekte: Dieselbe Datei noch einmal übernehmen räumt die Mischproben weg, solange ihre Nummern noch nicht fest sind. Mit festen Nummern bleibt alles, wie es ist.

## Neu in 5.16.0 · 16.12.2026 – Laborproben von Hand aus AsbestKit

- In AsbestKit lassen sich Einheiten ankreuzen und zu einer Laborprobe zusammenfassen. **„Aus AsbestKit übernehmen“** legt deren Einzelproben an ihrer Stelle an und die Probe „Mischprobe aus Proben …“ je Laborprobe am Ende der Tabelle. (Einheiten ohne Laborprobe: seit 5.17.0 jede Probe für sich.)

## Neu in 5.15.0 · 15.12.2026 – Matrix aus AsbestKit übernehmen

- AsbestKit wählt die Matrix jetzt schon vor Ort. **„Aus AsbestKit übernehmen“** setzt sie direkt, darunter steht „aus AsbestKit“. Nur Einheiten ohne Matrix bekommen wie bisher einen Vorschlag zum Prüfen.

## Neu in 5.14.0 · 15.12.2026 – Mehrere Stornierungen auf einmal aufheben

- Versehentlich „Ganzes Projekt zurücksetzen“ oder „Alle … löschen“ in einem Projekt mit festen Nummern? Dann sind alle Proben storniert. **„Mehr …“ › „Stornierungen aufheben …“** (oder **„Mehrere aufheben …“** an einer stornierten Zeile) zeigt alle stornierten Proben aller Probenarten, nach Vorgang gruppiert. Vorgewählt ist der letzte Vorgang; ein Klick holt alle gewählten zurück, mit ihren bisherigen Nummern. Strg+Z macht es in einem Schritt rückgängig.

## Neu in 5.10.0 · 10.12.2026 – Nur neue Etiketten drucken

- LabelKit merkt sich je Probe, ob ihr Etikett schon gedruckt ist (Druckfenster, „Als PDF“, Etiketten-PDF oder -Datei der Rolle). Sobald es gedruckte gibt, steht in Schritt ② **„Welche Etiketten? Nur neue (n) · Alle (m)“**. Vorgewählt sind die neuen; Vorschau, „Nur diese drucken“, „Als PDF“ und der große Knopf („Neue Etiketten drucken“) nehmen nur sie. Nach einem Nachtrag muss man also nicht mehr alle Seiten drucken und im Druckdialog keine Seiten mehr auswählen (das ging z. B. über den Terminalserver nicht). **„Alle“** druckt wie bisher alles, etwa zum Nachdrucken.
- **Bogen A4: „Beginnen bei Feld …“** – ein kleiner Bogen mit 12 Feldern (2 Spalten, 6 Zeilen) zum Anklicken. LabelKit schlägt das Feld nach dem letzten Bogen-Druck an diesem PC vor; die Felder davor bleiben leer, sodass ein angebrochener Bogen weiter benutzt wird. „Neuer Bogen“ beginnt oben links. Mit Feld 1 ist der Druck byte-gleich wie bisher.
- Gemerkt wird in der festen Nummer (`nrFest.etikett`, nur wenn die Nummer vorher anders fest wurde, z. B. beim Kopieren für Eurofins). Projekte von vorher: gedruckt ist, wessen Nummer beim Etikettendruck fest wurde. Kopien einer Probe sind neu.

## Neu in 5.9.0 · 08.12.2026 – Aus AsbestKit übernehmen

- In AsbestKit (Reiter „Vor Ort“, am Handy) entsteht das Probenahmeprotokoll: Protokollkopf wie der Feldbogen „Materialprobe Asbest“, je Asbest-Einheit Raum, Bindung, Zustand, Foto-Nr. und Bemerkung, Probenzahl nach GVSS-Standardumfang. **„Probenahme an LabelKit“** teilt bzw. speichert die Datei `<Nr>_AsbestKit_Probenahme.json`.
- In LabelKit bei den Asbestproben **„Aus AsbestKit …“**: Datei wählen, je Einheit die Matrix bestätigen (Vorschlag aus dem Bauteil), „Übernehmen“. Angelegt werden **je Mischprobe ihre Einzelproben** (Etikett, „Rückstellung – einzeln nur bei positivem Befund“) **und eine Probe „Mischprobe aus Proben …“** (ohne Etikett, mit dem Asbest-Parameter; bis zu 5 Einzelproben derselben Einheit) sowie ein **Feldprotokoll „Materialprobe Asbest“** (ohne Scan, unter „Feldbögen“, eine Zeile je Mischprobe). Von Hand: Einzelproben anlegen, dann „+ Mischprobe“. Gehört die Datei zu einem anderen Projekt als dem geöffneten, wird nichts übernommen.
- Dieselbe Datei noch einmal übernehmen: Proben ohne feste Nummer werden an ihrer Stelle aktualisiert, Proben mit Etikett bleiben unverändert, wirklich neue kommen ans Ende; was nicht mehr in der Datei steht, wird entfernt bzw. – sobald im Projekt Nummern fest sind – storniert.
- **„Laborauftrag speichern“** legt zusätzlich das Word-Protokoll `<Nr>_Probenahmeprotokoll_Asbest_<Formular-ID>_<Datum>.rtf` in „Laboraufträge“ (Kopf, Probentabelle mit LabelKit-Nummern, Unterschriftszeile).
- LabelKit schreibt die AsbestKit-Datei nie. Haufwerke nach PN 98 aus AsbestKit kommen in einem späteren Schritt.

## Neu in 5.8.0 · 07.12.2026 – Rolle vom Handy: Etiketten-PDF 50 × 30 mm

- **Am Handy** (Touch ohne Maus) machen bei „Rolle 50×30“ die Knöpfe „Alle Etiketten drucken“, „Nur diese drucken“ und „Als PDF“ eine **PDF, die LabelKit selbst baut**: je Etikett eine Seite von genau 50 × 30 mm, das Etikett als Bild in 406 dpi (doppelt so fein wie der M110). Der Druckdialog des Handys kennt kein Papier 50 × 30 mm – darüber käme die PDF in A4 und das Etikett in der Phomemo-App winzig an. Im Dialog: **„Teilen …“** (an die Phomemo-App „Print Master“) und **„PDF speichern“**. Die Probennummern werden fest wie bei „Als PDF“ (Anlass „Etiketten-PDF“), Schritt ② gilt als gedruckt.
- In Schritt ② steht am Handy **„Etiketten-PDF teilen …“** statt „Etiketten-Datei speichern (für den Laptop)“. **Am Laptop** gibt es zusätzlich „Etiketten-PDF 50×30 speichern“; „Drucken“ und „Als PDF“ sind dort unverändert.
- Der Weg Handy → Print Master → M110 ist **noch nicht am echten Drucker erprobt**. Rückfall jederzeit: „Bogen A4“.
- Willkommensfenster am Handy: „Los geht's“ ragt nicht mehr über den Rand.
- Am Handy kommt beim Start nicht mehr das Fenster „Dieser Browser unterstützt keine Ordnerauswahl … in Chrome oder Edge öffnen“ (Handys haben nie eine Ordnerauswahl; am PC unverändert).

## Behoben in 5.7.3 · 03.12.2026 – Fehlersuche Dezember (Lauf 1)

- **Brandgeruch-Datum = Prüfdatum:** Im Reiter Brandgeruch heißt das Feld **„Prüfdatum (Brandgeruch)“** mit dem Hinweis „Tag der Geruchsprüfung – steht so im Bericht“. LabelKit trägt dort nicht mehr von selbst den Ortstermin ein – weder bei der ersten Probe noch über „Ortstermin/heute in leere Datumsfelder“ (für die anderen Probenarten bleibt das, wie es ist); „Heute“ bleibt. Die Tabelle (RTF) schreibt „Prüfung am …“ statt „Probenahme …“. Fehlt das Datum, nennt die Projektprüfung in Schritt ③ gelb „Prüfdatum Brandgeruch fehlt“ (keine Sperre). Feldname `brandgeruchDatum`, Format und vorhandene Daten bleiben unverändert.
- **Zwei Fenster am selben Projekt:** Fragt LabelKit beim Speichern „… wurde inzwischen geändert“, steht jetzt dabei, welche Proben beim Überschreiben verloren gingen („Im anderen Fenster gespeichert und hier nicht vorhanden: P8 (EG Flur, Wand · PAK · Etiketten gedruckt)“). Hat eine davon eine feste Nummer, rät LabelKit „Lieber abbrechen und das Projekt neu öffnen.“ und „Abbrechen“ ist vorgewählt. Geht nichts verloren, bleibt die Frage wie bisher. Nichts wird gesperrt oder zusammengeführt, die Sicherung des dortigen Stands bleibt.
- **Asbest ohne Matrix:** Vor „Kopieren (für Eurofins)“, „Excel“, „Drucken“ und „Laborauftrag speichern“ fragt LabelKit einmal „Probe 5 hat keine Matrix – Eurofins bekommt keinen Untersuchungsparameter. Trotzdem?“. Abbrechen ändert nichts (nichts kopiert, keine Nummer fest). Gelb bleibt sonst gelb.
- **Brandgeruch-Protokoll ohne Knopf „Anlage für den Bericht erstellen →“:** BerichtKit hängt diese Anlage seit 1.25.0 nicht mehr an; die Tabelle steht im Gutachten bei den Ergebnissen in Abschnitt 5 (z. B. 5.6) und kommt aus der gespeicherten Projektdatei. Die Zeile im Brandgeruch-Protokoll sagt genau das („Dafür nur speichern.“); „Nur Tabelle (RTF)“ bleibt.
- **Handy (390 px):** Die gelbe Zeile „Ungespeicherte Eingaben vom …“ zeigt ihre Knöpfe unter dem Text; die Seite scrollt nicht mehr seitlich. Ab Tablet-Breite unverändert.

## Geändert in 5.7.2 · 03.12.2026 – Druckhinweise für die Rolle

Die Hinweise für die Rolle (Dialog „Druckeinstellungen“, Streifen der Etiketten-Datei und der „Als PDF“-Seite, Hinweis neben der Überschrift in Schritt ②, Testetiketten) nennen jetzt nur, was am echten Phomemo M110 funktioniert hat: die Seite als PDF speichern, die PDF drucken mit Papierformat **„50 x 30mm“** · Layout **Querformat** · Skalierung **„An Druckbereich anpassen“** · Seiten pro Blatt **1** – und vorher auf die Vorschau schauen (eine breite Seite je Etikett). Direkt aus LabelKit drucken ist noch nicht erprobt. Neu: ein einzelnes **Prüf-Etikett** unter `docs/rolle-testetiketten/Pruefetikett_Rolle_50x30.html` für einen neuen PC oder Drucker. Das Etikett selbst, die Druckwege und der Bogen A4 sind unverändert.

## Behoben in 5.7.1 · 02.12.2026 – Probenahmedatum und mehrere Ortstermine

Hat ein Projekt mehrere Ortstermine, meldete Schritt ① gelb **„Probenahmedatum passt zu keinem Ortstermin“** auch für Proben mit passendem Datum, wenn die Projektdatei es als TT.MM.JJJJ trägt (ältere Dateien, Übungsvorlage bis Projektzentrale 1.62). Der Vergleich wandelt das Datum jetzt vorher in JJJJ-MM-TT um (`probenDatumIso`); unlesbare oder wirklich abweichende Daten bleiben gelb. Dieselbe Regel gilt für „Schon beim Labor – im Eurofins-Portal steht der alte Text“ und die Prüfung auf doppelte Proben. Die Projektdatei wird nicht umgeschrieben; mit einem Ortstermin ändert sich nichts. Spektron-Tour „Zweiter Ortstermin“, Fehler 4b.

## Neu in 5.6.0 · 29.11.2026 – Aus LagerKit übernehmen

Gibt LagerKit (0.3.0) eine Rückstellprobe ganz oder einen Teil ans Labor, zeigt LabelKit in Schritt ① „Rückstellprobe aus dem Lager soll ans Labor … – übernehmen …“ (aus LagerKit direkt mit `#projekt=…&lager=<id>`). Der Dialog legt mit der gewählten Probenart eine ganz normale neue Probe an – Texte und das **ursprüngliche Probenahmedatum** aus LagerKit vorbelegt, dazu nur `ausLager: { id, probe, projekt }`; nichts aus LagerKit in die Notiz (Eurofins-Spalte) – außer bei Sonstige „Untersuchen auf …“ als änderbarer Vorschlag für den Untersuchungsparameter (L5). Danach Etiketten, Nachauftrag und Laborauftrag wie gewohnt. LabelKit liest `<Projekt>/_Spektron/LagerKit/<Nr>_Lager.json` nur (Format, Fassung 1/2, eigene Projektnummer) und schreibt sie nie. Ein Projekt ohne Übernahme bleibt wie bisher (auch die Projektdatei). Plan: `claude/lagerkit-0.3.0-plan.md`.

## Neu in 5.5.0 · 27.11.2026 – Nachauftrag

Kommt nach einem Laborauftrag eine zweite Probenrunde dazu, gehen nur die **neuen Proben** ans Labor: LabelKit fragt einmal, welche Proben schon beim Labor sind (Vorschlag aus den Laborübergaben), zeigt in Schritt ② und ③ vorgewählt „Nachauftrag: nur die neuen“ („alle Proben“ mit Rückfrage) und merkt sich an jeder Probe, mit welchem Auftrag sie hinausging (`auftrag: "a2"`, Liste `weitereAuftraege`, `auftragZaehler`, `auftrag1` – erst ab dem zweiten Auftrag). Laborübergaben ab dem zweiten Auftrag heißen `…_22.8.2026_Auftrag-2_Laborübergabe.xls`. Neue Proben bekommen bei mehreren Ortsterminen das Datum des neuesten; eine Projektdatei einer neueren Fassung wird nur angezeigt. Ein Projekt mit einem Laborauftrag bleibt wie bisher.

## Neu in 5.7.0 · 02.12.2026 – Etiketten auf der Rolle (Phomemo M110, 50 × 30 mm)

In Schritt ② steht oben **„Drucken auf: Bogen A4 (12 Etiketten) / Rolle 50×30 (M110)“**. Vorbelegt ist der Bogen; die Wahl merkt sich der Browser je PC (nicht in der Projektdatei). Bei „Rolle“ folgen „Alle Etiketten drucken“, „Nur diese drucken“ und „Als PDF“ der Wahl: jedes Etikett auf einer eigenen Seite 50 × 30 mm, rein schwarz auf weiß. Auf dem Etikett stehen Projektnummer und Projektname (Ordnername ohne Kürzel), „Probe n“ groß – genau wie die Spalte „Probenreferenz“ der Laborübergabe –, Probenart und Probenahmedatum, die Wischfläche (bei Bohrmehl die Tiefe) und die Firmenzeile; die Beschreibung der Probe steht nur in der Laborübergabe. **„Etiketten-Datei speichern (für den Laptop)“** schreibt eine einzelne HTML-Datei mit allen gewählten Etiketten an einen frei wählbaren Ort (z. B. OneDrive) – sie druckt am Laptop ohne LabelKit, ohne Netz und ohne Skript. Drucken und Speichern der Datei machen die Nummern fest wie beim Bogen. Mit „Bogen A4“ ist der Druck byte-gleich wie in 5.6.4.

## Neu in 5.4.0 · 26.11.2026 – Brandgeruch: Weg zur Anlage für den Bericht

Im Laborauftrag (Schritt ③) › Brandgeruch-Protokoll führt **„Anlage für den Bericht erstellen →“** zur Projektzentrale beim Projekt. Sie erstellt aus der gespeicherten Projektdatei die Word-Anlage „Sensorische Prüfung auf Brandgeruch“ in „Mitteilungen“, die BerichtKit an den Bericht hängt. Gesperrt, solange die Ergebnisse verdeckt (Blind-Modus) oder Änderungen nicht gespeichert sind; ohne Projektordner steht dort nur ein Satz. **„Nur Tabelle (RTF)“** (früher „Als Word (RTF)“) bleibt als Nebenknopf: Speicherdialog startet in „Laboraufträge“, Inhalt und Dateiname wie bisher.

## Neu in 5.0.0 · 01.11.2026 – einfache Oberfläche

Drei Schritte statt neun Reiter: **① Proben erfassen** (Probenart als Kachel, darunter eine Tabelle) → **② Etiketten drucken** → **③ Laborauftrag abschließen** („Laborauftrag speichern“ legt wie bisher alle Laborübergaben und Protokolle in „Laboraufträge“, die Projektdatei in „_Spektron/LabelKit“). Oben das Kopfband wie in allen Spektron-Apps, unten links „Mehr …“ für Seltenes (Vorbelegung, Geführte Eingabe, Vorlagen, Laden, Archiv, Druckeinstellungen, Handbuch). Daten und Exporte sind unverändert.

## Neu in 4.37.0 · 24.10.2026

PN 98 einmal erfassen statt dreimal: Im Reiter PN 98 legt **„→ Laborproben anlegen“** aus den Protokollen die Proben für Etikett und Laborauftrag an (Matrix und Untersuchung einmal wählen). Ein ausgefüllter **PN 98-Feldbogen** wird mit „Als PN 98-Protokolle übernehmen“ zu Protokollen im Reiter PN 98 – das Word-Protokoll entsteht ohne Abtippen.

## Neu in 4.36.0 · 24.10.2026

Reiter **Textbausteine** entfernt (nie fertig entwickelt). „Alle EOL + Projektdatei speichern“ fragt keine Textbaustein-Freigabe mehr ab und legt keine Datei „…_Probenahmetexte_….docx“ mehr an; sonst speichert es dieselben Dateien wie bisher. Die vier früheren Angaben (Prüfberichtsnummer, Labor, zwei Häkchen) bleiben in der Projektdatei erhalten und werden unverändert zurückgeschrieben. Titel und Versionsknopf zeigen die Version jetzt automatisch.

## Neu in 4.35.0 · 24.10.2026

- **Wandblatt Bohrkerne** (Reiter „Feldbögen“): Blatt 1 mit Untersuchung, Tiefenstufen und Begehung, danach ein Blatt je Wand. Vor Ort ergibt sich die Probenbezeichnung von selbst: Wandkennung + vorgedruckte Endung + Tiefe, z. B. `EG-WZ-B-7-T2` (Regeln: AidKit). Am Schreibtisch übertragen, dann „Proben anlegen“ – alle Segmente stehen im Reiter „Sonstige“, mit Bezeichnung auf Etikett und Laborübergabe. Neuer Reiter **Bohrkerne** führt Wandblätter, Übertragung, Übersicht je Wand, Schnittpläne (je Kern, mit „analysieren“ / „nur sägen und aufbewahren“), Etiketten und Übergabe zusammen.

## Neu in 4.34.0 · 24.10.2026

„Raum / Ort“ schlägt zuerst die Räume des Projekts vor, in der Schreibweise der bisherigen Proben – damit gleiche Räume gleich heißen (Raumbuch in PlanKit). Gemerkt wird ein Raum erst beim Verlassen des Feldes.

## Neu in 4.33.0 · 23.10.2026

Asbestproben sind jetzt auf Materialproben nach Brand zugeschnitten: Bauteil / Material, Bindung und Zustand (mit Vorschlägen) statt der PAK-Spalten, keine Asbest-Wischprobe mehr, Raumluft mit VDI 3492. Neuer Feldbogen „Materialprobe Asbest“ zum Ausfüllen vor Ort mit derselben Erfassung und Scan-Ablage wie die anderen Bögen.

## Funktionen

- PAK- und Chlorid-Wischproben, Asbestproben und sonstige Proben erfassen
- Etiketten und Laborübergaben erstellen
- Brandgeruch-Bewertungen erfassen
- PN-98-Probenahmeprotokolle erstellen
- Feldbögen für Raumluftmessungen (Asbest/KMF, Schimmelpilze), Materialproben Asbest und Probenahmen nach PN 98 zum Ausdrucken und Ausfüllen von Hand, mit Projektdaten vorgedruckt (ab 4.25)
- Ausgefüllte Feldbögen am Schreibtisch erfassen, Scans mit Prüfsumme im Projektordner unter „Feldprotokolle“ ablegen, Prüfung der Übertragung durch eine zweite Person und Änderungsprotokoll (ab 4.26)
- Feldbogen Probenahme Feststoffe nach LAGA PN 98 zum Ausfüllen vor Ort, mit derselben Erfassung und Scan-Ablage (ab 4.27)
- Projektdaten als JSON speichern und wieder importieren
- Gemeinsamer Export der Laborübergaben und der Projektdatei
- Projektdaten aus der Projektzentrale (`_Projekt.json`: Objekt, Auftraggeber, Schaden-Nr.) im Schritt „Projektnummer“ anzeigen; das Objekt steht auch auf dem Auftragsschein (ab 4.28)
- „Ihr Kürzel“ gemeinsam mit BelegKit: einmal eintragen, gilt in beiden Apps (ab 4.27.2)
- Schmale Leiste oben wie in FotoKit, ResultKit, PlanKit und BelegKit: Projekt mit Wechsel zu den zuletzt geöffneten, die fünf Arbeitsschritte (ResultKit ab 4.42) mit Haken und „Weiter: …“ zum nächsten offenen Schritt (ab 4.29)
- Immer im klassischen Design – ohne „Liquid Glass“, Konfetti und Töne (ab 4.30)

## Starten

Im Büro die Adresse oben in Microsoft Edge oder Google Chrome öffnen – am einfachsten aus der Projektzentrale über „Proben erfassen → LabelKit“. Es ist keine Installation und kein eigener Server erforderlich.

Alternativ läuft die App auch als einzelne Datei: Repository herunterladen und `index.html` in Edge oder Chrome öffnen. Für die Ordnerauswahl wird ein unterstützter Browser benötigt; bei einer Bereitstellung als Website HTTPS verwenden.

## Projektordner (ab 4.24)

In der **Projektzentrale** ein Projekt wählen und **„Proben erfassen → LabelKit“** klicken – oder in LabelKit unter **„Mehr …“ › „Projektordner öffnen …“** den Projektordner (z. B. `26.0123 Köln`) wählen. Danach:

- Jeder Ordnerdialog entfällt: Speichern (auch Strg+S), Laborübergaben und Protokolle landen direkt im Unterordner **„Laboraufträge“** des Projekts.
- Die Projektdatei `<Nr>_Daten.json` (ab 4.50.0 ohne Datum, siehe unten) wird beim Öffnen automatisch geladen – liegt keine feste Datei da, wie bisher die neueste `…_Daten.json`.
- Projektnummer (z. B. `26.0123`) und Schadenort kommen aus dem Ordnernamen; die Kennung steht oben in der Kopfzeile.
- Der Archivordner wird aus dem gemeinsamen Browser-Speicher der Projektzentrale übernommen (IndexedDB `mosaik-suite`, Schlüssel `archiv`). Nach einem Browserneustart genügt „Zugriff erlauben und öffnen“.
- Zur Projektübersicht: „⌂ Projektzentrale“ in der Spektron-Leiste (eigenes Fenster).

## PAK-Proben vorbelegen (ab 4.30.7)

- **Neue Proben hinzufügen** legt ausschließlich die angegebene Anzahl neuer PAK-Wischproben mit Projektnummer, Datum und Fläche aus der Vorbelegung an. Bestehende Angaben werden nicht verändert. Ohne Fläche gilt für neue Wischproben wie bisher 600 cm².
- **Leere Angaben ergänzen** ergänzt nur fehlende Projektnummern, Datumsangaben und Flächen vorhandener PAK-Proben (Fläche nur bei Wischproben). Es entstehen keine neuen Proben.
- **Bestehende Angaben ändern …** zeigt zuerst je Feld die betroffenen PAK-Probennummern, den neuen Wert und die Anzahl der Überschreibungen. Leere Angaben bleiben dabei leer. Erst **Genannte Angaben jetzt ändern** führt die Sammeländerung aus. Häkchen in der Probenliste schränken diese Aktion nicht ein.

Leere Vorbelegungsfelder lassen bestehende Angaben unverändert. Eine ausgefüllte ungültige Datums- oder Flächenangabe wird vor der Aktion zurückgewiesen; neue Proben erfordern eine ganze Anzahl von 1 bis 96. Abbrechen, Escape und Enter auf der vorausgewählten Abbrechen-Schaltfläche verändern weder Daten noch Rückgängig-Historie oder Speicherstatus. Jede tatsächliche Aktion lässt sich mit Strg/⌘+Z in einem Schritt rückgängig machen. Andere Probenarten bleiben erhalten; beim Hinzufügen verschieben sich ihre fortlaufenden Nummern nach der bestehenden gemeinsamen Nummerierung.

## Geführte Eingabe und PAK-Karten (ab 4.30.9)

**Geführte Eingabe** (bisher „Schnelleingabe“) führt mit denselben Feldern Probe für Probe durch die vorhandene PAK-Liste. Starten über die Schaltfläche oder **Strg+Umschalt+E**; ohne PAK-Proben wird wie bisher eine Probe angelegt. **Weiter** bzw. Enter und **Zurück** übernehmen die Felder der aktuellen Probe. **Beenden** und Escape schließen wie bisher ohne zusätzliche Übernahme der noch nicht mit Weiter/Zurück bestätigten Felder.

In der **Kartenansicht** öffnet **Bearbeiten** das vorhandene Seitenpanel für genau diese Probe. Die Schaltfläche ist per Tab erreichbar und mit Enter oder Leertaste bedienbar. Doppelklick auf Karte bzw. Tabellenzeile bleibt möglich, seit 5.21.0 nur neben den Feldern (im Feld markiert er das Wort). Der Panelkopf zeigt die bestehende fortlaufende Probennummer sowie Raum/Ort und Matrix, sofern vorhanden. Die Nummer entspricht auch nach Hinzufügen, Entfernen, Startnummeränderung und Ansichtswechsel der Karte und Tabelle.

Das Panel übernimmt Feldeingaben weiterhin direkt; **Speichern & Schließen** bestätigt sie und schließt das Panel. Die Projektdatei wird anschließend über **Zwischenstand speichern** gesichert. Das bloße Öffnen legt keine Probe an und verändert weder Daten noch Speicherstatus oder Rückgängig-Historie. Das bestehende Schließverhalten bleibt erhalten: Beim Schließen werden Felder übernommen und der Stand als ungespeichert markiert, auch ohne bewusste Änderung. Einzelne Feldänderungen in Eingabe und Panel erzeugen wie bisher keinen eigenen Rückgängig-Schritt; bestehende Rückgängig-Aktionen wie Hinzufügen, Entfernen oder Startnummeränderung bleiben erhalten.

## Projektdatei und Sicherungen (ab 4.50.0)

- Eine feste Datei `<Nr>_Daten.json` am Ort aus `spektron-ordner.js` (`_Spektron/LabelKit` oder `Laboraufträge`). Beim Öffnen merkt sich LabelKit ihren Inhalt und den der noch liegenden datierten Dateien; beim Speichern wird dagegen geprüft, auch an einem späteren Tag – geändert → Rückfrage.
- Öffnen lädt die feste Datei; eine andere `…_Daten.json` nur, wenn sie laut `gespeichertAm` später gespeichert wurde (dann Hinweis). Das Änderungsdatum zählt neben der festen Datei nicht (Kopieren, Umzug und Sync setzen es neu). Ohne feste Datei wie bisher die neueste nach Änderungsdatum.
- Sicherungen in `_LabelKit_Sicherungen` daneben: `<Nr>_<JJJJ-MM-TT>_Sicherung.json` (letzter Stand je Arbeitstag) und `<Nr>_<JJJJ-MM-TT_HHMM>_Sicherung.json` (ersetzter fremder Stand, auch nach „Archiv“/„JSON laden“). Von beiden Arten bleiben getrennt je die neuesten 30 (ohne Projektnummer wird nichts aufgeräumt). Endet nicht auf `_Daten.json` – keine andere App sieht sie.
- Übergang: Datierte `<Nr>_<TT.MM.JJJJ>_Daten.json` desselben Projekts werden beim ersten Speichern geprüft als `<Nr>_<JJJJ-MM-TT>_Altdatei.json` in die Sicherungen verschoben (kopieren, zurücklesen, Original nur löschen, wenn unverändert; leere Dateien vor dem Löschen noch einmal gelesen). Altdateien werden nie aufgeräumt. Ohne Projektnummer bleiben datierte Dateien liegen.
- Nach „Archiv“ oder „JSON laden“: „Geladen – noch nicht im Projektordner“, Warnung beim Schließen bis zum Speichern.

## Feste Probennummern und Storno (ab 4.49.0)

- Eine Probennummer wird fest (🔒), sobald die Probe auf Etiketten, im Etiketten-PDF, in einer Laborübergabe (Excel, Kopieren, Übergabe drucken, Abschluss), in der Auftragsübersicht oder im Schnittplan erscheint (Auftragsübersicht und Schnittplan ab 4.51.0). Feste Nummern ändern sich nie mehr; neue Proben bekommen die nächste freie Nummer.
- ✕ an einer festen Probe storniert sie: Nummer bleibt vergeben, Probe bleibt durchgestrichen sichtbar, fehlt aber auf Etiketten, in Übergaben und Zählungen. „Storno aufheben“ holt sie zurück.
- In der Projektdatei: `nrFest: {am, anlass}` und `storniert: {am, kuerzel, grund}` je Probe, oben `nrSchutz: 1`. Ältere Dateien gelten beim Öffnen als fest, wenn in „Laboraufträge“ schon eine Laborübergabe liegt (im Zweifel fest).

## Zwischenstand speichern (ab 4.30.8)

Unten rechts steht in jedem Schritt **Speichern** (bis 4.52: „Zwischenstand speichern“). Die Schaltfläche und **Strg/⌘+S** verwenden denselben Speicherweg und speichern ausschließlich die JSON-Projektdatei – auch wenn Pflichtangaben fehlen. Es entstehen keine Laboraufträge, Druckdokumente oder Textbausteine.

- Mit geöffnetem Projekt wird wie bisher in **Laboraufträge** gespeichert. Sonst wird ein Speicherordner gewählt und für weitere Speicherungen wiederverwendet.
- Ohne Ordnerzugriff startet ausschließlich der bestehende JSON-Download. Bitte den Download prüfen; der Browser kann dessen erfolgreiche Ablage nicht bestätigen. Ungespeicherte Änderungen bleiben entsprechend gekennzeichnet.
- Der Status neben der Schaltfläche zeigt ungespeicherte Änderungen, laufendes Speichern, Erfolg, Abbruch oder Fehler. Erfolg wird erst nach abgeschlossenem Schreiben angezeigt. Änderungen während des Schreibens bleiben ungespeichert; gleichzeitige weitere Aufrufe werden abgefangen.
- Zwischenstand und Abschluss teilen sich die Speichersperre. Während einer Speicherung bitte deren Ende abwarten und danach erneut speichern. Ein älterer Vorgang kann dadurch keinen neueren gespeicherten Stand überschreiben. Nach Änderungen oder Projekt-/Zielordnerwechseln bestätigt er den aktuellen Stand nicht als gespeichert.
- Zum Weiterarbeiten die JSON-Datei über **Laden** importieren oder das Projekt öffnen (lädt die neueste Projektdatei).

## Probenerfassung abschließen und Laborunterlagen speichern

Zwischenspeichern ist keine Freigabe für Laborunterlagen. Der Abschluss prüft weiterhin unter anderem Projektnummer, Datum, Raum/Ort und Probennummern. Der bestehende ausdrücklich bestätigte Ausnahmeweg bleibt erhalten.

1. Proben erfassen und unter **Probenerfassung abschließen** die Vollständigkeit prüfen.
2. **Alle EOL + Projektdatei speichern** anklicken.
3. Den Projektordner auswählen. Die passenden Laborübergaben, zusätzliche Protokolle und die JSON-Projektdatei werden gemeinsam gespeichert.
4. Zum Weiterarbeiten die JSON-Projektdatei über den Projektimport laden.

Die Ordnerauswahl kann abgebrochen werden. Bei einem Fehler startet der Sammel-Export keine automatischen Downloads. Bereits vollständig gespeicherte Dateien werden in der Fehlermeldung gezählt.

## Firefox und Browserwechsel

Firefox unterstützt die direkte Speicherordner-Auswahl nicht. Ein Hinweisfenster erklärt dies beim Start und empfiehlt Chrome oder Edge. Exporte als Downloads und der Import von Projektdateien bleiben möglich.

Bei einer lokalen HTML-Datei hilft **Adresse kopieren** beim Wechsel. Für eine Webadresse unter Windows wird außerdem **In Edge öffnen** angeboten; das Betriebssystem kann eine Bestätigung verlangen.

Projektdaten und Browser-Speicher werden beim Browserwechsel nicht automatisch übertragen. Vorher die JSON-Projektdatei speichern und im anderen Browser importieren.

## Daten und Internetverbindung

Die App verarbeitet die Probendaten im Browser. Einige Einstellungen, Vorlagen und ein Projektarchiv liegen im lokalen Browser-Speicher. Eine gespeicherte JSON-Projektdatei dient zur Übertragung und Sicherung.

Die Schriftarten (IBM Plex, DM Sans/Mono) sind in `index.html` eingebettet; die App lädt nichts von fremden Servern (Content Security Policy mit `connect-src 'self'`) und funktioniert auch ohne Internet mit gleichem Druckbild. Das Erscheinungsbild-Panel funktioniert ohne React, Babel oder zusätzliche lokale Dateien.

Keine echten Projektdaten, Laboraufträge oder Exporte in das öffentliche Repository hochladen. Die `.gitignore` schließt typische Daten- und Exportdateien aus. Diese Regeln schützen nicht vor einem manuellen Upload über die GitHub-Webseite.

## Entwicklung und Prüfungen

Die App steht in `index.html` (`APP_VERSION`, derzeit 4.52.1). Ausgangsversion dieses Repositorys war 4.23.5; alle Änderungen seitdem stehen in `CHANGELOG.md`.

Mit Node.js aus dem Repository-Ordner ausführen:

```sh
node tests/export-flow.cjs
node tests/browser-hint.cjs
node tests/feldboegen.cjs
node tests/feldprotokolle.cjs
node tests/kuerzel.cjs
node tests/pak-reset.cjs
node tests/pak-vorbelegung.cjs
```

Zusätzlich gibt es Browsertests für die Feldbögen (Vorschau, Blattüberlauf, Druckfenster mit Schrift und Logo), für die Anzeige der Projektdaten (`tests/projektdaten-browser.cjs`), für die Leiste mit Projekt und Arbeitsschritten (`tests/leiste-browser.cjs`) und für die Erfassung mit Scan-Ablage (in Chromium mit nachgebildetem Projektordner, in WebKit nur die Erfassung). Er braucht Playwright, das nicht im Repository geführt wird:

```sh
npm install --no-save playwright && npx playwright install chromium webkit
node tests/feldboegen-browser.cjs chromium
node tests/feldboegen-browser.cjs webkit
node tests/feldprotokolle-browser.cjs chromium
node tests/feldprotokolle-browser.cjs webkit
node tests/projektdaten-browser.cjs chromium
node tests/leiste-browser.cjs chromium
node tests/pak-reset-browser.cjs chromium
node tests/pak-reset-browser.cjs webkit
node tests/pak-vorbelegung-browser.cjs chromium
node tests/pak-vorbelegung-browser.cjs webkit
node tests/zwischenstand-browser.cjs chromium
node tests/zwischenstand-browser.cjs webkit
node tests/speicher-races-browser.cjs chromium
node tests/speicher-races-browser.cjs webkit
node tests/gefuehrte-eingabe-browser.cjs chromium
node tests/gefuehrte-eingabe-browser.cjs webkit
node tests/raumorte-browser.cjs chromium
```

GitHub führt alle Prüfungen bei jedem Pull Request automatisch aus (`.github/workflows/tests.yml`, Chromium; die WebKit-Aufrufe oben sind lokal optional). Es gibt nur diesen einen Test-Workflow; zusätzliche Kompatibilitäts- und Integrations-Workflows wurden am 23.10.2026 entfernt.

Die Prüfungen decken den Sammel-Export mit simulierten Browser-Schnittstellen, Abbruch, Schreibfehler und Browserhinweise sowie die Feldbögen (Blattzahl, Formular-ID, Vorbelegung, Maskierung von Eingaben, Leerformular) und die Erfassung (Änderungsprotokoll, Prüfung, Plausibilitätshinweise, Scan-Dateinamen, Prüfsummen) ab. Die Prüfungen für geführte Eingabe und PAK-Karten verwenden ausschließlich synthetische Daten und prüfen Tastatur, eindeutige Probenauswahl, Datenerhalt, JSON-Speichern/Laden, bestehendes Undo und die Darstellung bei 1280 und 390 px. Optional schreibt `SCREENSHOT_DIR` Bildschirmfotos außerhalb des Repositorys. Echte Ordnerdialoge, Druckausgaben und die Darstellung in Office müssen zusätzlich praktisch geprüft werden.

## Firmenspezifische Inhalte und Lizenz

Die aktuelle App enthält Firmierung, Adresse und ein eingebettetes Bild der bisherigen Fassung. Vor der öffentlichen Bereitstellung müssen diese Inhalte für die Veröffentlichung freigegeben oder angepasst werden.

Es wurde bisher keine Open-Source-Lizenz festgelegt. Eine Lizenzdatei kann nach Entscheidung des Rechteinhabers ergänzt werden.
