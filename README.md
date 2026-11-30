# KlausurPool – Version 0.2

Next.js, React, TypeScript; Supabase Auth, PostgreSQL und privater Storage. Neue schlichte Archivansicht mit Suche, Filtern, Merkliste, PDF-/TXT-/Text-Uploads, Creditfreischaltung, Moderation und Meldungen.

## Bereits eingerichtet
- Supabase-Projekt rfkdvfvyosllrivvuolp, Name KlausurPool, Region Frankfurt.
- Migrationen 001_initial.sql und 002_pilot_operations.sql sind angewendet. Auf diesem Projekt NICHT erneut ausführen.
- Tabellen documents, profiles, unlocks und reports mit RLS; privater Bucket exams, maximal 10 MB pro Datei.
- Lokale öffentliche Projektwerte stehen in der ignorierten .env.local. Für Deployment als Vercel-Variablen setzen. Kein Service-Role-Schlüssel im Browser.
- Die vorgesehene Besitzer-E-Mail wird nach Registrierung und Bestätigung automatisch Admin. Keine Passwörter angelegt.

## Lokal starten
1. Node.js 22 oder neuer installieren.
2. npm install (danach Lockdatei mit speichern; anschließend npm ci verwenden).
3. Auf neuem Rechner .env.example nach .env.local kopieren. Projekt-URL und Publishable Key aus dem zugehörigen Supabase-Projekt eintragen.
4. npm run dev; http://localhost:3000 öffnen.

Ohne Variablen zeigt die App eine gekennzeichnete Demo mit sechs eigenen Beispielaufgaben. Im verbundenen Archiv werden keine Beispiele als echte Altklausuren ausgegeben. Neue Konten beginnen mit null Credits.

## Abläufe
- Konto erstellen und E-Mail bestätigen. Anmeldung per Passwort oder bei bestehendem Konto per E-Mail-Anmeldelink.
- PDF/TXT oder Aufgabentext mit Klasse, Halbjahr, Fach, Thema und Rechtenachweis einreichen. Jeder Beitrag startet ausstehend und privat. Zehn Einreichungen pro Tag/Konto.
- Admin prüft im Konto Rechte, Personenbezug, Qualität und Duplikate. Ablehnen gibt keine Credits, Freigabe einmalig fünf Credits.
- Erste Freischaltung einer fremden Klausur kostet einen Credit, transaktional gegen Parallelzugriffe geschützt. Erneuter Zugriff und eigene freigegebene Dokumente kosten nichts.
- Dateipfade und Texte sind nicht direkt im öffentlichen Katalog lesbar. Dateien öffnen über kurzzeitigen signierten Link. Bereits heruntergeladene Dateien lassen sich nicht zurückrufen.
- Nutzer melden Inhalte; Admin erledigt Meldungen oder sperrt Dokumente. Bestehende Freischaltungen erlauben keinen neuen Zugriff auf gesperrte Dateien.

## Vercel
Gewünschtes Ziel: https://vercel.com/midavate/midavate-website-copy-v2 mit midavate.com. Die Projekt-ID konnte wegen fehlendem API-Zugriff noch nicht verifiziert werden. Kein Ersatzprojekt oder Domaintransfer erstellt.
Im bestätigten Projekt diese Variablen setzen, dann Next.js-Build ausführen:
- NEXT_PUBLIC_SUPABASE_URL
- NEXT_PUBLIC_SUPABASE_ANON_KEY (Publishable Key verwenden)
Danach Supabase Site URL und Redirect-URLs setzen. Registrierung, Bestätigung, Login, Upload und Dateizugriff mit getrennten Browserkonten abnehmen.
Keine kostenpflichtigen Tarife buchen. Vercel Hobby ist nur für persönliche nicht kommerzielle Nutzung; Tarif vor Geschäftsbetrieb klären.

## Prüfung und Vorschau
npm test: drei Filtertests. tests/database.sql und tests/rls.sql: vollständig zurückgerollte Datenbank-Abnahmetests, bereits im echten Supabase-Projekt bestanden. Details in VALIDIERUNG.md.
preview/editorial.html ist eine aus dem echten JSX gerenderte, nicht interaktive neue Designansicht. preview/index.html ist der frühere separate Demo-Prototyp. Maßgeblich für die neue App: app/page.tsx, app/globals.css, app/editorial.css.
scripts/refine.py und scripts/operations.py wurden bereits ausgeführt. Nicht erneut anwenden; sie dokumentieren die lokale Überarbeitung. scripts/check-source.cjs nutzt einen lokalen TypeScript-Compilerpfad dieses Arbeitsrechners.

## Grenzen vor öffentlichem Start
- Echte Betreiberangaben, vollständige Datenschutzhinweise und externen Kontakt ergänzen. Meldungen im angemeldeten Konto funktionieren.
- Rechtefreigaben dokumentieren, Löschfristen, Datenexport und Kontolöschung organisieren. Konto-Löschung derzeit über Supabase-Verwaltung, Storage-Dateien separat entfernen.
- Pilotkonten zunächst ab 16 per Selbstauskunft; keine verifizierte Altersprüfung. Für jüngere Nutzer geeignetes Elternverfahren prüfen.
- Noch kein automatischer Virenscan, OCR-Anonymisierer oder zuverlässiger Duplikatdetektor. Storage-Spamschutz und Auth-CAPTCHA vor größerem Nutzerstart einrichten.
- Keine Stripe-Abos, KI-Funktionen oder Werbetracker. Plus/Pro werden nur als spätere Ideen beschrieben.
