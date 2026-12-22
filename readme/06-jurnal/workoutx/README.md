[Fitline](../../README.md) / [Jurnal personal și progres](../README.md)

# Căutare și import din WorkoutX

`ExercisePicker` combină sugestiile locale din istoria de progres cu o căutare externă lansată după o pauză de tastare. Ruta de catalog cere `q` între 2 și 100 de caractere. Numele real al clasei este `WokoutXCatalogController`.

1. `AppServiceProvider` leagă interfața `ExerciseCatalog` de `WorkoutXExerciseService`. Serverul citește `services.workoutx.key` și trimite antetul `X-WorkoutX-Key` către furnizor, cu timeout de 5 secunde. Cheia rămâne în configurarea Laravel.
2. La alegerea rezultatului, clientul trimite `workoutx_id` ca șir de cel puțin două caractere către antrenamentul propriu. `storeFromWorkoutX` verifică dreptul de creare și cere detaliul furnizorului.
3. Se salvează ID-ul extern, numele, `target_muscle` din `target`, instrucțiunile și mecanica. Răspunsul de creare este 201.

La eroare de conexiune sau răspuns extern eșuat se întoarce 503. Verifică configurarea și disponibilitatea serviciului fără să afișezi cheia. Crearea manuală din [Exerciții de forță și cardio](../../06-jurnal/exercitii/README.md) rămâne independentă. Ruta de sugestii veche are o problemă separată, descrisă în [Rute de studiu, versiuni și trasare](../../02-backend/legacy/README.md).

## Rute

| Metodă | Cale | Acțiune |
| --- | --- | --- |
| `GET` | `/api/v1/catalog/exercises` | `WokoutXCatalogController@index` |
| `POST` | `/api/v1/workouts/{workout}/exercises/from-workoutx` | `ExerciseController@storeFromWorkoutX` |

## În proiect

- [app/Http/Controllers/WokoutXCatalogController.php](../../../app/Http/Controllers/WokoutXCatalogController.php)
- [app/Services/ExerciseCatalog.php](../../../app/Services/ExerciseCatalog.php)
- [app/Services/WorkoutXExerciseService.php](../../../app/Services/WorkoutXExerciseService.php)
- [app/Providers/AppServiceProvider.php](../../../app/Providers/AppServiceProvider.php)
- [config/services.php](../../../config/services.php)
- [mobile/src/ExercisePicker.jsx](../../../mobile/src/ExercisePicker.jsx)
- [mobile/src/exercisePickerData.test.js](../../../mobile/src/exercisePickerData.test.js)
