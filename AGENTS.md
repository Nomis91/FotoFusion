# Mosaumio Projektanweisungen

## Projekt

- Repository: `Nomis91/FotoFusion`, öffentlicher GitHub-Branch `main`.
- Die Anwendung heißt Mosaumio. `Mosaumio.html` ist die portable, eigenständig ausführbare Einzeldatei. Deutsch und Englisch werden unterstützt.
- Die Oberfläche arbeitet lokal mit Nutzerfotos. Fotos oder private Projektdaten dürfen nicht in Git, Testprotokolle oder öffentliche Artefakte gelangen.
- Die Arbeitskopie liegt im Projektordner `Mosaumio`.
- Generierte Daten, heruntergeladene öffentliche Testfotos und Screenshots liegen unter `tests/.artifacts/`. Dieses Verzeichnis ist von Git ignoriert.

## Produktumfang

Erhalte bei Änderungen die vorhandenen Projektformate und Rückwärtskompatibilität, Motivschutz und manuelle P1-Bereiche, KI- und Kontrastanalyse, Hilfen und Diagnose, Offline-Pack & Go, Updateprüfung und Projektexport.

Die Anwendung enthält unter anderem Layout- und Motivgrößensteuerung, ein- und ausblendbare sowie verschiebbare Seitenleisten, anpassbare Bereiche, Tastatursteuerung, Bildfixierungen mit Positions- und Größenänderung, Fotoausschnittbearbeitung, Verlauf mit Rückgängig/Wiederholen, Remix-Vergleiche, Füllhinweise und Mehrfach-Export.

## Arbeitsweise

- Nutzeranweisungen haben Vorrang. Der Nutzer wünscht automatische Commits und Pushes auf `main` sowie ein GitHub-Release für jeden Commit.
- Vor einer Veröffentlichung Arbeitsbaum, Branch und aktuellen Remote-Head prüfen. Fremde oder parallel entstandene Änderungen erhalten und niemals zurücksetzen.
- Anwendung, Versionsnummer, `package.json`, Changelog und Tests gemeinsam aktualisieren. Changelog-Einträge auf Deutsch und Englisch formulieren.
- Die Versionshinweise unter `### Deutsch` und `### English` als Aufzählung ins Changelog schreiben. Der Release-Workflow übernimmt sie in das Fenster mit den Neuerungen. Für die lokal geöffnete Entwicklungsdatei auch `ffReleaseNotes` aktualisieren.
- Vor Veröffentlichung `npm test` ausführen. KI-Mock-Tests prüfen die Programmabläufe, belegen jedoch keine echte Modellgenauigkeit.
- Bei Renderer-Änderungen repräsentative Browser-Szenarien mit 10, 20, 30 und 50 gemeinfreien oder sonst nachweislich kostenfrei verfügbaren Stockfotos ausführen. Szenarien sollen realistische Nutzeraktionen und variierende Layout-, Analyse-, Schutz-, Übergangs-, Seitenleisten- und Exportoptionen enthalten.
- Lokale Fotodateien ausschließlich in `tests/.artifacts/` ablegen. Quellen der Stockfotos im Testbericht notieren.
- Visuelle Ergebnisse auf echte Fehler wie verdeckte Gesichter, Motivdopplungen, dunkle Lücken, Nahtstellen, gestreckte Motive und starke Farbstreifen untersuchen. Übergänge nicht allein nach technischen Kennzahlen bewerten.
- Nach erfolgreicher Prüfung automatisch committen und auf `main` pushen. Das Projekt-Release-Workflow erzeugt für jeden Commit ein Release. Actions und Release danach verifizieren.

## Modellrouting

- Für substantielle Analyse, Testplanung und visuelle Beurteilung die vom Nutzer gewünschte Rolle Astra 6.3 mit hoher Reasoning-Stufe einsetzen, falls diese Rolle verfügbar ist.
- Programmierung und Umsetzung der Codeänderungen mit Terra und mittlerer Reasoning-Stufe durchführen. Aktuell gewünschte Umsetzung ist GPT-6 Terra mit mittlerem Reasoning.
- Die Wurzelmodellrolle lässt sich nicht durch eine Anweisung im Projekt umstellen. Falls die genaue gewünschte Rolle nicht verfügbar ist, die Einschränkung wahrheitsgemäß nennen und mit der verfügbaren Rolle fortfahren.
- Pro Aufgabe höchstens eine Spezialistenrolle gleichzeitig verwenden. Verantwortlichkeiten und zu bearbeitende Dateien genau zuweisen. Spezialisten sollen keine weiteren Agenten starten.
- Vor der Ausführung prüfen, ob eine echte Projektaufgabe vorliegt und die delegierte Arbeit einen Qualitätsgewinn erwarten lässt.

## Aktueller Stand der Bildübergänge

- Version 2.10.2 entfernt die meisten doppelten Motive in Füllflächen und schafft in passenden geschätzten Kopfbereichen zusätzlichen Platz über den Augen.
- Astra 6.3 hat 20 gerenderte Collagen und sechs Detailausschnitte visuell untersucht. Doppelte Gesichter und verdeckte Augen wurden weitgehend beseitigt.
- Noch sichtbar waren breite senkrechte Farbstreifen bei starkem Motivschutz, ein graues Band in einem automatischen Layout und eine kleine Stufe an einer roten Kante.
- Seit 2.11.0 ersetzt die Gewichtung von Nachbarbildern nur den Füllanteil. Die Regressionstests müssen die tatsächliche Naht und beide Endfarben erfassen.
- KI-Kategorien einzeln prüfen, einschließlich gespeicherter Erkennungen, manuell geschützter Bereiche und des Kontrastmodus. Alte Projekte aktivieren standardmäßig alle vier Kategorien.
- Analysehinweis: Große Schutzmarkierungen in Verbindung mit pauschalen Übergangsrändern verkleinern die tatsächlich gefüllte Fotofläche. Sicherheitsabstände für P1 erhalten, zusätzliche Übergangsränder bei Bedarf begrenzen und die vollständige P1-Abdeckung prüfen.
- Randfüllungen sollen ohne doppelte Motive und Verzerrung auskommen. Ecken sowie Seitensäume sollen kontinuierlich ineinanderlaufen. Gleichförmige hochfrequente Randtexturen dürfen weiterhin erkennbar bleiben. Neue Nahtstellen und Streifen in echten Foto-Collagen prüfen.
- Schutzmasken dürfen echte Nachbarfotos außerhalb der Quellfläche nicht durch Hintergrundpixel ersetzen. P1-Bereiche müssen vollständig geschützt und Übergänge innerhalb der belegten Fotofläche weich bleiben.
- Vergleichsassets zu Version 2.10.2 befinden sich lokal in `tests/.artifacts/visual-review/`. Sie sind ignoriert und gehören nicht in den Commit. Das Verzeichnis und genaue Dateinamen können auf anderen Arbeitsplätzen fehlen.

## Zuletzt bestätigte Prüfungen

- Lokale Version 2.10.2: Fixture-, Schutz- und Pack & Go-Tests bestanden.
- 31 lokale Funktionsprüfungen in Edge mit 30 öffentlichen Stockfotos bestanden.
- 20 konfigurierte Vorher-nachher-Collagen mit 10, 16, 20 und 30 Fotos gerendert. Keine Collage meldete fehlende Fotos oder beschnittene Schutzbereiche.
- GitHub Actions für Commit `aeb1e965a32527e8db52949011cf5f91f4e9ad6c`: Release-Workflow und Stockfoto-Workflow erfolgreich.
- Die Kennzahl `clipped=0` beweist keine optisch ansprechenden Übergänge. Visuelle Prüfung bleibt erforderlich.
