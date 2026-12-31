# Änderungen / Changelog

## 2.21.0
### Deutsch
- Vergleiche zwei Varianten im Vollbild nebeneinander oder per Überblendregler. Die Lupen zeigen denselben Ausschnitt. Ein Klick markiert das Foto in beiden Varianten.
- Jeder Entwurf zeigt Beschnitt, Füllfläche und angeschnittene Motive. Über die Zahl bei „Problemfotos prüfen“ gelangst du zur vergrößerten Prüfung mit Pfeiltasten und Motiv-Editor.
- Die automatische KI-Anordnung passt Kacheln an Gruppenfotos an. Neu mischen verarbeitet Bildränder schneller. Bei ausgeblendetem Fenster pausiert die Vorbereitung und der Bildspeicher wird geleert.

### English
- Compare two full-screen layouts side by side or with the crossfade slider. Linked magnifiers show the same area. Click a photo to highlight it in both layouts.
- Each layout shows crop, fill and clipped subjects. Open the count on Review problem photos to inspect details with the arrow keys and edit subjects.
- Automatic AI layouts adjust tiles to fit group photos. Shuffle processes photo edges faster. Hiding the window pauses preparation and releases cached images.

## 2.20.0
### Deutsch
- Unter „Collage-Stil“ kannst du „Schnell mischen (Prototyp)“ einschalten. Sobald „Nächste Variante bereit“ erscheint, zeigt „Neu mischen“ die vorbereitete Vorschau direkt an.
- Mosaumio prüft, ob ein Platztausch den Beschnitt oder die Füllflächen verkleinert. Fixierungen, Hauptmotiv und Trennregeln bleiben erhalten.

### English
- Enable Quick shuffle (prototype) under Collage style. When Next layout ready appears, click Shuffle to display the prepared preview immediately.
- Mosaumio checks whether swapping photos reduces cropping or filler. Pinned photos, the main subject and separation rules stay in place.

## 2.19.1
### Deutsch
- Die kompakte Werkzeugleiste lässt mehr Platz für die Collage. Zeige auf ein Symbol oder fokussiere es mit der Tabulatortaste, um seine Funktion zu lesen.
- Nach dem Import rücken die Fotos in der Leiste nach oben. Die Bedienhinweise lassen sich aufklappen.
- Die Fotoleiste markiert das angeklickte Bild auch bei zufälliger Anordnung. Der Test prüft gezielt das letzte Foto der Liste.

### English
- The compact toolbar gives your collage more room. Hover over an icon or focus it with Tab to see its action.
- After import, photos appear higher in the panel. Expand the tips for guidance.
- The photo selection test now checks the last entry in the list across randomized layouts.

## 2.19.0
### Deutsch
- Die kompakte Werkzeugleiste lässt mehr Platz für die Collage. Zeige auf ein Symbol oder fokussiere es mit der Tabulatortaste, um seine Funktion zu lesen.
- Nach dem Import rücken die Fotos in der Leiste nach oben. Die Bedienhinweise lassen sich aufklappen.

### English
- The compact toolbar gives your collage more room. Hover over an icon or focus it with Tab to see its action.
- After import, photos appear higher in the panel. Expand the tips for guidance.

## 2.18.2
### Deutsch
- Die Windows-App heißt Mosaumio-2.18.2.exe. Die Dateieigenschaften zeigen die Datei- und Produktversion.

### English
- The Windows app is named Mosaumio-2.18.2.exe. File properties show the file and product versions.

## 2.18.1
### Deutsch
- Mosaumio gibt es als Windows-App für x64. Entpacke die ZIP-Datei vollständig und starte Mosaumio.exe. Die KI läuft lokal über die mitgelieferten Modelle.
- Der Windows-Build kompiliert die App in einem eigenen Arbeitsordner und protokolliert Compilerfehler.

### English
- Mosaumio is available as a Windows x64 app. Extract the complete ZIP and launch Mosaumio.exe. AI runs locally with the included models.
- The Windows build compiles the app in its own working directory and reports compiler diagnostics.

## 2.18.0
### Deutsch
- Mosaumio gibt es als Windows-App für x64. Entpacke die ZIP-Datei vollständig und starte Mosaumio.exe. Die KI läuft lokal über die mitgelieferten Modelle.

### English
- Mosaumio is available as a Windows x64 app. Extract the complete ZIP and launch Mosaumio.exe. AI runs locally with the included models.

## 2.17.8
### Deutsch
- Die HTML-Datei im Release trägt jetzt die Versionsnummer im Dateinamen.

### English
- The release HTML filename now includes the version number.

## 2.17.7
### Deutsch
- Die Fotoleiste scrollt nach der Auswahl zur markierten Zeile, auch wenn der Browser die Liste gerade neu aufbaut.

### English
- The photo list scrolls to the highlighted row even when the browser is rebuilding the list.

## 2.17.6
### Deutsch
- Ein Klick auf ein Foto in der Collage zeigt und markiert es in der Fotoleiste. In der Vollbild-Vorschau führt der Klick zur Liste zurück. Bei aktiver Lupe fixiert oder löst er die Vergrößerung.

### English
- Click a photo in the collage to reveal and highlight it in the photo list. In full screen, clicking returns to the list. With the magnifier active, clicking pins or releases the lens.

## 2.17.5
### Deutsch
- Der automatische Offline-Test prüft die fertige Release-Datei mit den eingebetteten KI-Modellen. Die Entwicklungsversion meldet fehlende Augenprüfungsdateien bei getrennter Verbindung sofort.

### English
- The automated offline test checks the built HTML with its embedded AI models. The development version now reports missing eye-check assets immediately when offline.

## 2.17.4
### Deutsch
- Die Release-Datei enthält die KI-Bibliotheken, Modelle und die Augenprüfung inklusive WebAssembly. Alle Analysen funktionieren schon beim ersten Start offline.
- Pack & Go übernimmt die eingebetteten Dateien direkt. Auch bei der Projektübergabe aus einem vollständigen Release bleiben sie verfügbar.

### English
- The release includes all AI libraries, models and eye checks with WebAssembly. Analysis works offline from the first launch.
- Pack & Go reuses the embedded files. Project handoff from a complete release also carries them forward.

## 2.17.3
### Deutsch
- Randfotos schließen direkt mit der Außenkante ab. Nur zwischen benachbarten Fotos bleiben weiche Übergänge und ein Sicherheitsabstand.
- Bei knappem Platz haben geschützte Motive und manuell gewählte Ausschnitte weiterhin Vorrang.

### English
- Edge photos sit flush against the canvas. Feathering and transition margins apply only between neighboring photos.
- Protected subjects and manual crops still take priority when space is limited.

## 2.17.2
### Deutsch
- Geschützte Dreiercollagen nutzen die Seitenverhältnisse der Fotos für eine passendere Aufteilung.
- An den Außenrändern werden Konturen aus mehreren Pixelreihen fortgesetzt. Bei vollständig geschützten Bildern liegt die Überblendung zwischen den tatsächlichen Fotorändern.
- Bei drei großflächig geschützten Bildern vergleichen die Füllhinweise mehrere Ausgabeformate und schlagen das passendste zur Vorschau vor.

### English
- Three-photo collages with large protected areas now use the original aspect ratios to find a better fit.
- Outer edges continue contours sampled from multiple rows of pixels. Fully protected photos blend across the gap between their actual edges.
- For three photos with large protected areas, fill recommendations compare multiple aspect ratios and suggest the best fit for preview.

## 2.17.1
### Deutsch
- Nach „Nur Fotos tauschen“ berücksichtigt die Collage neue P1-Markierungen auch bei erreichtem Bildlimit. Die übrigen Fotos behalten nach Möglichkeit ihre Plätze.
- Änderungen in der Motivauswahl lassen sich rückgängig machen und wiederholen.
- 50 zusätzliche Testfotos, darunter 40 mit Personen, erweitern die Browserprüfungen auf Projekte mit bis zu 100 Fotos.

### English
- After swapping photos, new P1 selections now appear even when the photo limit has been reached. Other photos keep their positions where possible.
- Changes in the subject editor now support undo and redo.
- 50 additional test photos, including 40 featuring people, extend browser checks to projects with up to 100 photos.

## 2.17.0
### Deutsch
- „Fotos trennen“ findet auf Wunsch ähnliche Serienbilder. Prüfe die vorgeschlagenen Gruppen und übernimm sie für die nächste Anordnung.
- Ziehe in der normalen Vorschau ein Foto auf ein anderes, um ihre Plätze zu tauschen. Fixierungen, Sternbild und Trenngruppen bleiben geschützt. Rückgängig und Wiederholen sind verfügbar.
- „Problemfotos prüfen“ weist auf geringe Schärfe und ungünstige Ausschnitte hin. Die optionale Augenprüfung lädt ein zusätzliches Modell und sucht lokal nach möglicherweise geschlossenen Augen.
- „Automatisch lokal sichern“ speichert nach dem Einschalten Originalfotos und Bearbeitungen im Browser. Beim nächsten Öffnen kannst du die Sicherung wiederherstellen oder löschen.
- Der Druckassistent berechnet Pixelmaße mit Beschnitt, berücksichtigt die Grenze von 8000 Pixeln und prüft die Auflösung der einzelnen Fotos.

### English
- “Keep photos apart” can suggest groups of similar burst shots. Review and apply the groups to separate those photos in the layout.
- Drag one photo onto another in the normal preview to swap their positions. Pins, the starred photo and separation rules are respected. Undo and redo are supported.
- “Review problem photos” flags low sharpness and problematic crops. The optional eye check downloads an additional model to look for potentially closed eyes locally.
- Enable automatic local saving to keep originals and edits in your browser. Restore or delete the backup the next time you open the app.
- The print assistant calculates pixel dimensions including bleed, accounts for the 8000-pixel limit and checks individual photo resolution.

## 2.16.0
### Deutsch
- Große Collagen werden schneller neu gemischt. Mosaumio berechnet mögliche Aufteilungen effizienter und verwendet bereits berechnete Farben der Fotokanten erneut. Der Fortschrittsbalken zeigt auch Zwischenschritte an.
- Bewege die Maus über ein Foto in der Fotoleiste oder steuere seine Bedienelemente per Tabulatortaste an. Ein Rahmen zeigt seine Position in der Collage.
- Filtere nach verwendeten, ausgewählten aber ausgelassenen, fixierten oder gruppierten Fotos. „Alle Fotos anzeigen“ setzt Suche und Filter zurück.
- Die Werkzeugleiste lässt mehr Platz für die Vorschau. Die Fotoanzahl steht neben der Exportgröße. Schutzbereiche lassen sich in der fertigen Vorschau sofort ein- und ausblenden.

### English
- Large collages shuffle faster. Mosaumio evaluates possible layouts more efficiently and reuses previously calculated photo edge colors. The progress bar shows intermediate steps.
- Hover over a photo in the photo panel or tab to its controls. An outline shows its position in the collage.
- Filter by photos in the collage, selected but unused photos, pinned photos or photos in separation groups. “Show all photos” clears the search and filter.
- A compact toolbar leaves more room for the preview. The photo count now appears beside the export dimensions. Toggle protected regions instantly once the preview is ready.

## 2.15.0
### Deutsch
- Collagen können bis zu 200 Fotos enthalten. In der Vollbild-Vorschau folgt die Lupe dem Mauszeiger mit 2×, 4× oder 8× Vergrößerung. Ein Klick fixiert oder löst den Ausschnitt.
- Unter „Fotos trennen“ legst du Gruppen ähnlicher Fotos fest. Fotos derselben Gruppe dürfen sich nur an den Ecken berühren. Findet Mosaumio keine passende Anordnung, zeigt es den Konflikt an und sperrt den Bildexport.
- Wähle für jede Markierung und jede automatische Motivkategorie eine Priorität von P1 bis P9. P1 hat den höchsten Vorrang. Gruppen und Prioritäten bleiben im Projekt gespeichert.

### English
- Collages now support up to 200 photos. In full-screen preview, the magnifier follows the pointer at 2×, 4× or 8×. Click to freeze or release the view.
- Use “Keep photos apart” to group similar photos. Photos in the same group may only touch at corners. If Mosaumio cannot find a suitable layout, it explains the conflict and blocks image export.
- Set a priority from P1 to P9 for each mark and each automatic subject category. P1 has the highest priority. Groups and priorities are saved with the project.

## 2.14.0
### Deutsch
- In „Automatisch“ ohne Sternbild verteilt 0 % Größenvariation die Fläche gleichmäßig. Höhere Werte erzeugen deutlichere Größenunterschiede. Versetzte Bildkanten unterbrechen lange Trennlinien.
- Der Regler wirkt jetzt auch im Fotogitter und auf passende freie Flächen neben fixierten Bildern. „Gleichmäßig“ zeigt den Regler deaktiviert an. Fixierte Fotos behalten ihre Position und Größe.

### English
- In Automatic without a starred photo, 0% size variation gives photos equal areas. Higher values produce more distinct sizes. Staggered edges break up long seams.
- The slider now works in Photo grid and on adjacent free areas around pinned photos. It is disabled in Equal tiles. Pinned photos keep their position and size.

## 2.13.1
### Deutsch
- Beim schnellen Blättern in der Motivauswahl verschwinden die bisherigen Konturen sofort. Die Markierungen erscheinen passend zur Größe des neu geladenen Fotos.
- Aus 2.13.0 sind die abgerundeten Übergänge sowie Kreis, Oval und Freihand unter „Motive“ enthalten.

### English
- When you browse subjects quickly, previous outlines clear immediately. Selections appear at the correct size once the next photo loads.
- Includes the rounded transitions and Circle, Oval and Freehand selections introduced in 2.13.0.

## 2.13.0
### Deutsch
- „Geschwungen“ rundet die Fotoecken an Übergängen ab. Auch bei großen KI-Erkennungen laufen die Bildränder weicher aus. Gesichter und Prio-1-Motive behalten ihren Schutz.
- Unter „Motive“ kannst du Rechtecke, Kreise, Ovale und Freihandformen zeichnen. Freihand schließt sich beim Loslassen. Das Projekt speichert die Form und die Priorität jeder Markierung.

### English
- Curved transitions round the corners where photos meet. Edges blend more gently around large AI detections while faces and priority-one subjects stay protected.
- In Subjects, you can draw rectangles, circles, ovals and freehand selections. Freehand paths close on release. The project saves the shape and priority of each selection.

## 2.12.0
### Deutsch
- Die Übergangsform „Geschwungen“ verbindet Fotos mit weich auslaufenden Bögen. Beim Mischen entstehen neue Kurven. Der Bildausschnitt bleibt beim Verstellen der Übergangsstärke erhalten.
- Einzelne kleine Fotos begrenzen die Breite der Überblendungen in der gesamten Collage nicht mehr. Für klare Kanten bleibt die Einstellung 0 % verfügbar.

### English
- Curved transitions blend photos along soft arcs that vary with each shuffle. Adjusting the blend strength keeps the same photo crops.
- A single small photo no longer limits the blend width across the whole collage. Set the strength to 0% for sharp edges.

## 2.11.3
### Deutsch
- „Weiche Übergänge“ verändert die Breite der Überblendung. Bildausschnitte und Anordnung bleiben beim Verstellen erhalten.

### English
- Soft transitions adjusts the width of the blend while keeping photo crops and the layout fixed.

## 2.11.2
### Deutsch
- Beim ersten Start nach einem Update zeigt Mosaumio die Neuerungen der Version in einem Fenster an.
- Die Hinweise lassen sich jederzeit über „Updates“ erneut öffnen.

### English
- On the first launch after an update, Mosaumio shows what changed in that version.
- You can reopen the notes at any time from Updates.

## 2.11.1
- Das Logo öffnet das Mosaumio-Repository auf GitHub in einem neuen Tab.
- The logo opens the Mosaumio GitHub repository in a new tab.

## 2.11.0
- Die Gesichtserkennung lädt das BlazeFace-Skript und seine Modelldaten wieder über funktionierende Adressen.
- Face detection now loads the BlazeFace browser script and model weights from working sources.
- Die Gesichtssuche bewertet unsichere Treffer außerhalb erkannter Personen strenger, um Fehlalarme auf Landschaften und Gegenständen zu reduzieren.
- Face detection applies stricter confidence checks outside detected people to reduce false positives on landscapes and objects.
- Personen, Gesichter, Tiere und Objekte lassen sich einzeln auswählen. Abgewählte Kategorien beeinflussen den automatischen Ausschnitt nicht mehr. Die Auswahl wird im Projekt gespeichert.
- Die erweiterte Gesichtssuche prüft auch überlappende Personen einzeln. Bei großem Motivschutz bleibt mehr Fotofläche erhalten. An Übergängen ersetzen echte Nachbarfotos einen Teil der Randfüllung.
- Choose people, faces, animals and objects individually. Disabled categories no longer guide automatic cropping. Projects remember the selection.
- Enhanced face detection checks overlapping people individually. Large protected areas retain more of the photo, and neighboring photos replace part of the edge fill.

## 2.10.2
- Die Option „Motiv-Doppelbilder in der Füllung reduzieren“ führt die Randfarben des Fotos fort. Dadurch tauchen Gesichter und Gegenstände bei großem Motivschutz nicht erneut im Hintergrund auf.
- Bei geschätzten Motiven lässt die Kopfbereichsoption in quadratischen und hochformatigen Fotos mehr Platz über den Augen, sofern der Zuschnitt es zulässt. Manuelle Ausschnitte bleiben erhalten.
- With duplicate prevention enabled, gaps use colors from the photo edges to avoid repeating faces and objects behind protected subjects.
- For estimated subjects in square and portrait photos, head protection leaves extra room above the eyes when the crop allows. Manual crops are preserved.

## 2.10.1
- Transparente Fotoecken und Rundungsfehler an Kachelgrenzen erzeugen keine dunklen Lücken mehr. Unvollständige gespeicherte Anordnungen werden neu berechnet.
- Transparent photo corners and tile rounding no longer create dark gaps. Incomplete saved arrangements are regenerated.

## 2.10.0
- Vergleiche vier neue Varianten mit der aktuellen Collage. Tausche Fotos aus, während Kacheln, Fixierungen und Favorit ihre Plätze behalten.
- Passe Bildausschnitte direkt in der Collage an und mache Änderungen an Layout, Fixierungen, Ausschnitten und Einstellungen rückgängig oder wiederhole sie.
- Markiere Füllstellen, prüfe Einstellungsvorschläge in einer Vorschau und bearbeite Problemfotos nacheinander im Motiv-Editor.
- Prüfe Druck-, Quadrat- und Storygrößen und exportiere mehrere Größen und Dateiformate als ZIP.
- Compare four variations with the current collage. Swap photos while keeping tile positions, pins and the favorite in place.
- Adjust crops directly in the collage and undo or redo edits to the layout, pins, crops and settings.
- Highlight background fill, preview suggested changes and review problem photos in sequence in the subject editor.
- Preview print, square and story sizes and export multiple sizes and file formats as a ZIP.

## 2.9.7
- Die Hauptmotivposition lässt sich in Automatisch und Hauptmotiv vorgeben und bleibt beim Mischen erhalten.
- Set the main subject position in Automatic and Main Subject layouts and keep it when shuffling.

## 2.9.6
- Der Motivschutz füllt freie Flächen mit scharfen, proportionalen Fotoausschnitten. Weiche Übergänge bleiben an den Nähten erhalten.
- Subject protection fills gaps with sharp, proportional photo crops while keeping soft transitions at seams.

## 2.9.5
- Favoriten-Layouts berücksichtigen ein zum Hauptfoto passendes Format und bewerten die gemeinsame Fotoabdeckung stärker.
- Favorite layouts consider the main photo proportions and give more weight to combined photo coverage.

## 2.9.4
- Favoriten-Layouts bewerten kompakte Anordnungen mit Fotos neben und über oder unter dem Favoriten.
- Favorite layouts consider compact arrangements beside and above or below the favorite.

## 2.9.3
- Die Standardversion prüft beim Start auf Updates und zeigt verfügbare Versionen oberhalb der Vorschau an.
- The standard app checks for updates at startup and shows available versions above the preview.

## 2.9.2
- Die Vorschau schätzt größere Füllflächen und empfiehlt passende Änderungen an Format, Zuschnitt, Übergängen oder fixierten Fotos.
- The preview estimates large background fill areas and recommends changes to aspect ratio, cropping, blends, or pinned photos.

## 2.9.1
- An Übergängen haben echte Fotos Vorrang vor unscharfer Füllung. Freie Kacheln rund um fixierte Fotos werden passender zum Bildformat belegt.
- Blends prioritize real photo pixels over soft fill. Unpinned slots are matched more closely to image proportions.

## 2.9.0
- Im Fixiermodus lassen sich Fotos verschieben und über einen Eckgriff skalieren. Andere Fixierungen bleiben erhalten.
- Move and resize photos in pin mode without changing the other pinned positions.

## 2.8.3
- Die Größe des Hauptbilds lässt sich als Anteil der gesamten Collage einstellen.
- The main photo can be sized as a share of the entire collage.

## 2.8.2
- Fotos bleiben proportional und werden an Übergängen nicht mehr gespiegelt. Die automatische Anordnung braucht weniger Füllfläche und die Überblendungen fallen ruhiger aus.
- Photos keep their aspect ratio without mirrored seams. Automatic layouts favor less background fill and softer transitions.

## 2.8.1
- Motivschutz überblendet mit maßstabsgetreuen Bildrändern. Breite Füllbereiche nutzen einen weichen Fotohintergrund statt gedehnter Bildstreifen.
- Subject protection blends photo edges without stretching. Wide gaps use a soft photo backdrop.

## 2.8.0
- Fotos lassen sich in der Vorschau fixieren. Beim Mischen bleiben fixierte Fotos an derselben Stelle. Projektdateien speichern die Fixierungen.
- Pin photos in the preview to keep their position when shuffling. Project files retain pinned positions.

## 2.7.3
- Motivschutz führt Bildränder bis in die Überblendung weiter und verwendet keine einfarbigen Füllflächen.
- Subject protection extends photo edges into the blend instead of adding flat background areas.

## 2.7.2
- Beim Update kann das aktuelle Projekt direkt im neuen Tab geöffnet werden. Die Übergabe erfolgt lokal.
- Updates can open the current project in a new tab using a local handoff.

## 2.7.1
- Die Oberfläche bleibt im Browserfenster. Leisten und Dialoge scrollen bei Bedarf intern.
- The interface stays inside the browser viewport, with independent scrolling in panels and dialogs.

## 2.7.0
- Geschwungene Fotoübergänge als Standard, gerade Übergänge weiterhin auswählbar. Schutzbereiche laufen mit abgerundeter weicher Maske aus.
- Curved photo transitions by default, with straight transitions still available. Protection masks now have rounded feathering.

## 2.6.8
- „Neu mischen“ zeigt sofort einen Ladebalken bis zur fertigen Vorschau.
- Shuffle shows a progress bar immediately, until the preview is ready.

## 2.6.7
- Mehr Spielraum beim Ziehen einer horizontal angedockten Fotoleiste.
- More room to resize the photo panel when docked horizontally.

## 2.6.6
- Fotoleiste und Einstellungen über Ziehgriffe skalieren. Bei oben oder unten angedockter Fotoleiste lässt sich die Höhe ändern.
- Drag the panel dividers to resize them. The photo panel height can be adjusted when docked at the top or bottom.

## 2.6.5
- Hilfeblasen bleiben beim Scrollen an ihrer Einstellung ausgerichtet.
- Setting tooltips remain anchored while scrolling.

## 2.6.4
- Kopierbarer Debug-Bericht für GitHub-Issues und zweisprachige Kontext-Hilfe für alle Einstellungen.
- Copyable debug report for GitHub issues and bilingual contextual help for every setting.

## 2.6.3
- Favoriten respektieren den Collage-Stil. Die Vorschau nutzt den verfügbaren Platz, und XXL-Exporte behalten 8.000 Pixel Kantenlänge.
- Favorites respect the layout style. The preview uses the available space, and XXL exports retain their 8,000-pixel long edge.

## 2.6.2 – 2026-12-20
- Der Sprachschalter aktualisiert die gesamte Oberfläche. 20 Browser-Szenarien prüfen typische Bedienabläufe mit Stockfotos.
- The language selector updates the whole interface. Twenty stock-photo browser scenarios exercise common workflows.

## 2.6.1 – 2026-12-20
- Das Sternbild bleibt beim Mischen in jedem Collage-Stil das größte Bild.
- The starred photo remains the largest when shuffling in any layout style.

## 2.6.0 – 2026-12-20
- Prüft GitHub auf eine neuere Version und bietet den Download der Einzeldatei an. Pack & Go prüft nur auf Anfrage.
- Checks GitHub for updates and offers a download of the standalone HTML file. Pack & Go checks only on request.

## 2.5.1 – 2026-12-20
- Weiche Übergänge an großen Schutzbereichen und an der Hintergrundfüllung.
- Pfeiltasten wechseln im Motiveditor zwischen Fotos und übernehmen die Markierungen.
- Smoother transitions around large protected areas and background fill. Use the arrow keys to apply marks and switch photos in the subject editor.

## 2.5 – 2026-12-20
- Neuer Name Mosaumio. Ältere FotoFusion-Projektdateien können weiterhin geöffnet werden.
- New name Mosaumio. Existing FotoFusion project files can still be opened.

## 2.4.1 – 2026-12-20
- Zweisprachige Projektbeschreibung und Tests mit separatem Ausgabeordner.
- Bilingual project description and a dedicated folder for generated test files.
- GitHub Actions erstellt ein Release für jeden neuen Commit auf `main`. / GitHub Actions publishes one release per new commit on `main`.

## 2.4 – 2026-12-20
- Deutsch und Englisch für Oberfläche, Hilfe, Meldungen und Offline-Anleitung.
## 2.3.1 – 2026-12-20
- Fotoleiste und Einstellungen separat ausblenden.
- Einstellungen in sechs aufklappbare Gruppen aufteilen.
## 2.3 – 2026-12-20
- Umschaltung zwischen KI- und Kontrastmodus für die Motivanalyse.
- Fotoleiste links, unten, rechts oder oben platzieren.
- Bildexport bis 8.000 Pixel Kantenlänge und 24 Megapixel.
- Einheitliche Übergangsbreite zwischen unterschiedlich großen Fotos.
## 2.2 – 2026-12-19
- Mehrstufige Gesichtserkennung mit Personenausschnitten und Detailkacheln
- P1–P5 je Motivklasse und manuelle P1-Bereiche
- Verstärkte Schutzmasken, Schutz auch bei freiem Zuschnitt für manuelle P1
- Diagnose und Offline-Pack & Go beibehalten
