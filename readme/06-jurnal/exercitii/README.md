[Fitline](../../README.md) / [Jurnal personal și progres](../README.md)

# Exerciții de forță și cardio

Crearea are loc în antrenamentul ales. `name` identifică exercițiul pentru cititor și pentru [Ultima execuție a aceluiași exercițiu](../../06-jurnal/istoric/README.md). Tipul implicit este `strength`. Un exemplu de cardio de 20 de minute este următorul.

```json
{"name":"Alergare","kind":"cardio","duration_seconds":1200}
```

- La cardio sunt necesare între 1 și 86 400 de secunde, număr întreg. Nu se adaugă serii cu greutăți.
- La editare se trimite numele. Cererea completează tipul și, pentru cardio, durata existentă când lipsesc. Dacă există serii, schimbarea la cardio este refuzată pentru a evita pierderea datelor.
- La revenirea la forță se elimină durata cardio. Seriile se scriu separat prin [Serii, repetări și volum](../../06-jurnal/seturi/README.md).
- Pentru un exercițiu preluat din catalog vezi [Căutare și import din WorkoutX](../../06-jurnal/workoutx/README.md). Câmpurile suplimentare provin de la furnizor.

Ștergerea elimină exercițiul și seriile sale din antrenamentul curent.

## Rute

| Metodă | Cale | Acțiune |
| --- | --- | --- |
| `GET` | `/api/v1/exercises/{exercise}` | `ExerciseController@show` |
| `PUT` | `/api/v1/exercises/{exercise}` | `ExerciseController@update` |
| `DELETE` | `/api/v1/exercises/{exercise}` | `ExerciseController@destroy` |
| `GET` | `/api/v1/workouts/{workout}/exercises` | `ExerciseController@index` |
| `POST` | `/api/v1/workouts/{workout}/exercises` | `ExerciseController@store` |

## În proiect

- [app/Http/Controllers/ExerciseController.php](../../../app/Http/Controllers/ExerciseController.php)
- [app/Http/Requests/StoreExerciseRequest.php](../../../app/Http/Requests/StoreExerciseRequest.php)
- [app/Http/Requests/UpdateExerciseRequest.php](../../../app/Http/Requests/UpdateExerciseRequest.php)
- [app/Policies/ExercisePolicy.php](../../../app/Policies/ExercisePolicy.php)
- [tests/Feature/CardioExerciseTest.php](../../../tests/Feature/CardioExerciseTest.php)
