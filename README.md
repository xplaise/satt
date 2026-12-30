# Satt

Kalorien- und Fasten-Tracker als Web-App für den Home-Bildschirm. Kein Build-Schritt, kein Server-Code, keine Konten.

## Aufs iPhone bringen (GitHub Pages)

Die Kamera funktioniert nur über HTTPS, deshalb müssen die Dateien auf einem Webserver liegen.

1. Neues öffentliches Repository auf GitHub anlegen.
2. ZIP entpacken und den Inhalt des Ordners `satt` hochladen, samt Unterordner `lib`. `index.html` muss ganz oben liegen.
3. Settings > Pages > Source: „Deploy from a branch“, Branch `main`, Ordner `/ (root)`.
4. Die angezeigte Adresse in Safari öffnen, dann Teilen > Zum Home-Bildschirm.

Erst danach das Profil anlegen: Safari und die App auf dem Home-Bildschirm haben getrennte Speicher.

Auf einem eigenen Server reicht ein statisches Verzeichnis mit gültigem Zertifikat. `.wasm` sollte als `application/wasm` ausgeliefert werden.

## Daten

Alle Einträge liegen im localStorage des Geräts. Suchbegriffe und Barcodes gehen an Open Food Facts, Fotos und Beschreibungen der Foto-KI sowie die Wochenzahlen für den Rückblick an Google. Den Gemini-Schlüssel trägst du in der App ein (Profil > Foto-KI). Schreib ihn nie in eine Datei in diesem Repository. Sicherung: Profil > Sichern.

## Dateien

- `app.js`: Logik und Ansichten
- `extra.js`: Wochenplan, Einkauf, Gewohnheiten, Auswertungen
- `ai.js`: Foto-Erkennung mit Google Gemini
- `week.js`: Wochenrückblick
- `units.js`: Stückgewichte, Größen und weitere Lebensmittel
- `say.js`: versteht Sätze wie „1 Scheibe Toast mit 3 Eiern“
- `sport.js`: Sportarten, Intensität und Verbrauch
- `data.js`: Lebensmittel, Rezepte, Artikel
- `sw.js`: Offline-Betrieb. Nach Änderungen die Nummer in `V` erhöhen, sonst zeigt das iPhone die alte Version.
- `lib/`: zxing-wasm 3.1.0 (MIT)

Produktdaten: Open Food Facts (ODbL).
