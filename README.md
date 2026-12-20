# FotoFusion
Portable Collage-Anwendung als einzelne HTML-Datei. Lokal im aktuellen Chrome oder Edge öffnen. KI-Modelle bei Bedarf aktivieren und mit Pack & Go für Offline-Nutzung einbetten.

## Entwicklung mit Codex
Diesen Ordner als Workspace öffnen. `npm install` installiert nur die Entwicklungsabhängigkeit für Canvas-Tests, nicht für die Anwendung. `npm test` erzeugt synthetische Testbilder und prüft Platzierung, Schutzmasken, simulierte KI-Ausgaben sowie Pack & Go.

## Aktueller Stand
Die Oberflächensprache lässt sich oben zwischen Deutsch und Englisch umschalten.
Beide Seitenleisten lassen sich in der Werkzeugleiste ein- und ausblenden. Die Einstellungsgruppen sind einzeln aufklappbar.

FotoFusion bietet einen KI-Modus und einen Kontrastmodus für die automatische Motivwahl. Die Fotoleiste lässt sich links, unten, rechts oder oben platzieren. Der Bildexport unterstützt bis zu 8.000 Pixel Kantenlänge bei höchstens 24 Megapixeln.

Manuelle Motivmarkierungen stehen in beiden Modi zur Verfügung. Die KI-Erkennung wurde mit simulierten Ausgaben getestet.
