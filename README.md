# Mosaumio

**Portable Fotocollagen mit Motivschutz und weichen Übergängen.**

**Portable photo collages with subject protection and soft blending.**

[Deutsch](#deutsch) · [English](#english) · [Projektstruktur / Project layout](#projektstruktur--project-layout)

## Deutsch

Mosaumio läuft als einzelne HTML-Datei im Browser. Du kannst Motive per KI oder Bildkontrast erkennen lassen, wichtige Bereiche von Hand schützen und die Collage als JPG, PNG oder WebP mit bis zu 8.000 Pixeln pro Seite exportieren.

1. [Mosaumio.html](Mosaumio.html) herunterladen und lokal in Chrome oder Edge öffnen.
2. Fotos hinzufügen, Collage-Stil wählen und bei Bedarf den Motivschutz anpassen.
3. Über **Bild exportieren** die Collage speichern. Über **Projekt speichern** bleiben auch Originale, Einstellungen und Markierungen bearbeitbar.

Unter **Motive → Markierungsform** stehen Rechteck, Kreis, Oval und Freihand zur Auswahl. Beim Loslassen schließt sich die Freihandkontur. Die Übergangsform **Geschwungen** rundet die Ecken zwischen Fotos ab. Die Stärke bestimmst du mit **Weiche Übergänge**.

Ältere Projektdateien mit der Endung `.fotofusion` lassen sich weiterhin öffnen.

Die Fotos werden lokal verarbeitet. Die optionale KI lädt beim ersten Aktivieren öffentliche Modelldateien. **Pack & Go** kann sie für den Offline-Betrieb in die HTML-Datei einbetten. Hilfe, Diagnose und der Sprachschalter befinden sich direkt in der Anwendung.

Beim Start prüft Mosaumio auf GitHub nach Updates und zeigt eine verfügbare Version in der Kopfleiste an. Der Download startet erst auf Klick und speichert eine separate HTML-Datei. Ein Offline-Paket prüft Updates nur, wenn du den Update-Dialog öffnest oder dort erneut prüfst.

## English

Mosaumio runs as a single HTML file in your browser. Detect subjects using AI or local contrast, protect important areas by hand, and export your collage as JPG, PNG, or WebP at up to 8,000 pixels per side.

1. Download [Mosaumio.html](Mosaumio.html) and open it locally in Chrome or Edge.
2. Add photos, choose a collage style, and adjust subject protection as needed.
3. Select **Export image** to save the collage. **Save project** keeps the original photos, settings, and marks editable.

In **Subjects → Selection shape**, choose Rectangle, Circle, Oval or Freehand. Freehand paths close on release. **Curved** rounds the corners where photos meet. Adjust the strength with **Soft transitions**.

You can still open older project files with the `.fotofusion` extension.

Photos are processed locally. The optional AI downloads public model files when first enabled. **Pack & Go** can embed them in the HTML file for offline use. Help, diagnostics, and the language selector are built into the app.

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

Node.js und npm werden nur für die Tests benötigt. Generierte Testdateien liegen in `tests/.artifacts/` und werden von Git ignoriert. Die KI-Tests verwenden simulierte Modellausgaben.

Node.js and npm are only needed for tests. Generated files go to `tests/.artifacts/` and are ignored by Git. AI tests use simulated model output.

### Stockfoto-Szenarien / Stock photo scenarios

`npm run test:stock` prüft 20 Bedienabläufe in Chrome. Für 10, 20, 30 und 50 Bilder gibt es jeweils fünf Fälle: Favorit und Mischen, Motivschutz und Tastatur, Übergänge und Format, Suche und Seitenleisten sowie Export und Projektdatei. Die Fotos kommen von [Lorem Picsum](https://picsum.photos/) und bleiben in der ignorierten Testablage. GitHub Actions speichert den Bericht und die Quellenliste.

`npm run test:stock` runs 20 Chrome scenarios, five for each photo count (10, 20, 30, and 50). It covers shuffling with a favorite, subject protection and keyboard navigation, blending and format, search and sidebars, and exporting and reopening a project. Photos from [Lorem Picsum](https://picsum.photos/) stay in the ignored test directory. GitHub Actions saves the report and photo credits.
