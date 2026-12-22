[Fitline](../../README.md) / [Laravel și contractele HTTP](../README.md)

# Controlere, servicii, modele și injecție de dependențe

| Strat | Responsabilitate în Fitline | Exemplu |
|---|---|---|
| Rută | Metodă, cale, parametri, middleware | [Inventarul complet al rutelor HTTP](../../02-backend/rute/README.md) |
| Middleware | Identitate, limite, dreptul pe sală | [Izolarea datelor între săli](../../07-crm/izolare/README.md) |
| Form Request | Date acceptate și conversii | [Validare, paginare și erori](../../02-backend/validare/README.md) |
| Policy sau Gate | Operație permisă pe un obiect concret | [Autorizare în API și separarea datelor](../../02-backend/politici/README.md) |
| Controller | Leagă cererea de operație și alege răspunsul | `BookingController::store` |
| Service | Calcule, interogări, reguli și tranzacții | `BookingService::create` |
| Model Eloquent | Relații, conversii și atribute calculate | `Membership::statusAt`, `Set::volume` |
| Resource | Câmpuri JSON și relații încărcate | [Răspunsuri JSON și API Resources](../../02-backend/resurse/README.md) |
| View Blade | HTML și formulare CRM | [Navigarea web și structura interfeței Blade](../../07-crm/interfata/README.md) |

Laravel rezolvă dependențele declarate în constructor sau în argumentele metodelor. `AppServiceProvider::register` leagă interfața `ExerciseCatalog` de `WorkoutXExerciseService`. Metoda `boot` definește limitatorul numit `api`. Furnizorii aplicației sunt enumerați în `bootstrap/providers.php`.

În jurnal, unele operații CRUD folosesc relații Eloquent direct în controlere. Pentru tabelele `crm_*` se folosește frecvent `DB::table`. La căutarea codului unei operații pornește de la metodă și rută. Un tabel poate să nu aibă o clasă Model dedicată.

`with` încarcă relații pentru un lot. `withCount` calculează numere fără a încărca fiecare rând copil. `associate` sau crearea prin relație fixează cheia părintelui pe server. Aceste mecanisme se văd împreună în [Crearea, listarea și anularea unei rezervări](../../05-clase/rezervari/README.md).

## În proiect

- [bootstrap/providers.php](../../../bootstrap/providers.php)
- [app/Providers/AppServiceProvider.php](../../../app/Providers/AppServiceProvider.php)
- [app/Http/Controllers/BookingController.php](../../../app/Http/Controllers/BookingController.php)
- [app/Services/BookingService.php](../../../app/Services/BookingService.php)
- [app/Models/Booking.php](../../../app/Models/Booking.php)
- [app/Http/Resources/BookingResource.php](../../../app/Http/Resources/BookingResource.php)
