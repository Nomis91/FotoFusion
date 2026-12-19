# FotoFusion
Portable Collage-Anwendung als einzelne HTML-Datei. Lokal im aktuellen Chrome oder Edge öffnen. KI-Modelle bei Bedarf aktivieren und mit Pack & Go für Offline-Nutzung einbetten.

## Entwicklung mit Codex
Diesen Ordner als Workspace öffnen. `npm install` installiert nur die Entwicklungsabhängigkeit für Canvas-Tests, nicht für die Anwendung. `npm test` erzeugt synthetische Testbilder und prüft Platzierung, Schutzmasken, simulierte KI-Ausgaben sowie Pack & Go.

## Aktueller Stand
2.2: Mehrstufige Gesichtssuche, konfigurierbare Motivprioritäten, manuelle Prio 1, Randverstärkung, Vermeidung von Doppelbildern. Echte Modellgenauigkeit auf Originalfotos ist noch nicht geprüft.

## Nächster Codex-Auftrag
Übernimm dieses Projekt 2.2. Lies AGENTS.md. Entwickle gezielt eine robuste Version 2.3: prüfe Motivprioritäten insbesondere bei mehreren Prio-1-Motiven und bei starken Überblendungen, verbessere konkret gefundene Schwächen und ergänze Regressionstests. Erhalte sämtliche Funktionen, Einzel-HTML, Hilfe und Offline-Pack & Go. Aktualisiere die Version und CHANGELOG.md, führe npm test aus. Keine Veröffentlichung ohne ausdrücklichen Auftrag.
