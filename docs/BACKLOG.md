# Aufgabenkatalog

Stand 29. Dezember 2026. **Erfasst** bedeutet geplant. **Entwurf** bedeutet, dass Lesematerial oder eine Spezifikation vorliegt. **Geprüft** erfordert einen nachweisbaren Test des jeweiligen Ergebnisses.

## Aktueller Stand

| ID | Stand | Ergebnis |
| --- | --- | --- |
| S01 | Erledigt | Repository mit Projektregeln, Entscheidungsliste, Architektur und Bedienkonzept initialisiert. |
| R01 | Entwurf | 34 kurze Artikel aus zwei Forschungssträngen mit erhaltenen Kennungen. Offene Quellenprüfung siehe [Quellen](../wissen/QUELLEN.md). |
| R02 | Entwurf | [Zimmer 17](../werkstatt/ZIMMER-17.md) als lesbare Werkstatteinheit mit Varianten und vorbereiteten Kommentaren. |
| R03 | Entwurf | [Werkanalysen](../wissen/WERKANALYSEN.md) mit Fundstellen und Hinweisen zum Prüfstand. |

## Entwicklungsauftrag 001 · 0.1.0 DEV

| ID | Priorität | Aufgabe und überprüfbares Ergebnis |
| --- | --- | --- |
| T01 | Zuerst | Weboberfläche und Windows-Hülle am selben Beispiel testen. „Zimmer 17“ öffnet sich auf beiden Plattformen aus denselben Inhalten. Varianten und Lesemodus funktionieren bei 125 und 150 Prozent. Entscheidung über Technik und Portabilität dokumentieren. |
| T02 | Zuerst | Auf einem Windows-System die lokale Codex-Verbindung mit erfundenem Text prüfen. Anfrage, sichtbare Antwort, Abbruch, fehlende Anmeldung und Neustart nachweisen. Ohne Codex bleibt die Übung verfügbar. |
| T03 | Zuerst | Persönliche Notiz, Gespräch und eine ausdrücklich getroffene Entscheidung speichern, nach Neustart wiederfinden und aus einer Sicherung wiederherstellen. Keine Originaldatei verändern. |
| T04 | Zuerst | Freigabeliste für öffentliche Dateien und automatisierte Prüfungen auf private Testmarker, ungültige Quellenanker und doppelte Artikelkennungen einrichten. Sauberen Windows-Build und Offline-Webtest dokumentieren. |

## Danach

| ID | Aufgabe | Abnahme |
| --- | --- | --- |
| B01 | Bibliothek und Volltextsuche | Über Begriff, Autor und Werk zum selben Beitrag gelangen, mit Rücksprung zur Leseposition. Offline nach vollständigem Download testen. |
| B02 | George und Steven | Vorbereitete Perspektiven in beiden Ausgaben. Freier Dialog am Desktop mit offengelegtem Material, Projektbezug und Wiederaufnahme. |
| B03 | Werkarchiv | Private Fassungen, Quellenstatus und Fundstellen verwalten. Zu einem passenden Skriptabsatz oder einer Zeit in einer lokalen Aufnahme springen. |
| B04 | Persönliche Stoffwelten | Innerhalb einer Reihe entscheiden, was nur für eine Folge und was für mehrere Werke gilt. Keine ungewollte Vermischung von Stoffen. |
| B05 | Auf den Punkt bringen | Zielzeit frei setzen. Vorschläge mit Fundstelle, erwarteter Wirkung, Verlust, Folgeprüfung und Rücknahme einzeln auswählen. Keinen Zwang zur Kürzung erzeugen. |
| B06 | Idea Lab | Getrenntes Testkonto, zwei Geräte, konkurrierende Offline-Änderungen und Papierkorb prüfen. Übernommene Idee bleibt von ihrer Ursprungsfassung unterscheidbar. |
| B07 | Varianten ausprobieren | Übungen zu Stimmen, Auslassungen, hörbaren Hinweisen und Übergängen. Eigene Hörbeispiele mit geklärter Nutzung vorsehen. |
| B08 | Veröffentlichung und Pflege | Hosting, Windows-Verteilung, Updates, Sicherung vor Migration und Rückfall auf die letzte vollständige Wissensausgabe klären und testen. |

## Redaktion und Forschung

- **R04 · Modelle.** Kapitelweise Quellenprüfung für Field, Snyder, Vogler und Stein. Campbell, Harmon und ergänzende Modelle getrennt dokumentieren. Erste Vergleichsfrage „Was verändert sich am Midpoint?“
- **R05 · Verdichten.** Die drei Adaptionen bei Stolze und die Gegenüberstellung bei Leffler vertiefen. Nachweis der jeweiligen Fassung. Karpatenhund und Gespensterschloss bis zum Primärvergleich als offen führen.
- **R06 · Hörstudien.** MONSTER 1983, Tag 1 und Tag 2, vollständig mit Szenen- und Zeitprotokoll prüfen. Vergleich mit Dark Maine, VIDAN und Hurricane nur bei ausreichender Materialbasis. Einzelne Befunde nicht vorschnell verallgemeinern.
- **R07 · Drehbücher.** Entwurfsstände, Besetzung der Autorenrollen, OCR und Seitenbezüge prüfen. Werkbeispiele zu Lucas, Spielberg und Carpenter vertiefen. Drehbuch, fertiges Werk und Rückblick auseinanderhalten.
- **R08 · Eigene Werke.** Private Beispielfassungen und alternative Modellzuordnungen prüfen. Die Übungen „Halbe Szene“, „Drei zu eins“, „Erklärdialog hörbar machen“, „Prosa adaptieren“, „Zielzeiten vergleichen“ und „Logik nach dem Schnitt“ ausarbeiten.
- **R09 · Redaktionelle Prüfung.** Wissenschaftliche Aussagen am Original nachweisen. Feste Wortbudgets, Aufmerksamkeitsschwellen und pauschale Einsparquoten nicht als Tatsachen ausliefern. Barrierearme Lesefassung und Quellenrechte prüfen.

## Verlauf

**29.12.2026** · Erste Dokumentation und redaktionelle Arbeitsfassung. Noch kein ausführbarer Produktstand. Der nächste technische Entscheidungspunkt ist der gemeinsame Arbeitsweg T01 bis T04.

## Prüfnachweis 0.1.0 DEV

- T01 und B01 · Gemeinsame Oberfläche, Offline-Browsertest über alle 34 Artikel und fünf Analysen, neun Varianten und sechs Breiten geprüft. Windows-x64-Paket erzeugt. Erster nativer Windows-Start mit SQLite und Navigation auf GitHub Actions erfolgreich. Electron unter Linux bei 100, 125 und 150 Prozent geprüft.
- T02 und B02 · Redaktionelle Beratung und CLI-Prozess umgesetzt. Fehlende Installation, fehlende Anmeldung, Abbruch, Antwort und Limit kontrolliert getestet. Gespräch mit Testprozess nach Neustart wiederaufgenommen. Lokaler Import des Originalbilds und Seitenverhältnis geprüft. Cloud-Liveversuch ohne Antwort. Persönlicher Windows-Livetest offen.
- T03 · SQLite-Neustart und Wiederherstellung über die Desktop-Oberfläche mit Testdaten sowie Desktop-Neustart mit Projekt und Notiz geprüft. Kein Drive-Abgleich.
- T04 · Freigabeliste, Kennungen, interne Verweise und privater Testmarker im Build geprüft. Öffentlicher Betrieb separat abzunehmen.

## Entwicklungsauftrag 002 · 0.2.0 DEV

- T01, B01 und B02 · Gemeinsame Lesebuchoberfläche und private Originalfassung. 54 von 54 Vergleichspaaren bei Standardschrift pixelgleich. Zimmer 17, Begleiter und frühere Artikel über das Studiomenü.
- T02, T03 und B06 · Keine Modell- oder Drive-Erweiterung. Elektronische Ablage von Projekten, Notizen und Gesprächen unverändert. Neustart, Textsicherung und Paketwechsel mit synthetischen persönlichen Daten geprüft.
- T04 und B08 · Getrennte Freigabeliste und lokale Paketprüfung mit atomarer Aktualisierung. GitHub Actions prüft öffentliche Ausgaben und Windows-Start.
- R04 und R09 · Vorhandene Lesefassung einschließlich Einführung und 18 Kapiteln lokal übernommen. Keine neue redaktionelle Forschung oder öffentliche Auszugsfreigabe. Der fachliche Prüfstand der Texte bleibt unverändert.
