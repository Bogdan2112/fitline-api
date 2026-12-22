[Fitline](../../README.md) / [Jurnal personal și progres](../README.md)

# Sumarul anual și zilele active

`GET /api/v1/journal/weeks?year=2026&page=1` construiește cardurile din jurnal. Anul acceptat este între 2000 și 2100. Limitele anului se construiesc în `Europe/Chisinau` și se convertesc la UTC. Paginarea implicită este de șase grupări.

`JournalService` selectează săptămânile contului după data creării grupării (`weeks.created_at`), în anul cerut. Calculează numărul de antrenamente, durata cumulată și ultima activitate. Include până la trei antrenamente recente și numărul exercițiilor. Intervalul afișat este de luni până duminică, calculat din data creării grupării.

**Caz de graniță** · O grupare creată în decembrie rămâne în anul ei, chiar dacă se adaugă antrenamente în ianuarie. `meta.current_week` întoarce independent cea mai nouă grupare creată în săptămâna curentă sau `null`. Lunea la 00:00 în Chișinău începe săptămâna următoare. `active_days` urmărește zilele săptămânii curente.

Pentru lista completă intră în [Crearea și detaliul unui antrenament](../../06-jurnal/antrenamente/README.md). Pentru evoluție pe interval vezi [Datele și graficele de progres personal](../../06-jurnal/progres/README.md).

## Rute

| Metodă | Cale | Acțiune |
| --- | --- | --- |
| `GET` | `/api/v1/journal/weeks` | `JournalController@index` |

## În proiect

- [app/Http/Controllers/JournalController.php](../../../app/Http/Controllers/JournalController.php)
- [app/Services/JournalService.php](../../../app/Services/JournalService.php)
- [app/Http/Resources/JournalWeekResource.php](../../../app/Http/Resources/JournalWeekResource.php)
- [mobile/src/journal.jsx](../../../mobile/src/journal.jsx)
- [tests/Feature/JournalApiTest.php](../../../tests/Feature/JournalApiTest.php)
