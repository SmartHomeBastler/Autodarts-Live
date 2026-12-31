## Update 0.3.1 – 31.12.2026

### Fehlerbehebungen

- Fehlerhafte Anzeige des Match-Siegers bei X01 behoben.
- Korrekte Spielerzuordnung bei wechselndem Startspieler
  über mehrere Legs.
- Unterscheidung zwischen festem Spielerindex und
  aktueller Position in der Spielerliste.
- Bereits korrekt ermittelter Match-Sieger bleibt bei
  nachfolgenden Abschlussmeldungen erhalten.

### Getestet

- X01 mit zwei Spielern und mehreren Legs.
- Wechselnder Startspieler.
- Korrekte Anzeige des Leg- und Match-Siegers.
- Erfolgreicher Praxistest mit Chrome und Home Assistant.

### Update einer bestehenden Installation

1. Dateien der Browser-Erweiterung ersetzen.
2. chrome://extensions öffnen.
3. Autodarts Live neu laden.
4. Autodarts-Webseite aktualisieren.

Die bestehende Webhook-Konfiguration bleibt erhalten.
Ein Update der Home-Assistant-Integration oder des
Dashboards ist für diese Fehlerbehebung nicht erforderlich.


# Autodarts Live · 0.3.0 Testversion

Diese inoffizielle Erweiterung verbindet eine laufende Partie auf play.autodarts.com mit Home Assistant im Heimnetz. Sie verwendet die internen Match-Nachrichten. Änderungen der Webseite können die Übertragung unterbrechen. Erweitert für X01, Cricket, Killer, Gotcha, Shanghai und Bermuda, zunächst ein Spieltab pro Chrome-Profil. Kein MQTT erforderlich.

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

## Betrieb und Datenschutz

- Die Webhook-Adresse ist ein Passwort. Nicht veröffentlichen. Nur eine vom Dart-PC erreichbare lokale Adresse verwenden. Wenn der vorgeschlagene Host nicht stimmt, nur den Teil vor /api/webhook/ anpassen. Möglichst HTTPS mit gültigem Zertifikat verwenden. HTTP überträgt die Adresse und Spieldaten im Klartext. Keine Portfreigabe einrichten.
- Die Erweiterung überträgt ausgewählte Spielwerte inklusive Namen, keine Autodarts-Logins, Profilbilder oder Spieler-IDs. Spielstand im Chrome-Sitzungsspeicher. Home Assistant kann Namen und Werte im Verlauf speichern. „Verbindung entfernen“ löscht die gespeicherte Adresse im Browser.
- Beim Wechsel eines Gerätes erst die alte Verbindung entfernen und den Spieltab schließen. Für ein zweites Board separates Chrome-Profil und eigenen Integrationseintrag verwenden. Keine parallelen Spiel- oder Zuschauertabs. Es gibt keinen Boardfilter.
- Die Anzeige übernimmt den Match-Average und berechnet die Quote aus Treffern und Versuchen. Ohne Versuch bleibt sie unbekannt. Checkout-Vorschläge erscheinen nur, wenn Autodarts sie liefert. Die drei Pfeile gehören zum gelieferten Turn. Werfer und aktiver Spieler können beim Wechsel voneinander abweichen. Kein dauerhaftes Wurfarchiv.
- Bei offener Seite sendet Chrome etwa alle 20 Sekunden den letzten Stand erneut. Nach 75 Sekunden ohne Empfang werden Spielwerte nicht verfügbar. Schlafende Tabs können das auslösen. Der Status bestätigt den Datenweg, nicht die Kamera oder die Aktualität des Servers. Bei abgebrochenem Spiel ohne Abschlussmeldung im selben Seitenpfad kann ein alter Stand verbleiben. Dann Spieltab neu laden.
- Bei Problemen lokale HA-Adresse, Zertifikat, Netzwerkzugriff in Chrome und Installation prüfen. Bei „Integration nicht gefunden“ den Ordnerpfad prüfen und das Home-Assistant-Protokoll nach autodarts_live durchsuchen. Webhook-Schlüssel vor dem Teilen schwärzen.

## Entwicklungsstand

Die Ordnerstruktur ist für ein eigenes HACS-Repository vorbereitet. Manuelle Installation für diesen Test. Simulierte Zustände mit lokaler HTTP-Übertragung getestet, noch keine Validierung in einem echten HA-System oder Chrome-Profil. Keine Verbindung zu einem offiziellen Autodarts-Support.

## Update 0.3.0
Dateien im bestehenden Erweiterungsordner ersetzen, unter chrome://extensions neu laden und Autodarts neu öffnen. Die gespeicherte Webhook-Adresse bleibt bei gleicher Erweiterungs-ID erhalten. Das bisherige Webhook-Protokoll v2 bleibt bestehen; neue Felder werden zusätzlich gesendet. Die HA-Integration ab 2.0.0-beta.1 wertet die neuen Felder aus.

Leg-Sieger: gameFinished, gameWinner und legWinner. Match-Abschluss: matchEnded erst nach dem finish-Event, matchWinner und matchTie. Ereignisse anhand matchId, set, leg und turnId deduplizieren; Heartbeats wiederholen den Zustand. Set-Siege anhand der Änderung der Sets pro Spieler erkennen. Spielerwerte gehören zur aktuellen Arrayposition; index dient der stabilen Zuordnung. variantState und variantSettings enthalten die spielabhängigen Daten; target ist das aktuelle Trainingsziel. Partyspiele sind nicht enthalten. Live-Tests in Chrome und HA stehen aus.
