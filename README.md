# Stromschlag Story Studio

**Schreibwerkstatt für Hörspiele**
*LET THEM HEAR IT – DON'T TELL THEM.*

Wie klingt eine leere Station, wenn ausgerechnet dort jemand klingelt? In dieser Werkstatt führen Fragen wie diese von der Hörspielszene zur Dramaturgie und zurück zum eigenen Skript.

**0.2.0 DEV** · Web-App und portable Windows-x64-Ausgabe. [Bedienung, Installation und Entwicklung](docs/HANDBUCH.md) · [Änderungen](CHANGELOG.md)

## Direkt ausprobieren

[Web-App](https://larseickstaedt.de/Stromschlag-Story-Studio/) · Im Bereich „Werkstatt“ lässt sich die private Leseausgabe als ZIP laden. Der Untertitel oder Alt+M öffnet das Studiomenü.

1. Lies [Zimmer 17](werkstatt/ZIMMER-17.md) und vergleiche zwei Reihenfolgen.
2. Stöbere in [Spannung und akustischem Erzählen](wissen/SPANNUNG.md) oder [Die Kunst des Weglassens](wissen/VERDICHTUNG.md). Die beiden Hefte enthalten je 17 kurze Einträge.
3. Vergleiche [Hörspiel- und Drehbuchbeispiele](wissen/WERKANALYSEN.md) mit deiner eigenen Szene. Die [Quellennotizen](wissen/QUELLEN.md) zeigen, wie weit die Prüfung reicht.

## Projekt weiterführen

| Frage | Einstieg |
| --- | --- |
| Was soll das Studio können? | [Konzept und Entscheidungen](docs/KONZEPT.md) |
| Wie arbeitet man darin? | [Oberfläche und Bedienung](docs/DESIGN.md) |
| Was teilen sich Web und Desktop? | [Architektur und Daten](docs/ARCHITEKTUR.md) |
| Was ist erledigt und was folgt? | [Aufgabenkatalog](docs/BACKLOG.md) |
| Welche Regeln gelten für die Arbeit im Repository? | [AGENTS.md](AGENTS.md) |

Dieses eigenständige Projekt gehört zur Produktfamilie von Stromschlag Productions. [STROMSCRIPT](https://github.com/StromschlagProductions/Stromscript) bleibt das separate Schreibprogramm. Die persönliche Sammlung von Originalwerken, Gesprächsverläufen und Entwürfen bleibt außerhalb dieses Repositorys.

## Lesebuch und Werkstatt

[Windows x64 und Web-Paket](https://github.com/StromschlagProductions/Stromschlag-Story-Studio/releases/tag/v0.2.0-dev) · [Handbuch](docs/HANDBUCH.md)

Mit Node 24 im Projektordner `npm ci`, dann `npm run build` und `npm start`. Für die Browserausgabe das Verzeichnis dist über localhost oder HTTPS bereitstellen. Die Bibliothek funktioniert ohne Anmeldung. Persönliche Texte und freie Codex-Gespräche sind der Desktop-Ausgabe vorbehalten.

![Öffentliche Startseite](docs/bilder/lesebuch.png)
