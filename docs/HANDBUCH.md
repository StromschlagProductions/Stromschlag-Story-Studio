# Einstieg in 0.1.0 DEV

## Lesen und ausprobieren

Auf einer HTTPS-Ausgabe warten, bis „Offline verfügbar“ erscheint. Beim ersten Besuch Internetzugang erlauben. Die lokale Kopie kann durch Löschen der Websitedaten oder Platzmangel verschwinden. Dann online neu laden. Auf schmalen Geräten öffnen die äußeren Schalter in der Kopfzeile Navigation und Beratung.

Öffne „Zimmer 17“. Lies die Übergabe einmal vor und einmal nach dem Ruf, dann ganz ohne Hinweis. Ändere erst danach den Klang. Gold hebt die verschobene Zeile hervor. Das ist eine Leseübung ohne Tonspur. Unter dem Skript stehen die Originalfassung und weiterführende Fragen. Suche „Mixer“ oder „INF-01“, folge einem Link und spring mit den Pfeilen zurück. A− und A+ ändern die Größe. Lesezeichen und Leseposition gelten für dieses Browserprofil.

## Windows x64

Das ZIP in einen neuen Ordner entpacken und „Stromschlag Story Studio.exe“ starten. Alle Begleitdateien zusammenlassen. Die unsignierte Entwicklungsfassung enthält Electron und SQLite. Für Windows 11 x64 vorgesehen. Keine separate Node- oder WebView2-Installation erforderlich. Bei einer Warnung Herkunft und Prüfsumme prüfen. Vor Updates sichern und die neue Version getrennt entpacken.

Die App speichert eigene Inhalte unverschlüsselt unter `%APPDATA%\Stromschlag Story Studio\studio.sqlite`. Schütze Konto und Sicherungen. In den Einstellungen „Texte und Gespräche sichern“ wählen und einen neuen JSON-Dateinamen außerhalb des Programmordners angeben. „Wiederherstellen“ prüft die Sicherung und ersetzt nach Zustimmung den aktuellen Textbestand. Der vorige Stand bleibt als .bak im Datenordner und kann als .json kopiert werden. Lokale Darstellung, Lesezeichen, Programmpfad und Bild gehören zum Geräteprofil und sind nicht Teil dieser Textsicherung.

Für das persönliche Doppelporträt in Einstellungen „Originalbild laden“ wählen und die eigene Datei aus STROMSCRIPT, Branch feature/web-workplace-publication, assets/assistants/george-steven-original.webp öffnen. Nur das geprüfte Original wird als lokale Kopie akzeptiert. Die öffentliche Grafikfreigabe steht aus.

## Schreiben und beraten

Lege unter „Meine Geschichten“ eine Geschichte an. Lege im Idea Lab eine Sammlung und eine Notiz an. Wähle im Notizeditor Sammlung, Geschichte und optional eine Kategorie. Änderungen werden sofort lokal gespeichert. Das Gesprächsarchiv zeigt einzelne Anfragen mit ihren Antworten. „Gespräch fortsetzen“ legt die Antwort als bearbeitbares Material vor. Über „Weitere Projektinformationen“ lassen sich zusätzliche Texte auswählen. Die Projektzuordnung ist lokal. Es gibt keinen Drive-Abgleich.

Für freie Fragen ist eine aktuelle native Codex-CLI mit `exec --ignore-user-config --ephemeral --json` erforderlich. In PowerShell `codex --version` und `codex login status` prüfen, gegebenenfalls `codex login` verwenden. Bei einer npm-Installation mit cmd-Shim die echte codex.exe im Installationsverzeichnis auswählen. Nur einer vertrauenswürdigen Installation Zugriff geben. In den Einstellungen „Anmeldung prüfen“. Die App liest keine Token und verlangt keinen eigenen Schlüssel. Tarif, Modellzugang und Netzverbindung liegen bei Codex.

Markiere optional einen Ausschnitt im Editor, wähle „Besprechen“, prüfe Material und Frage, dann „Übertragung prüfen“. Erst „Jetzt senden“ startet den Onlineauftrag über Codex. Vorbereitete Tipps bleiben offline. Antworten erscheinen rechts nach Abschluss. „Abbrechen“ beendet die lokale Anfrage. Bereits übertragene Daten können nicht zurückgerufen werden. Eine Antwort wird nur auf Wunsch als neue Notiz kopiert.

Persönliche Abnahme mit Testdaten: „Eine Uhr klingelt in der leeren Station.“ Frage nach zwei möglichen Klangfolgen. Prüfe Antwort, Neustart, Gesprächsarchiv und Fortsetzung. Starte eine zweite Anfrage und brich sie ab. Sichere die Testtexte, ändere die Notiz und stelle die Sicherung wieder her.

## Entwicklung

Node 24 und npm, im Repository:

- `npm ci`, dann `npm run build` für Typprüfung, Inhaltsprüfung und PWA in dist.
- `python3 -m http.server 8123 --bind 127.0.0.1 -d dist` für einen lokalen Test.
- `npx playwright-core install chromium`, dann `npm test`. Alternativ CHROMIUM auf eine vorhandene Chromium-Datei setzen. Der CLI-Doppeltest verwendet eine POSIX-Shell.
- `npm start` startet die Desktop-Entwicklung. `node tests/desktop.mjs` prüft Eingaben und Neustart in einem temporären Profil mit grafischer Sitzung.
- `npm run windows` benötigt curl, prüft das Electron-Archiv gegen die im npm-Paket hinterlegte SHA-256 und erzeugt das ZIP in out. Optional ELECTRON_ZIP als lokaler Archivpfad. Unter Windows startet `& '.\out\Windows\Stromschlag Story Studio.exe' --studio-smoke` mit isoliertem Profil. Exitcode 0 erfordert Szene, persönliche Navigation und SQLite-Zugriff.
- GitHub Actions baut bei Push auf main und manuell. In Settings → Pages „GitHub Actions“ wählen. Vor einer Freigabe den Starttest und das Artefakt prüfen. Releases mit eigener Versionsnummer und Prüfsumme kennzeichnen.

Die erste Freigabe wird aus dem erfolgreichen Windows-Artefakt und einem neuen Web-Build des gleichen Commits als GitHub-Prerelease erstellt. Den Release-Schritt nur für eine neue Versionsnummer anpassen. Pages-Deployment und Release laufen unabhängig voneinander. Der Pages-Schritt prüft nach Bereitstellung Titel und Artikelkennung über die öffentliche URL.

Die Desktop-Prüfung deckt auch das Neuladen nach einer Sicherungswiederherstellung ab. Im Linux-Test liefert ein lokaler Testprozess die synthetische Antwort für die Wiederaufnahme eines Gesprächs.
