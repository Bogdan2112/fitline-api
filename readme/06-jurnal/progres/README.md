[Fitline](../../README.md) / [Jurnal personal și progres](../README.md)

# Datele și graficele de progres personal

`ProgressService` citește antrenamentele utilizatorului de la începutul zilei de acum 365 de zile până la momentul actual. Ordonează cronologic după dată și ID și transmite datele necesare din exerciții și serii. `ProgressWorkoutResource` definește forma. Clientul face agregarea pentru grafice.

`progressData.js` tratează ferestrele săptămânale și intervalele de analiză. Pentru 7 și 30 de zile sunt folosite puncte zilnice. Pentru 90 și 180 de zile se folosesc șase segmente, iar pentru 365 se folosesc douăsprezece. Numele exercițiilor de forță sunt grupate după eliminarea spațiilor de la extremități și conversia la litere mici. Cardio este exclus din comparațiile de greutate.

O durată necunoscută se afișează cu linie. Pentru a investiga o diferență, verifică succesiv data din răspuns, ziua locală pe dispozitiv, fereastra aleasă și numele exercițiului. Rapoartele comerciale ale unei săli sunt în [Cum se calculează statisticile sălii](../../07-crm/statistici/README.md).

## Rute

| Metodă | Cale | Acțiune |
| --- | --- | --- |
| `GET` | `/api/v1/progress` | `ProgressController@index` |

## În proiect

- [app/Http/Controllers/ProgressController.php](../../../app/Http/Controllers/ProgressController.php)
- [app/Services/ProgressService.php](../../../app/Services/ProgressService.php)
- [app/Http/Resources/ProgressWorkoutResource.php](../../../app/Http/Resources/ProgressWorkoutResource.php)
- [mobile/src/progress.jsx](../../../mobile/src/progress.jsx)
- [mobile/src/progressData.js](../../../mobile/src/progressData.js)
- [mobile/src/progressData.test.js](../../../mobile/src/progressData.test.js)
- [tests/Feature/ProgressApiTest.php](../../../tests/Feature/ProgressApiTest.php)
