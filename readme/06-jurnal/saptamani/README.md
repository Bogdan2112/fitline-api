[Fitline](../../README.md) / [Jurnal personal și progres](../README.md)

# Săptămânile private ale membrului

`Week` este un dosar denumit de utilizator. Două dosare cu nume similare au identități diferite. Numele „Săptămâna 1” nu impune începutul unui interval calendaristic. În [sumarul anual](../jurnal/README.md), data creării determină săptămâna calendaristică.

`GET /api/v1/weeks?sort=created_at&direction=desc&page=1` returnează câte zece elemente. `name` face filtrare exactă. Cheile de sortare sunt `name` și `created_at`, iar direcția acceptă `asc` sau `desc`. Cu sortare cerută și valori invalide, controlerul răspunde 404. Pentru sumarul anual vezi [Sumarul anual și zilele active](../../06-jurnal/jurnal/README.md).

La creare și redenumire se trimite `name` de cel mult 255 de caractere. La creare serverul pune `user_id` din contul autentificat. Politicile controlează accesul la element. Ștergerea afectează în cascadă [Crearea și detaliul unui antrenament](../../06-jurnal/antrenamente/README.md), [Exerciții de forță și cardio](../../06-jurnal/exercitii/README.md) și [Serii, repetări și volum](../../06-jurnal/seturi/README.md).

## Rute

| Metodă | Cale | Acțiune |
| --- | --- | --- |
| `GET` | `/api/v1/weeks` | `WeekController@index` |
| `POST` | `/api/v1/weeks` | `WeekController@store` |
| `GET` | `/api/v1/weeks/{week}` | `WeekController@show` |
| `PUT` | `/api/v1/weeks/{week}` | `WeekController@update` |
| `DELETE` | `/api/v1/weeks/{week}` | `WeekController@destroy` |

## În proiect

- [app/Http/Controllers/WeekController.php](../../../app/Http/Controllers/WeekController.php)
- [app/Policies/WeekPolicy.php](../../../app/Policies/WeekPolicy.php)
- [app/Http/Resources/WeekResource.php](../../../app/Http/Resources/WeekResource.php)
- [tests/Feature/WeekApiTest.php](../../../tests/Feature/WeekApiTest.php)
