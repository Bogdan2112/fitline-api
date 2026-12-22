[Fitline](../../README.md) / [CRM pentru administrarea sălilor](../README.md)

# Autentificare CRM și codul de activare

Pentru acces obișnuit, deschide `/crm/login` și folosește e-mailul și parola contului Fitline care are drept CRM. Proprietarii și angajații cu un cont existent folosesc parola lor. Pentru contul de demonstrație citește [Contul demonstrativ CRM și datele din dashboard](../../09-operare/demo/README.md).

## De unde se ia codul

Codul pentru super admin este afișat în terminalul serverului de comanda Artisan. Alege **o singură** operație din tabel și înlocuiește adresa de exemplu. Comenzile modifică accesul în baza configurată.

| Situație | Comandă pentru administratorul serverului |
|---|---|
| Acordare de rol unui cont existent | `php artisan crm:admin admin@example.com --no-interaction` |
| Creare cont nou și afișare cod inițial | `php artisan crm:admin admin@example.com --create --no-interaction` |
| Cod nou pentru un super admin existent | `php artisan crm:admin admin@example.com --code --no-interaction` |
| Retragerea rolului și invalidarea codului | `php artisan crm:admin admin@example.com --revoke --no-interaction` |

`--create` refuză adresele existente. `--code` cere rolul deja acordat. În formularul de activare introdu e-mailul, ultimul cod și de două ori o parolă de 12–72 de caractere. Codul Laravel este de unică folosință și expiră după 60 de minute în configurația actuală. Parola schimbată este a contului comun. Păstrează codul în afara Git și a capturilor de ecran.

## Sesiunea

În mediul local, după autentificare, [selectorul de conturi demo](../schimbare-cont/README.md) permite testarea rolurilor fără introducerea fiecărei parole. O autentificare obișnuită șterge opțiunea de revenire la sesiunea anterioară de super admin.

Loginul permite 8 încercări pe minut și activarea 5. `Auth::attemptWhen` verifică și existența accesului CRM. La login reușit se regenerează sesiunea. La ieșire aceasta este invalidată și se regenerează tokenul CSRF. Tokenul Bearer al aplicației are propriul flux în [Autentificarea membrului și tokenurile Sanctum](../../02-backend/autentificare/README.md).

## Rute

| Metodă | Cale | Acțiune |
| --- | --- | --- |
| `POST` | `/crm/activate` | `Crm\SessionController@activate` |
| `GET` | `/crm/login` | `Illuminate\Routing\ViewController` |
| `POST` | `/crm/login` | `Crm\SessionController@login` |
| `POST` | `/crm/logout` | `Crm\SessionController@logout` |

## În proiect

- [app/Console/Commands/CrmAdmin.php](../../../app/Console/Commands/CrmAdmin.php)
- [app/Http/Controllers/Crm/SessionController.php](../../../app/Http/Controllers/Crm/SessionController.php)
- [config/auth.php](../../../config/auth.php)
- [routes/crm.php](../../../routes/crm.php)
- [resources/views/crm/login.blade.php](../../../resources/views/crm/login.blade.php)
- [tests/Feature/CrmAccessTest.php](../../../tests/Feature/CrmAccessTest.php)
