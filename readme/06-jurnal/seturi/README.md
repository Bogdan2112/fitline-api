[Fitline](../../README.md) / [Jurnal personal și progres](../README.md)

# Serii, repetări și volum

O serie aparține unui exercițiu de forță. La creare se transmit `kg` numeric și `reps` întreg. De exemplu, `{"kg":62.5,"reps":8}` contribuie cu 500 la volum. Încă o serie cu 60 kg și 10 repetări duce totalul la 1 100.

La `PUT` și `PATCH` se pot trimite doar câmpurile schimbate. De exemplu, `{"reps":9}` păstrează greutatea. Ștergerea vizează ID-ul seriei. Verificarea proprietarului urcă de la exercițiu la antrenament și săptămână. Verifică [Autorizare în API și separarea datelor](../../02-backend/politici/README.md) dacă un ID valid este refuzat.

**Limită de validare** · Clasele de cerere verifică tipurile fără un minim explicit pentru greutate sau repetări. O cerință de valori strict pozitive trebuie confirmată și implementată pe server cu teste. Pentru cardio vezi [Exerciții de forță și cardio](../../06-jurnal/exercitii/README.md).

## Rute

| Metodă | Cale | Acțiune |
| --- | --- | --- |
| `GET` | `/api/v1/exercises/{exercise}/sets` | `SetController@index` |
| `POST` | `/api/v1/exercises/{exercise}/sets` | `SetController@store` |
| `GET` | `/api/v1/sets/{set}` | `SetController@show` |
| `PUT` | `/api/v1/sets/{set}` | `SetController@update` |
| `DELETE` | `/api/v1/sets/{set}` | `SetController@destroy` |
| `PATCH` | `/api/v1/sets/{set}` | `SetController@update` |

## În proiect

- [app/Http/Controllers/SetController.php](../../../app/Http/Controllers/SetController.php)
- [app/Http/Requests/StoreSetRequest.php](../../../app/Http/Requests/StoreSetRequest.php)
- [app/Http/Requests/UpdateSetRequest.php](../../../app/Http/Requests/UpdateSetRequest.php)
- [app/Policies/SetPolicy.php](../../../app/Policies/SetPolicy.php)
- [app/Models/Set.php](../../../app/Models/Set.php)
- [tests/Feature/CardioExerciseTest.php](../../../tests/Feature/CardioExerciseTest.php)
