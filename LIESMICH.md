# Lernbaum – Phase 1

Lern-App für Klasse 6 (Niedersachsen): Mathe und Deutsch üben, ein Baum wächst mit.
Alle Daten bleiben auf dem Gerät (localStorage). Kein Konto, kein Tracking, keine Verbindung zu fremden Servern.

## Auf iPhone und iPad bringen (GitHub Pages)
1. Repository auf öffentlich stellen: Settings, ganz unten „Change visibility“, „Make public“.
   Im Code stehen keine persönlichen Daten. Lernstand und Spitzname bleiben nur auf dem Gerät.
2. Settings, Pages: bei „Branch“ `main` und `/ (root)` wählen, Save.
3. Nach 1 bis 2 Minuten läuft die App unter https://heisol.github.io/lernbaum/
4. In Safari öffnen, Teilen-Symbol, „Zum Home-Bildschirm“.

## Alternative: eigener Webspace
1. Den Ordner auf einen Webspace mit HTTPS hochladen (am besten ein Anbieter mit Servern in Deutschland).
   HTTPS ist nötig, damit die App offline funktioniert.
2. Auf dem iPad die Adresse in Safari öffnen.
3. Teilen-Symbol, dann „Zum Home-Bildschirm“. Die App startet ab jetzt wie eine normale App, auch ohne Internet.

## Dateien
- `index.html` – Gerüst und Gestaltung (responsiv für iPad und Handy)
- `content.js` – Aufgaben (Mathe wird erzeugt, Deutsch ist handgeschrieben)
- `app.js` – Übungseinheit, Fehlerheft, Lernbaum, Einstellungen
- `sw.js`, `manifest.webmanifest`, `icons/` – Offline-Betrieb und App-Symbol

## Datensicherung
In den Einstellungen: „Sicherung herunterladen“ und „Sicherung laden“.
