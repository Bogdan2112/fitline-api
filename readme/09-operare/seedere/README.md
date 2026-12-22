[Fitline](../../README.md) / [Operare, teste și diagnostic](../README.md)

# Date inițiale, scenarii de demonstrație și fabrici

Migrările creează schema. Seed-urile adaugă sau modifică date. Fabricile Laravel din `database/factories` construiesc exemple de modele și sunt folosite frecvent în teste. Paginile din [Schema relațională și proprietatea datelor](../../03-date/schema/README.md) trimit la definițiile asociate.

## Scenariul membrului

Pentru o bază locală de demonstrație migrată, primele opt rânduri din tabel urmează ordinea din [README principal](../../../README.md). Exemplu de pornire pentru acest scenariu separat de [Contul demonstrativ CRM și datele din dashboard](../../09-operare/demo/README.md).

```powershell
php artisan db:seed --class=WeeklyDemoScheduleSeeder --no-interaction
```

Continuă cu clasele necesare înlocuind numele de după `--class=`. Înainte de rulare verifică datele existente, în special contul `member@fitline.example`. Datele pregenerate pentru opt săptămâni pot ascunde faptul că [Generarea automată a calendarului](../../05-clase/scheduler/README.md) nu rulează.

| Clasă | Efect |
|---|---|
| [WeeklyDemoScheduleSeeder](../../../database/seeders/WeeklyDemoScheduleSeeder.php) | Punct de pornire pentru demonstrația mobilă. Apelează FitlineDemoSeeder și pregătește programul extins pe opt săptămâni. |
| [TrainingScheduleSeeder](../../../database/seeders/TrainingScheduleSeeder.php) | Completează reguli săptămânale pentru demonstrație. |
| [GymPresentationDemoSeeder](../../../database/seeders/GymPresentationDemoSeeder.php) | Completează prezentarea și imaginile sălilor demonstrative. |
| [ExploreDemoSeeder](../../../database/seeders/ExploreDemoSeeder.php) | Pregătește locații de explorat, zile și planuri pentru proprietarul de hartă. |
| [TrainerSeeder](../../../database/seeders/TrainerSeeder.php) | Creează profiluri și leagă antrenori de reguli și ședințe. |
| [ChisinauGymLocationsSeeder](../../../database/seeders/ChisinauGymLocationsSeeder.php) | Aplică adrese și coordonate ilustrative în Chișinău. |
| [BaltiClassDescriptionsSeeder](../../../database/seeders/BaltiClassDescriptionsSeeder.php) | Completează descrierile claselor și regulilor deja existente din Bălți. |
| [WorkoutHistoryDemoSeeder](../../../database/seeders/WorkoutHistoryDemoSeeder.php) | Necesită contul membrului demo și pregătește 12 săptămâni de istoric. |
| [FitlineDemoSeeder](../../../database/seeders/FitlineDemoSeeder.php) | Construiește baza de săli, program, planuri și abonamente pentru membrul demo. |
| [GymSeeder](../../../database/seeders/GymSeeder.php) | Introduce săli pentru proprietarul demonstrativ. |
| [GymOpeningHourSeeder](../../../database/seeders/GymOpeningHourSeeder.php) | Folosește serviciul de orar, cu posibilitate de restrângere la un proprietar. |
| [MembershipPlanSeeder](../../../database/seeders/MembershipPlanSeeder.php) | Pregătește ofertele sălilor, cu filtrare opțională pe proprietar. |
| [MembershipSeeder](../../../database/seeders/MembershipSeeder.php) | Creează contracte de demonstrație pentru membru. |
| [TrainingSessionSeeder](../../../database/seeders/TrainingSessionSeeder.php) | Pregătește ședințe demonstrative datate pentru săli active. |
| [CrmDemoSeeder](../../../database/seeders/CrmDemoSeeder.php) | Scenariul separat al proprietarului și casei. Vezi [Contul demonstrativ CRM și datele din dashboard](../../09-operare/demo/README.md). |
| [CrmTrainerDemoSeeder](../../../database/seeders/CrmTrainerDemoSeeder.php) | Necesită Puls Centru · Demo și prima rulare CrmDemoSeeder. Leagă un antrenor, generează clase și programează membri demo eligibili. |
| [DatabaseSeeder](../../../database/seeders/DatabaseSeeder.php) | Apelează WeekSeeder, configurează roluri didactice și modifică accesul pentru ID-urile 1 și 2 dacă există. |
| [WeekSeeder](../../../database/seeders/WeekSeeder.php) | Creează date de jurnal în cascadă cu fabricile de modele. |
| [BookingSeeder](../../../database/seeders/BookingSeeder.php) | Metoda run este goală. Nu adaugă rezervări. |
| [MembershipOrderSeeder](../../../database/seeders/MembershipOrderSeeder.php) | Creează o comandă în așteptare pentru membrul demo și prima ofertă activă din sala configurată pentru simulator. Necesită mediul local sau de test și simulator activ. |

**Atenție la baza existentă** · Comanda generică `db:seed` pornește DatabaseSeeder. Nu toate clasele au aceeași protecție de mediu sau aceeași comportare la repetare. Nu folosi resetarea bazei pentru a reface o demonstrație într-o instalare cu date de păstrat.

## În proiect

- [tests/Feature/ChisinauGymLocationsSeederTest.php](../../../tests/Feature/ChisinauGymLocationsSeederTest.php)
- [tests/Feature/FitlineDemoSeederTest.php](../../../tests/Feature/FitlineDemoSeederTest.php)
- [tests/Feature/GymPresentationDemoSeederTest.php](../../../tests/Feature/GymPresentationDemoSeederTest.php)
- [tests/Feature/TrainerSeederTest.php](../../../tests/Feature/TrainerSeederTest.php)
- [tests/Feature/WeeklyDemoScheduleTest.php](../../../tests/Feature/WeeklyDemoScheduleTest.php)
- [tests/Feature/WorkoutHistoryDemoSeederTest.php](../../../tests/Feature/WorkoutHistoryDemoSeederTest.php)
