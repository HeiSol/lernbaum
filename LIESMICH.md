# Lernbaum – Phase 1

Lern-App für Klasse 6 (Niedersachsen): Mathe und Deutsch üben, ein Baum wächst mit.
Alle Daten bleiben auf dem Gerät (localStorage). Kein Konto, kein Tracking, keine Verbindung zu fremden Servern.

## Auf das iPad bringen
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
