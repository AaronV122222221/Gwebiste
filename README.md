# KlausurPool - Version 0.2

Next.js, React, TypeScript; Supabase Auth, PostgreSQL und privater Storage. Neue schlichte Archivansicht mit Suche, Filtern, Merkliste, PDF-/TXT-/Text-Uploads, Creditfreischaltung, Moderation und Meldungen.

## Bereits eingerichtet
- Supabase-Projekt rfkdvfvyosllrivvuolp, Name KlausurPool, Region Frankfurt.
- Migrationen 001_initial.sql und 002_pilot_operations.sql sind angewendet. Auf diesem Projekt NICHT erneut ausf�hren.
- Tabellen documents, profiles, unlocks und reports mit RLS; privater Bucket exams, maximal 10 MB pro Datei.
- Lokale �ffentliche Projektwerte stehen in der ignorierten .env.local. F�r Deployment als Vercel-Variablen setzen. Kein Service-Role-Schl�ssel im Browser.
- Die vorgesehene Besitzer-E-Mail wird nach Registrierung und Best�tigung automatisch Admin. Keine Passw�rter angelegt.

## Lokal starten
1. Node.js 22 oder neuer installieren.
2. npm install (danach Lockdatei mit speichern; anschlie�end npm ci verwenden).
3. Auf neuem Rechner .env.example nach .env.local kopieren. Projekt-URL und Publishable Key aus dem zugeh�rigen Supabase-Projekt eintragen.
4. npm run dev; http://localhost:3000 �ffnen.

Ohne Variablen zeigt die App eine gekennzeichnete Demo mit sechs eigenen Beispielaufgaben. Im verbundenen Archiv werden keine Beispiele als echte Altklausuren ausgegeben. Neue Konten beginnen mit null Credits.

## Abl�ufe
- Konto erstellen und E-Mail best�tigen. Anmeldung per Passwort oder bei bestehendem Konto per E-Mail-Anmeldelink.
- PDF/TXT oder Aufgabentext mit Klasse, Halbjahr, Fach, Thema und Rechtenachweis einreichen. Jeder Beitrag startet ausstehend und privat. Zehn Einreichungen pro Tag/Konto.
- Admin pr�ft im Konto Rechte, Personenbezug, Qualit�t und Duplikate. Ablehnen gibt keine Credits, Freigabe einmalig f�nf Credits.
- Erste Freischaltung einer fremden Klausur kostet einen Credit, transaktional gegen Parallelzugriffe gesch�tzt. Erneuter Zugriff und eigene freigegebene Dokumente kosten nichts.
- Dateipfade und Texte sind nicht direkt im �ffentlichen Katalog lesbar. Dateien �ffnen �ber kurzzeitigen signierten Link. Bereits heruntergeladene Dateien lassen sich nicht zur�ckrufen.
- Nutzer melden Inhalte; Admin erledigt Meldungen oder sperrt Dokumente. Bestehende Freischaltungen erlauben keinen neuen Zugriff auf gesperrte Dateien.

## Vercel
Gew�nschtes Ziel: https://vercel.com/midavate/midavate-website-copy-v2 mit midavate.com. Die Projekt-ID konnte wegen fehlendem API-Zugriff noch nicht verifiziert werden. Kein Ersatzprojekt oder Domaintransfer erstellt.
Im best�tigten Projekt diese Variablen setzen, dann Next.js-Build ausf�hren:
- NEXT_PUBLIC_SUPABASE_URL
- NEXT_PUBLIC_SUPABASE_ANON_KEY (Publishable Key verwenden)
Danach Supabase Site URL und Redirect-URLs setzen. Registrierung, Best�tigung, Login, Upload und Dateizugriff mit getrennten Browserkonten abnehmen.
Keine kostenpflichtigen Tarife buchen. Vercel Hobby ist nur f�r pers�nliche nicht kommerzielle Nutzung; Tarif vor Gesch�ftsbetrieb kl�ren.

## Pr�fung und Vorschau
npm test: drei Filtertests. tests/database.sql und tests/rls.sql: vollst�ndig zur�ckgerollte Datenbank-Abnahmetests, bereits im echten Supabase-Projekt bestanden. Details in VALIDIERUNG.md.
preview/editorial.html ist eine aus dem echten JSX gerenderte, nicht interaktive neue Designansicht. preview/index.html ist der fr�here separate Demo-Prototyp. Ma�geblich f�r die neue App: app/page.tsx, app/globals.css, app/editorial.css.
scripts/refine.py und scripts/operations.py wurden bereits ausgef�hrt. Nicht erneut anwenden; sie dokumentieren die lokale �berarbeitung. scripts/check-source.cjs nutzt einen lokalen TypeScript-Compilerpfad dieses Arbeitsrechners.

## Grenzen vor �ffentlichem Start
- Echte Betreiberangaben, vollst�ndige Datenschutzhinweise und externen Kontakt erg�nzen. Meldungen im angemeldeten Konto funktionieren.
- Rechtefreigaben dokumentieren, L�schfristen, Datenexport und Kontol�schung organisieren. Konto-L�schung derzeit �ber Supabase-Verwaltung, Storage-Dateien separat entfernen.
- Pilotkonten zun�chst ab 16 per Selbstauskunft; keine verifizierte Alterspr�fung. F�r j�ngere Nutzer geeignetes Elternverfahren pr�fen.
- Noch kein automatischer Virenscan, OCR-Anonymisierer oder zuverl�ssiger Duplikatdetektor. Storage-Spamschutz und Auth-CAPTCHA vor gr��erem Nutzerstart einrichten.
- Keine Stripe-Abos, KI-Funktionen oder Werbetracker. Plus/Pro werden nur als sp�tere Ideen beschrieben.

Deployment: Next.js auf Vercel, öffentliche Supabase-Konfiguration in den Projektvariablen.
