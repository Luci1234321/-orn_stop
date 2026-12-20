# AUSWEG

Ein klarer, evidenzgeprüfter Plan, um Pornokonsum zu stoppen oder deutlich zu reduzieren – als bearbeitbare Markdown-Datei, lokale Web-App und Android-App.

## Starten

Voraussetzung: Node.js (Version 24 oder neuer; für `npm start` allein genügt Version 18). Für die Web-App sind keine Pakete zu installieren.

```bash
npm start
```

Dann im Browser öffnen: <http://127.0.0.1:4173>

## Offline nutzen

Nach dem ersten Laden speichert der Browser die Oberfläche und den Plan lokal. Danach funktioniert die App auch ohne Netzwerk. Die Schriften liegen lokal in `fonts/`; es werden keine externen Schriften geladen. Wenn dein Browser eine Installation anbietet, kannst du AUSWEG auch als App ablegen.

## Den Plan anpassen

Es gibt zwei Wege:

1. **Direkt in der Datei:** Bearbeite `plan.md` mit einem Texteditor und lade die Seite neu.
2. **In der Oberfläche:** Klicke auf **„Plan bearbeiten“**. Dort kannst du den Markdown-Text ändern, eine `.md`-Datei öffnen, herunterladen oder direkt in eine Datei speichern. Mit **„Übernehmen“** wird der Plan sofort neu dargestellt.

Die Überschriften auf Ebene 2 steuern die Bereiche:

- `## Überblick`
- `## Verstehen`
- `## Dein Plan`
- `## Sofort-Hilfe`
- `## Werkzeuge`
- `## Quellen & Hilfe`

Aufgaben mit `- [ ]` werden in der Oberfläche zu abhakbaren Checkboxen. Neue Aufgaben und Absätze erscheinen automatisch. Weitere `##`-Überschriften werden zusätzlich im Überblick angezeigt.

## Was die App kann (Version 1.3.0)

- **Was hilft mir?** wertet die letzten 30 Tage aus: Auslöser-Tags, was geholfen hat, Wochentage und Tageszeiten im Vergleich zum Durchschnitt. Das ist nur eine Beobachtung, keine Diagnose.
- **Lokale Erinnerungen** für Tages-Check und Drang-Übung mit wählbarer Uhrzeit. In der Android-App erscheinen sie als lokale Benachrichtigung; im Browser nur, solange AUSWEG geöffnet ist.
- **Schnellzugriff „Drang jetzt“** (nur Android-App): Hältst du das App-Symbol auf dem Startbildschirm gedrückt, startet „Drang jetzt“ die Sofort-Hilfe und den 90-Sekunden-Timer.
- **Wochen-Check** wird beim Öffnen aus den Tages-Checks der letzten sieben Tage vorbefüllt. Du kannst den Text prüfen und frei ändern; leerst du die Felder, bleiben sie leer.
- **App-Sperre** (nur Android-App): Fingerabdruck oder Geräte-PIN beim Start und nach 15 Sekunden im Hintergrund. Die Sperre schützt den Zugang, verschlüsselt aber nicht deine Einträge.
- **TikTok-Schutz** (nur Android-App): Sobald TikTok geöffnet wird, erscheint ein Overlay „Durchatmen“ mit 20-Sekunden-Countdown. Danach wählst du „TikTok öffnen“ oder „Schließen“ (zurück zum Startbildschirm). Der Schutz wird in der App unter Aussehen (bei App-Sperre und Deine Daten) ein- und ausgeschaltet und braucht die Android-Bedienungshilfe „AUSWEG · TikTok-Schutz“. AUSWEG liest keine Bildschirminhalte und speichert keine Nutzungsdaten. Auf Android 13 oder neuer muss die Bedienungshilfe für die per APK installierte App einmal über die App-Infos freigegeben werden („Eingeschränkte Einstellung zulassen“).
- **In-App-Update** (Android-App): Die App lädt eine neue APK auf Wunsch herunter und öffnet den Android-Installationsdialog.

## Was wo gespeichert wird

- Abgehakte Aufgaben, dein Werte-Anker, Wenn-Dann-Pläne, dein persönlicher Notfallplan, Tages-Check-ins mit Auslöser-Tags, Drang-Einträge, Drang-Protokoll, Erfolgsliste („Was hat sich verbessert?“), Wochen-Checks, Rückfall-Checks, Erinnerungszeiten und lokale Erinnerungseinstellungen bleiben ausschließlich lokal auf deinem Gerät (`localStorage`).
- Es gibt kein Backend, keine Anmeldung, keine Werbung und kein Tracking. Persönliche Eingaben werden nicht übertragen.
- **Ausnahme Update-Hinweis:** Wird die App über GitHub gebaut (GitHub Pages oder Android-Release), fragt sie höchstens einmal täglich die öffentliche Release-Liste auf `api.github.com` ab, um auf eine neue Version hinzuweisen. Dabei werden keine persönlichen Daten gesendet. In der lokalen Entwicklung (`npm start`) ist diese Abfrage ausgeschaltet. Tippst du in der Android-App auf **„Jetzt aktualisieren“**, lädt die App die neue APK direkt von `github.com` herunter und öffnet den Android-Installationsdialog. Dafür braucht AUSWEG einmalig die Android-Freigabe **„Unbekannte Apps installieren“**; die App öffnet dafür die passende Android-Einstellung.
- Entwürfe in den Feldern von Tages-Check und Wochen-Check werden automatisch lokal gesichert und nach dem erneuten Öffnen wiederhergestellt. Mit dem Speichern-Button landen sie im Verlauf.
- Die Auswahl im Bereich **Aussehen** (Hell/Dunkel/System, Farbwelt, Schriftart, Lesegröße, Kontrast, Bewegung, ruhige Optik und Timer-Signal) bleibt ebenfalls lokal gespeichert. Das Timer-Signal (leiser Ton und Vibration) ist standardmäßig aus; bei „Ruhige Optik“ wird nicht vibriert.
- Die **Sanfte Erinnerung** erzeugt eine Kalenderdatei (`.ics`) auf deinem Gerät. Die **lokalen Erinnerungen** werden nur auf dem Gerät geplant: In der Android-App als lokale Benachrichtigung (dafür fragt Android einmalig nach der Benachrichtigungs-Erlaubnis), im Browser nur bei geöffneter Seite und mit Browser-Erlaubnis. Es gibt keinen Server, der Nachrichten sendet.
- Die **App-Sperre** (Fingerabdruck oder Geräte-PIN) ist nur in der Android-App verfügbar und wird nicht in Sicherungen übertragen. Sie schützt den Zugang zur App, verschlüsselt aber nicht die lokal gespeicherten Einträge.
- Der **TikTok-Schutz** ist nur in der Android-App verfügbar. Die Einstellung (an/aus) liegt nur im App-Speicher von Android und wird nicht in Sicherungen übertragen. Die Bedienungshilfe bekommt nur Ereignisse zum Wechsel des Vordergrundfensters, liest keine Bildschirminhalte und speichert keine Nutzungsdaten. Du kannst die Bedienungshilfe jederzeit in den Android-Einstellungen ausschalten.
- Der **Schnellzugriff „Drang jetzt“** ist eine statische Verknüpfung der Android-App und sendet keine Daten.
- **Sicherung:** Unter **Werkzeuge → Deine Daten** kannst du alle lokalen Daten als JSON-Datei herunterladen. **„Sicherung zusammenführen“** ergänzt fehlende Einträge, **„Sicherung ersetzen“** überschreibt alle lokalen Daten nach einer Rückfrage. Die Sicherung enthält sensible Angaben – bewahre sie sicher auf.
- Die Daten hängen an diesem Browser und an der Adresse `http://127.0.0.1:4173`. Ein anderer Browser, ein anderes Gerät oder eine andere Adresse hat eigene Daten. Auch die Android-App hat einen eigenen Speicher; nutze die Sicherung, um Daten zwischen Browser und App zu übertragen.
- Die Android-App speichert lokal in ihrem App-Speicher. Android-Cloud-Backups sind für die App ausgeschaltet. Beim Deinstallieren oder Löschen der App-Daten gehen die Einträge verloren – exportiere vorher eine Sicherung.
- Eine im Browser übernommene Plan-Version liegt ebenfalls nur lokal. **„Original wiederherstellen“** setzt sie auf `plan.md` zurück.
- Wenn du den Plan in einer anderen Datei sichern willst, nutze **„Herunterladen“** oder **„In Datei speichern“** im Editor.

## Auf GitHub veröffentlichen (Web-App und Android-APK)

Die Workflows in `.github/workflows/` bauen die Web-App für GitHub Pages und die Android-APK für GitHub Releases. Beim Build werden die Version und das GitHub-Repository für den Update-Hinweis automatisch eingesetzt.

### 1. Repository anlegen und Code hochladen

Lege auf GitHub ein neues, leeres Repository an (ohne README und ohne Lizenz). Dann im Projektordner:

```bash
git init
git add .
git commit -m "AUSWEG 1.0.0"
git branch -M main
git remote add origin https://github.com/<DEIN-NAME>/<REPO>.git
git push -u origin main
```

### 2. Web-App auf GitHub Pages

1. Im Repository: **Settings → Pages → Build and deployment → Source: GitHub Actions** wählen.
2. Der Workflow **„Web-App auf GitHub Pages“** läuft bei jedem Push auf `main` (oder manuell unter **Actions**).
3. Die App ist danach unter `https://<DEIN-NAME>.github.io/<REPO>/` erreichbar. Der Update-Hinweis ist automatisch aktiv.

### 3. Erste Android-App als GitHub-Release

Der Workflow **„Android-Release“** baut bei einem Tag `v*` eine Release-APK und hängt sie an das GitHub-Release. Voraussetzung ist ein Push des Tags:

```bash
git tag v1.0.0
git push origin v1.0.0
```

Danach unter **Releases** die Datei `ausweg-v1.0.0.apk` herunterladen. Der Workflow kann auch manuell gestartet werden (**Actions → Android-Release → Run workflow**); dann wird die APK nur als Workflow-Artefakt gespeichert, ohne Release.

Die APK ist mit dem Projekt-Schlüssel `android/app/ausweg-release.keystore` signiert (Passwort `ausweg-release`, öffentlich im Repository). Das ist für direkt installierbare APKs gedacht, nicht für den Google Play Store. Der feste Schlüssel sorgt dafür, dass eine neue APK über die alte installiert werden kann und die lokalen Daten erhalten bleiben. Für eine Play-Store-Veröffentlichung solltest du einen eigenen, geheimen Schlüssel verwenden.

### 4. Neue Version veröffentlichen

1. Version in `package.json` und `app.js` (`APP_VERSION`) erhöhen und committen.
2. Tag setzen und pushen:

```bash
git tag v1.3.0
git push origin v1.3.0
```

Der Web-Workflow aktualisiert GitHub Pages. Der Android-Workflow setzt `versionCode`/`versionName` aus dem Tag, baut die APK und legt das Release mit `RELEASE_NOTES.md` an. Der Update-Hinweis in der App zeigt die neue Version an: Im Browser lädt die Seite neu. In der Android-App lädt **„Jetzt aktualisieren“** die neue APK herunter und öffnet den Android-Installationsdialog. Beim ersten Mal musst du Android erlauben, Apps aus AUSWEG zu installieren; danach genügt das Bestätigen im Android-Dialog. Die lokalen Daten bleiben bei einer Aktualisierung erhalten.

## Android-App lokal bauen

Voraussetzungen: Node.js 24 oder neuer (Capacitor 9.2 verlangt das), Java 21 oder neuer und das Android-SDK (Platform 37, Build-Tools 37.0.0). Der Build in GitHub Actions nutzt Node 24 und Java 21 und installiert die SDK-Pakete selbst.

```bash
npm install
npm run build:web
npx cap sync android
cd android
./gradlew assembleRelease
```

Die APK liegt danach unter `android/app/build/outputs/apk/release/app-release.apk`. `npm run build:web` kopiert die Web-Dateien nach `dist/`, setzt Version und Update-Repository ein und legt `.nojekyll` für GitHub Pages an.

Nützliche Umgebungsvariablen für `npm run build:web`:

- `AUSWEG_UPDATE_REPO=NAME/REPO` – aktiviert den GitHub-Update-Hinweis
- `AUSWEG_VERSION=1.0.1` – setzt App-Version und Cache-Namen

## Dateien

- `plan.md` – der vollständige Plan, alle Quellen und Hilfeangebote
- `index.html`, `styles.css`, `app.js` – die Oberfläche
- `server.mjs` – ein kleiner lokaler Server ohne Abhängigkeiten
- `sw.js`, `manifest.webmanifest`, `icons/` – Offline-Betrieb und App-Installation
- `fonts/` – lokal eingebundene Schriften (`Manrope`, `Instrument Serif`)
- `vendor/` – lokal eingebundene Bibliotheken (`marked`, `DOMPurify`) mit Lizenzen
- `scripts/build-web.mjs` – baut `dist/` für Pages und Capacitor
- `scripts/set-android-version.mjs` – setzt Version und Versionscode der APK
- `capacitor.config.json`, `android/` – Capacitor-Projekt für die Android-App
- `.github/workflows/pages.yml` – Web-App auf GitHub Pages veröffentlichen
- `.github/workflows/android-release.yml` – APK bauen und als Release veröffentlichen
- `RELEASE_NOTES.md` – Texte für das aktuelle Release
- `LICENSE` – MIT-Lizenz

## Hinweis

Dieser Plan ist keine medizinische Beratung und ersetzt keine Therapie. Bei akuter Gefahr gilt der Notruf **112**. Die Telefonseelsorge ist unter **0800 111 0 111** und **0800 111 0 222** kostenlos, anonym und rund um die Uhr erreichbar.
