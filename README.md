# QuestFit 3.0 – GitHub Pages + Supabase

Dein Fitness-RPG: zufällige Tagesquests, detaillierte Übungen ohne Geräte, 30–45 Minuten
Training (inklusive Aufwärmen und Pausen), Schritte, Schwimmen, Level, Essens- und
Gewichtsprotokoll. Die Webseite wird statisch auf GitHub Pages ausgeliefert; jedes
Benutzerkonto erhält seinen eigenen persistenten Spielstand in Supabase.

## 1. GitHub-Repository erstellen

1. Melde dich auf https://github.com an.
2. Erstelle unter https://github.com/new ein Repository, z. B. `QuestFit`.
3. Wähle für GitHub Pages im kostenlosen Tarif ein **öffentliches** Repository.
   Der Webseiten-Quellcode ist öffentlich; persönliche Daten gehören niemals hinein.
4. Entpacke die ZIP-Datei und halte den Inhalt bereit. Es gibt keine Build-Schritte.

Die spätere Adresse lautet beispielsweise:
`https://DEIN-GITHUB-NAME.github.io/QuestFit/` (Groß-/Kleinschreibung beachten).

## 2. Supabase einrichten

1. Auf https://supabase.com ein kostenloses Konto und ein Projekt erstellen.
   Für Nutzer in Deutschland möglichst eine EU-Region auswählen.
2. Eigene Datenbank-Zugangsdaten sicher aufbewahren. Nicht an GitHub übermitteln.
3. Im Supabase-Dashboard **SQL Editor → New query** öffnen.
4. Inhalt von `supabase/setup.sql` kopieren und auf **Run** klicken.
   Das Skript erstellt Tabelle, Zugriffsschutz (Row Level Security) und Speicherfunktion.
   Es kann erneut ausgeführt werden, ohne Spielstände zu löschen.
5. Über **Connect** bzw. **Project Settings → API Keys** Project URL und
   **Publishable key** (alternativ den alten `anon`-Key) ermitteln.
6. In der Datei `config.js` beide Platzhalter ersetzen:

   ```js
   window.QUESTFIT_CONFIG = {
     supabaseUrl: "https://DEIN-PROJEKT.supabase.co",
     supabaseKey: "sb_publishable_DEIN_SCHLUESSEL",
     enableGitHubLogin: false
   };
   ```

   Nur der Publishable-/anon-Key darf in den öffentlichen Quellcode!
   Niemals `service_role`, `sb_secret_...`, Datenbankpasswörter oder private Daten.
7. Unter **Authentication → URL Configuration**:
   - **Site URL:** die spätere vollständige GitHub-Pages-Adresse inklusive Unterordner.
   - **Redirect URLs:** exakt dieselbe Adresse hinzufügen.

### Anmeldung mit E-Mail / Passwort (Standard)

Unter **Authentication → Providers / Sign In → Email** die E-Mail-Anmeldung aktivieren.
Die Registrierung und Passwort-Wiederherstellung benötigen einen funktionierenden
Mailversand. Supabases eingebauter Test-Mailversand ist auf Projektteam-Adressen beschränkt.
Für die Anmeldung externer Benutzer entweder einen eigenen SMTP-Anbieter konfigurieren
(**Authentication → SMTP Settings**) oder die unten beschriebene GitHub-Anmeldung nutzen.
Zum eigenen Test kannst du im Dashboard unter **Authentication → Users** einen Benutzer
mit bestätigter E-Mail für dich anlegen und dich damit anmelden. Keine Passwörter im
Repository speichern. E-Mail-Bestätigung nicht einfach für öffentliche Registrierungen
abschalten.

### Optional: Mit GitHub anmelden (praktisch für dich und deine Freunde)

1. In GitHub unter **Settings → Developer settings → OAuth Apps → New OAuth App**
   eine OAuth-App anlegen. Homepage URL ist die GitHub-Pages-Adresse.
2. Im Supabase-Dashboard **Authentication → Providers → GitHub** öffnen. Den dort
   angezeigten Callback als **Authorization callback URL** in GitHub eintragen
   (normalerweise `https://DEIN-PROJEKT.supabase.co/auth/v1/callback`).
3. Client ID und Client Secret aus GitHub ausschließlich im Supabase-Provider
   hinterlegen, nie in GitHub Pages-Dateien.
4. GitHub-Provider aktivieren. In `config.js` `enableGitHubLogin: true` setzen.
   Damit bietet die Anmeldeseite zusätzlich einen GitHub-Login an.

Offizielle Anleitung: https://supabase.com/docs/guides/auth/social-login/auth-github

## 3. Auf GitHub veröffentlichen

In dem neuen Repository **Add file → Upload files** wählen. Die entpackten Dateien
und Ordner direkt ins Hauptverzeichnis hochladen (nicht den ZIP-Ordner selbst).
Insbesondere müssen `index.html`, `style.css`, `app.js`, `boot.js` und `config.js`
im Repository-Stamm liegen. `.nojekyll` kann ebenfalls hochgeladen werden.
**Commit changes** wählen.

Unter **Settings → Pages**:
- Source: **Deploy from a branch**
- Branch: **main**
- Folder: **/ (root)**
- **Save**

Sobald die Veröffentlichung abgeschlossen ist, die dort angezeigte Adresse aufrufen.
Wenn die Anmeldung erscheint, ist die Webseite erreichbar. Anmeldung und Datenbank
mit deinem eigenen Konto testen, bevor du den Link mit anderen teilst.

Alternativ per Git (leeres Repository vorausgesetzt):

```bash
git init -b main
git add .
git commit -m "QuestFit 3.0"
git remote add origin https://github.com/DEIN-NAME/QuestFit.git
git push -u origin main
```

## 4. Spielstände, Geräte und Updates

Jeder Nutzer meldet sich mit einem eigenen Konto an. Die Datenbank speichert je Konto
einen separaten JSON-Spielstand. Geräte verwenden denselben Stand, solange dasselbe
Konto genutzt wird. Änderungen werden automatisch gespeichert. Bei einem Konflikt
(zwei Geräte schreiben gleichzeitig) wird nicht still überschrieben. Vor dem Laden des
Cloud-Stands kannst du deine Änderungen über **Einstellungen → Backup exportieren**
sichern. Die Webseite prüft auch regelmäßig auf Änderungen anderer Geräte.

Alte lokale Version: In der alten QuestFit-Webseite **Einstellungen → Backup exportieren**,
dann nach dem ersten Login in der Online-Version **Backup auswählen** benutzen.

Neue Version: Quellcode ersetzen bzw. per Git committen und pushen. `config.js` mit
deinen Projektwerten behalten. Die Supabase-Datenbank bleibt bestehen, solange du
dasselbe Projekt weiterverwendest. Bei künftigen Datenformatänderungen muss eine passende
Migration existieren. Exportiere vor Updates sicherheitshalber einen JSON-Spielstand.

## 5. Sicherheit und Kosten

- Das Repository enthält nur Website-Code, keine Spielstände.
- Row Level Security beschränkt Lesen und Bearbeiten auf das eigene Konto.
- Projektadministratoren können technisch auf die Datenbank zugreifen.
- Nutze für jeden Benutzer ein eigenes Konto; es gibt keine öffentliche Bestenliste.
- Gewichts- und Ernährungsdaten sind persönlich. Informiere Mitnutzer darüber, wer das
  Projekt betreibt, welche Daten gespeichert werden und wie sie gelöscht werden können.
  Für einen öffentlichen Dienst sind zusätzlich Datenschutz-/rechtliche Anforderungen
  zu prüfen. Dieses Paket ist für private Nutzung im kleinen Kreis gedacht.
- Ein Supabase-Projekt im kostenlosen Tarif kann bei geringer Aktivität nach sieben
  Tagen pausiert werden; es lässt sich im Dashboard wieder aktivieren.
- Speichere regelmäßig Backups privat. Löschen eines Auth-Nutzers im Dashboard löscht
  dessen Spielstand dank Fremdschlüssel mit ON DELETE CASCADE.
- Die Supabase-JavaScript-Bibliothek wird über das offiziell dokumentierte CDN geladen.
  Die Anwendung benötigt Internetzugang; ungespeicherte Offline-Änderungen sind nicht
  dauerhaft lokal abgesichert.
- Diese Version ist für private, selbst getrackte Aktivitäten gedacht. Punkte sind
  nicht gegen absichtliche Manipulation des eigenen Spielstands abgesichert.

## Links

- GitHub Pages: https://pages.github.com/
- Supabase: https://supabase.com/
- GitHub Pages Veröffentlichung: https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site
- Supabase API Keys: https://supabase.com/docs/guides/getting-started/api-keys
- E-Mail-Versand: https://supabase.com/docs/guides/auth/auth-smtp
- Preise: https://supabase.com/pricing
