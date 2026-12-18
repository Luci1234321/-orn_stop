# AUSWEG 1.2.0

Größeres Update mit Auswertung, Erinnerungen, Schnellzugriff, Wochen-Check-Vorbefüllung und App-Sperre.

## Neu in 1.2.0

- **Auswertung „Was hilft mir?“:** Fasst deine letzten 30 Tage zusammen – welche Auslöser mit starkem Drang einhergehen, was geholfen hat, an welchen Wochentagen und zu welchen Tageszeiten der Drang stärker ist. Das ist nur eine Beobachtung, keine Diagnose.
- **Lokale Erinnerungen:** Tages-Check und Drang-Übung mit wählbarer Uhrzeit. In der Android-App erscheinen sie als lokale Benachrichtigung (Android fragt einmalig nach der Erlaubnis). Im Browser erscheinen sie nur, solange AUSWEG geöffnet ist. Es gibt keinen Server, der Nachrichten sendet.
- **Schnellzugriff „Drang jetzt“ (Android-App):** App-Symbol auf dem Startbildschirm gedrückt halten und „Drang jetzt“ wählen – AUSWEG öffnet die Sofort-Hilfe und startet den 90-Sekunden-Timer.
- **Wochen-Check automatisch vorbefüllt:** Beim Öffnen füllt AUSWEG die drei Felder aus deinen Tages-Checks der letzten sieben Tage vor. Du kannst den Text prüfen und frei ändern; leerst du die Felder, bleiben sie leer.
- **App-Sperre per Fingerabdruck oder Geräte-PIN (Android-App):** Fragt beim Start und nach 15 Sekunden im Hintergrund nach Fingerabdruck oder Geräte-PIN. Die Sperre schützt den Zugang, verschlüsselt aber nicht die Einträge. Sie wird nicht in Sicherungen übertragen.
- **In-App-Update:** Wie in 1.0.1 lädt „Jetzt aktualisieren“ die neue APK herunter und öffnet den Android-Installationsdialog. Die lokalen Daten bleiben dabei erhalten.

## Enthalten

- Lokaler, evidenzgeprüfter Plan zum Reduzieren oder Stoppen von Pornokonsum – mit Sofort-Hilfe, Werkzeugen und Quellen.
- Drang-Timer mit 90 Sekunden: danach erscheint ein kurzer Eintrag zu Stärke, Auslöser und dem, was geholfen hat. Optional mit leisem Ton und Vibration (standardmäßig aus; bei „Ruhig“ keine Vibration).
- Tages-Check, Wochen-Check, Rückfall-Check, Drang-Protokoll, Erfolgsliste und 30-Tage-Verlauf.
- Kalender-Erinnerung als `.ics`-Datei.
- Sicherung: alle lokalen Daten als JSON-Datei exportieren und entweder zusammenführen oder ersetzen.
- Update-Hinweis: Die Web-App lädt nach einem Update neu; die Android-App lädt die neue APK auf Wunsch herunter.
- 8 Farbwelten, Hell/Dunkel/System, größere Schrift, hoher Kontrast und ruhige Optik.
- Offline nutzbar. Alle persönlichen Daten bleiben auf dem Gerät. Kein Konto, kein Backend, keine Werbung, kein Tracking.

## Android-App installieren oder aktualisieren

1. Die Datei `ausweg-v1.2.0.apk` aus den GitHub-Releases herunterladen.
2. Auf dem Android-Gerät öffnen und die Installation aus dieser Quelle erlauben, falls Android danach fragt.
3. Für Nutzer von 1.0.x/1.0.1: Die Installation von 1.2.0 einmal manuell über die APK durchführen. Danach kann die App neue Versionen wieder selbst über „Jetzt aktualisieren“ installieren. Die lokalen Daten bleiben erhalten, solange die App nicht deinstalliert wird.
4. Vor einem Gerätewechsel oder vor dem Deinstallieren eine Sicherung in der App unter **Werkzeuge → Deine Daten** exportieren.

Hinweise:

- Die APK ist mit einem Projekt-Schlüssel signiert und für die direkte Installation gedacht, nicht für den Google Play Store.
- Die App prüft höchstens einmal täglich die öffentliche GitHub-Release-Liste und zeigt einen Hinweis, wenn eine neue Version verfügbar ist. Dabei werden keine persönlichen Daten übertragen.
- Die App ersetzt keine medizinische Beratung oder Therapie. Bei akuter Gefahr: Notruf **112**. Telefonseelsorge: **0800 111 0 111** und **0800 111 0 222**.
