[Fitline](../../README.md) / [Jurnal personal și progres](../README.md)

# Ultima execuție a aceluiași exercițiu

`ExerciseHistoryService::previousFor` caută în jurnalul aceluiași cont o înregistrare cu același nume și același tip, care are serii salvate. Folosește data antrenamentului, iar la date egale compară ID-urile antrenamentelor. Două exerciții din același antrenament nu sunt execuții anterioare unul pentru altul.

Selecția preferă cel mai recent antrenament eligibil, apoi ID-ul mai mare al exercițiului. Seriile se întorc în ordinea ID-urilor. Aplicația poate afișa `performed_at` și seriile alături de cele curente. Un răspuns `{"data":null}` este normal la prima execuție, după schimbarea numelui fără altă potrivire sau când lipsesc seriile anterioare.

Această comparație folosește egalitatea din baza de date. Gruparea pentru grafice din [Datele și graficele de progres personal](../../06-jurnal/progres/README.md) normalizează numele în client.

## Rute

| Metodă | Cale | Acțiune |
| --- | --- | --- |
| `GET` | `/api/v1/exercises/{exercise}/previous` | `ExerciseController@previous` |

## În proiect

- [app/Services/ExerciseHistoryService.php](../../../app/Services/ExerciseHistoryService.php)
- [app/Http/Controllers/ExerciseController.php](../../../app/Http/Controllers/ExerciseController.php)
- [tests/Feature/ExerciseHistoryTest.php](../../../tests/Feature/ExerciseHistoryTest.php)
