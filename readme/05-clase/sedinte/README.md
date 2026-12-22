[Fitline](../../README.md) / [Clase și rezervări](../README.md)

# Calendarul zilnic, săptămânal și locurile

`ListTrainingSessionsRequest` acceptă fie `date=2026-12-15`, fie `week=2026-12-15`. Folosirea lor împreună este invalidă. În lipsa lor se afișează ziua curentă a sălii. Pentru săptămână se trimite o dată din săptămâna dorită.

Serviciul construiește limitele locale și le convertește la UTC. Selectează începuturile din intervalul închis la stânga și deschis la dreapta. Sortează după `starts_at`, apoi ID. Un eveniment care trece de miezul nopții rămâne la data la care a început.

În lista generală pot exista ședințe anulate. Filtrul pe [Profilurile de antrenor din aplicație](../../05-clase/antrenori/README.md) este mai restrictiv. Răspunsul folosește numărul rezervărilor pentru locurile rămase. O capacitate nulă înseamnă că nu există plafon de locuri. Ultimul loc afișat poate fi luat între citire și scriere, de aceea [Crearea, listarea și anularea unei rezervări](../../05-clase/rezervari/README.md) reevaluează capacitatea.

Detaliul trebuie cerut cu ID-ul ședinței, nu cu ID-ul din regula recurentă.

## Rute

| Metodă | Cale | Acțiune |
| --- | --- | --- |
| `GET` | `/api/v1/gyms/{gym}/training-sessions` | `TrainingSessionController@index` |
| `GET` | `/api/v1/gyms/{gym}/training-sessions/{trainingSession}` | `TrainingSessionController@show` |

## În proiect

- [app/Http/Controllers/TrainingSessionController.php](../../../app/Http/Controllers/TrainingSessionController.php)
- [app/Http/Requests/ListTrainingSessionsRequest.php](../../../app/Http/Requests/ListTrainingSessionsRequest.php)
- [app/Services/TrainingSessionService.php](../../../app/Services/TrainingSessionService.php)
- [app/Http/Resources/TrainingSessionResource.php](../../../app/Http/Resources/TrainingSessionResource.php)
- [tests/Feature/TrainingSessionApiTest.php](../../../tests/Feature/TrainingSessionApiTest.php)
