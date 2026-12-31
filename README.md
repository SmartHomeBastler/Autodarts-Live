# Autodarts Live · 2.0.0-beta.1

Diese inoffizielle Erweiterung verbindet eine laufende Partie auf play.autodarts.com mit Home Assistant im Heimnetz. Sie verwendet die internen Match-Nachrichten. Änderungen der Webseite können die Übertragung unterbrechen. Bitte nur einen Spieltab pro Chrome-Profil verwenden. Kein MQTT erforderlich.

## Update von v1.0.0

Diese Testversion liegt auf `main`. Das stabile Release v1.0.0 bleibt als Rückweg verfügbar. Vor dem Test ein Backup erstellen. Bei manueller Installation nur `custom_components/autodarts_live` durch den gleichnamigen Ordner aus dem [main-Archiv](https://github.com/SmartHomeBastler/Autodarts-Live/archive/refs/heads/main.zip) ersetzen und Home Assistant neu starten. Zum Zurückwechseln dasselbe mit dem Archiv von [v1.0.0](https://github.com/SmartHomeBastler/Autodarts-Live/releases/tag/v1.0.0) machen. Den Integrationseintrag behalten, damit Webhook und bisherige Entitäten erhalten bleiben.

Für alle neuen Werte wird Chrome 0.3.0 benötigt. Wer diese Version bereits nutzt, kann sie behalten. Mit Chrome 0.2.0 funktionieren die bisherigen X01-Werte weiterhin.

## Home Assistant

1. Im Konfigurationsordner neben configuration.yaml den Ordner custom_components öffnen oder anlegen. Den gesamten Unterordner autodarts_live aus dem Paket hineinkopieren. Ergebnis unter Home Assistant OS ist /config/custom_components/autodarts_live/manifest.json. Vorhandene andere Integrationen im Ordner beibehalten.
2. Home Assistant neu starten. Unter Einstellungen → Geräte & Dienste → Integration hinzufügen nach Autodarts Live suchen. Falls nötig die Seite neu laden.
3. Gerätenamen vergeben, etwa SHB Darts. Die komplette geheime Adresse kopieren und den Dialog abschließen. Später zeigt „Konfigurieren“ sie erneut. Am einfachsten Home Assistant am Dart-PC öffnen.
4. Zum Entfernen der Freigabe den Eintrag löschen. Eine erneute Einrichtung erzeugt eine neue Adresse.

## Google Chrome am Dart-PC

1. Alten Autodarts Live Test deaktivieren. Das Chrome-Paket dauerhaft entpacken. In chrome://extensions den Entwicklermodus einschalten und „Entpackte Erweiterung laden“ wählen. Den Ordner mit manifest.json auswählen. Symbol anheften.
2. Adresse im Popup einfügen, „Testen und verbinden“ antippen und die Berechtigung für deinen HA-Host erlauben. Die Adresse wird erst nach einer gültigen Antwort lokal im Chrome-Profil gespeichert. Ein fehlgeschlagener Test lässt die bisherige Verbindung bestehen.
3. play.autodarts.com neu laden und ein X01-Spiel starten. Der Verbindungstest erzeugt keine Spieldaten. Erst nach einer Match-Nachricht wird „Live-Daten“ aktiv. Das Popup darf geschlossen bleiben.
4. In Home Assistant das neue Gerät öffnen. Nach T20 aus 501 sollte der Rest 441 betragen. Beim Wechsel den aktiven Spieler und beim Finish den Gewinner prüfen. Die zweite Spielerposition bleibt bei Einzelspielen nicht verfügbar.

## Dashboard-Karte 1.5.3

[**YAML-Code öffnen**](dashboard/Autodarts-Live.yaml) · [Rohdatei anzeigen](https://raw.githubusercontent.com/SmartHomeBastler/Autodarts-Live/main/dashboard/Autodarts-Live.yaml)

Die Karte wechselt automatisch zwischen X01, Cricket, Killer, Gotcha, Shanghai und Bermuda. Cricket zeigt die Treffer auf 20 bis 15 und Bull. Bei Killer kennzeichnet ein Totenkopf den Killer-Status. Bei den Spielen mit seitlicher Rangliste finden bis zu sechs Spieler ohne Scrollen in der Liste Platz.

### Einrichtung

1. Für alle Spielansichten die Integration ab 2.0.0-beta.1 und die Chrome-Erweiterung 0.3.0 verwenden. Zusätzlich [Button Card](https://github.com/custom-cards/button-card) über HACS installieren.
2. In Home Assistant das Dashboard bearbeiten und eine manuelle Karte hinzufügen. Die komplette YAML-Datei in den Karteneditor kopieren. Für die Spielerübersicht möglichst die volle Breite der Ansicht nutzen.
3. Die Beispielwerte unter `variables` anpassen und die Karte speichern.

| Einstellung | Beispiel | Bedeutung |
| --- | --- | --- |
| `device` | `dartzimmer` | Gemeinsamer Teil der Entitäts-IDs. Bei `binary_sensor.dartzimmer_spiel_aktiv` ist das `dartzimmer`. Alle Autodarts-Entitäten müssen denselben Präfix verwenden. |
| `fullscreen` | `switch.tablet_vollbild` | Entitäts-ID des eigenen Vollbildschalters. Dieser Schalter wird separat eingerichtet. |
| `navigation` | `/lovelace/0` | Ziel beim Antippen des Autodarts-Logos. |
| `winner_seconds` | `30` | Anzeigedauer der Gewinneranimation in Sekunden. |

Die Karte hat eine eigene Versionsnummer. Bei einem Update der Integration bleibt der im Dashboard eingefügte YAML-Code unverändert.

## Betrieb und Datenschutz

- Die Webhook-Adresse ist ein Passwort. Nicht veröffentlichen. Nur eine vom Dart-PC erreichbare lokale Adresse verwenden. Wenn der vorgeschlagene Host nicht stimmt, nur den Teil vor /api/webhook/ anpassen. Möglichst HTTPS mit gültigem Zertifikat verwenden. HTTP überträgt die Adresse und Spieldaten im Klartext. Keine Portfreigabe einrichten.
- Die Erweiterung überträgt ausgewählte Spielwerte inklusive Namen, keine Autodarts-Logins, Profilbilder oder Spieler-IDs. Spielstand im Chrome-Sitzungsspeicher. Home Assistant kann Namen und Werte im Verlauf speichern. „Verbindung entfernen“ löscht die gespeicherte Adresse im Browser.
- Beim Wechsel eines Gerätes erst die alte Verbindung entfernen und den Spieltab schließen. Für ein zweites Board separates Chrome-Profil und eigenen Integrationseintrag verwenden. Keine parallelen Spiel- oder Zuschauertabs. Es gibt keinen Boardfilter.
- Die Anzeige übernimmt den Match-Average und berechnet die Quote aus Treffern und Versuchen. Ohne Versuch bleibt sie unbekannt. Checkout-Vorschläge erscheinen nur, wenn Autodarts sie liefert. Die drei Pfeile gehören zum gelieferten Turn. Werfer und aktiver Spieler können beim Wechsel voneinander abweichen. Kein dauerhaftes Wurfarchiv.
- Bei offener Seite sendet Chrome etwa alle 20 Sekunden den letzten Stand erneut. Nach 75 Sekunden ohne Empfang werden Spielwerte nicht verfügbar. Schlafende Tabs können das auslösen. Der Status bestätigt den Datenweg, nicht die Kamera oder die Aktualität des Servers. Bei abgebrochenem Spiel ohne Abschlussmeldung im selben Seitenpfad kann ein alter Stand verbleiben. Dann Spieltab neu laden.
- Bei Problemen lokale HA-Adresse, Zertifikat, Netzwerkzugriff in Chrome und Installation prüfen. Bei „Integration nicht gefunden“ den Ordnerpfad prüfen und das Home-Assistant-Protokoll nach autodarts_live durchsuchen. Webhook-Schlüssel vor dem Teilen schwärzen.

## Spielwerte und Automationen

- X01, Cricket, Killer, Gotcha, Shanghai und Bermuda liefern die gemeinsamen Spielwerte, soweit Autodarts sie sendet. „Punktestand“ übernimmt den Spielwert aus gameScores. Bei X01 entspricht er dem Rest. Der Sensor „Spielmodus“ stellt variantState und variantSettings als Attribute bereit. Für Killer und Gotcha gibt es in dieser Beta nur gemeinsame Werte und diese Attribute.
- Pro Spieler kommen Index, Punktestand, Legs, Sets und MPR (Marks pro Runde) hinzu. Die Spielerpositionen können wechseln. Der Index beginnt bei 0. „Spieleranzahl“ enthält die aktuelle Liste unter players.
- Für Anzeigen stehen unter anderem „Aktiver Spieler“, „Punktestand“, „Checkout-Vorschlag“, „Würfe“, „Werfer der Aufnahme“, „Rundenziel“, „Shanghai erzielt“ und „Bermuda Punkte halbiert“ bereit. Die beiden Sonderwertungen beruhen auf den von Chrome erkannten Treffern bzw. einer negativen Aufnahme.
- „Leg beendet“ folgt gameFinished. „Letzter Set-Sieger“ wird aus einem Anstieg der Sets beim selben Spielerindex ermittelt und bleibt bis zum nächsten Set-Sieg oder Spielwechsel erhalten. Ein bereits vor dem Empfang gewonnener Satz wird nicht rekonstruiert.
- „Match beendet“, „Match-Sieger“ und „Unentschieden“ benötigen das separate finish-Ereignis. Fehlt es, kann bereits „Gewinner“ aus dem letzten Spielstand vorliegen.
- Ereignisse für Automationen heißen `autodarts_live_leg_won`, `autodarts_live_set_won` und `autodarts_live_match_ended`. Datenfelder sind entry_id, match_id, turn_id, mode, leg, set, winner und tie. Die Integration merkt sich pro Board die letzten 512 Ereignisschlüssel im Arbeitsspeicher. Nach einem Neustart können Ereignisse erneut auftreten.

## Teststand

`python tests/webhook.py` benötigt Python mit aiohttp und Node.js 20 oder neuer. Der Test verwendet die Chrome-Skripte, einen lokalen HTTP-Server und simulierte Chrome- und Home-Assistant-Schnittstellen. X01 wurde zusätzlich mit aufgezeichneten Nachrichten geprüft. Die anderen fünf Varianten wurden simuliert. Ein Test im laufenden Home Assistant steht aus.
