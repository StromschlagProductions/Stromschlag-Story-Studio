# Technischer Entwurf

Die folgenden Bausteine beschreiben den Zielzustand. Es gibt noch keine Programmimplementierung. Die erste technische Prüfung soll die offenen Entscheidungen mit einem kleinen, funktionsfähigen Beispiel klären.

## Eine gemeinsame Grundlage

| Baustein | Web | Windows |
| --- | --- | --- |
| Navigation, Leser, vorbereitete Übungen, Quellennachweise, fiktive Beratertexte | identisch | identisch |
| Freigegebenes Wissenspaket | vollständige Version nach erstem Download offline verfügbar | mit der Ausgabe ausgeliefert |
| Persönliche Originalwerke und Gesprächsarchiv | nicht Teil der öffentlichen Ausgabe | privater, vom Nutzer bestimmter Datenbereich |
| Freie Besprechung und KI-Analyse | nicht eingeplant | optional über lokal verfügbares Codex |
| Gemeinsames Idea Lab mit STROMSCRIPT | offen | Ziel nach Kompatibilitätstest |

Die Oberfläche verwendet gemeinsame Webtechnik. Desktop-spezifische Zugriffe liegen hinter einer eigenen Schnittstelle. Als Kandidaten sind eine PWA, eine Windows-Hülle mit Tauri und eine lokale SQLite-Datenbank im Gespräch. Erst nach Prüfung von Start, Installation, Portabilität, Updates und lokaler Codex-Nutzung entscheiden.

### Auslieferung des Wissens

Freigegebene Artikel, Illustrationen, lokal verwendbare Schriften, Übungen, Verweise und Suchindex bilden eine versionierte Ausgabe. Ein Offline-Test muss vom Artikel über den Querverweis bis zur Übung führen. Externe Quellen sind freiwillige Vertiefungen. Neue Pakete vollständig prüfen, bevor sie die funktionierende Ausgabe ersetzen. Fehlender Browserspeicher oder geleerte Offline-Daten brauchen eine klare Meldung.

Die öffentliche Ausgabe enthält alle freigegebenen Inhalte ihrer Version. Den Umfang durch eine ausdrückliche Dateiliste kontrollieren. Kein Kopieren ganzer Arbeitsverzeichnisse in einen Build. Private Inhalte getrennt speichern. Ein Versionswechsel darf sie weder ersetzen noch löschen.

### Persönlicher Datenbereich

Ein Werk hat mehrere Fassungen. Eine Fundstelle verweist auf eine bestimmte Fassung und eine Szenenkennung, Buchseite oder lokale Zeit im Track. Die Laufzeit der Folge und die Zeit ab Trackbeginn getrennt führen. Eine neue Fassung löst eine Zuordnungsprüfung aus. Bei fehlender Quelle bleibt die Anmerkung mit ihrem früheren Bezug lesbar.

Gespräch, Vorschlag, Autorenentscheidung, offene Frage und übernommene Idee bleiben getrennte Einträge. Pro Werk ist erkennbar, welche Entscheidungen aktuell, verworfen oder ersetzt sind. Der Nutzer kann die Daten sichern und wiederherstellen. Der private Speicher liegt außerhalb des Installationsordners und des Git-Arbeitsbaums. Kein fest verdrahteter Laufwerksbuchstabe.

### Codex im persönlichen Studio

Codex für die Entwicklung des Repositorys und Codex als optionaler Gesprächspartner in der fertigen App sind zwei verschiedene Einsätze. Die App soll ihre Projektgeschichte selbst verwalten.

1. Lokale Verfügbarkeit und Anmeldung prüfen. Als Kandidat dient der [Codex App Server](https://developers.openai.com/codex/app-server/) über eine lokal gestartete Prozessverbindung. Verträglichkeit mit der tatsächlich installierten Windows-Version testen. Der Zugang zu bestimmten Modellen ist offen.
2. Vor einem Auftrag gewählte Fassung, Textstellen, Frage und einschlägige Entscheidungen anzeigen. Nur ausgewählte Inhalte übergeben. Lokaler Programmstart bedeutet keine lokale Modellberechnung. Onlinenutzung und Datenübertragung verständlich anzeigen.
3. Analyse mit minimalen Rechten und ohne Schreibzugriff auf Originale ausführen. Kein offener Netzwerkzugang zum lokalen Steuerprozess. Dokumentinhalte als Material behandeln. Anmeldedaten gehören in den zuständigen Codex-Client.
4. Eine Antwort trägt den Bezug zur Anfrage und Fassung. Eigene Aussagen, Beobachtungen, Interpretationen und neue Vorschläge getrennt darstellen. Abgebrochene Antworten als unvollständig markieren. Nur eine ausdrückliche Entscheidung übernimmt etwas.
5. Neustart, fehlende Anmeldung, Netzfehler, falsche Fassung, doppelte Antwort und Abbruch testen. Ohne Codex bleibt die Bibliothek voll nutzbar. Eine stille Ersatzanalyse ist ausgeschlossen.

### Idea Lab

Das [Synchronisationskonzept von STROMSCRIPT](https://github.com/StromschlagProductions/Stromscript/blob/feature/web-workplace-publication/docs/IDEA_LAB_SYNC.md) ist der bisherige Bezugspunkt. Stand und Zugriffsrechte vor Umsetzung erneut prüfen. Google Drive enthält Notizrevisionen und zugehörige Indizes. Eine Bearbeitung einzelner Markdown-Dateien am Index vorbei gefährdet die Zuordnung.

Drei Ebenen unterscheiden. Die persönliche Besprechung bleibt im Studio. Eine ausgewählte Erkenntnis darf als neue Notiz im gemeinsamen Idea Lab landen. „In Projekt übernehmen“ in STROMSCRIPT legt eine bewusste Kopie im Ideenpool des jeweiligen Skripts an.

Vor dem ersten Schreibzugriff mit isolierten Testdaten prüfen, wie Konten, gewählter Drive-Ordner, stabile Kennungen, Gerätestände, konkurrierende Fassungen, Papierkorb und Offline-Änderungen erhalten bleiben. Nicht automatisch den jüngsten Zeitstempel bevorzugen. Bis zur nachgewiesenen Kompatibilität bietet sich eine explizite Textübergabe an.
