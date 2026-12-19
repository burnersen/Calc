# Calc

**Deutsch** · [English](README.en.md)

[![Läuft offline](https://img.shields.io/badge/l%C3%A4uft-offline-2563eb)](ANLEITUNG.md#offline-und-als-app)
[![Lizenz: AGPLv3](https://img.shields.io/badge/Lizenz-AGPLv3-blue)](#lizenz)
[![Ko-fi](https://img.shields.io/badge/Ko--fi-Unterst%C3%BCtze%20mich-FF5E5B?logo=kofi&logoColor=white)](https://ko-fi.com/burnersen)

**[⬇️ Neuestes Release herunterladen](../../releases/latest)** · **[☕ Spendier mir einen Kaffee](https://ko-fi.com/burnersen)**

Ein Taschenrechner mit drei Modi: **Einfach** für schnell zwischendurch, **Wissenschaftlich** wie der Schulrechner von früher und **Büro** als Tischrechner mit mitlaufendem Papierstreifen und Werkzeugen für die Buchhaltung (MwSt, Dreisatz, Skonto, Zinsen …). Dazu vier **Extras**: ein **Rechenblatt** zum Rechnen wie auf einem Notizzettel, **Datum & Zeit** mit Arbeitstagen und Feiertagen aller Bundesländer, ein **Umrechner** für Einheiten und Währungen mit den Tageskursen der EZB und ein **Graph** mit Nullstellen, Hoch- und Tiefpunkten. Siebzehn Designs mit plastischen Tasten, eigene Farben und eigenes Hintergrundbild, Deutsch und Englisch. Läuft im Browser und als App auf Handy, Tablet und Computer, randlos im Vollbild, und hält sich selbst aktuell.

Calc ist eine Web-App zum Installieren (PWA). Einmal geöffnet, liegt alles auf dem Gerät, und Calc läuft danach **komplett ohne Internet**, dauerhaft. Es gibt keinen Server, kein Konto, keine Datenbank. Alles, was du speicherst, bleibt in deinem Browser. Im Browser laufen schlichtes JavaScript und CSS, keine Frameworks, keine Abhängigkeiten, kein Build-Schritt, nichts wird von fremden Servern geladen. Einzige Ausnahme: wer den Währungsrechner benutzt, holt einmal am Tag die Wechselkurse der EZB ab (über den freien Dienst Frankfurter, ohne Konto, ohne Daten von dir).

`calc-install.php` hochladen, im Browser öffnen, fertig. Oder das ZIP entpacken und hochladen, das läuft auf jedem Webspace, auch ganz ohne PHP.

<p align="center">
  <img src="docs/de/einfach.png" alt="Einfacher Modus im Design Schulklassiker: LCD-Anzeige, plastische Tasten" width="250">
  <img src="docs/de/wissenschaftlich.png" alt="Wissenschaftlicher Modus im Design Schulrechner: grünliche LCD-Anzeige mit 7-Segment-Ziffern, Zweitbelegung goldgelb über den Tasten" width="250">
  <img src="docs/de/buero.png" alt="Büro-Modus im Design Papier: oben der Papierstreifen mit Notizen, darunter Anzeige und große Tasten" width="250">
</p>

> 💜 Gefällt dir Calc? Ein ⭐ auf GitHub ist die einfachste Art, mir das zu sagen.

## Installation

Calc braucht nur einen Webspace mit **HTTPS** (ohne HTTPS gibt es keine Installation als App und keinen Offline-Betrieb). Kein PHP nötig, keine Datenbank.

**Mit dem Installer (braucht PHP 7.0 oder neuer):**

1. Aus dem [neuesten Release](../../releases/latest) die Datei `calc-install.php` herunterladen.
2. In ein Verzeichnis auf dem Webspace hochladen, z. B. `/calc/`. PHP muss dort schreiben dürfen.
3. `https://deine-adresse/calc/calc-install.php` im Browser öffnen und auf „Jetzt installieren“ klicken. Der Installer legt `index.html`, `sw.js`, `manifest.webmanifest` und den Ordner `app/` an, prüft jede Datei per Prüfsumme und löscht sich danach selbst.

**Von Hand (geht überall, auch ohne PHP):** `calc-<Version>.zip` aus dem Release entpacken und den Inhalt des Ordners `calc/` hochladen.

**Lokal ausprobieren:** im Ordner einen kleinen Webserver starten, z. B. `php -S localhost:8000` oder `python3 -m http.server`, und `http://localhost:8000` öffnen.

## Aktualisieren

**Von selbst (ab 1.1.0, mit PHP):** der Installer legt `calc-update.php` an. Calc ruft die Datei beim Start leise auf, und höchstens alle 10 Minuten schaut sie bei GitHub nach dem neuesten Release. Ist es neuer, lädt sie den Installer, prüft die Prüfsumme aus `SHA256SUMS` und jede einzelne Datei und tauscht dann alles in einem Rutsch aus. Nie eine ältere Version, bei jedem Fehler bleibt alles, wie es war. Was zuletzt passiert ist, zeigt `calc-update.php?status`. Abschalten: eine leere Datei `.calc-noupdate` in den Ordner legen.

**Von Hand:** den neuen `calc-install.php` hochladen und aufrufen, oder das neue ZIP darüber entpacken. Wer Calc schon benutzt, bekommt die neue Version beim nächsten Öffnen. Einstellungen, Verlauf und Streifen bleiben auf den Geräten erhalten, sie liegen ja nie auf dem Server.

## 📖 Mehr

**[Ausführliche Anleitung](ANLEITUNG.md):** alle Designs und Bilder, die drei Modi und die Extras im Detail, Bedienung und Tastatur, Offline und als App, Aufbau und Gut zu wissen.

## ☕ Unterstützen und Haftung

Wenn dir Calc Zeit spart, kannst du mir [auf Ko-fi einen Kaffee spendieren](https://ko-fi.com/burnersen). ☕

Calc ist kostenlose Hobby-Software ohne jede Gewähr, Nutzung auf eigene Gefahr. Für wichtige Berechnungen (Steuer, Buchhaltung, Prüfungen) bitte Ergebnisse gegenprüfen. Siehe Abschnitte 15 und 16 der [Lizenz](LICENSE).

## Lizenz

GNU Affero General Public License v3.0, siehe [LICENSE](LICENSE). Die Schriften stehen unter der SIL Open Font License 1.1, die Lizenztexte liegen in `app/fonts/`.
