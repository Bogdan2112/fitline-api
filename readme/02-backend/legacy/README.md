[Fitline](../../README.md) / [Laravel și contractele HTTP](../README.md)

# Rute de studiu, versiuni și trasare

În același proiect au rămas experimente Laravel. `api/v2/weeks` și `api/header-version/weeks` demonstrează versionarea, iar clientul curent folosește în principal `v1`. Rutele `test-gate`, `admin-only`, `admin-test` și `rate-test` nu sunt ecrane de administrare Fitline. Definiția didactică `test-gate` este comentată în provider.

`TraceRequest` scrie metoda și calea înainte de lista de săptămâni, apoi codul de răspuns. Pentru investigații vezi [Diagnostic după simptom](../../09-operare/diagnostic/README.md). Nu deduce de aici că toate cererile sunt trasate.

**De revizuit.** `ExerciseController::suggestions` apare în rute, dar metoda este comentată în controler. Clientul mobil construiește sugestiile prin [Căutare și import din WorkoutX](../../06-jurnal/workoutx/README.md). Un inventar de rute nu garantează o implementare apelabilă. În fișierul rutelor API există și comentarii istorice care seamănă cu tokenuri. Nu le folosi. Verifică proveniența și revocă orice token real expus înaintea publicării.

## Rute

| Metodă | Cale | Acțiune |
| --- | --- | --- |
| `GET` | `/api/header-version/weeks` | `Closure` |
| `GET` | `/api/v1/admin-only` | `Closure` |
| `GET` | `/api/v1/admin-test` | `Closure` |
| `GET` | `/api/v1/exercises/suggestions` | `ExerciseController@suggestions` |
| `GET` | `/api/v1/rate-test` | `Closure` |
| `GET` | `/api/v1/rate-test-2` | `Closure` |
| `GET` | `/api/v1/test-gate` | `Closure` |
| `GET` | `/api/v2/weeks` | `Closure` |

## În proiect

- [routes/api.php](../../../routes/api.php)
- [app/Http/Middleware/TraceRequest.php](../../../app/Http/Middleware/TraceRequest.php)
- [app/Providers/AppServiceProvider.php](../../../app/Providers/AppServiceProvider.php)
- [app/Http/Controllers/ExerciseController.php](../../../app/Http/Controllers/ExerciseController.php)
