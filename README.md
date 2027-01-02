![Autodarts Live – Dein Spielstand in Home Assistant](docs/autodarts-live.svg)

<p align="center">
  <a href="https://github.com/SmartHomeBastler/Autodarts-Live/releases/latest"><img alt="Letztes Release" src="https://img.shields.io/github/v/release/SmartHomeBastler/Autodarts-Live?label=Release&amp;color=24c69e"></a>
  <img alt="Home Assistant ab 2025.6" src="https://img.shields.io/badge/Home_Assistant-2025.6%2B-18bcf2">
  <img alt="6 Spielvarianten" src="https://img.shields.io/badge/Spielvarianten-6-7557d3">
</p>

<p align="center">
  <a href="#installation"><b>Installation</b></a> ·
  <a href="#dashboard"><b>Dashboard</b></a> ·
  <a href="#lichtsteuerung"><b>Lichtsteuerung</b></a> ·
  <a href="#automationen"><b>Automationen</b></a> ·
  <a href="#updates"><b>Updates</b></a> ·
  <a href="#hilfe"><b>Hilfe</b></a>
</p>

<img src="custom_components/autodarts_live/brand/icon.png" align="right" width="100" alt="Autodarts Live">

# Autodarts Live für Home Assistant

Noch **170 Rest** und du stehst am Oche? Auf dem Dashboard siehst du, wer dran ist, welche Pfeile schon stecken und welchen Checkout Autodarts vorschlägt. Bei einem Bust kann dein Dartring kurz rot blinken. Und wenn du die 170 ausmachst, feiert das ganze Zimmer mit.

Die Chrome-Erweiterung liest die Partie auf [play.autodarts.com](https://play.autodarts.com/) mit und sendet ausgewählte Spielwerte per Webhook an Home Assistant im Heimnetz. **Du brauchst keinen MQTT-Broker und keinen zusätzlichen Dienst auf dem Dart-PC.**

| Baustein | Wo läuft er? | Download |
| --- | --- | --- |
| Home-Assistant-Integration | Home Assistant ab 2025.6 | [Aktuelles Release](https://github.com/SmartHomeBastler/Autodarts-Live/releases/latest) |
| Chrome-Erweiterung | Dart-PC mit Google Chrome | [Chrome 0.3.2 als ZIP](https://github.com/SmartHomeBastler/Autodarts-Live/raw/refs/heads/main/Autodarts-Chrome/Autodarts-Live-Chrome-0.3.2.zip) |
| Live-Panel · integriert | Home Assistant | [Automatisch in der Seitenleiste](#dashboard) |
| Dashboard-Karte · optional | Home Assistant mit Button Card | [YAML 1.5.3 öffnen](dashboard/Autodarts-Live.yaml) |

## Installation

### 1 · Integration installieren

**Über den Marketplace ab Home Assistant 2026.11**

1. Öffne als Administrator **Einstellungen → Marketplace**.
2. Wähle oben rechts **Über Link hinzufügen** (*Add from link*). Verbinde bei Bedarf dein GitHub-Konto.
3. Füge die folgende Adresse ein und bestätige mit **Hinzufügen**.

```text
https://github.com/SmartHomeBastler/Autodarts-Live
```

4. Öffne **Autodarts Live** im Marketplace und wähle **Installieren**. Wenn sich der Einrichtungsdialog öffnet, kannst du direkt den Gerätenamen vergeben.

<details>
<summary><b>Home Assistant bis 2026.10 mit HACS</b></summary>

Füge die Adresse oben in HACS unter **Benutzerdefinierte Repositories** als **Integration** hinzu. Lade **Autodarts Live** herunter und starte Home Assistant neu. Auf diesen älteren Versionen verwendest du HACS auch für die Button Card und für Updates.

</details>

<details>
<summary><b>Manuell installieren</b></summary>

1. Lade unter [Releases](https://github.com/SmartHomeBastler/Autodarts-Live/releases/latest) das Archiv **Source code (zip)** herunter und entpacke es.
2. Kopiere daraus nur den Ordner `custom_components/autodarts_live` in den Ordner `custom_components` neben deiner `configuration.yaml`. Lege den Zielordner bei Bedarf an.
3. Unter Home Assistant OS muss die Datei `/config/custom_components/autodarts_live/manifest.json` vorhanden sein. Starte Home Assistant neu.

</details>

### 2 · Webhook einrichten

Öffne Home Assistant am besten direkt am Dart-PC. Falls der Einrichtungsdialog noch nicht geöffnet ist, gehe zu **Einstellungen → Geräte & Dienste → Integration hinzufügen → Autodarts Live**. Gib deinem Board einen Namen, kopiere die vollständige Webhook-Adresse und schließe die Einrichtung ab.

> [!IMPORTANT]
> Die Webhook-Adresse ist geheim. Blende sie in Screenshots, Videos und Protokollen aus. Du findest sie später über **Konfigurieren** wieder. Eine Portfreigabe ist nicht erforderlich.

### 3 · Chrome verbinden

1. [Chrome-Erweiterung herunterladen](https://github.com/SmartHomeBastler/Autodarts-Live/raw/refs/heads/main/Autodarts-Chrome/Autodarts-Live-Chrome-0.3.2.zip) und dauerhaft entpacken. Deaktiviere eine eventuell vorhandene Erweiterung **Autodarts Live Test**.
2. Öffne `chrome://extensions`, aktiviere den **Entwicklermodus** und wähle **Entpackte Erweiterung laden**. Wähle den Ordner mit der `manifest.json` der Erweiterung.
3. Öffne das Popup von **Autodarts Live**, füge die Adresse ein und klicke auf **Testen und verbinden**. Erlaube den Zugriff auf deinen Home-Assistant-Host.
4. Lade [play.autodarts.com](https://play.autodarts.com/) neu und starte ein Spiel. Das Popup kannst du schließen.

> [!TIP]
> **Schnelltest** · Starte X01 mit 501 Punkten und Straight In. Wirfst du eine T20, sollte Home Assistant **441 Rest** anzeigen. Der Verbindungstest allein erzeugt noch keine Spieldaten.

## Dashboard

### Automatisches Seitenleisten-Panel ab 2.2.1

Sobald du das erste Board eingerichtet hast, findest du **Autodarts Live** in der Seitenleiste unter `/autodarts-live`. Bei einem Update starte Home Assistant neu und lade die Oberfläche einmal vollständig neu. Dein Integrationseintrag, die Webhook-Adresse und Chrome 0.3.2 bleiben erhalten.

- **Ein Board** wird automatisch über den Integrationseintrag zugeordnet. Du brauchst keine Entitätsnamen, YAML-Datei, zusätzliche Ressource oder Button Card.
- **Mehrere Boards** teilen sich einen Seitenleisteneintrag. Wähle dein Board aus. Der Browser merkt sich die Auswahl, sofern lokaler Speicher verfügbar ist. Über **Zahnrad → Board wechseln** kannst du umschalten.
- **Bisheriges manuelles Dashboard** · Ist `/autodarts-live` belegt, verwendet das Panel `/shb-autodarts-live`. Für den Wechsel zur Standardadresse deaktiviere nur den bisherigen Dashboard-Eintrag unter `lovelace.dashboards` und starte Home Assistant neu. Entferne die alte Ressource `/local/shb-autodarts-live.js` nur, wenn keine andere Karte sie nutzt. Gesicherte Dateien können umbenannt bleiben.

Das Vollbildsymbol öffnet das Panel über der Home-Assistant-Oberfläche im aktuellen Tab. Die Autodarts-Leiste bleibt zum Schließen sichtbar. Android-Systemleisten bleiben unter Kontrolle des Browsers. Gotcha verwendet die X01-Ansicht und zeigt die erreichten Punkte und das Ziel. Bei gleichem Punktestand und Rücksetzung auf null blinkt das betroffene Feld. Killer richtet sich nach Leben und Ausscheidungsstatus.

### Alternative mit Button Card


Die Karte wechselt mit dem Spiel automatisch die Ansicht. Für die Spielerübersicht empfiehlt sich die volle Breite der Ansicht.

| Spiel | Was du auf der Karte siehst |
| --- | --- |
| **X01** | Restpunkte, Aufnahme, einzelne Würfe und Checkout-Vorschlag, sofern verfügbar |
| **Cricket** | Treffer auf 20 bis 15 und Bull, Punkte und MPR (Marks pro Runde) |
| **Killer** | Zielnummer, Leben und ein Totenkopf mit Killer-Schriftzug |
| **Gotcha** | Punktestand und Rangliste |
| **Shanghai** | Rundenziel und Shanghai-Wertung |
| **Bermuda** | Rundenziel und Punktehalbierung |

Installiere [Button Card](https://github.com/custom-cards/button-card) über den **Marketplace**. Füge im Dashboard eine **manuelle Karte** hinzu und kopiere den [kompletten YAML-Code](https://raw.githubusercontent.com/SmartHomeBastler/Autodarts-Live/main/dashboard/Autodarts-Live.yaml) hinein. Passe oben nur den Abschnitt `variables` an.

```yaml
variables:
  device: dartzimmer
  fullscreen: switch.tablet_vollbild
  navigation: /lovelace/0
  winner_seconds: 30
```

- **device** ist der gemeinsame Teil der Entitäts-IDs. Bei `binary_sensor.vorraum_vorraum_dart_spiel_aktiv` trägst du `vorraum_vorraum_dart` ein. Alle zugehörigen Entitäten müssen diesen Präfix haben.
- **fullscreen** verweist auf deinen separat eingerichteten Vollbildschalter.
- **navigation** legt fest, wohin dich ein Tipp auf das Autodarts-Logo führt.
- **winner_seconds** bestimmt, wie lange die Gewinneranimation läuft.

## Lichtsteuerung

Über **Zahnrad → Lichtsteuerung → Neuer Lichteffekt** legst du als Administrator für jedes Board eigene Regeln an. Home Assistant führt sie auch bei geschlossenem Panel aus. Andere Spieler lösen die Effekte im Spiel aus, können die Regeln aber weder ändern noch testen.

### Drei Ideen für dein Dartzimmer

| Spiel | Ereignis | Effekt |
| --- | --- | --- |
| X01 | Bust | Dartring kurz rot blinken lassen |
| X01 und Gotcha | Benutzerdefinierte Punktzahl von 100 bis 139 | Raumlicht grün pulsieren lassen |
| Killer | Killer erreicht | Drei Sekunden zwischen Grün und Türkis wechseln |

1. Wähle **Alle** oder einzelne Spielvarianten und ein Ereignis.
2. Wähle die Lampen und einen der 18 Effekte. Passe je nach Effekt Farbe, Helligkeit und Dauer an. **Blinken** und **Zwei Farben** haben ein festes Tempo.
3. Entscheide, was danach passieren soll. Du kannst **Zurück wie vorher**, **So bleiben** oder **Ausschalten** wählen.
4. Teste die Regel und speichere sie. **Testen schaltet echte Lampen.** Beginne mit einer Raumlampe und „Zurück wie vorher“. Prüfe bei der Scheibenbeleuchtung anschließend die Kameraerkennung.

### Punktregeln für X01 und Gotcha

**26 Punkte** zählt jede Kombination, die genau 26 ergibt. Bei **Benutzerdefinierte Punktzahl** kannst du einen exakten Wert, eine Ober- oder Untergrenze oder einen Bereich zwischen 0 und 180 festlegen. Bei einem Bereich zählen beide Grenzen mit. Die Regeln werten die Summe nach dem dritten Pfeil aus. Ein Bust löst keine Punktregel aus.

<details>
<summary><b>Prioritäten, WLED und Ereignisse</b></summary>

- Treffen im selben Spielstand mehrere Regeln auf dieselbe Lampe zu, haben besondere Finishes und Siege Vorrang vor Punktzahlen und einzelnen Treffern. Bei Gleichstand gewinnt die erste Regel. Solange ein Effekt läuft, ignoriert diese Lampe weitere Auslöser bis zum Abschluss. Vermeide überlappende Lichtgruppen und Einzelgeräte.
- Lauflicht und Welle verteilen sich in Auswahlreihenfolge auf Lampen. Für einzelne LED-Segmente verwende native Lampeneffekte oder eine WLED-Preset-Entität am selben Gerät. Farb- und Helligkeitsfunktionen hängen vom Gerät ab. „So bleiben“ hält den letzten Zustand. Eine Wiederherstellung ist nur für von Home Assistant erfasste Zustände möglich.
- Unter Entwicklerwerkzeuge kannst du `autodarts_live_cue` beobachten. Die Erkennung vergleicht aufeinanderfolgende Webhook-Meldungen. Fehlende Zwischenstände und Wurfkorrekturen können zu fehlenden oder abweichenden Ereignissen führen. Nine Marks zählt drei Triple auf Cricket-Zielfeldern. Neun-Darter setzt 501, Checkout in Runde drei und drei Pfeile der letzten Aufnahme voraus. Turniersieg und Hole-in-One fehlen im Datenstrom der sechs Spielvarianten.
- Lokale Tests mit simulierten Geräten laufen über `python tests/lights.py` (voluptuous) und `python tests/panel.py` (Playwright und Chromium). Echte Leuchten und Fully Kiosk bitte am Gerät prüfen.

</details>

## Automationen

Unter **Entwicklerwerkzeuge → Ereignisse** kannst du die Ereignisse während einer Partie beobachten.

| Ereignis | Beispiel |
| --- | --- |
| `autodarts_live_leg_won` | Bei einem gewonnenen Leg die LED-Matrix kurz aufleuchten lassen |
| `autodarts_live_set_won` | Den Satzgewinner ansagen |
| `autodarts_live_match_ended` | Eine Siegerszene starten oder bei Gleichstand die Beleuchtung zurücksetzen |

<details>
<summary><b>Ereignisdaten und Spielerzuordnung</b></summary>

Die Ereignisse enthalten `entry_id`, `match_id`, `turn_id`, `mode`, `leg`, `set`, `winner` und `tie`. Bei mehreren Boards kannst du über `entry_id` filtern. Die Integration merkt sich pro Board die letzten 512 Ereignisschlüssel im Arbeitsspeicher. Nach einem Neustart können Ereignisse erneut auftreten.

- **Spieleranzahl** enthält die Spielerliste im Attribut `players`. Beim Wechsel des Startspielers kann sich die Reihenfolge ändern. Der Spielerindex bleibt im Match gleich und beginnt bei 0.
- **Spielmodus** liefert `variantState` und `variantSettings`. Der Punktestand entspricht bei X01 dem Rest. Der Average gilt für das Match. Ohne Checkout-Versuch bleibt die Quote unbekannt.
- **Werfer der Aufnahme** und **Aktiver Spieler** können beim Spielerwechsel voneinander abweichen. Die drei Pfeile gehören zur empfangenen Aufnahme. Es gibt kein dauerhaftes Wurfarchiv.
- **Leg beendet** folgt `gameFinished`. Der letzte Set-Sieger wird durch den Anstieg der gewonnenen Sets beim selben Spieler ermittelt. Frühere Satzgewinne werden beim Einstieg ins laufende Spiel nicht rekonstruiert.
- **Match beendet**, **Match-Sieger** und **Unentschieden** benötigen die separate Abschlussmeldung `finish`. Der Sensor **Gewinner** kann schon vorher einen Namen enthalten.

</details>

## Updates

**Neu in 2.3.1** · Autodarts Live hat ein eigenes Icon. Die [Lichtsteuerung](#lichtsteuerung) unterstützt mehrere Spielvarianten pro Regel, 26 Punkte und eigene Punktbereiche. Für dieses Update kannst du Chrome 0.3.2 und die bisherige Webhook-Adresse weiterverwenden.

**Wenn du bereits spielst, behalte den Integrationseintrag und den Chrome-Ordner.** So kannst du deine Webhook-Adresse weiterverwenden.

- **Home Assistant** · Erstelle vor dem Update ein Backup. Installiere Updates über den **Marketplace**. Bei manueller Installation ersetze nur `custom_components/autodarts_live` und starte Home Assistant neu. Bei Bedarf findest du hier [Version 1.0.0](https://github.com/SmartHomeBastler/Autodarts-Live/releases/tag/v1.0.0).
- **Chrome** · Ersetze die Dateien im bisherigen Erweiterungsordner. Lade zuerst die Erweiterung unter `chrome://extensions` und danach die Spielseite neu. [Details zum Chrome-Update](Autodarts-Chrome/Anleitung.md)
- **Live-Panel** · Wird mit der Integration aktualisiert.
- **Optionale Button Card** · Ersetze den YAML-Code manuell und übernimm deine bisherigen Einstellungen. Ein Update der Integration ändert die Karte nicht.

## Hilfe

| Problem | Prüfe zuerst |
| --- | --- |
| Integration fehlt in der Suche | Ordnerpfad prüfen, Home Assistant neu starten und das Protokoll nach `autodarts_live` durchsuchen. |
| Verbindungstest schlägt fehl | Ist Home Assistant vom Dart-PC aus erreichbar? Prüfe Adresse, Zertifikat und Chrome-Berechtigung. Ändere bei Bedarf nur den Teil vor `/api/webhook/`. |
| Verbindung bestätigt, aber keine Daten | Spielseite neu laden und einen Pfeil werfen. Nur einen Spieltab pro Chrome-Profil öffnen, auch keine parallelen Zuschauertabs. |
| Alter Spielstand oder Werte nicht verfügbar | Spieltab aufwecken oder neu laden. Chrome sendet den letzten Stand etwa alle 20 Sekunden. Nach 75 Sekunden ohne Empfang werden Spielwerte nicht verfügbar. |
| Falscher X01-Sieger nach dem Wechsel des Startspielers | Chrome-Erweiterung auf mindestens 0.3.1 aktualisieren. Die Versionsanzeige im Popup stimmt ab 0.3.2 mit dem Manifest überein. |

<details>
<summary><b>Heimnetz, Datenschutz und mehrere Boards</b></summary>

Nutze möglichst HTTPS mit gültigem Zertifikat. HTTP überträgt Adresse und Spielwerte im Klartext. Chrome sendet ausgewählte Spielwerte einschließlich Spielernamen, aber keine Autodarts-Logins, Profilbilder oder Spieler-IDs. Der Spielstand liegt im Chrome-Sitzungsspeicher. Home Assistant kann Namen und Werte im Verlauf speichern.

**Verbindung entfernen** löscht die gespeicherte Adresse im Browser. Um einen offengelegten Webhook zu widerrufen, entferne den zugehörigen Integrationseintrag in Home Assistant und richte ihn neu ein.

Es gibt keinen Boardfilter. Verwende für jedes Board ein eigenes Chrome-Profil und einen eigenen Integrationseintrag. Der Empfangsstatus bestätigt nur den Datenweg. Bleibt nach einem Spielabbruch die Abschlussmeldung aus, kann der letzte Stand bis zum Neuladen sichtbar bleiben.

</details>

<details>
<summary><b>Tests für Entwickler</b></summary>

Führe im Projektordner `python tests/webhook.py` mit Python, `aiohttp` und Node.js ab Version 20 aus. Der Test verwendet die Chrome-Skripte, einen lokalen HTTP-Server und simulierte Chrome- und Home-Assistant-Schnittstellen. Er prüft alle sechs Spielvarianten und die X01-Siegerzuordnung bei wechselnder Reihenfolge.

</details>

---

**Smart Home Bastler** · [Fehler melden](https://github.com/SmartHomeBastler/Autodarts-Live/issues) · [Releases](https://github.com/SmartHomeBastler/Autodarts-Live/releases) · [Lizenz](LICENSE)

Autodarts Live ist ein inoffizielles Community-Projekt. Änderungen an den internen Match-Nachrichten von Autodarts können die Übertragung unterbrechen.
