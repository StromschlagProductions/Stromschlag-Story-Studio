# Technischer Entwurf

0.1.0 DEV verwendet TypeScript und esbuild. Der Build übersetzt eine feste Liste freigegebener Markdown-Quellen mit marked. Ein Service Worker legt pro Inhaltsstand einen eigenen Cache an. Die Windows-Hülle lädt dieselben Dateien lokal. Die folgenden weitergehenden Ziele bleiben teilweise offen.

## Eine gemeinsame Grundlage

| Baustein | Web | Windows |
| --- | --- | --- |
| Navigation, Leser, vorbereitete Übungen, Quellennachweise, fiktive Beratertexte | identisch | identisch |
| Freigegebenes Wissenspaket | vollständige Version nach erstem Download offline verfügbar | mit der Ausgabe ausgeliefert |
| Persönliche Originalwerke und Gesprächsarchiv | nicht Teil der öffentlichen Ausgabe | privater, vom Nutzer bestimmter Datenbereich |
| Freie Besprechung und KI-Analyse | nicht eingeplant | optional über lokal verfügbares Codex |
| Gemeinsames Idea Lab mit STROMSCRIPT | offen | Ziel nach Kompatibilitätstest |

Tauri könnte über Rust und WebView2 Prozesszugriff, lokale Dateien und Updates bereitstellen. Auf Rechnern ohne WebView2 müsste die Laufzeit installiert oder mitgeliefert werden. Electron erlaubt hier denselben Chromium-Stand, node:sqlite und Prozesssteuerung ohne native Zusatzmodule, ein quer gebautes Windows-Paket und plattformübergreifende Oberflächentests. Nachteil ist das größere ZIP. Updates erfolgen vorerst durch getrenntes Entpacken. Eine isolierte Preload-Brücke vermittelt zwischen Renderer und Hauptprozess.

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

## Realisierter Ausschnitt

Die persönliche Ablage verwendet stabile UUIDs und lokale Revisionen mit Sammlungs- und Projektverweisen. Kein Schreiben in STROMSCRIPT. Vor einem späteren Adapter für stromscript.idea-lab v1 sind Gerätezähler, Kausalstände, Konfliktfassungen, Konto-/Rootbindung und Papierkorb zu ergänzen. Das lokale JSON ist kein Drive-Index.

Die installierte CLI und die offizielle App-Server-README wurden geprüft. Der App Server bietet länger laufende Sitzungen und Ereignisse. Für einzelne explizite Aufträge verwendet das Studio den einfacheren CLI-Prozess mit stdin, JSONL, temporärem Arbeitsordner, deaktiviertem Shell-Werkzeug, ohne Nutzerkonfiguration und im Lesemodus. Der Client prüft login status. Jeder Auftrag enthält nur den neu zusammengestellten Kontext. Die Anmeldung verbleibt bei Codex. Die verlinkten Onlinehandbücher [App Server](https://developers.openai.com/codex/app-server/) und [Anmeldung](https://developers.openai.com/codex/auth/) waren im Entwicklungsnetz gesperrt. Die konkrete lokale Windows-Installation separat prüfen.

## 0.2.0 DEV · Lesebuch

Die gemeinsame Web- und Electron-Anwendung lädt die versionierte Gestaltung aus src. Der öffentliche Build verwendet nur die expliziten Eingaben in build.mjs. Die Referenztexte werden weder zur Übersetzung noch für die öffentlichen Prüfungen benötigt. Der Service Worker speichert nur Build-Dateien. Die persönliche Ausgabe nutzt IndexedDB (studio-lesebuch, ausgaben, aktiv). Bei Updates bleibt die bestehende Projektablage mit SQLite und unverändertem Profilpfad erhalten. Auch der lokale Schlüssel für Lesestand und bisherige Lesezeichen bleibt erhalten.

### Format für redaktionelle Updates

- Das ZIP enthält SHA256SUMS.txt mit einer Zeile pro Datei aus Lesebuch, jeweils 64 hexadezimale Zeichen, zwei Leerzeichen und den relativen Pfad. SHA-256 erkennt Übertragungsfehler. Für die Herkunft weiterhin nur eigene vertrauenswürdige Pakete verwenden.
- In Lesebuch liegen index.html, bibliothek.html, werkstatt.html und beliebig viele weitere HTML-Dateien unter stabilen Namen mit gleichbleibenden Ankern. Weitere PNG-Illustrationen und neue Kapitel werden über ihre relativen Dateinamen verlinkt. Interne Ziele und Suchverweise müssen vorhanden sein.
- suche.js enthält wie in v6 die JSON-Liste eintraege vor der Deklaration von feld. Jede Zeile enthält Ziel, Titel, Untertitel und Suchtext. Ausschließlich das JSON wird eingelesen. Texte und Schriften aus unkontrollierten Skripten oder CSS werden nie ausgeführt. Neue Gestaltungsversionen gesondert gegen die gemeinsame Vorlage prüfen.
- Vor der Speicherung prüft src/import.ts die Dateiliste, alle Prüfsummen, Seitenstruktur, erlaubte Tags und Attribute, PNG-Bezüge und Anker. Grenzen für ein Paket sind 80 MB komprimiert und 150 MB entpackt. Eine IndexedDB-Transaktion tauscht den Inhalt aus. Kein Dateischreibzugriff aus dem Archiv. Bilder werden als lokale Blob-URLs eingebunden.
- Neue öffentliche Artikel getrennt freigeben. Die öffentlichen Themenhefte verwenden Überschriften mit eindeutiger Kennung und dazugehörigem Anker. Für neue öffentliche Quellen die Eingabeliste und Querverweise prüfen. Private Vergleichspakete nie in dist oder out ablegen.
