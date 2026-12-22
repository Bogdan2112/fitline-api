[Fitline](../../README.md) / [Laravel și contractele HTTP](../README.md)

# Validare, paginare și erori

`PaginationRequest` cere un utilizator autentificat. Parametrii sunt `page` de la 1 și `per_page` între 1 și 100, implicit 15. Jurnalul agregat folosește implicit 6. Lista simplă de săptămâni paginează fix câte 10. În CRM există și `simplePaginate`, care permite înainte și înapoi fără a calcula toate paginile.

## Cum citești un răspuns

| Rezultat | Ce verifici |
|---|---|
| 200 sau 201 | Unele operații returnează direct modelul, altele folosesc `data`. |
| 204 | De exemplu, rezervarea a fost anulată și corpul este gol. |
| 401 | Tokenul API poate fi invalid sau lipsă. Verifică întâi `/api/user`. |
| 403 | Contul nu are operația cerută. Verifică politica sau dreptul CRM. |
| 404 | Resursa lipsește, este ascunsă sau aparține altui părinte. Lista de săptămâni folosește acest cod și pentru sortare invalidă. |
| 422 | Citește `errors` pentru câmpuri și reguli de domeniu, precum accesul în afara programului. |
| 429 | A fost atinsă limita de cereri a rutei. |
| 503 | În integrarea WorkoutX verifică răspunsul furnizorului și configurația. |

În `bootstrap/app.php`, rutele `api/*` cer randare JSON inclusiv pentru erori. În CRM, formularele web revin de regulă cu mesajele în sesiune. Controalele din HTML nu înlocuiesc validarea din controler. Vezi [Traseul unei cereri HTTP](../../02-backend/cerere/README.md).

## Clase de validare

| Clasă | Câmpuri declarate direct, fără cele moștenite |
| --- | --- |
| [ExploreRequest](../../../app/Http/Requests/ExploreRequest.php) | `q`, `areas`, `areas.*`, `facilities`, `facilities.*`, `gym_ids`, `gym_ids.*`, `categories`, `categories.*`, `duration_days`, `min_price`, `max_price`, `access`, `access.*`, `group_classes`, `currency`, `sort` |
| [JournalRequest](../../../app/Http/Requests/JournalRequest.php) | `year` |
| [ListGymsRequest](../../../app/Http/Requests/ListGymsRequest.php) | `city` |
| [ListTrainingSessionsRequest](../../../app/Http/Requests/ListTrainingSessionsRequest.php) | `date`, `week` |
| [PaginationRequest](../../../app/Http/Requests/PaginationRequest.php) | `page`, `per_page` |
| [RegisterRequest](../../../app/Http/Requests/RegisterRequest.php) | `name`, `email`, `password` |
| [StoreBookingRequest](../../../app/Http/Requests/StoreBookingRequest.php) | `membership_id` |
| [PayTestMembershipOrderRequest](../../../app/Http/Requests/PayTestMembershipOrderRequest.php) | `test_card`. Câmpurile `card_number`, `cvv`, `expiry` sunt interzise. |
| [SimulateMembershipPaymentRequest](../../../app/Http/Requests/SimulateMembershipPaymentRequest.php) | `outcome` |
| [StoreExerciseRequest](../../../app/Http/Requests/StoreExerciseRequest.php) | `name`, `kind`, `duration_seconds` |
| [StoreSetRequest](../../../app/Http/Requests/StoreSetRequest.php) | `kg`, `reps` |
| [StoreWeekRequest](../../../app/Http/Requests/StoreWeekRequest.php) | `name` |
| [StoreWorkoutRequest](../../../app/Http/Requests/StoreWorkoutRequest.php) | `name` |
| [UpdateExerciseRequest](../../../app/Http/Requests/UpdateExerciseRequest.php) | `kind`, `duration_seconds`, `name` |
| [UpdateSetRequest](../../../app/Http/Requests/UpdateSetRequest.php) | `kg`, `reps` |
| [UpdateWeekRequest](../../../app/Http/Requests/UpdateWeekRequest.php) | `name` |
| [UpdateWorkoutRequest](../../../app/Http/Requests/UpdateWorkoutRequest.php) | `name` |

## În proiect

- [bootstrap/app.php](../../../bootstrap/app.php)
- [app/Http/Requests/PaginationRequest.php](../../../app/Http/Requests/PaginationRequest.php)
- [mobile/src/api.js](../../../mobile/src/api.js)
