[Fitline](../../README.md) / [Operare, teste și diagnostic](../README.md)

# Coada de lucru și raportul de antrenament

`CreateWorkoutReport` implementează `ShouldQueue` și primește un ID de antrenament. În prezent `handle` scrie o înregistrare cu `workout_id` în log. Nu produce un PDF și nu livrează un raport membrului. În fluxurile curente nu a fost identificată o trimitere activă a acestui job în coadă.

Driverul este ales prin `QUEUE_CONNECTION`. Pentru coada în baza de date consultă [Tabele Laravel, Sanctum și Spatie](../../03-date/infrastructura/README.md). `php artisan queue:failed --no-interaction` listează eșecurile. Un worker local se poate porni prin `php artisan queue:work --no-interaction` atunci când intenționezi să procesezi joburile din mediul selectat.

Pentru clase folosește [Generarea automată a calendarului](../../05-clase/scheduler/README.md). O coadă goală este compatibilă cu generarea normală a ședințelor. Pentru un viitor raport real trebuie adăugate momentul lansării, autorizarea citirii, destinația și comportamentul la repetare sau eroare.

## În proiect

- [app/Jobs/CreateWorkoutReport.php](../../../app/Jobs/CreateWorkoutReport.php)
- [config/queue.php](../../../config/queue.php)
- [config/cache.php](../../../config/cache.php)
- [config/logging.php](../../../config/logging.php)
- [routes/console.php](../../../routes/console.php)
