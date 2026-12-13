# Calc

**Deutsch** · [English](README.en.md)

[![Läuft offline](https://img.shields.io/badge/l%C3%A4uft-offline-2563eb)](#offline-und-als-app)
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

<h3 align="center">Neu in 1.3.0</h3>

<table>
  <tr>
    <td align="center" width="33%"><img src="docs/de/waehrung.png" alt="Währungsrechner: 250 Euro in alle Währungen, Kurse der EZB mit Datum" width="230"><br><sub>Währungen mit EZB-Kursen</sub></td>
    <td align="center" width="33%"><img src="docs/de/waehrung-buero.png" alt="Büro-Werkzeug Währung mit Knopf für den aktuellen EZB-Kurs" width="230"><br><sub>EZB-Kurs mit einem Tipp im Büro</sub></td>
    <td align="center" width="33%"><img src="docs/de/regler.png" alt="Farbmischer beim Ziehen am Farbton-Regler: das Fenster ist weg, die Gleich-Taste färbt sich live" width="230"><br><sub>Beim Ziehen siehst du den Rechner</sub></td>
  </tr>
  <tr>
    <td align="center"><img src="docs/de/hintergrund.png" alt="Einfach im Design Nacht mit eigenem Hintergrundbild als Gehäuse" width="230"><br><sub>Eigenes Hintergrundbild</sub></td>
    <td align="center"><img src="docs/de/farbmischer.png" alt="Farbmischer mit Reglern für Farbton, Sättigung und Helligkeit, Farbwähler und Farbverlauf-Schalter" width="230"><br><sub>Farbmischer mit Reglern</sub></td>
    <td align="center"><img src="docs/de/quer-einfach.png" alt="Einfach im Querformat am Handy: lange Zahl passt ganz in die Anzeige" width="230"><br><sub>Quer passt jede Zahl</sub></td>
  </tr>
</table>

<h3 align="center">Designs</h3>

<table>
  <tr>
    <td align="center" width="33%"><img src="docs/de/klassik.png" alt="Wissenschaftlich im Design Schulklassiker, schieferblau mit weißen Tasten" width="230"><br><sub>Schulklassiker (Start-Design)</sub></td>
    <td align="center" width="33%"><img src="docs/de/solar.png" alt="Wissenschaftlich im Design Solar mit Solarzelle" width="230"><br><sub>Solar</sub></td>
    <td align="center" width="33%"><img src="docs/de/grafik.png" alt="Einfach im Design Grafikrechner" width="230"><br><sub>Grafikrechner</sub></td>
  </tr>
  <tr>
    <td align="center"><img src="docs/de/achtziger.png" alt="Büro im Design Achtziger: Alu-Gehäuse, Segmentziffern" width="230"><br><sub>Achtziger</sub></td>
    <td align="center"><img src="docs/de/nacht.png" alt="Wissenschaftlich im Design Nacht" width="230"><br><sub>Nacht: tiefes Dunkel mit Bernstein</sub></td>
    <td align="center"><img src="docs/de/aurora.png" alt="Einfach im Design Aurora mit Glas-Tasten" width="230"><br><sub>Aurora: Nordlicht hinter Glas</sub></td>
  </tr>
  <tr>
    <td align="center"><img src="docs/de/retro.png" alt="Einfach im Design Retro mit leuchtenden Ziffern" width="230"><br><sub>Retro: Leuchtziffern im Holzgehäuse</sub></td>
    <td align="center"><img src="docs/de/kontrast.png" alt="Büro im Design Kontrast: Schwarz, Weiß, Signalgelb" width="230"><br><sub>Kontrast: maximal lesbar</sub></td>
    <td align="center"><img src="docs/de/ozean.png" alt="Wissenschaftlich im Design Ozean" width="230"><br><sub>Ozean: Blau mit Türkis</sub></td>
  </tr>
  <tr>
    <td align="center"><img src="docs/de/salbei.png" alt="Einfach im Design Salbei" width="230"><br><sub>Salbei: ruhiges Grün</sub></td>
    <td align="center"><img src="docs/de/mokka.png" alt="Büro im Design Mokka mit hellem Papierstreifen" width="230"><br><sub>Mokka: Streifen wie Papier</sub></td>
    <td align="center"><img src="docs/de/lavendel.png" alt="Einfach im Design Lavendel mit runden Tasten" width="230"><br><sub>Lavendel</sub></td>
  </tr>
  <tr>
    <td align="center"><img src="docs/de/graphit.png" alt="Einfach im Design Graphit, echtes Schwarz" width="230"><br><sub>Graphit: echtes Schwarz</sub></td>
    <td align="center"><img src="docs/de/designs.png" alt="Design aussuchen, mit Vorschau jedes Designs" width="230"><br><sub>Design aussuchen</sub></td>
  </tr>
</table>

<h3 align="center">Extras und Büro</h3>

<table>
  <tr>
    <td align="center" width="33%"><img src="docs/de/rechenblatt.png" alt="Rechenblatt: Zeilen mit Text und Zahlen, rechts die Ergebnisse, unten die Summe" width="230"><br><sub>Rechenblatt</sub></td>
    <td align="center" width="33%"><img src="docs/de/datum.png" alt="Datum und Zeit: Abstand zweier Daten, Arbeitstage ohne Feiertage" width="230"><br><sub>Datum & Zeit mit Arbeitstagen</sub></td>
    <td align="center" width="33%"><img src="docs/de/graph.png" alt="Graph mit Parabel und Sinus, Tiefpunkt markiert" width="230"><br><sub>Graph mit Nullstellen und Extrema</sub></td>
  </tr>
  <tr>
    <td align="center"><img src="docs/de/umrechner.png" alt="Umrechner im Design Ozean: alle Längeneinheiten auf einen Blick" width="230"><br><sub>Umrechner für Einheiten</sub></td>
    <td align="center"><img src="docs/de/werkzeuge.png" alt="Büro-Werkzeuge im Design Sand: Skonto mit Zahlungszielen" width="230"><br><sub>Büro-Werkzeuge (MwSt, Skonto …)</sub></td>
    <td align="center"><img src="docs/de/streifen.png" alt="Eine Zeile auf dem Streifen antippen: Notiz, Wert korrigieren, in die Anzeige holen, löschen" width="230"><br><sub>Streifen: Zeile antippen</sub></td>
  </tr>
</table>

<p align="center"><img src="docs/de/quer.png" alt="Schulrechner im Querformat: Funktionen links, Zahlen rechts" width="620"><br><sub>Im Querformat liegen die Tasten nebeneinander</sub></p>

<p align="center"><img src="docs/de/computer.png" alt="Büro-Modus am Computer: Papierstreifen links, Tischrechner rechts" width="820"><br><sub>Am Computer: Streifen links, Tischrechner rechts, alles per Tastatur bedienbar</sub></p>

<sub>Screenshots von Version 1.3.1. Die Rechnungen sind erfunden.</sub>

> 💜 **Gefällt dir Calc?** Ein ⭐ auf GitHub ist die einfachste Art, mir das zu sagen. Oder [erzähl mir, wofür du es nutzt](../../issues/new), ich lese jede Nachricht. Danke, dass du da bist!

## Inhalt

[Die drei Modi](#die-drei-modi) · [Extras](#extras) · [Aussehen](#aussehen) · [Bedienung](#bedienung) · [Offline und als App](#offline-und-als-app) · [Installation](#installation) · [Aktualisieren](#aktualisieren) · [Aufbau](#aufbau) · [Gut zu wissen](#gut-zu-wissen) · [Lizenz](#lizenz)

## Die drei Modi

Oben wechselst du zwischen den Modi, per Antippen, durch Wischen über den Umschalter oder am Computer mit <kbd>Alt</kbd>+<kbd>1</kbd>, <kbd>2</kbd>, <kbd>3</kbd>. Der vierte Knopf öffnet die [Extras](#extras) (<kbd>Alt</kbd>+<kbd>4</kbd> bis <kbd>7</kbd>). Jeder Modus behält seinen eigenen Stand.

### Einfach

- Aufgeräumt, große Tasten, große Anzeige. Beim Tippen steht die Rechnung groß da, darunter blass schon das Ergebnis. Nach „=“ tauschen beide die Plätze.
- **Punkt vor Strich:** 2 + 3 × 4 = 14.
- **Prozent wie am Taschenrechner:** 200 + 10 % = 220, 200 − 10 % = 180, 200 × 10 % = 20.
- **Nochmal „=“** wiederholt die letzte Rechenart: 5 + 3 = = = ergibt 8, 11, 14.
- **Rechnet exakt:** 0,1 + 0,2 ist 0,3 und nicht 0,30000000000000004. Calc rechnet mit echten Dezimalzahlen, Geteilt auf 40 Stellen genau.
- **Verlauf** mit allen Rechnungen, Antippen übernimmt das Ergebnis.

### Wissenschaftlich

Angelehnt an die klassischen Schulrechner: oben die Rechnung mit Cursor, unten das Ergebnis, die Zweitbelegung steht klein über jeder Taste.

- **Trigonometrie:** sin, cos, tan und die Umkehrfunktionen, mit **hyp** auch sinh, cosh, tanh. Winkel in **DEG, RAD oder GRAD**. sin 30° ist genau 0,5, sin 180° genau 0, tan 90° meldet einen Fehler.
- **Potenzen und Wurzeln:** x², x³, xʸ, √, ∛, ʸ√x, x⁻¹, 10ˣ, eˣ, ×10ˣ.
- **Logarithmen:** log und ln.
- **Konstanten und Speicher:** π, e, **Ans** (letztes Ergebnis), **M+ / M− / MR / MC** und die Speicher **A bis F** (STO und RCL).
- **Mehr:** Klammern (schließen sich am Ende selbst), Fakultät, nCr, nPr, mod, Betrag, Zufallszahl, Vorzeichen (−).
- **Ergebnis anders zeigen:** als **Bruch** (S⇔D: 0,75 → ³⁄₄) oder in **Grad, Minuten, Sekunden**.
- **Zahlenformat:** Normal, feste Nachkommastellen (FIX), wissenschaftlich (SCI) oder technisch (ENG).
- **Wie am Schulrechner:** 2π und 2(3+4) gehen ohne Malzeichen, und das Mal ohne Zeichen geht vor: 1 ÷ 2π = 1 ÷ (2π). Abschaltbar in den Einstellungen. −2² ist −4. Nochmal „=“ rechnet dieselbe Rechnung mit dem neuen Ans, aus „Ans + 1 = = =“ wird ein Zähler.
- **Cursor:** mit ◀ ▶ in der Rechnung hin und her, verbessern statt neu tippen. Nach einem Fehler steht die Rechnung zum Verbessern da.

### Büro: Tischrechner mit Papierstreifen

Extra große Tasten und ein Streifen, auf dem jeder Schritt mitläuft, wie bei einem Tischrechner mit Druckwerk.

- **Zwei Rechenlogiken, umschaltbar:**
  - **Tischrechner-Logik** wie an der Addiermaschine: Zahl tippen, dann + oder −. Jede Zahl steht sofort auf dem Streifen. **◇** zeigt die Zwischensumme, **✱** schließt mit der Summe ab, zählt den Postenzähler zurück und rechnet die Summe in die Gesamtsumme **GT**. Mal und Geteilt gehen mit „=“, danach landet das Ergebnis mit + in der Summe.
  - **Normale Logik** wie an jedem Tischrechner: 12 + 5 × 2 = 34, Schritt für Schritt.
- **Dezimalstellen:** F (alle Stellen), 0 bis 4 oder **ADD**: Cent automatisch, 1250 + wird 12,50.
- **Rundung:** kaufmännisch (5/4), immer aufrunden oder abschneiden.
- **Steuer:** **+MwSt** rechnet von netto auf brutto, **−MwSt** von brutto auf netto, auf dem Streifen mit allen drei Beträgen. Steuersatz 19 %, 7 % oder ein eigener.
- **MU** (Aufschlag auf Marge: Einkaufspreis MU 20 % = Verkaufspreis), **Δ%** (Änderung in Prozent: alt Δ% neu =), **%** mit Aufschlag und Rabatt, **GT**, **M+ / M− / MR / MC**, **±**, **00** oder **000**, **CE** und **C**.
- **Postenzähler:** wie viele Beträge in der Summe stecken.
- **Rechnet wie die Buchhaltung es braucht:** intern exakt, gerundet wird nur, was gedruckt wird, und jede gedruckte Zahl ist genau die, mit der weitergerechnet wird. 0,333 + 0,333 + 0,334 ergibt 1,00, 10 ÷ 3 × 3 ergibt 10,00. Steuer wird je Rechnung auf den Cent gerundet, Netto + Steuer ist immer exakt Brutto.
- **Konstante:** nochmal „=“ wiederholt die letzte Rechnung (5 + 3 = = = ergibt 8, 11, 14). **200 + 10 %** zeigt den Prozentwert 20, danach + für 220 oder − für 180.

**Büro-Werkzeuge** (Rechner-Symbol am Streifen, am Computer <kbd>W</kbd>). Der Betrag aus der Anzeige wird übernommen, das Ergebnis kommt per Tipp beschriftet auf den Streifen oder in die Anzeige:

- **MwSt:** Netto, Steuer und Brutto in einem, aus jedem der drei, 19 %, 7 %, 0 % oder eigener Satz.
- **Gemischte Rechnung:** Positionen mit 19 % und 7 %, Steuer je Satz auf die Netto-Summe, wie auf einer Rechnung.
- **Dreisatz:** gerade (je mehr, desto mehr) und umgekehrt.
- **Skonto:** Zahlbetrag, Abzug, Zahlungsziele mit Datum, darin enthaltene MwSt und was das Skonto als Jahreszins bedeutet.
- **Rabatt**, auch mehrere hintereinander (10 % und dann 3 %), mit dem Rabatt insgesamt.
- **Kalkulation:** Einkaufspreis mit Aufschlag, Marge oder Verkaufspreis, dazu Gewinn, Aufschlag und Marge in Prozent.
- **Zinsen:** Kapital, Zinssatz, von bis oder Tage, nach 30/360 (deutsche Methode) oder taggenau.
- **Prozent:** p % von G, Anteil in Prozent, Änderung in Prozent.
- **Währung** mit eigenem Kurs, ganz ohne Internet, oder per Tipp mit dem aktuellen Kurs der EZB.

**Der Papierstreifen:**

- Minus steht rot, Zwischensummen und Summen bekommen einen Strich, Summen einen Doppelstrich, wie gedruckt.
- **Zeile antippen:** Notiz dazuschreiben („Taxi“, „Hotel“), **Wert korrigieren** (alles danach rechnet sich neu), in die Anzeige holen, kopieren oder die Zeile löschen (mit „Rückgängig“).
- **Notizzeilen** als Überschrift zwischen den Beträgen, ein **Name** für den ganzen Streifen.
- **Rückgängig** nimmt den letzten Schritt zurück, beliebig oft.
- **Kopieren, teilen, speichern, drucken:** als Text mit sauber ausgerichteten Beträgen, als Tabelle (CSV, öffnet sich in Excel und Co.) oder auf dem Drucker, dann nur der Streifen.
- **Neuer Streifen:** der alte kommt ins **Archiv** und lässt sich jederzeit wieder öffnen, kopieren oder löschen.
- Am Handy hochkant liegt der Streifen oben und lässt sich am Griff größer oder kleiner ziehen. Quer, auf dem Tablet und am Computer steht er neben den Tasten, auf Wunsch rechts statt links.

## Extras

Der vierte Knopf im Umschalter zeigt das zuletzt benutzte Extra, Antippen öffnet die Auswahl.

### Rechenblatt

Rechnen wie auf einem Notizzettel: Zeile für Zeile, Text ist erlaubt, rechts steht sofort das Ergebnis. Antippen kopiert es.

- `Strom 92`, `Essen 4 x 120`, `2 à 8,50`: Text wird übergangen, `x`, `mal`, `à` heißen mal. Zwei Beträge in einer Zeile werden zusammengezählt.
- `Miete = 850` merkt sich den Wert, `Miete + 100` rechnet damit weiter.
- `summe` zählt die Zeilen darüber zusammen, bis zur letzten Leerzeile oder Überschrift (`# Überschrift`). `vorher` ist das Ergebnis der Zeile davor, eine Zeile mit `* 1,19` am Anfang rechnet mit ihm weiter.
- Prozent wie im Büro: `19 % von 250`, `200 + 10 %`, `200 − 3 %`. Dazu Klammern, `√`, `^`, `sin`, `cos`, `ln`.
- Exakt gerechnet (0,1 + 0,2 = 0,3), deutsches oder englisches Zahlenformat nach Einstellung.
- Mehrere **Blätter** mit Namen, als Text mit Ergebnissen kopieren oder als Datei speichern.

### Datum & Zeit

- **Zeitraum:** Tage zwischen zwei Daten (auch mit Endtag), Wochen, Jahre/Monate/Tage, **Arbeitstage Mo–Fr ohne gesetzliche Feiertage** des gewählten Bundeslands, Wochentage und Kalenderwochen.
- **Frist:** Datum plus oder minus Tage, Arbeitstage, Wochen, Monate oder Jahre. Fällt das Ende auf ein Wochenende oder einen Feiertag, steht der nächste Werktag dabei.
- **Arbeitszeit:** Beginn, Ende, Pause (auch über Mitternacht), als Stunden:Minuten und als Dezimalstunden, auf Wunsch mit Stundenlohn.
- **Stunden addieren:** eine Zeit pro Zeile (`7:45`, `6,5`, `1h 20m`, `-0:30`), Summe in h:mm und dezimal.

### Umrechner

**Währung** mit den Tageskursen der Europäischen Zentralbank (über 30 Währungen, Euro, Dollar, Pfund und Franken zuerst). Calc holt die Kurse einmal am Tag nach 16:30 und merkt sie sich, ohne Netz gelten die zuletzt geholten, ihr Datum steht immer dabei. „Neu laden“ holt sofort (höchstens einmal pro Minute). Gerechnet wird exakt über den Euro, angezeigt mit zwei Nachkommastellen.

Dazu Länge, Fläche, Volumen, Gewicht, Temperatur, Geschwindigkeit, Zeit, Datenmenge, Energie, Leistung, Druck, Winkel und Zahlensysteme (dezimal, binär, oktal, hex, beliebig groß). Ein Wert, alle Einheiten auf einen Blick, mit exakten Faktoren. Antippen des Namens macht die Einheit zur Ausgangseinheit, Antippen des Werts kopiert ihn.

### Graph

Bis zu drei Funktionen, geschrieben wie im Heft: `x^2 - 2x - 3`, `2x(x-1,5)`, `sin x`, `|x-3|`, `√x`, `e^x`. Ziehen verschiebt, zwei Finger oder Mausrad zoomen, Antippen zeigt den Wert. Calc findet im sichtbaren Bereich **Nullstellen, Hoch- und Tiefpunkte, Schnittpunkte** und den Schnitt mit der y-Achse, dazu eine **Wertetabelle**. Winkel im Bogenmaß.

## Aussehen

- **Siebzehn Designs**, die sich nicht nur in der Farbe unterscheiden, sondern auch in Tastenform, Schatten und Schrift:
  - **Klar:** hell, luftig, ruhig
  - **Nacht:** tiefes Dunkel mit Bernstein, runde Tasten
  - **Aurora:** Nordlicht hinter Glas
  - **Schulrechner:** der Klassiker aus dem Mathe-Unterricht, mit grünlicher LCD-Anzeige, 7-Segment-Ziffern samt durchscheinenden Segmenten, Solarzelle, dunklen Funktionstasten, goldgelber Zweitbelegung und orangen DEL und AC. Eine eigene Gestaltung, keine Kopie eines bestimmten Modells.
  - **Retro:** grün leuchtende Ziffern hinter schwarzem Glas, Tasten in Creme, Rostorange und Senf
  - **Papier:** warmes Büro, Tinte und Farbband, der Streifen mit Linien
  - **Kontrast:** Schwarz, Weiß und Signalgelb, für beste Lesbarkeit
  - **Salbei**, **Sand**, **Lavendel**, **Ozean**, **Graphit** (echtes Schwarz) und **Mokka**: ruhige Farben für jeden Tag
  - Vier Designs im Stil bekannter Schulrechner, alle eigene Gestaltungen ohne Marken: **Schulklassiker** (schieferblau, weiße Tasten, hellblaue Zweitbelegung, das Design beim ersten Start), **Solar** (dunkles Gehäuse mit Solarzelle, gelbe Zweitbelegung), **Grafikrechner** (schwarz mit hellem Display) und **Achtziger** (Alu-Gehäuse, Segmentziffern)
- **Plastische Tasten:** jede Taste bekommt einen leichten Farbverlauf im eigenen Farbton, so wirkt sie wie gewölbt, die Lesbarkeit bleibt dabei erhalten. Abschaltbar in den Einstellungen („Tasten plastisch“) und im Farbmischer für jede Fläche einzeln (Ziffern, Rechenzeichen, Funktionen, Gleich, Löschen, Anzeige …).
- **Eigenes Hintergrundbild:** unter Design ein Foto wählen, es wird zum Gehäuse hinter Anzeige und Tasten. Die Tasten behalten die Farben des Designs, ein Schleier in Gehäusefarbe (Regler) macht das Bild ruhiger. Das Bild wird auf Bildschirmgröße verkleinert und bleibt nur auf dem Gerät.
- **Wie das Gerät:** wechselt mit der Hell/Dunkel-Einstellung des Geräts zwischen deinem Tag- und deinem Nacht-Favoriten.
- **Gut lesbar:** jede Schrift auf jeder Taste hat mindestens 4,5:1 Kontrast, die Anzeige 7:1. Das prüft ein automatischer Test bei jeder Änderung.
- **Farbmischer:** ein Design als Grundlage nehmen und Akzent, Hintergrund, Gehäuse, Anzeige, Ziffern-, Rechen-, Funktions-, Gleich- und Löschtasten, Zweitbelegung und Papierstreifen selbst färben. Die Änderung siehst du sofort am echten Rechner. Jede Zeile zeigt den Kontrast, die Schrift passt sich auf Wunsch selbst an, „Kontrast reparieren“ macht alles mit einem Tipp lesbar, „Passend zur Akzentfarbe“ baut aus einer Farbe ein ganzes Design. Seit 1.3.0 mit Reglern für Farbton, Sättigung und Helligkeit, Farbwähler und Farbcode. **Beim Ziehen an einem Regler verschwindet das Fenster** und gibt den Blick auf den Rechner frei, du siehst die Farbe live, beim Loslassen ist das Fenster wieder da. Dazu Rundung der Tasten und Schrift der Anzeige.
- **Eigene Designs** mit Namen speichern, beliebig viele, als Datei weitergeben und laden.

## Bedienung

- **Tasten** reagieren schon beim Aufsetzen des Fingers, mit sichtbarem Eindrücken. Auf Wunsch mit Vibration (Android) und leisem Klicken. ⌫ und die Cursortasten wiederholen beim Festhalten.
- **Keine Tastatur, die ungefragt aufklappt:** Calc zeigt nirgends ein Eingabefeld, das du nicht selbst geöffnet hast. Die Handy-Tastatur erscheint nur, wenn du bewusst eine Notiz schreibst oder einen Wert korrigierst.
- **Anzeige:** darüber wischen löscht die letzte Ziffer, lange drücken zum Kopieren und Einfügen, doppelt tippen kopiert.
- **Zahlenformat** 1.234,5 oder 1,234.5 oder 1 234,5 oder 1’234.5, Tausenderpunkte abschaltbar.
- **Bildschirm anlassen**, solange Calc offen ist (abschaltbar).
- **Passt sich jedem Bildschirm an**, vom kleinen iPhone bis zum 4K-Monitor, hoch und quer, auch in Split View am iPad. Lange Zahlen werden so weit verkleinert, dass sie immer ganz in die Anzeige passen, auch quer am Handy. Ein automatischer Test prüft jede Gerätegröße in jedem Design.

**Am Computer** geht alles mit der Tastatur, die gedrückte Taste leuchtet auf dem Bildschirm mit auf. <kbd>?</kbd> zeigt alle Kürzel.

| Tasten | Was |
|---|---|
| <kbd>0</kbd> bis <kbd>9</kbd>, <kbd>,</kbd> oder <kbd>.</kbd> | Ziffern und Komma |
| <kbd>+</kbd> <kbd>-</kbd> <kbd>*</kbd> <kbd>/</kbd> (auch <kbd>x</kbd> und <kbd>:</kbd>) | Rechenzeichen |
| <kbd>Enter</kbd> oder <kbd>=</kbd> | Ausrechnen (Tischrechner: + oder = nach × ÷) |
| <kbd>⌫</kbd> · <kbd>Esc</kbd> · <kbd>Entf</kbd> | Ziffer löschen · alles löschen · nur die Eingabe (Büro) |
| <kbd>%</kbd> | Prozent |
| <kbd>Strg</kbd>+<kbd>C</kbd> · <kbd>Strg</kbd>+<kbd>V</kbd> | Ergebnis kopieren · Zahl einfügen |
| <kbd>Alt</kbd>+<kbd>1</kbd> <kbd>2</kbd> <kbd>3</kbd> | Einfach · Wissenschaftlich · Büro |
| <kbd>s</kbd> <kbd>c</kbd> <kbd>t</kbd>, mit <kbd>Umschalt</kbd> die Umkehrung | sin, cos, tan |
| <kbd>l</kbd> <kbd>n</kbd> · <kbd>r</kbd> <kbd>R</kbd> · <kbd>^</kbd> <kbd>q</kbd> · <kbd>i</kbd> <kbd>!</kbd> | log, ln · √, ∛ · hoch, Quadrat · Kehrwert, Fakultät |
| <kbd>p</kbd> <kbd>e</kbd> <kbd>E</kbd> <kbd>a</kbd> <kbd>(</kbd> <kbd>)</kbd> <kbd>←</kbd> <kbd>→</kbd> | π, e, ×10ˣ, Ans, Klammern, Cursor |
| <kbd>s</kbd> <kbd>t</kbd> <kbd>g</kbd> (Büro) | ◇ Zwischensumme, ✱ Summe, GT |
| <kbd>Strg</kbd>+<kbd>Z</kbd> (Büro) | letzten Schritt zurücknehmen |

## Offline und als App

- **Einmal laden reicht.** Beim ersten Öffnen legt Calc jede Datei auf dem Gerät ab: Seite, Programm, alle Designs, alle Schriften, alle Symbole. Danach startet Calc auch im Flugmodus, dauerhaft.
- **Installieren:** am Handy über „Zum Home-Bildschirm“ (iPhone, iPad: Teilen-Knopf) oder „App installieren“ (Android), am Computer über das Symbol in der Adresszeile (Chrome, Edge) oder „Zum Dock hinzufügen“ (Safari am Mac). Calc hat dann ein eigenes Symbol und ein eigenes Fenster. Lange auf das Symbol drücken bietet die drei Modi direkt an. In den Einstellungen steht eine Anleitung passend zum Gerät.
- **Randlos wie eine echte App:** installiert füllt Calc den ganzen Bildschirm, der Hintergrund läuft bis unter die Statusleiste und bis ganz nach unten. Im Querformat blenden iPhone und iPad die Statusleiste ganz aus. Auf Android geht Calc beim ersten Tippen ins echte Vollbild ohne Leisten (abschaltbar), am Computer gibt es „Vollbild“ im Menü. Die Uhrzeit oben im Hochformat kann auf dem iPhone keine Web-App ausblenden, das erlaubt Apple nur echten Apps.
- **Updates kommen von selbst:** beim Start, beim Zurückkommen in die App und wenn das Netz wiederkommt, schaut Calc nach einer neuen Version, lädt sie im Hintergrund komplett und übernimmt sie im nächsten ruhigen Moment, ohne Nachfrage. Was du gerechnet hast, ist danach wieder da. Ohne Netz startet Calc ganz normal aus dem Vorrat.
- **Deine Daten bleiben auf dem Gerät:** Einstellungen, Designs, Verlauf, Streifen und Archiv liegen im Speicher des Browsers. Calc schickt nichts weg und lädt nichts von fremden Servern, außer den Wechselkursen der EZB, sobald du den Währungsrechner benutzt. Dabei geht keine Information über dich mit, nur die Frage nach den aktuellen Kursen. Für den Umzug auf ein anderes Gerät gibt es **Sicherung als Datei** in den Einstellungen.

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

## Aufbau

```
index.html            die Seite (Version steht hier: <meta name="calc-version">)
calc-update.php       Selbst-Update auf dem Server (neue Releases von GitHub, geprüft per SHA-256)
sw.js                 Service Worker: Offline-Vorrat mit Dateiliste und Prüfsumme
manifest.webmanifest  App-Name, Symbole, Verknüpfungen
app/js/               decimal.js (exakte Dezimalzahlen), engine.js (Ausdrücke), office.js (Tischrechner), tools.js (Büro-Werkzeuge),
                      extras.js (Rechenblatt, Datum, Umrechner, Graph), extras-views.js, fx.js (EZB-Kurse),
                      format.js, views.js, theme.js, ui.js, settings.js, app.js, i18n.js (Englisch) …
app/css/              themes.css (die Designs), app.css (Aufbau)
app/fonts/            Inter, Manrope, Space Grotesk, JetBrains Mono, DSEG (alle SIL Open Font License)
app/icons/            App-Symbole
tests/                run.js (Rechenkern, Extras, Wechselkurse, Übersetzungen, Kontrast, Dateiliste), geraete.js (Handy, Tablet, Computer, offline), update.sh (Selbst-Update)
tools/                build-release.php (Installer und ZIP), Symbole und Screenshots
```

Selbst bauen: `php tools/build-release.php`, siehe [BUILD.md](BUILD.md).

## Gut zu wissen

- **iPhone und iPad:** Safari räumt die gespeicherten Daten von Webseiten weg, die länger nicht benutzt wurden. Über „Zum Home-Bildschirm“ installiert passiert das nicht. Eine Sicherung als Datei schadet trotzdem nie.
- **Genauigkeit:** Plus, Minus und Mal rechnen exakt, Geteilt und Wurzel auf 40 Stellen. Funktionen wie sin, log oder Potenzen mit Kommazahlen rechnen auf 15 Stellen genau, angezeigt werden 12. Zahlen gehen bis 10⁹⁹⁹⁹.
- **Wechselkurse** sind die Referenzkurse der EZB, ein Mittelwert ohne Bankgebühren und Aufschläge. Bank und Kreditkarte rechnen meist etwas schlechter. Neue Kurse gibt es an Werktagen gegen 16 Uhr, am Wochenende und an Feiertagen gelten die vom letzten Werktag.
- **Bruchdarstellung** gibt es nur, wenn das Ergebnis wirklich ein Bruch ist (Nenner bis eine Milliarde), π bleibt eine Kommazahl.
- **Der Streifen merkt sich die Tastendrücke**, nicht nur die gedruckten Zeilen. Darum lässt sich jede eingetippte Zahl später korrigieren, und alles danach rechnet sich neu, auch mit den Einstellungen (Stellen, Rundung, Logik), die damals galten.

## ☕ Unterstützen

Calc ist kostenlos und entsteht in meiner Freizeit, auf meiner eigenen Hardware und Stromrechnung. Wenn es dir Zeit gespart hat und du Danke sagen möchtest, kannst du [ein kleines Trinkgeld bei Ko-fi dalassen](https://ko-fi.com/burnersen), das hält Motivation und Kaffee am Laufen. ☕ Völlig freiwillig, und in jedem Fall: danke fürs Benutzen!

## ⚠️ Haftungsausschluss

Calc ist kostenlose Hobby-Software und wird **so, wie es ist, ohne jede Gewähr** bereitgestellt. Es ist mit Sorgfalt gebaut und getestet, die Nutzung erfolgt aber **auf eigene Gefahr**. Für wichtige Berechnungen (Steuer, Buchhaltung, Prüfungen) bitte Ergebnisse gegenprüfen.

Wo diese Anleitung beschreibt, was Calc tut, prüft oder nie tut, steht dort, wie es gedacht und gebaut ist, keine Zusage und keine Garantie. Soweit gesetzlich zulässig, haftet der Autor nicht für Schäden oder Datenverlust durch die Nutzung dieser Software. Siehe Abschnitte 15 und 16 der [Lizenz](LICENSE).

## Lizenz

GNU Affero General Public License v3.0, siehe [LICENSE](LICENSE). Die Schriften stehen unter der SIL Open Font License 1.1, die Lizenztexte liegen in `app/fonts/`.
