[Fitline](../../README.md) / [Clase și rezervări](../README.md)

# Generarea automată a calendarului

În `routes/console.php`, Laravel înregistrează comanda la fiecare minut cu `withoutOverlapping`. Această definiție are efect când rulează schedulerul. Serverul HTTP și Expo nu declanșează singure această comandă.

```powershell
php artisan schedule:list --no-interaction
```

Pentru o execuție manuală pe baza configurată, comanda de mai jos poate crea ședințe. Verifică întâi mediul.

```powershell
php artisan training-sessions:generate --no-interaction
```

Pentru rulare continuă locală într-un terminal separat folosește `php artisan schedule:work --no-interaction`. Pe server se configurează periodic `schedule:run` sau un proces echivalent și se monitorizează erorile.

Comanda parcurge sălile active care au reguli. Pentru fiecare calculează săptămâna locală curentă. De vineri până duminică include și săptămâna următoare. O eroare la o sală se raportează și se continuă cu celelalte. Pentru o săptămână viitoare goală verifică mai întâi ziua locală, apoi [Cum devine o regulă săptămânală o clasă](../../05-clase/recurenta/README.md), procesul și jurnalul de erori.

## În proiect

- [routes/console.php](../../../routes/console.php)
- [app/Console/Commands/GenerateTrainingSessions.php](../../../app/Console/Commands/GenerateTrainingSessions.php)
- [app/Services/TrainingScheduleService.php](../../../app/Services/TrainingScheduleService.php)
- [tests/Feature/GenerateTrainingSessionsTest.php](../../../tests/Feature/GenerateTrainingSessionsTest.php)
