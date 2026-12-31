# Autodarts Live für Chrome · 0.3.2

[Installationsanleitung für Home Assistant und Dashboard](https://github.com/SmartHomeBastler/Autodarts-Live#installation)

## Erstinstallation am Dart-PC

1. Entpacke die ZIP-Datei in einen dauerhaften Ordner. Deaktiviere die alte Erweiterung „Autodarts Live Test“, falls vorhanden.
2. Öffne `chrome://extensions` und aktiviere den **Entwicklermodus**.
3. Wähle **Entpackte Erweiterung laden** und öffne den Ordner mit der Chrome-Datei `manifest.json`.
4. Öffne das Popup von **Autodarts Live**. Füge die geheime Webhook-Adresse aus Home Assistant ein und wähle **Testen und verbinden**. Erlaube den Zugriff auf deinen Home-Assistant-Host.
5. Lade [play.autodarts.com](https://play.autodarts.com/) neu und starte eine Partie. Erst eine Match-Nachricht liefert Spielwerte. Das Popup darf geschlossen bleiben.

Die Adresse wird nach erfolgreichem Test im Chrome-Profil gespeichert. Ein fehlgeschlagener Test lässt die bestehende Verbindung unverändert. Verwende pro Profil nur einen Spieltab. Halte die Webhook-Adresse geheim und nutze möglichst HTTPS im Heimnetz.

## Bestehende Erweiterung aktualisieren

1. Ersetze die Dateien im bisher verwendeten Ordner. Behalte den Ordnerpfad bei.
2. Öffne `chrome://extensions` und klicke bei **Autodarts Live** auf das Symbol zum Neuladen.
3. Lade die Autodarts-Seite neu. Prüfe im Popup die Versionsnummer **0.3.2**.

Die Webhook-Adresse bleibt erhalten. Für diese beiden Korrekturen brauchst du weder die Integration noch das Dashboard neu einzurichten.

## Änderungen

- **0.3.2** · Das Popup liest die Versionsnummer direkt aus dem Manifest.
- **0.3.1** · Bei X01 wird der Match-Sieger über den festen Spielerindex zugeordnet. Damit stimmt die Anzeige auch dann, wenn im zweiten Leg der andere Spieler beginnt. Eine spätere Abschlussmeldung behält den ermittelten Sieger bei. Mit zwei Spielern und wechselndem Startspieler in Home Assistant getestet.
