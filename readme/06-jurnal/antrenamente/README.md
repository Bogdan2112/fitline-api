[Fitline](../../README.md) / [Jurnal personal și progres](../README.md)

# Crearea și detaliul unui antrenament

Se listează și se creează antrenamente sub o săptămână proprie. La creare se trimite, de exemplu, `{"name":"Picioare"}`. Răspunsul 201 conține ID-ul antrenamentului. Folosește acel ID pentru citire, redenumire și adăugarea de [Exerciții de forță și cardio](../../06-jurnal/exercitii/README.md).

La detaliu, `WorkoutController` încarcă exercițiile și seriile și expune volumul calculat. Pentru forță se adună produsele dintre greutate și repetări. Durata unui antrenament în [Antrenamente în jurnal · workouts](../../03-date/workouts/README.md) este un câmp separat, care poate lipsi. Aceste operații de editare a numelui nu implementează un cronometru.

Ștergerea elimină și datele copil. Ecranele de [Sumarul anual și zilele active](../../06-jurnal/jurnal/README.md) și [Datele și graficele de progres personal](../../06-jurnal/progres/README.md) trebuie reîncărcate după schimbări. Un antrenament privat nu rezervă loc la o clasă a sălii.

## Rute

| Metodă | Cale | Acțiune |
| --- | --- | --- |
| `GET` | `/api/v1/weeks/{week}/workouts` | `WorkoutController@index` |
| `POST` | `/api/v1/weeks/{week}/workouts` | `WorkoutController@store` |
| `GET` | `/api/v1/workouts/{workout}` | `WorkoutController@show` |
| `PUT` | `/api/v1/workouts/{workout}` | `WorkoutController@update` |
| `DELETE` | `/api/v1/workouts/{workout}` | `WorkoutController@destroy` |

## În proiect

- [app/Http/Controllers/WorkoutController.php](../../../app/Http/Controllers/WorkoutController.php)
- [app/Models/Workout.php](../../../app/Models/Workout.php)
- [app/Policies/WorkoutPolicy.php](../../../app/Policies/WorkoutPolicy.php)
- [mobile/src/workoutDetail.jsx](../../../mobile/src/workoutDetail.jsx)
- [tests/Feature/FrontendIntegrationTest.php](../../../tests/Feature/FrontendIntegrationTest.php)
