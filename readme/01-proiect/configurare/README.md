[Fitline](../../README.md) / [Proiect și instalare](../README.md)

# Configurare, medii și secrete

Există două locuri de configurare. În rădăcină Laravel citește variabilele serverului. În `mobile/` Expo include valorile publice în aplicație. Pleacă de la fișierele exemplu, fără a copia în documentație valorile reale.

| Variabile | Ce controlează | Când se vede o problemă |
|---|---|---|
| `APP_ENV`, `APP_DEBUG`, `APP_URL` | Mediul, detaliile erorilor și URL-urile generate | Date demo inaccesibile, linkuri greșite spre fișiere |
| `APP_KEY` | Criptarea Laravel, inclusiv fotografiile de identificare | Datele vechi pot deveni imposibil de decriptat la schimbarea cheii |
| `DB_CONNECTION`, `DB_HOST`, `DB_PORT`, `DB_DATABASE`, `DB_USERNAME`, `DB_PASSWORD` | Conexiunea aplicației | Date lipsă după schimbarea bazei sau conexiune refuzată |
| `SESSION_DRIVER`, `SESSION_DOMAIN`, `SESSION_SECURE_COOKIE` | Sesiunea web CRM | Autentificare pierdută sau formular respins |
| `CRM_DEMO_SWITCH_GYM_ID` | ID-ul local pentru [selectorul demo](../../07-crm/schimbare-cont/README.md) | Gol implicit. O sală greșită sau un mediu de producție dezactivează selectorul |
| `crm_demo` în `config/database.php` | [Super admin demo](../../07-crm/super-admin-demo/README.md), SQLite separat | Necesită PDO SQLite și `php artisan crm:prepare-demo`. Păstrează conexiunea principală pentru aplicație. |
| `CACHE_STORE`, `QUEUE_CONNECTION` | Cache, blocări și cozi | Scheduler sau joburi care nu progresează |
| `FRONTEND_URL` | Origine suplimentară permisă pentru API din browser | Blocaj CORS la Expo web |
| `WORKOUTX_API_KEY` | Cheia serviciului extern pe server | Căutarea externă eșuează |
| `TEST_PAYMENTS_ENABLED`, `TEST_PAYMENTS_GYM_ID` | [Plata de test](../../04-sali/plati-test/README.md) disponibilă doar în `local` sau `testing` pentru sala indicată | Buton indisponibil la altă sală sau la configurare incompletă |
| `EXPO_PUBLIC_API_URL` | Adresa de bază până la `/api` inclusiv | Aplicația nu ajunge la backend |
| `EXPO_PUBLIC_GOOGLE_MAPS_API_KEY`, `EXPO_PUBLIC_GOOGLE_MAPS_MAP_ID` | Harta web | Lista apare, harta nu se încarcă |

Verifică baza selectată cu `php artisan config:show database.default --no-interaction`. După schimbarea setărilor locale, dacă există configurație memorată, rulează `php artisan config:clear --no-interaction` și repornește procesele de durată. Repornește Expo după modificarea variabilelor sale.

Fișierul exemplu al backendului folosește SQLite și stocarea în baza de date pentru sesiuni, cache și coadă. Mediul local folosit pentru demonstrația CRM a fost MySQL. Testele au propria configurație în [Testele automate și limitele verificărilor](../../09-operare/teste/README.md).

## În proiect

- [.env.example](../../../.env.example)
- [mobile/.env.example](../../../mobile/.env.example)
- [config/app.php](../../../config/app.php)
- [config/database.php](../../../config/database.php)
- [config/session.php](../../../config/session.php)
- [config/cache.php](../../../config/cache.php)
- [config/queue.php](../../../config/queue.php)
- [config/services.php](../../../config/services.php)
- [config/cors.php](../../../config/cors.php)
