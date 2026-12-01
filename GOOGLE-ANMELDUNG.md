# Google-Anmeldung: noch erforderliche Einrichtung

Die Website enthält den Google-OAuth-Ablauf. Der Button wird erst aktiv, wenn Supabase Google als aktivierten Anbieter meldet. Es wurden noch keine Google-OAuth-Zugangsdaten eingerichtet oder getestet.

1. In der [Google Auth Platform](https://console.cloud.google.com/auth/overview) das gewünschte Projekt wählen und Branding/Zielgruppe einrichten. Für den Pilotbetrieb im Testmodus bleiben und die eigene Adresse als Testnutzer hinzufügen.
2. Unter Clients einen OAuth-Client vom Typ Webanwendung anlegen.
   - JavaScript-Ursprung: `https://midavate.com`
   - Autorisierte Weiterleitungs-URI: `https://rfkdvfvyosllrivvuolp.supabase.co/auth/v1/callback`
3. In [Supabase Auth / Providers](https://supabase.com/dashboard/project/rfkdvfvyosllrivvuolp/auth/providers) Google aktivieren und Client-ID sowie Client-Secret direkt dort hinterlegen. Das Secret gehört weder ins Frontend noch ins Git-Repository.
4. Unter [URL Configuration](https://supabase.com/dashboard/project/rfkdvfvyosllrivvuolp/auth/url-configuration) prüfen:
   - Site URL: `https://midavate.com`
   - Erlaubte Rücksprungadresse: `https://midavate.com/archiv`
5. Unter `/anmelden` den vollständigen Google-Login testen. Der Rücksprung wird intern auf Konto, Archiv, Upload oder gespeicherte Klausuren begrenzt.

Passwort-Zurücksetzen nutzt ebenfalls `/archiv` als erlaubte Rücksprungadresse. Bei einem Wiederherstellungsereignis öffnet die Website den Sicherheitsbereich des Kontos.
