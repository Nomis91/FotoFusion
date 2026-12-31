# Mosaumio

## Windows-App / Windows desktop

**Deutsch** · Unter [Releases](https://github.com/Nomis91/FotoFusion/releases/latest) die Datei `Mosaumio-<Version>-Windows-x64.zip` laden. Alle Dateien in einen eigenen Ordner entpacken und **Mosaumio-<Version>.exe** starten. Die DLLs und Mosaumio.html gehören zusammen in diesen Ordner. Die App verwendet Windows 10 oder 11 (x64), .NET Framework 4.8 und die [WebView2-Laufzeit](https://developer.microsoft.com/microsoft-edge/webview2/). Die KI funktioniert offline. Speichere dein Projekt vor einem Update und öffne es nach dem Entpacken in der neuen Version. Für Updates und GitHub-Links wird eine Internetverbindung benötigt.

**English** · Download `Mosaumio-<version>-Windows-x64.zip` from [Releases](https://github.com/Nomis91/FotoFusion/releases/latest). Extract all files into one folder and run **Mosaumio-<version>.exe**. Keep the DLLs and Mosaumio.html together. The app uses Windows 10 or 11 (x64), .NET Framework 4.8 and the [WebView2 Runtime](https://developer.microsoft.com/microsoft-edge/webview2/). AI works offline. Save your project before updating and reopen it in the newly extracted version. Updates and GitHub links use the internet.

**Build** · Windows x64, Node.js 22, PowerShell · `npm run build:windows`. The build verifies the WebView2 SDK checksum and includes its license and notices in the ZIP.

**Offline-Release** · Die Datei `Mosaumio.html` aus den Release-Downloads funktioniert eigenständig. Der Quellstand im Repository lädt bei Bedarf externe Dateien nach. `npm run build` erzeugt `Mosaumio-offline.html` mit Node.js 22 und prüft alle Downloads anhand von `scripts/assets.json`. Mit einem Testporträt aus `npm run test:catalog` und Chrome prüft `npm run test:offline` die KI ohne Netz. Nur für den bewussten Wechsel von Abhängigkeiten die Quellen prüfen und die Prüfsummen mit `node scripts/embed.cjs Mosaumio-offline.html --lock` erneuern.

**Offline release** · Download the standalone `Mosaumio.html` from Releases. The development source fetches missing files on demand. With Node.js 22, `npm run build` verifies every download against `scripts/assets.json` and creates `Mosaumio-offline.html`. Run `npm run test:catalog` followed by `npm run test:offline` to test local inference in Chrome. Only regenerate the lock after reviewing upstream changes.

**Portable Fotocollagen mit Motivschutz und weichen Übergängen.**

**Portable photo collages with subject protection and soft blending.**

[Deutsch](#deutsch) · [English](#english) · [Projektstruktur / Project layout](#projektstruktur--project-layout)

## Deutsch

Unter **Varianten vergleichen → Im Vollbild vergleichen** wählst du zwei Entwürfe als A und B. Ziehe den Regler von A nach B oder schalte auf **Nebeneinander** um. Ein Klick markiert dasselbe Foto in beiden Entwürfen. Die **Lupe** zeigt die gleiche Stelle der Collage in beiden Ansichten dreifach vergrößert. Bewegst du den Zeiger über ein markiertes Foto, folgt die zweite Lupe der entsprechenden Stelle im Original. Die Detailansicht rendert bis zu 2.560 Pixel an der langen Seite.

Die Zahl bei **Problemfotos prüfen** öffnet die Trefferliste. Klicke ein Foto an, um den Bereich vergrößert zu sehen. Mit ← und → wechselst du zwischen Treffern. Nach **Motiv bearbeiten** und Speichern aktualisiert Mosaumio die Liste und zeigt den nächsten Treffer. Beim Ausblenden des Fensters wird der Vorschauspeicher freigegeben und die Vorbereitung pausiert.

**Schnell mischen (Prototyp)** findest du unter **Collage-Stil**. Nach 250 ms Ruhe bereitet Mosaumio eine weitere Vorschau vor und prüft, welche Fotos bei einem Platztausch besser in ihre Kacheln passen. Sobald **Nächste Variante bereit** erscheint, zeigt **Neu mischen** sie direkt an. Ein früherer Klick übernimmt eine laufende Berechnung oder startet das normale Mischen. Die Option gilt für die aktuelle Sitzung. Sie benötigt zusätzliche Rechenzeit und hält bis zu 64 MiB dekodierte Fotopixel plus eine fertige Vorschau im Speicher. Beim Export werden die Originale verwendet.

Mosaumio läuft als einzelne HTML-Datei im Browser. Du kannst Motive per KI oder Bildkontrast erkennen lassen, wichtige Bereiche von Hand schützen und die Collage als JPG, PNG oder WebP mit bis zu 8.000 Pixeln pro Seite exportieren.

1. [Mosaumio.html](Mosaumio.html) herunterladen und lokal in Chrome oder Edge öffnen.
2. Fotos hinzufügen, Collage-Stil wählen und bei Bedarf den Motivschutz anpassen.
3. Über **Bild exportieren** die Collage speichern. Über **Projekt speichern** bleiben auch Originale, Einstellungen und Markierungen bearbeitbar.

Unter **Motive → Markierungsform** stehen Rechteck, Kreis, Oval und Freihand zur Auswahl. Beim Loslassen schließt sich die Freihandkontur. Die Übergangsform **Geschwungen** rundet die Ecken zwischen Fotos ab. Die Stärke bestimmst du mit **Weiche Übergänge**.

Bei großen Collagen kannst du die **Maximale Bildanzahl** auf bis zu 200 erhöhen. In der **Vollbild-Vorschau** folgt die **Lupe** dem Mauszeiger mit 2×, 4× oder 8× Vergrößerung. Ein Klick hält den Ausschnitt fest, ein weiterer löst ihn. Die Pfeiltasten verschieben den Ausschnitt.

Bewege die Maus über einen Eintrag in der Fotoleiste oder springe mit Tab zu seinen Bedienelementen. Ein Rahmen zeigt die Position des Fotos in der Vorschau. Mit **Ausgewählt, aber nicht verwendet** findest du Fotos, die trotz Auswahl fehlen. **Alle Fotos anzeigen** setzt die Suche und den Filter zurück.

Mit **Fotos trennen** kannst du ähnliche Fotos in einer oder mehreren Gruppen zusammenfassen. Innerhalb einer Gruppe sind gemeinsame Kanten ausgeschlossen, diagonaler Kontakt ist erlaubt. Bei einem Konflikt kannst du neu mischen, Fixierungen lösen oder die Gruppe ändern. Der Bildexport bleibt bis zur Lösung gesperrt.

Unter **Motive** wählst du die Priorität vor dem Zeichnen oder änderst sie direkt am markierten Bereich. P1 hat den höchsten Vorrang und bleibt auch bei freiem Zuschnitt geschützt. P9 hat den niedrigsten Vorrang.

### Serienbilder, Prüfung und Sicherung

- **Fotos trennen → Ähnliche Fotos finden** vergleicht Helligkeitsmuster und Farben lokal. Prüfe die Vorschläge und wähle **Übernehmen**. Manuelle Gruppen bleiben erhalten.
- Ziehe in der normalen Vorschau ein Foto auf ein anderes. Ein grüner Rahmen erlaubt den Tausch. Ein roter Rahmen schützt das Sternbild, Fixierungen oder Trenngruppen. Mit **Rückgängig** lässt sich der Tausch zurücknehmen.
- **Problemfotos prüfen** zeigt mögliche Unschärfe, angeschnittene Motive und Hintergrundfüllung. **Augen prüfen** verwendet das eingebettete MediaPipe-Modell. Pro Foto werden bis zu acht Gesichter ausgewertet. Kleine oder verdeckte Gesichter können übersehen werden. Prüfe die Hinweise mit der Lupe.
- **Automatisch lokal sichern** in der Fotoleiste speichert nach einer kurzen Bearbeitungspause die letzte Projektfassung mit Originalfotos in IndexedDB. Öffne dieselbe HTML-Datei im selben Browserprofil, um die Sicherung wiederherzustellen. Ausschalten löscht sie nach Bestätigung. Browserdaten können gelöscht werden und Speicherplatz kann knapp werden. Speichere wichtige Projekte zusätzlich als Datei.
- **Format und Auflösung → Druckassistent** berechnet die Pixelmaße einschließlich Beschnitt. Prüfe die erreichbare Auflösung und die Hinweise zu einzelnen Fotos. Übernimm die Pixelmaße und exportiere die Collage. Stelle im Druckdialog das angezeigte Außenmaß ein. Der Assistent schreibt keine DPI-Metadaten.

Ältere Projektdateien mit der Endung `.fotofusion` lassen sich weiterhin öffnen.

Die Fotos werden lokal verarbeitet. Die HTML-Datei aus dem Release enthält TensorFlow.js, COCO-SSD, BlazeFace, MediaPipe und alle Modelle einschließlich beider WebAssembly-Varianten. Auch Pack & Go funktioniert vom ersten Start an offline. Hilfe, Diagnose und der Sprachschalter befinden sich direkt in der Anwendung.

Beim Start prüft Mosaumio auf GitHub nach Updates und zeigt eine verfügbare Version in der Kopfleiste an. Der Download startet erst auf Klick und speichert eine separate HTML-Datei. Ein Offline-Paket prüft Updates nur, wenn du den Update-Dialog öffnest oder dort erneut prüfst.

## English

Open **Compare variations → Compare full screen** and choose two layouts as A and B. Drag the slider from A to B or switch to **Side by side**. Click a photo to highlight it in both layouts. The linked magnifiers show the same area of the collage at 3×. Move over a highlighted photo to follow the same part of the original in both layouts. The detail view renders up to 2,560 pixels on the long edge.

Click the count on **Review problem photos** to open the list. Select a photo to magnify it and use ← and → to move between results. Saving changes in **Edit subject** refreshes the list and opens the next match. Hiding the window clears the preview cache and pauses preparation.

Enable **Quick shuffle (prototype)** under **Collage style**. After a 250 ms pause, Mosaumio prepares one more preview and checks whether swapping photos improves their fit. Once **Next layout ready** appears, click **Shuffle** to display it immediately. Clicking earlier continues a render in progress or starts a regular shuffle. This session-only option uses extra processing time and caches up to 64 MiB of decoded photo pixels plus one finished preview. Export uses the originals.

Mosaumio runs as a single HTML file in your browser. Detect subjects using AI or local contrast, protect important areas by hand, and export your collage as JPG, PNG, or WebP at up to 8,000 pixels per side.

1. Download [Mosaumio.html](Mosaumio.html) and open it locally in Chrome or Edge.
2. Add photos, choose a collage style, and adjust subject protection as needed.
3. Select **Export image** to save the collage. **Save project** keeps the original photos, settings, and marks editable.

In **Subjects → Selection shape**, choose Rectangle, Circle, Oval or Freehand. Freehand paths close on release. **Curved** rounds the corners where photos meet. Adjust the strength with **Soft transitions**.

For large collages, raise the photo limit to 200. In full-screen preview, the **Magnifier** follows the pointer at 2×, 4× or 8×. Click to freeze the view and click again to release it. Use the arrow keys to move the magnifier.

Hover over a photo in the photo panel or tab to its controls to highlight its position in the preview. **Selected but not used** shows photos that were left out. **Show all photos** clears the search and filter.

Use **Keep photos apart** to place similar photos in one or more groups. Photos in the same group can touch at corners but cannot share an edge. If there is a conflict, shuffle again, unpin photos or edit the group. Image export stays disabled until the conflict is resolved.

Under **Subjects**, set the priority before drawing or change it on an existing mark. P1 has the highest priority and remains protected even with free cropping. P9 has the lowest priority.

### Burst shots, review and backups

- **Keep photos apart → Find similar photos** compares brightness patterns and colors locally. Review the suggestions and select **Apply**. Manual groups are preserved.
- Drag a photo onto another in the normal preview. A green outline allows the swap. A red outline protects a starred or pinned photo or a separation group. Use **Undo** to reverse the swap.
- **Review problem photos** flags possible blur, cropped subjects and background fill. **Check eyes** uses the embedded MediaPipe model. It checks up to eight faces per photo and may miss small or obscured faces. Use the magnifier to verify the results.
- **Save locally automatically** in the photo panel keeps the latest project and originals in IndexedDB after a short pause in editing. Reopen the same HTML file in the same browser profile to restore it. Turning off backups deletes the copy after confirmation. Browser storage can be cleared or run out of space. Save important projects as files too.
- **Print assistant** calculates pixel dimensions including bleed. Check the achievable resolution and individual photo warnings, apply the dimensions and export. Set the indicated outer dimensions in your print dialog. The assistant does not write DPI metadata.

You can still open older project files with the `.fotofusion` extension.

Photos are processed locally. The release HTML includes TensorFlow.js, COCO-SSD, BlazeFace, MediaPipe and their models, including both WebAssembly variants. Pack & Go also works offline on first launch. Help, diagnostics, and the language selector are built into the app.

Mosaumio checks for updates on GitHub at startup and shows any available version in the header. The download starts only after you click and saves a separate HTML file. An offline bundle checks for updates only when you open the update dialog or check again from there.

## Projektstruktur / Project layout

| Pfad / Path | Inhalt / Purpose |
| --- | --- |
| [Mosaumio.html](Mosaumio.html) | Anwendung und integrierte Hilfe / App and built-in help |
| [assets/brand/](assets/brand/) | Logoentwürfe / Logo concepts |
| [CHANGELOG.md](CHANGELOG.md) | Versionsverlauf / Version history |
| [tests/](tests/) | Synthetische Testbilder, Motivschutz und Pack-&-Go-Prüfungen / Synthetic fixtures, subject protection, and Pack & Go tests |
| [package.json](package.json) | Befehle und Abhängigkeit für Tests / Test commands and dependency |
| [AGENTS.md](AGENTS.md) | Hinweise für Änderungen am Projekt / Project maintenance notes |

### Automatische Releases / Automatic releases

Jeder neue Commit auf `main` erhält ein GitHub-Release mit der passenden `Mosaumio.html`. Der Tag beginnt mit `commit-` und enthält die vollständige Commit-ID. Bei Bedarf lässt sich der Workflow **Release each commit** für den aktuellen Stand von `main` erneut starten.

Each new commit on `main` gets a GitHub release containing its own `Mosaumio.html`. The tag starts with `commit-` and includes the full commit ID. You can also run the **Release each commit** workflow manually for the current tip of `main`.

### Entwicklung / Development

```sh
npm install
npm test
```

Node.js und npm werden für den Release-Build und die Tests benötigt. Generierte Testdateien liegen in `tests/.artifacts/` und werden von Git ignoriert. Die Tests in `npm test` verwenden simulierte Modellergebnisse. `npm run test:offline` nutzt die eingebetteten Modelle.

Node.js and npm are used for building releases and running tests. Generated files go to `tests/.artifacts/` and are ignored by Git. The default suite uses simulated AI results. The offline test runs the embedded models.

### Stockfoto-Szenarien / Stock photo scenarios

`npm run test:timing` misst den ersten und zehn weitere Mischvorgänge mit 10, 50 und 100 Fotos. `node tests/visibility.cjs` prüft mit 100 und 200 Einträgen das Pausieren, Fortsetzen und Exportieren. Der große Test verwendet den Katalog zweimal.

`npm run test:timing` measures the first shuffle and ten consecutive clicks with 10, 50 and 100 photos. `node tests/visibility.cjs` tests pause, resume and export with 100 and 200 entries. The larger test uses the catalog twice.

`npm run test:shuffle` vergleicht pro Fotogruppe fünf identische Ausgangslagen mit 10, 20, 30 und 50 Fotos. Mit `-- --large` sind es 100 Fotos, mit `-- --ai` nach `npm run build` 20 Fotos mit eingebetteter KI. Die JSON-Berichte unter `tests/.artifacts/quick-shuffle*.json` trennen die Vorberechnung vom Klick bis zur Canvas-Aktualisierung und bis zum nächsten Animationsframe. Der Beschnitt beschreibt den Anteil des Originals außerhalb der jeweiligen Kernkachel. Die Überblendung kann Teile davon zeigen.

`npm run test:shuffle` compares five matched starting points per set of 10, 20, 30 and 50 photos. Append `-- --large` for 100 photos or `-- --ai` after `npm run build` for 20 photos with embedded AI. Reports in `tests/.artifacts/quick-shuffle*.json` separate preparation time from click-to-canvas and next animation frame timings. Crop measures the fraction of each original outside its core tile. Some of it can remain visible in the blend.

`npm run test:features` prüft die fünf neuen Funktionen in Chrome mit lokal erzeugten Testbildern. Der Aufruf ist in `npm run test:stock` enthalten.

`npm run test:features` checks the five new features in Chrome using locally generated fixtures. It also runs as part of `npm run test:stock`.

`npm run test:catalog` lädt 50 Fotos von [Lorem Picsum](https://picsum.photos/) und 50 weitere von [Pexels](https://www.pexels.com/license/). 40 der 50 neuen Fotos zeigen Personen, darunter Familien, Gruppen und Sportler. Die Zuordnung in [stock-pexels.json](tests/stock-pexels.json) wurde von Hand geprüft. Die lokale Galerie liegt unter `tests/.artifacts/stock/index.html`. Bilddateien und Berichte bleiben aus Git ausgeschlossen.

`npm run test:stock` prüft neben den Funktionstests 20 Abläufe mit 10, 20, 30 und 50 Fotos sowie sechs weitere Szenarien aus `npm run test:extended`. Sie prüfen P1 nach einem Tausch, das Bildlimit, Trenngruppen, Übergänge, PNG-Export und ein Projekt mit 100 Fotos. `npm run test:stock:ai` lädt optional die echten Modelle und protokolliert die Erkennung pro Foto sowie die Augenprüfung in `tests/.artifacts/ai-stock-report.json`. Die Erkennung mindestens einer Person pro Foto sagt nichts über die Vollständigkeit bei Gruppen aus.

`npm run test:catalog` downloads 50 [Lorem Picsum](https://picsum.photos/) photos and 50 more from [Pexels](https://www.pexels.com/license/). The [manually reviewed catalog](tests/stock-pexels.json) includes 40 new photos featuring people, including families, groups and athletes. Open `tests/.artifacts/stock/index.html` to browse the local gallery. Photos and reports are ignored by Git.

`npm run test:stock` runs the feature tests, 20 scenarios with 10, 20, 30 and 50 photos, and six additional scenarios from `npm run test:extended`. They cover P1 edits after swaps, the photo limit, separation groups, blending, PNG export and a 100-photo project. The optional `npm run test:stock:ai` downloads the actual models and records photo-level detection and eye checks in `tests/.artifacts/ai-stock-report.json`. Detecting one person in a group photo does not imply that every person was found.
