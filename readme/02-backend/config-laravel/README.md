[Fitline](../../README.md) / [Laravel și contractele HTTP](../README.md)

# Fișierele Laravel de configurare și pornire

La o cerere HTTP, `public/index.php` încarcă Laravel. În consolă punctul de intrare este `artisan`. Ambele folosesc `bootstrap/app.php`. Acolo se înregistrează rutele, aliasurile de middleware și tratarea excepțiilor. `bootstrap/providers.php` încarcă providerul proiectului. Vezi [Traseul unei cereri HTTP](../../02-backend/cerere/README.md) și [Controlere, servicii, modele și injecție de dependențe](../../02-backend/straturi/README.md).

## Ce fișier controlează fiecare funcție

| Fișier din config | Responsabilitate în proiect |
|---|---|
| [app.php](../../../config/app.php) | Mediul de execuție, URL-ul, fusul implicit, cheia de criptare și limba |
| [database.php](../../../config/database.php) | Conexiunea implicită, SQLite, MySQL și celelalte conexiuni disponibile |
| [auth.php](../../../config/auth.php) | Guardul web, modelul de utilizator și brokerul pentru codurile administratorilor |
| [sanctum.php](../../../config/sanctum.php) | Opțiunile Sanctum pentru autentificarea API |
| [permission.php](../../../config/permission.php) | Modelele, tabelele și cache-ul Spatie pentru rolurile globale |
| [session.php](../../../config/session.php) | Driverul de sesiune, durata și cookie-urile CRM |
| [cors.php](../../../config/cors.php) | Originile browserului permise pentru cereri API |
| [services.php](../../../config/services.php) | Configurarea integrărilor, inclusiv WorkoutX |
| [filesystems.php](../../../config/filesystems.php) | Discuri de fișiere și destinația publică a galeriei |
| [cache.php](../../../config/cache.php) | Stocarea cache-ului și a blocărilor |
| [queue.php](../../../config/queue.php) | Conexiuni de coadă, loturi și joburi eșuate |
| [logging.php](../../../config/logging.php) | Canalele pentru erori, trasare și joburi |
| [mail.php](../../../config/mail.php) | Configurarea transportului de e-mail. Codul inițial CRM este afișat de comanda Artisan. |

Vezi [Configurare, medii și secrete](../../01-proiect/configurare/README.md) pentru variabile și [Diagnostic după simptom](../../09-operare/diagnostic/README.md) pentru simptome. Fișierele `resources/css/app.css` și `resources/js/app.js` aparțin configurației Vite de la rădăcină. CRM folosește resursele din `public/`. Expo are dependențe proprii în `mobile/`.

## În proiect

- [public/index.php](../../../public/index.php)
- [artisan](../../../artisan)
- [bootstrap/app.php](../../../bootstrap/app.php)
- [bootstrap/providers.php](../../../bootstrap/providers.php)
- [app/Providers/AppServiceProvider.php](../../../app/Providers/AppServiceProvider.php)
- [app/Http/Controllers/Controller.php](../../../app/Http/Controllers/Controller.php)
- [composer.json](../../../composer.json)
- [package.json](../../../package.json)
- [vite.config.js](../../../vite.config.js)
- [resources/css/app.css](../../../resources/css/app.css)
- [resources/js/app.js](../../../resources/js/app.js)
