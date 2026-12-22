[Fitline](../../README.md) / [Săli, abonamente și acces](../README.md)

# Intrare, ieșire și grad de ocupare

Aplicația și [Recepția și lista celor prezenți](../../07-crm/receptie/README.md) folosesc `GymVisitService`. În aplicație identitatea provine din token. Recepția pornește de la membrul găsit de operator.

- Intrarea rulează în tranzacție, cu blocarea utilizatorului și până la trei încercări. O intrare repetată în aceeași sală păstrează vizita. Dacă există deja o vizită în altă sală, cererea e refuzată.
- Se caută abonamente ale membrului pentru sala curentă și se alege cea mai târzie limită validă din [Regula comună de acces la sală și la clasă](../../04-sali/eligibilitate/README.md). Dacă sala cere fotografie și nu există una pentru perechea sală–membru, utilizatorul este îndrumat la [Fotografia de identificare la prima intrare](../../07-crm/fotografii/README.md).
- Ieșirea marchează `checked_out_at` pe vizita prezentă din sala respectivă. După `expires_at` vizita dispare din lista activă chiar dacă nu s-a înregistrat manual ieșirea.

## Cum se citește ocuparea

`count` numără vizitele prezente, `is_inside` verifică utilizatorul curent. `percentage` este rotunjit și plafonat la 100, cu referință de 30 de persoane. Această valoare nu limitează locurile unei clase. În mediul local, pentru proprietarii de demonstrație „Proprietar Fitline Demo” și „Fitline Hartă Demo”, procentul include un supliment simulat. Numărătoarea reală rămâne separată.

Verifică întâi ora și contractul, apoi fotografia, apoi dacă există o altă vizită. Vezi și [Prezența în sală · gym_visits](../../03-date/gym_visits/README.md).

## Rute

| Metodă | Cale | Acțiune |
| --- | --- | --- |
| `GET` | `/api/v1/gyms/{gym}/occupancy` | `GymVisitController@show` |
| `POST` | `/api/v1/gyms/{gym}/visit` | `GymVisitController@store` |
| `DELETE` | `/api/v1/gyms/{gym}/visit` | `GymVisitController@destroy` |

## În proiect

- [app/Http/Controllers/GymVisitController.php](../../../app/Http/Controllers/GymVisitController.php)
- [app/Services/GymVisitService.php](../../../app/Services/GymVisitService.php)
- [app/Models/GymVisit.php](../../../app/Models/GymVisit.php)
- [tests/Feature/GymVisitApiTest.php](../../../tests/Feature/GymVisitApiTest.php)
