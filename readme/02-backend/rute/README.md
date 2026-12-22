[Fitline](../../README.md) / [Laravel și contractele HTTP](../README.md)

# Inventarul complet al rutelor HTTP

Cele 88 de intrări provin din `php artisan route:list --except-vendor --json --no-interaction`. Rutele GET acceptă și HEAD. Coloana de acces rezumă middleware-ul vizibil în listă. În controlere și servicii există verificări suplimentare. Legătura din ultima coloană deschide capitolul cu regula de domeniu.

## Web și API

| Metodă | Cale | Acțiune | Middleware | Capitol |
| --- | --- | --- | --- | --- |
| `GET` | `/` | `Closure` | `web` | [Traseul unei cereri HTTP](../../02-backend/cerere/README.md) |
| `GET` | `/api/header-version/weeks` | `Closure` | `api` `auth:sanctum` | [Rute de studiu, versiuni și trasare](../../02-backend/legacy/README.md) |
| `POST` | `/api/login` | `AuthController@login` | `api` `throttle:api` | [Autentificarea membrului și tokenurile Sanctum](../../02-backend/autentificare/README.md) |
| `POST` | `/api/register` | `AuthController@register` | `api` | [Autentificarea membrului și tokenurile Sanctum](../../02-backend/autentificare/README.md) |
| `GET` | `/api/user` | `Closure` | `api` `auth:sanctum` | [Autentificarea membrului și tokenurile Sanctum](../../02-backend/autentificare/README.md) |
| `GET` | `/api/v1/admin-only` | `Closure` | `api` `auth:sanctum` `RoleMiddleware:admin` | [Rute de studiu, versiuni și trasare](../../02-backend/legacy/README.md) |
| `GET` | `/api/v1/admin-test` | `Closure` | `api` `auth:sanctum` `can:delete posts` | [Rute de studiu, versiuni și trasare](../../02-backend/legacy/README.md) |
| `GET` | `/api/v1/bookings` | `BookingController@index` | `api` `auth:sanctum` | [Crearea, listarea și anularea unei rezervări](../../05-clase/rezervari/README.md) |
| `DELETE` | `/api/v1/bookings/{booking}` | `BookingController@destroy` | `api` `auth:sanctum` | [Crearea, listarea și anularea unei rezervări](../../05-clase/rezervari/README.md) |
| `GET` | `/api/v1/catalog/exercises` | `WokoutXCatalogController@index` | `api` `auth:sanctum` | [Căutare și import din WorkoutX](../../06-jurnal/workoutx/README.md) |
| `GET` | `/api/v1/exercises/suggestions` | `ExerciseController@suggestions` | `api` `auth:sanctum` | [Rute de studiu, versiuni și trasare](../../02-backend/legacy/README.md) |
| `GET` | `/api/v1/exercises/{exercise}` | `ExerciseController@show` | `api` `auth:sanctum` | [Exerciții de forță și cardio](../../06-jurnal/exercitii/README.md) |
| `PUT` | `/api/v1/exercises/{exercise}` | `ExerciseController@update` | `api` `auth:sanctum` | [Exerciții de forță și cardio](../../06-jurnal/exercitii/README.md) |
| `DELETE` | `/api/v1/exercises/{exercise}` | `ExerciseController@destroy` | `api` `auth:sanctum` | [Exerciții de forță și cardio](../../06-jurnal/exercitii/README.md) |
| `GET` | `/api/v1/exercises/{exercise}/previous` | `ExerciseController@previous` | `api` `auth:sanctum` | [Ultima execuție a aceluiași exercițiu](../../06-jurnal/istoric/README.md) |
| `GET` | `/api/v1/exercises/{exercise}/sets` | `SetController@index` | `api` `auth:sanctum` | [Serii, repetări și volum](../../06-jurnal/seturi/README.md) |
| `POST` | `/api/v1/exercises/{exercise}/sets` | `SetController@store` | `api` `auth:sanctum` | [Serii, repetări și volum](../../06-jurnal/seturi/README.md) |
| `GET` | `/api/v1/explore/gyms` | `ExploreController@gyms` | `api` `auth:sanctum` | [Explore, filtrele de preț și harta](../../04-sali/explore/README.md) |
| `GET` | `/api/v1/explore/locations/{mode}` | `ExploreController@locations` | `api` `auth:sanctum` | [Explore, filtrele de preț și harta](../../04-sali/explore/README.md) |
| `GET` | `/api/v1/explore/options` | `ExploreController@options` | `api` `auth:sanctum` | [Explore, filtrele de preț și harta](../../04-sali/explore/README.md) |
| `GET` | `/api/v1/explore/plans` | `ExploreController@plans` | `api` `auth:sanctum` | [Explore, filtrele de preț și harta](../../04-sali/explore/README.md) |
| `GET` | `/api/v1/gyms` | `GymController@index` | `api` `auth:sanctum` | [Lista sălilor și fișa unei săli](../../04-sali/sali/README.md) |
| `GET` | `/api/v1/gyms/{gym}` | `GymController@show` | `api` `auth:sanctum` | [Lista sălilor și fișa unei săli](../../04-sali/sali/README.md) |
| `GET` | `/api/v1/gyms/{gym}/membership-plans` | `MembershipPlanController@index` | `api` `auth:sanctum` | [Planurile oferite de o sală](../../04-sali/planuri/README.md) |
| `GET` | `/api/v1/gyms/{gym}/membership-plans/{membershipPlan}` | `MembershipPlanController@show` | `api` `auth:sanctum` | [Planurile oferite de o sală](../../04-sali/planuri/README.md) |
| `GET` | `/api/v1/gyms/{gym}/occupancy` | `GymVisitController@show` | `api` `auth:sanctum` `can:view,gym` | [Intrare, ieșire și grad de ocupare](../../04-sali/vizite/README.md) |
| `GET` | `/api/v1/gyms/{gym}/trainers` | `TrainerController@index` | `api` `auth:sanctum` `can:view,gym` | [Profilurile de antrenor din aplicație](../../05-clase/antrenori/README.md) |
| `GET` | `/api/v1/gyms/{gym}/trainers/{trainer}` | `TrainerController@show` | `api` `auth:sanctum` `can:view,gym` | [Profilurile de antrenor din aplicație](../../05-clase/antrenori/README.md) |
| `GET` | `/api/v1/gyms/{gym}/trainers/{trainer}/training-sessions` | `TrainerController@trainingSessions` | `api` `auth:sanctum` `can:view,gym` | [Profilurile de antrenor din aplicație](../../05-clase/antrenori/README.md) |
| `GET` | `/api/v1/gyms/{gym}/training-sessions` | `TrainingSessionController@index` | `api` `auth:sanctum` `can:view,gym` | [Calendarul zilnic, săptămânal și locurile](../../05-clase/sedinte/README.md) |
| `GET` | `/api/v1/gyms/{gym}/training-sessions/{trainingSession}` | `TrainingSessionController@show` | `api` `auth:sanctum` `can:view,gym` | [Calendarul zilnic, săptămânal și locurile](../../05-clase/sedinte/README.md) |
| `POST` | `/api/v1/gyms/{gym}/training-sessions/{trainingSession}/bookings` | `BookingController@store` | `api` `auth:sanctum` `can:view,gym` | [Crearea, listarea și anularea unei rezervări](../../05-clase/rezervari/README.md) |
| `POST` | `/api/v1/gyms/{gym}/visit` | `GymVisitController@store` | `api` `auth:sanctum` `can:view,gym` | [Intrare, ieșire și grad de ocupare](../../04-sali/vizite/README.md) |
| `DELETE` | `/api/v1/gyms/{gym}/visit` | `GymVisitController@destroy` | `api` `auth:sanctum` `can:view,gym` | [Intrare, ieșire și grad de ocupare](../../04-sali/vizite/README.md) |
| `GET` | `/api/v1/journal/weeks` | `JournalController@index` | `api` `auth:sanctum` | [Sumarul anual și zilele active](../../06-jurnal/jurnal/README.md) |
| `POST` | `/api/v1/logout` | `AuthController@logout` | `api` `auth:sanctum` | [Autentificarea membrului și tokenurile Sanctum](../../02-backend/autentificare/README.md) |
| `POST` | `/api/v1/gyms/{gym}/membership-plans/{membershipPlan}/orders` | `MembershipOrderController@store` | `api` `auth:sanctum` | [Plata de test](../../04-sali/plati-test/README.md) |
| `GET` | `/api/v1/membership-orders` | `MembershipOrderController@index` | `api` `auth:sanctum` | [Plata de test](../../04-sali/plati-test/README.md) |
| `GET` | `/api/v1/membership-orders/{order}` | `MembershipOrderController@show` | `api` `auth:sanctum` | [Plata de test](../../04-sali/plati-test/README.md) |
| `POST` | `/api/v1/membership-orders/{order}/simulate` | `MembershipOrderController@simulate` | `api` `auth:sanctum` | [Plata de test](../../04-sali/plati-test/README.md) |
| `POST` | `/api/v1/membership-orders/{order}/test-payment` | `MembershipOrderController@payTest` | `api` `auth:sanctum` | [Plata de test](../../04-sali/plati-test/README.md) |
| `GET` | `/api/v1/memberships` | `MembershipController@index` | `api` `auth:sanctum` | [Abonamentele deținute de membru](../../04-sali/abonamente/README.md) |
| `GET` | `/api/v1/memberships/{membership}` | `MembershipController@show` | `api` `auth:sanctum` | [Abonamentele deținute de membru](../../04-sali/abonamente/README.md) |
| `GET` | `/api/v1/progress` | `ProgressController@index` | `api` `auth:sanctum` | [Datele și graficele de progres personal](../../06-jurnal/progres/README.md) |
| `GET` | `/api/v1/rate-test` | `Closure` | `api` `auth:sanctum` `throttle:5,1` | [Rute de studiu, versiuni și trasare](../../02-backend/legacy/README.md) |
| `GET` | `/api/v1/rate-test-2` | `Closure` | `api` `auth:sanctum` `throttle:api` | [Rute de studiu, versiuni și trasare](../../02-backend/legacy/README.md) |
| `GET` | `/api/v1/sets/{set}` | `SetController@show` | `api` `auth:sanctum` | [Serii, repetări și volum](../../06-jurnal/seturi/README.md) |
| `PUT` | `/api/v1/sets/{set}` | `SetController@update` | `api` `auth:sanctum` | [Serii, repetări și volum](../../06-jurnal/seturi/README.md) |
| `DELETE` | `/api/v1/sets/{set}` | `SetController@destroy` | `api` `auth:sanctum` | [Serii, repetări și volum](../../06-jurnal/seturi/README.md) |
| `PATCH` | `/api/v1/sets/{set}` | `SetController@update` | `api` `auth:sanctum` | [Serii, repetări și volum](../../06-jurnal/seturi/README.md) |
| `GET` | `/api/v1/test-gate` | `Closure` | `api` `auth:sanctum` | [Rute de studiu, versiuni și trasare](../../02-backend/legacy/README.md) |
| `GET` | `/api/v1/weeks` | `WeekController@index` | `api` `auth:sanctum` `TraceRequest` | [Săptămânile private ale membrului](../../06-jurnal/saptamani/README.md) |
| `POST` | `/api/v1/weeks` | `WeekController@store` | `api` `auth:sanctum` `can:create,App\Models\Week` | [Săptămânile private ale membrului](../../06-jurnal/saptamani/README.md) |
| `GET` | `/api/v1/weeks/{week}` | `WeekController@show` | `api` `auth:sanctum` `can:view,week` | [Săptămânile private ale membrului](../../06-jurnal/saptamani/README.md) |
| `PUT` | `/api/v1/weeks/{week}` | `WeekController@update` | `api` `auth:sanctum` `can:update,week` | [Săptămânile private ale membrului](../../06-jurnal/saptamani/README.md) |
| `DELETE` | `/api/v1/weeks/{week}` | `WeekController@destroy` | `api` `auth:sanctum` `can:delete,week` | [Săptămânile private ale membrului](../../06-jurnal/saptamani/README.md) |
| `GET` | `/api/v1/weeks/{week}/workouts` | `WorkoutController@index` | `api` `auth:sanctum` | [Crearea și detaliul unui antrenament](../../06-jurnal/antrenamente/README.md) |
| `POST` | `/api/v1/weeks/{week}/workouts` | `WorkoutController@store` | `api` `auth:sanctum` | [Crearea și detaliul unui antrenament](../../06-jurnal/antrenamente/README.md) |
| `GET` | `/api/v1/workouts/{workout}` | `WorkoutController@show` | `api` `auth:sanctum` | [Crearea și detaliul unui antrenament](../../06-jurnal/antrenamente/README.md) |
| `PUT` | `/api/v1/workouts/{workout}` | `WorkoutController@update` | `api` `auth:sanctum` | [Crearea și detaliul unui antrenament](../../06-jurnal/antrenamente/README.md) |
| `DELETE` | `/api/v1/workouts/{workout}` | `WorkoutController@destroy` | `api` `auth:sanctum` | [Crearea și detaliul unui antrenament](../../06-jurnal/antrenamente/README.md) |
| `GET` | `/api/v1/workouts/{workout}/exercises` | `ExerciseController@index` | `api` `auth:sanctum` | [Exerciții de forță și cardio](../../06-jurnal/exercitii/README.md) |
| `POST` | `/api/v1/workouts/{workout}/exercises` | `ExerciseController@store` | `api` `auth:sanctum` | [Exerciții de forță și cardio](../../06-jurnal/exercitii/README.md) |
| `POST` | `/api/v1/workouts/{workout}/exercises/from-workoutx` | `ExerciseController@storeFromWorkoutX` | `api` `auth:sanctum` | [Căutare și import din WorkoutX](../../06-jurnal/workoutx/README.md) |
| `GET` | `/api/v2/weeks` | `Closure` | `api` `auth:sanctum` | [Rute de studiu, versiuni și trasare](../../02-backend/legacy/README.md) |

## CRM

| Metodă | Cale | Acțiune | Middleware | Capitol |
| --- | --- | --- | --- | --- |
| `GET` | `/crm` | `Crm\GymController@index` | `web` `CrmSandbox` `CrmAccess` | [Crearea, publicarea și setările sălii](../../07-crm/administrare/README.md) |
| `POST` | `/crm/activate` | `Crm\SessionController@activate` | `web` `throttle:5,1` | [Autentificare CRM și codul de activare](../../07-crm/login-crm/README.md) |
| `POST` | `/crm/gyms` | `Crm\GymController@store` | `web` `CrmSandbox` `CrmAccess` | [Crearea, publicarea și setările sălii](../../07-crm/administrare/README.md) |
| `PUT` | `/crm/gyms/{gym}` | `Crm\GymController@update` | `web` `CrmSandbox` `CrmAccess:settings` | [Crearea, publicarea și setările sălii](../../07-crm/administrare/README.md) |
| `POST` | `/crm/gyms/{gym}/catalog` | `Crm\CatalogController@store` | `web` `CrmSandbox` `CrmAccess:catalog` | [Catalogul de abonamente și produse](../../07-crm/catalog/README.md) |
| `PATCH` | `/crm/gyms/{gym}/catalog/{kind}/{id}` | `Crm\CatalogController@toggle` | `web` `CrmSandbox` `CrmAccess:catalog` | [Catalogul de abonamente și produse](../../07-crm/catalog/README.md) |
| `POST` | `/crm/gyms/{gym}/contracts/{id}/cancel` | `Crm\DeskController@cancel` | `web` `CrmSandbox` `CrmAccess:contracts` | [Căutarea și anularea contractelor](../../07-crm/contracte/README.md) |
| `POST` | `/crm/gyms/{gym}/entry` | `Crm\ReceptionController@enter` | `web` `CrmSandbox` `CrmAccess:reception` | [Recepția și lista celor prezenți](../../07-crm/receptie/README.md) |
| `POST` | `/crm/gyms/{gym}/exit/{id}` | `Crm\ReceptionController@leave` | `web` `CrmSandbox` `CrmAccess:reception` | [Recepția și lista celor prezenți](../../07-crm/receptie/README.md) |
| `GET` | `/crm/gyms/{gym}/photos/{id}` | `Crm\ReceptionController@photo` | `web` `CrmSandbox` `CrmAccess:reception` | [Fotografia de identificare la prima intrare](../../07-crm/fotografii/README.md) |
| `DELETE` | `/crm/gyms/{gym}/photos/{id}` | `Crm\ReceptionController@forget` | `web` `CrmSandbox` `CrmAccess:reception` | [Fotografia de identificare la prima intrare](../../07-crm/fotografii/README.md) |
| `POST` | `/crm/gyms/{gym}/sales` | `Crm\DeskController@sell` | `web` `CrmSandbox` `CrmAccess:desk` | [Casa, vânzările și reînnoirile](../../07-crm/casa/README.md) |
| `GET` | `/crm/gyms/{gym}/schedule/members` | `Crm\TrainerController@members` | `web` `CrmSandbox` `CrmAccess:schedule` | [Orarul antrenorilor](../../07-crm/antrenori/README.md) |
| `POST` | `/crm/gyms/{gym}/schedule/personal` | `Crm\TrainerController@store` | `web` `CrmSandbox` `CrmAccess:schedule` | [Orarul antrenorilor](../../07-crm/antrenori/README.md) |
| `DELETE` | `/crm/gyms/{gym}/schedule/personal/{id}` | `Crm\TrainerController@cancel` | `web` `CrmSandbox` `CrmAccess:schedule` | [Orarul antrenorilor](../../07-crm/antrenori/README.md) |
| `POST` | `/crm/gyms/{gym}/team` | `Crm\TeamController@save` | `web` `CrmSandbox` `CrmAccess:team` | [Adăugarea, modificarea și retragerea unui angajat](../../07-crm/echipa/README.md) |
| `DELETE` | `/crm/gyms/{gym}/team/{id}` | `Crm\TeamController@remove` | `web` `CrmSandbox` `CrmAccess:team` | [Adăugarea, modificarea și retragerea unui angajat](../../07-crm/echipa/README.md) |
| `GET` | `/crm/gyms/{gym}/{page?}` | `Crm\GymController@show` | `web` `CrmSandbox` `CrmAccess` | [Navigarea web și structura interfeței Blade](../../07-crm/interfata/README.md) |
| `GET` | `/crm/login` | `Illuminate\Routing\ViewController` | `web` | [Autentificare CRM și codul de activare](../../07-crm/login-crm/README.md) |
| `POST` | `/crm/login` | `Crm\SessionController@login` | `web` `throttle:8,1` | [Autentificare CRM și codul de activare](../../07-crm/login-crm/README.md) |
| `POST` | `/crm/logout` | `Crm\SessionController@logout` | `web` | [Autentificare CRM și codul de activare](../../07-crm/login-crm/README.md) |
| `POST` | `/crm/owners` | `Crm\TeamController@owner` | `web` `CrmSandbox` `CrmAccess` | [Activarea și suspendarea unui proprietar](../../07-crm/proprietari/README.md) |
| `POST` | `/crm/switch-account` | `Crm\SessionController@switchAccount` | `web` `CrmSandbox` `CrmAccess` `throttle:30,1` | [Schimbarea contului în sala demo](../../07-crm/schimbare-cont/README.md) |

## În proiect

- [routes/api.php](../../../routes/api.php)
- [routes/web.php](../../../routes/web.php)
- [routes/crm.php](../../../routes/crm.php)
