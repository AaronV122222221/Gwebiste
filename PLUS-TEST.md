# Plus im Stripe-Testmodus

Plus ist als einmaliger 30-Tage-Pass angelegt. Der Test läuft in einem getrennten Supabase-Projekt mit eigenen Testkonten. Die öffentliche Website benötigt dafür weder eine Datenmigration noch einen neuen Supabase-Tarif.

1. In der Testdatenbank die vorhandenen Altklausuro-Migrationen und danach die Plus-Testmigration anwenden. Testkonto und sichtbare Testklausur anlegen.
2. In einem lokalen oder getrennten Preview-Deployment die Supabase-Zugangsdaten des Testprojekts setzen. `PLUS_TEST_SUPABASE_URL` muss mit `NEXT_PUBLIC_SUPABASE_URL` übereinstimmen.
3. Im Stripe-Testmodus einen einmaligen Kartenpreis erstellen. Die Testvariablen aus `.env.example` setzen. `PLUS_TEST_ENABLED=true` erst für diesen Test setzen.
4. Stripe das Event `checkout.session.completed` an `/api/plus-test/webhook` senden lassen. Lokal lässt sich das Event mit Stripe CLI weiterleiten. Das Signing Secret muss zum jeweiligen Endpoint passen.
5. Mit einem Testkonto bei Altklausuro anmelden und `/plus-test` öffnen. Im Checkout eine Stripe-Testkarte verwenden. Prüfen, dass Datenbank und Archivzugriff erst nach dem Webhook reagieren. Doppelte Events dürfen die Laufzeit nicht verlängern. Bei einem abgelaufenen Testpass greifen wieder die zuvor vorhandenen Freischaltungen und Credits.

Der Test-Checkout ist standardmäßig deaktiviert und lehnt Live-Schlüssel ab. Auf dem Vercel-Produktionsdeployment bleibt der Checkout gesperrt. Vor dem öffentlichen Start braucht es eine separate Live-Freigabe mit finalem Preis, Rückerstattungslogik, rechtlichem Checkout und Ende-zu-Ende-Test. Für den Startzeitpunkt zählen registrierte Konten und freigegebene Klausuren getrennt.
