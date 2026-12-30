# Originaloberfläche des Story Studios · 0.2.0 DEV

Verbindliche Grundlage ist das Lesebuch v6 vom 30. Dezember 2026. Die frühere dreispaltige Arbeitsfläche entfällt. Der Einstieg ist das illustrierte Lesebuch mit den drei Originalzugängen Lesebuch, Fachbibliothek und Werkstatt. Die persönliche Fassung übernimmt den Aufmacher mit der Donut-Schachtel, die Reihenfolge der Essays, die Fachbibliothek und die Werkstatt aus dem ausgewählten Paket. Die öffentliche Redaktion verwendet den vorhandenen Beitrag „Wer weiß was?“ und die bereits veröffentlichte Flurillustration.

## Verbindliche Dateien

- [lesen.css](../src/lesen.css) entspricht der gelieferten Datei mit SHA-256 `8c4ba9f746dc7541e98c91f3418e196b8d73b21b32e576e07d604a4cd09ab673`. Bei Gestaltungsänderungen zuerst den neuen Originalstand prüfen. Keine globalen Überschreibungen am Lesetext.
- Inter Regular und Bold sowie Lora Regular, Italic und Bold liegen mit ihren OFL-Lizenzen im Paket. Satzspiegel, responsive Umbrüche, Hinweise, Bildausschnitte, Sprachwechsel und aufklappbare Fundstellen kommen aus der Vorlage.
- Das persönliche HTML wird als geprüfter Dokumentinhalt direkt eingebunden. Die Skripte und Stile eines Archivs laufen nie. Die Suchfunktion in [suche.ts](../src/suche.ts) verwendet den Ablauf des Originals und bekommt ihre Einträge als Daten.
- [style.css](../src/style.css) ergänzt Dialoge, persönliche Texte und Übungen. Zusätzliche Funktionen erreicht man über den Untertitel, den Text links in der Fußzeile oder Alt+M. Der Lesemodus verbirgt auf Wunsch die Kopfzeile und das Kapitelverzeichnis.

## Visuelle Prüfung

Sechs Originalseiten im selben Chromium wie die importierte Fassung prüfen. Die automatisierte Prüfung erfasst jeweils den sichtbaren Ausschnitt bei 1440, 1024 und 390 Pixeln sowie 100, 125 und 150 Prozent. Die Browseremulation kombiniert die entsprechend verkleinerte CSS-Fläche mit der Pixeldichte des Zoomfaktors. Rundung kann die Bildkante um ein Gerätepixel verschieben, auf beiden Seiten gleich. Echte Zoomwechsel im Desktop-Programm ergänzt tests/desktop.mjs. Für die Vergleichsbilder die Standardschriftgröße verwenden. Dateipfade und Aufruf stehen im [Handbuch](HANDBUCH.md).

Private Vergleichsbilder und Texte bleiben außerhalb von Git, Release, automatisierten öffentlichen Tests und Protokollen.
