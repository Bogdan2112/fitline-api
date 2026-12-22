[Fitline](../../README.md) / [Clase și rezervări](../README.md)

# Profilurile de antrenor din aplicație

Membrul poate vedea lista, profilul și ședințele unui antrenor prin sala selectată. Lista se restrânge la profilurile active ale sălii, ordonate după nume și ID. În profil sunt afișate date de prezentare. Asocierea cu o clasă se face prin `trainer_id`.

`TrainingSessionService` verifică apartenența la sală și starea profilului. Pentru această listă selectează clase care încep în viitor și nu au fost anulate. Se pot aplica intervalele din [Calendarul zilnic, săptămânal și locurile](../../05-clase/sedinte/README.md). O clasă de azi deja începută poate apărea în programul general și să lipsească din orarul profilului.

Profilul public se poate lega de contul antrenorului prin [echipa sălii](../../03-date/crm_staff/README.md). [Orarul antrenorilor](../../07-crm/antrenori/README.md) combină clasele atribuite și programările personale. Participanții la ședințele personale nu sunt publicați în API-ul claselor.

## Rute

| Metodă | Cale | Acțiune |
| --- | --- | --- |
| `GET` | `/api/v1/gyms/{gym}/trainers` | `TrainerController@index` |
| `GET` | `/api/v1/gyms/{gym}/trainers/{trainer}` | `TrainerController@show` |
| `GET` | `/api/v1/gyms/{gym}/trainers/{trainer}/training-sessions` | `TrainerController@trainingSessions` |

## În proiect

- [app/Http/Controllers/TrainerController.php](../../../app/Http/Controllers/TrainerController.php)
- [app/Http/Resources/TrainerResource.php](../../../app/Http/Resources/TrainerResource.php)
- [app/Services/TrainingSessionService.php](../../../app/Services/TrainingSessionService.php)
- [mobile/src/trainerData.js](../../../mobile/src/trainerData.js)
- [tests/Feature/TrainerApiTest.php](../../../tests/Feature/TrainerApiTest.php)
