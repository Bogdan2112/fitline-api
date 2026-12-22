[Fitline](../../README.md) / [Laravel și contractele HTTP](../README.md)

# Traseul unei cereri HTTP

## Exemplu de citire

Un membru alege o săptămână din pagina Clase. Clientul cere `GET /api/v1/gyms/12/training-sessions?week=2026-12-14`. Identificatorul 12 este ilustrativ.

1. `public/index.php` pornește aplicația definită în `bootstrap/app.php`. Rutele API primesc prefixul `/api`.
2. Sanctum identifică utilizatorul. Parametrul `{gym}` se leagă de modelul Gym. Pentru o resursă copil, `scopeBindings()` limitează căutarea la relația părintelui acolo unde apare pe rută.
3. `ListTrainingSessionsRequest` verifică data și paginarea. Politica sălii verifică vizibilitatea.
4. Controlerul deleagă selecția către `TrainingSessionService`. Serviciul convertește săptămâna locală într-un interval UTC și numără rezervările.
5. `TrainingSessionResource` construiește răspunsul. Expo îl citește prin `api.js`. Vezi [Calendarul zilnic, săptămânal și locurile](../../05-clase/sedinte/README.md).

## Exemplu de scriere în CRM

Un formular de casă transmite `POST /crm/gyms/12/sales` cu sesiune și token CSRF. Middleware-ul verifică sala și permisiunea `desk`. Controlerul validează câmpurile. `Checkout` citește prețul, scrie abonamentul dacă este cazul, vânzarea și evenimentul. Utilizatorul primește o redirecționare cu numărul vânzării. Vezi [Casa, vânzările și reînnoirile](../../07-crm/casa/README.md).

Ruta de rădăcină răspunde încă cu numele istoric `Repwise API` și `status=ok`. Ea nu verifică toate dependențele aplicației. Laravel are și calea de sănătate `/up`, configurată în bootstrap.

## Rute

| Metodă | Cale | Acțiune |
| --- | --- | --- |
| `GET` | `/` | `Closure` |

## În proiect

- [public/index.php](../../../public/index.php)
- [bootstrap/app.php](../../../bootstrap/app.php)
- [routes/web.php](../../../routes/web.php)
- [routes/api.php](../../../routes/api.php)
- [routes/crm.php](../../../routes/crm.php)
- [app/Http/Controllers/TrainingSessionController.php](../../../app/Http/Controllers/TrainingSessionController.php)
- [app/Services/TrainingSessionService.php](../../../app/Services/TrainingSessionService.php)
- [app/Http/Resources/TrainingSessionResource.php](../../../app/Http/Resources/TrainingSessionResource.php)
- [tests/Feature/ExampleTest.php](../../../tests/Feature/ExampleTest.php)
