[Fitline](../../README.md) / [Laravel și contractele HTTP](../README.md)

# Indexul fișierelor PHP din app

Acest index acoperă cele 113 fișiere PHP din `app/`. Caută numele clasei pentru a deschide sursa sau capitolul relevant. Metodele enumerate sunt publice și declarate în fișier, fără constructor. Pentru atribute protejate, relații dinamice, metode moștenite și implementare urmează linkul clasei.

Pentru punctele de intrare HTTP vezi [Inventarul complet al rutelor HTTP](../../02-backend/rute/README.md). Pentru liniile de comandă ale proiectului vezi [Autentificare CRM și codul de activare](../../07-crm/login-crm/README.md) și [Generarea automată a calendarului](../../05-clase/scheduler/README.md).

## `app/Console/Commands`

| Fișier | Metode publice declarate | Capitol |
|---|---|---|
| [CrmAdmin.php](../../../app/Console/Commands/CrmAdmin.php) | `handle` | [Autentificare CRM și codul de activare](../../07-crm/login-crm/README.md) |
| [PrepareCrmDemo.php](../../../app/Console/Commands/PrepareCrmDemo.php) | `handle` | [Super admin demo](../../07-crm/super-admin-demo/README.md) |
| [GenerateTrainingSessions.php](../../../app/Console/Commands/GenerateTrainingSessions.php) | `handle` | [Generarea automată a calendarului](../../05-clase/scheduler/README.md) |

## `app/Http/Controllers`

| Fișier | Metode publice declarate | Capitol |
|---|---|---|
| [AuthController.php](../../../app/Http/Controllers/AuthController.php) | `login`, `logout`, `register` | [Autentificarea membrului și tokenurile Sanctum](../../02-backend/autentificare/README.md) |
| [BookingController.php](../../../app/Http/Controllers/BookingController.php) | `store`, `destroy`, `index` | [Crearea, listarea și anularea unei rezervări](../../05-clase/rezervari/README.md) · [Controlere, servicii, modele și injecție de dependențe](../../02-backend/straturi/README.md) |
| [Controller.php](../../../app/Http/Controllers/Controller.php) | Vezi clasa | [Controlere, servicii, modele și injecție de dependențe](../../02-backend/straturi/README.md) |

## `app/Http/Controllers/Crm`

| Fișier | Metode publice declarate | Capitol |
|---|---|---|
| [CatalogController.php](../../../app/Http/Controllers/Crm/CatalogController.php) | `store`, `toggle` | [Catalogul de abonamente și produse](../../07-crm/catalog/README.md) · [Produse la casă · crm_products](../../03-date/crm_products/README.md) |
| [DeskController.php](../../../app/Http/Controllers/Crm/DeskController.php) | `sell`, `cancel` | [Casa, vânzările și reînnoirile](../../07-crm/casa/README.md) · [Căutarea și anularea contractelor](../../07-crm/contracte/README.md) |
| [GymController.php](../../../app/Http/Controllers/Crm/GymController.php) | `index`, `show`, `store`, `update` | [Crearea, publicarea și setările sălii](../../07-crm/administrare/README.md) · [Navigarea web și structura interfeței Blade](../../07-crm/interfata/README.md) |
| [ReceptionController.php](../../../app/Http/Controllers/Crm/ReceptionController.php) | `enter`, `leave`, `photo`, `forget` | [Recepția și lista celor prezenți](../../07-crm/receptie/README.md) · [Fotografia de identificare la prima intrare](../../07-crm/fotografii/README.md) |
| [SessionController.php](../../../app/Http/Controllers/Crm/SessionController.php) | `login`, `switchAccount`, `activate`, `logout` | [Autentificare CRM și codul de activare](../../07-crm/login-crm/README.md) · [Schimbarea contului](../../07-crm/schimbare-cont/README.md) |
| [TeamController.php](../../../app/Http/Controllers/Crm/TeamController.php) | `owner`, `save`, `remove` | [Activarea și suspendarea unui proprietar](../../07-crm/proprietari/README.md) · [Adăugarea, modificarea și retragerea unui angajat](../../07-crm/echipa/README.md) · [Delegarea drepturilor și exemple de echipe](../../07-crm/drepturi/README.md) |
| [TrainerController.php](../../../app/Http/Controllers/Crm/TrainerController.php) | `members`, `store`, `cancel` | [Orarul antrenorilor](../../07-crm/antrenori/README.md) |

## `app/Http/Controllers`

| Fișier | Metode publice declarate | Capitol |
|---|---|---|
| [ExerciseController.php](../../../app/Http/Controllers/ExerciseController.php) | `previous`, `index`, `store`, `show`, `update`, `destroy`, `storeFromWorkoutX` | [Exerciții de forță și cardio](../../06-jurnal/exercitii/README.md) · [Ultima execuție a aceluiași exercițiu](../../06-jurnal/istoric/README.md) · [Căutare și import din WorkoutX](../../06-jurnal/workoutx/README.md) |
| [ExploreController.php](../../../app/Http/Controllers/ExploreController.php) | `gyms`, `plans`, `options`, `locations` | [Explore, filtrele de preț și harta](../../04-sali/explore/README.md) |
| [GymController.php](../../../app/Http/Controllers/GymController.php) | `index`, `store`, `show`, `update`, `destroy` | [Lista sălilor și fișa unei săli](../../04-sali/sali/README.md) |
| [GymVisitController.php](../../../app/Http/Controllers/GymVisitController.php) | `show`, `store`, `destroy` | [Intrare, ieșire și grad de ocupare](../../04-sali/vizite/README.md) |
| [JournalController.php](../../../app/Http/Controllers/JournalController.php) | `index` | [Sumarul anual și zilele active](../../06-jurnal/jurnal/README.md) |
| [MembershipController.php](../../../app/Http/Controllers/MembershipController.php) | `index`, `show` | [Abonamentele deținute de membru](../../04-sali/abonamente/README.md) |
| [MembershipOrderController.php](../../../app/Http/Controllers/MembershipOrderController.php) | `index`, `show`, `store`, `simulate`, `payTest` | [Plata de test](../../04-sali/plati-test/README.md) |
| [MembershipPlanController.php](../../../app/Http/Controllers/MembershipPlanController.php) | `index`, `show` | [Planurile oferite de o sală](../../04-sali/planuri/README.md) |
| [ProgressController.php](../../../app/Http/Controllers/ProgressController.php) | `index` | [Datele și graficele de progres personal](../../06-jurnal/progres/README.md) |
| [SetController.php](../../../app/Http/Controllers/SetController.php) | `index`, `store`, `show`, `update`, `destroy` | [Serii, repetări și volum](../../06-jurnal/seturi/README.md) |
| [TrainerController.php](../../../app/Http/Controllers/TrainerController.php) | `index`, `show`, `trainingSessions` | [Profilurile de antrenor din aplicație](../../05-clase/antrenori/README.md) |
| [TrainingSessionController.php](../../../app/Http/Controllers/TrainingSessionController.php) | `index`, `show` | [Calendarul zilnic, săptămânal și locurile](../../05-clase/sedinte/README.md) · [Traseul unei cereri HTTP](../../02-backend/cerere/README.md) |
| [WeekController.php](../../../app/Http/Controllers/WeekController.php) | `index`, `store`, `show`, `update`, `destroy` | [Săptămânile private ale membrului](../../06-jurnal/saptamani/README.md) |
| [WokoutXCatalogController.php](../../../app/Http/Controllers/WokoutXCatalogController.php) | `index` | [Căutare și import din WorkoutX](../../06-jurnal/workoutx/README.md) |
| [WorkoutController.php](../../../app/Http/Controllers/WorkoutController.php) | `index`, `store`, `show`, `update`, `destroy` | [Crearea și detaliul unui antrenament](../../06-jurnal/antrenamente/README.md) |

## `app/Http/Middleware`

| Fișier | Metode publice declarate | Capitol |
|---|---|---|
| [CrmAccess.php](../../../app/Http/Middleware/CrmAccess.php) | `handle` | [Izolarea datelor între săli](../../07-crm/izolare/README.md) |
| [CrmSandbox.php](../../../app/Http/Middleware/CrmSandbox.php) | `handle` | [Super admin demo](../../07-crm/super-admin-demo/README.md) |
| [TraceRequest.php](../../../app/Http/Middleware/TraceRequest.php) | `handle` | [Rute de studiu, versiuni și trasare](../../02-backend/legacy/README.md) |

## `app/Http/Requests`

| Fișier | Metode publice declarate | Capitol |
|---|---|---|
| [ExploreRequest.php](../../../app/Http/Requests/ExploreRequest.php) | `rules` | [Validare, paginare și erori](../../02-backend/validare/README.md) · [Explore, filtrele de preț și harta](../../04-sali/explore/README.md) |
| [JournalRequest.php](../../../app/Http/Requests/JournalRequest.php) | `rules` | [Validare, paginare și erori](../../02-backend/validare/README.md) |
| [ListGymsRequest.php](../../../app/Http/Requests/ListGymsRequest.php) | `rules`, `cityFilter` | [Validare, paginare și erori](../../02-backend/validare/README.md) |
| [ListTrainingSessionsRequest.php](../../../app/Http/Requests/ListTrainingSessionsRequest.php) | `rules`, `selectedDate`, `selectedWeek` | [Validare, paginare și erori](../../02-backend/validare/README.md) · [Calendarul zilnic, săptămânal și locurile](../../05-clase/sedinte/README.md) |
| [PaginationRequest.php](../../../app/Http/Requests/PaginationRequest.php) | `authorize`, `rules`, `pageNumber`, `pageSize` | [Validare, paginare și erori](../../02-backend/validare/README.md) · [Validare, paginare și erori](../../02-backend/validare/README.md) |
| [RegisterRequest.php](../../../app/Http/Requests/RegisterRequest.php) | `authorize`, `rules` | [Validare, paginare și erori](../../02-backend/validare/README.md) · [Autentificarea membrului și tokenurile Sanctum](../../02-backend/autentificare/README.md) |
| [SimulateMembershipPaymentRequest.php](../../../app/Http/Requests/SimulateMembershipPaymentRequest.php) | `authorize`, `rules` | [Plata de test](../../04-sali/plati-test/README.md) |
| [StoreBookingRequest.php](../../../app/Http/Requests/StoreBookingRequest.php) | `authorize`, `rules` | [Validare, paginare și erori](../../02-backend/validare/README.md) |
| [PayTestMembershipOrderRequest.php](../../../app/Http/Requests/PayTestMembershipOrderRequest.php) | `authorize`, `rules` | [Plata de test](../../04-sali/plati-test/README.md) |
| [StoreExerciseRequest.php](../../../app/Http/Requests/StoreExerciseRequest.php) | `authorize`, `rules` | [Validare, paginare și erori](../../02-backend/validare/README.md) · [Exerciții de forță și cardio](../../06-jurnal/exercitii/README.md) |
| [StoreSetRequest.php](../../../app/Http/Requests/StoreSetRequest.php) | `authorize`, `rules` | [Validare, paginare și erori](../../02-backend/validare/README.md) · [Serii, repetări și volum](../../06-jurnal/seturi/README.md) |
| [StoreWeekRequest.php](../../../app/Http/Requests/StoreWeekRequest.php) | `authorize`, `rules` | [Validare, paginare și erori](../../02-backend/validare/README.md) |
| [StoreWorkoutRequest.php](../../../app/Http/Requests/StoreWorkoutRequest.php) | `authorize`, `rules` | [Validare, paginare și erori](../../02-backend/validare/README.md) |
| [UpdateExerciseRequest.php](../../../app/Http/Requests/UpdateExerciseRequest.php) | `after`, `authorize`, `rules` | [Validare, paginare și erori](../../02-backend/validare/README.md) · [Exerciții de forță și cardio](../../06-jurnal/exercitii/README.md) |
| [UpdateSetRequest.php](../../../app/Http/Requests/UpdateSetRequest.php) | `authorize`, `rules` | [Validare, paginare și erori](../../02-backend/validare/README.md) · [Serii, repetări și volum](../../06-jurnal/seturi/README.md) |
| [UpdateWeekRequest.php](../../../app/Http/Requests/UpdateWeekRequest.php) | `authorize`, `rules` | [Validare, paginare și erori](../../02-backend/validare/README.md) |
| [UpdateWorkoutRequest.php](../../../app/Http/Requests/UpdateWorkoutRequest.php) | `authorize`, `rules` | [Validare, paginare și erori](../../02-backend/validare/README.md) |

## `app/Http/Resources`

| Fișier | Metode publice declarate | Capitol |
|---|---|---|
| [BookingResource.php](../../../app/Http/Resources/BookingResource.php) | `toArray` | [Răspunsuri JSON și API Resources](../../02-backend/resurse/README.md) · [Controlere, servicii, modele și injecție de dependențe](../../02-backend/straturi/README.md) |
| [ExploreGymResource.php](../../../app/Http/Resources/ExploreGymResource.php) | `toArray` | [Răspunsuri JSON și API Resources](../../02-backend/resurse/README.md) |
| [ExploreLocationResource.php](../../../app/Http/Resources/ExploreLocationResource.php) | `toArray` | [Răspunsuri JSON și API Resources](../../02-backend/resurse/README.md) |
| [ExplorePlanResource.php](../../../app/Http/Resources/ExplorePlanResource.php) | `toArray` | [Răspunsuri JSON și API Resources](../../02-backend/resurse/README.md) |
| [GymDetailResource.php](../../../app/Http/Resources/GymDetailResource.php) | `toArray` | [Răspunsuri JSON și API Resources](../../02-backend/resurse/README.md) · [Lista sălilor și fișa unei săli](../../04-sali/sali/README.md) |
| [GymOpeningHourResource.php](../../../app/Http/Resources/GymOpeningHourResource.php) | `toArray` | [Răspunsuri JSON și API Resources](../../02-backend/resurse/README.md) |
| [GymPhotoResource.php](../../../app/Http/Resources/GymPhotoResource.php) | `toArray` | [Răspunsuri JSON și API Resources](../../02-backend/resurse/README.md) · [Galeria publică, imaginile private și resursele vizuale](../../09-operare/fisiere/README.md) |
| [GymResource.php](../../../app/Http/Resources/GymResource.php) | `toArray` | [Răspunsuri JSON și API Resources](../../02-backend/resurse/README.md) |
| [JournalWeekResource.php](../../../app/Http/Resources/JournalWeekResource.php) | `toArray` | [Răspunsuri JSON și API Resources](../../02-backend/resurse/README.md) · [Sumarul anual și zilele active](../../06-jurnal/jurnal/README.md) |
| [MembershipPlanResource.php](../../../app/Http/Resources/MembershipPlanResource.php) | `toArray` | [Răspunsuri JSON și API Resources](../../02-backend/resurse/README.md) |
| [MembershipOrderResource.php](../../../app/Http/Resources/MembershipOrderResource.php) | `toArray` | [Plata de test](../../04-sali/plati-test/README.md) |
| [MembershipResource.php](../../../app/Http/Resources/MembershipResource.php) | `toArray` | [Răspunsuri JSON și API Resources](../../02-backend/resurse/README.md) · [Abonamentele deținute de membru](../../04-sali/abonamente/README.md) |
| [ProgressWorkoutResource.php](../../../app/Http/Resources/ProgressWorkoutResource.php) | `toArray` | [Răspunsuri JSON și API Resources](../../02-backend/resurse/README.md) · [Datele și graficele de progres personal](../../06-jurnal/progres/README.md) |
| [TrainerResource.php](../../../app/Http/Resources/TrainerResource.php) | `toArray` | [Răspunsuri JSON și API Resources](../../02-backend/resurse/README.md) · [Profilurile de antrenor din aplicație](../../05-clase/antrenori/README.md) |
| [TrainingScheduleResource.php](../../../app/Http/Resources/TrainingScheduleResource.php) | `toArray` | [Răspunsuri JSON și API Resources](../../02-backend/resurse/README.md) |
| [TrainingSessionResource.php](../../../app/Http/Resources/TrainingSessionResource.php) | `toArray` | [Răspunsuri JSON și API Resources](../../02-backend/resurse/README.md) · [Calendarul zilnic, săptămânal și locurile](../../05-clase/sedinte/README.md) |
| [WeekResource.php](../../../app/Http/Resources/WeekResource.php) | `toArray` | [Răspunsuri JSON și API Resources](../../02-backend/resurse/README.md) · [Săptămânile private ale membrului](../../06-jurnal/saptamani/README.md) |

## `app/Jobs`

| Fișier | Metode publice declarate | Capitol |
|---|---|---|
| [CreateWorkoutReport.php](../../../app/Jobs/CreateWorkoutReport.php) | `handle` | [Coada de lucru și raportul de antrenament](../../09-operare/cozi/README.md) |

## `app/Models`

| Fișier | Metode publice declarate | Capitol |
|---|---|---|
| [Booking.php](../../../app/Models/Booking.php) | `user`, `trainingSession` | [Locuri rezervate · bookings](../../03-date/bookings/README.md) · [Controlere, servicii, modele și injecție de dependențe](../../02-backend/straturi/README.md) |
| [Exercise.php](../../../app/Models/Exercise.php) | `workout`, `sets`, `volume` | [Exerciții · exercises](../../03-date/exercises/README.md) |
| [Gym.php](../../../app/Models/Gym.php) | `owner`, `photos`, `openingHours`, `membershipPlans`, `trainingSessions`, `trainingSchedules`, `trainers` | [Săli · gyms](../../03-date/gyms/README.md) |
| [GymOpeningHour.php](../../../app/Models/GymOpeningHour.php) | `gym` | [Ore de funcționare · gym_opening_hours](../../03-date/gym_opening_hours/README.md) |
| [GymPhoto.php](../../../app/Models/GymPhoto.php) | `gym` | [Galeria sălii · gym_photos](../../03-date/gym_photos/README.md) |
| [GymVisit.php](../../../app/Models/GymVisit.php) | `gym`, `user` | [Intrare, ieșire și grad de ocupare](../../04-sali/vizite/README.md) · [Prezența în sală · gym_visits](../../03-date/gym_visits/README.md) |
| [Membership.php](../../../app/Models/Membership.php) | `user`, `membershipPlan`, `statusAt` | [Abonamentele deținute de membru](../../04-sali/abonamente/README.md) · [Contractele membrilor · memberships](../../03-date/memberships/README.md) |
| [MembershipOrder.php](../../../app/Models/MembershipOrder.php) | `user`, `membershipPlan`, `membership` | [Comenzile de test](../../03-date/membership_orders/README.md) |
| [MembershipPlan.php](../../../app/Models/MembershipPlan.php) | `gym`, `memberships` | [Ofertele de abonament · membership_plans](../../03-date/membership_plans/README.md) |
| [Set.php](../../../app/Models/Set.php) | `exercise` | [Serii, repetări și volum](../../06-jurnal/seturi/README.md) · [Serii de forță · sets](../../03-date/sets/README.md) |
| [Trainer.php](../../../app/Models/Trainer.php) | `gym`, `trainingSessions`, `trainingSchedules` | [Profiluri de antrenor · trainers](../../03-date/trainers/README.md) · [Profilurile de antrenor din aplicație](../../05-clase/antrenori/README.md) |
| [TrainingSchedule.php](../../../app/Models/TrainingSchedule.php) | `gym`, `trainer`, `trainingSessions` | [Reguli săptămânale · training_schedules](../../03-date/training_schedules/README.md) · [Cum devine o regulă săptămânală o clasă](../../05-clase/recurenta/README.md) |
| [TrainingSession.php](../../../app/Models/TrainingSession.php) | `gym`, `trainer`, `trainingSchedule`, `bookings` | [Ședințe datate · training_sessions](../../03-date/training_sessions/README.md) · [Calendarul zilnic, săptămânal și locurile](../../05-clase/sedinte/README.md) |
| [User.php](../../../app/Models/User.php) | `weeks`, `ownedGyms`, `memberships`, `bookings` | [Conturi · users](../../03-date/users/README.md) · [Autentificarea membrului și tokenurile Sanctum](../../02-backend/autentificare/README.md) |
| [Week.php](../../../app/Models/Week.php) | `user`, `workouts` | [Grupări din jurnal · weeks](../../03-date/weeks/README.md) |
| [Workout.php](../../../app/Models/Workout.php) | `week`, `exercises`, `volume` | [Crearea și detaliul unui antrenament](../../06-jurnal/antrenamente/README.md) · [Antrenamente în jurnal · workouts](../../03-date/workouts/README.md) |

## `app/Policies`

| Fișier | Metode publice declarate | Capitol |
|---|---|---|
| [BookingPolicy.php](../../../app/Policies/BookingPolicy.php) | `viewAny`, `view`, `create`, `update`, `delete`, `restore`, `forceDelete` | [Crearea, listarea și anularea unei rezervări](../../05-clase/rezervari/README.md) · [Autorizare în API și separarea datelor](../../02-backend/politici/README.md) |
| [ExercisePolicy.php](../../../app/Policies/ExercisePolicy.php) | `viewAny`, `view`, `create`, `update`, `delete`, `restore`, `forceDelete` | [Exerciții de forță și cardio](../../06-jurnal/exercitii/README.md) · [Autorizare în API și separarea datelor](../../02-backend/politici/README.md) |
| [GymPolicy.php](../../../app/Policies/GymPolicy.php) | `viewAny`, `view` | [Autorizare în API și separarea datelor](../../02-backend/politici/README.md) |
| [MembershipPlanPolicy.php](../../../app/Policies/MembershipPlanPolicy.php) | `view` | [Planurile oferite de o sală](../../04-sali/planuri/README.md) · [Autorizare în API și separarea datelor](../../02-backend/politici/README.md) |
| [MembershipPolicy.php](../../../app/Policies/MembershipPolicy.php) | `viewAny`, `view` | [Autorizare în API și separarea datelor](../../02-backend/politici/README.md) |
| [SetPolicy.php](../../../app/Policies/SetPolicy.php) | `viewAny`, `view`, `create`, `update`, `delete`, `restore`, `forceDelete` | [Serii, repetări și volum](../../06-jurnal/seturi/README.md) · [Autorizare în API și separarea datelor](../../02-backend/politici/README.md) |
| [WeekPolicy.php](../../../app/Policies/WeekPolicy.php) | `viewAny`, `view`, `create`, `update`, `delete`, `restore`, `forceDelete` | [Săptămânile private ale membrului](../../06-jurnal/saptamani/README.md) · [Autorizare în API și separarea datelor](../../02-backend/politici/README.md) |
| [WorkoutPolicy.php](../../../app/Policies/WorkoutPolicy.php) | `viewAny`, `view`, `create`, `update`, `delete`, `restore`, `forceDelete` | [Crearea și detaliul unui antrenament](../../06-jurnal/antrenamente/README.md) · [Autorizare în API și separarea datelor](../../02-backend/politici/README.md) |

## `app/Providers`

| Fișier | Metode publice declarate | Capitol |
|---|---|---|
| [AppServiceProvider.php](../../../app/Providers/AppServiceProvider.php) | `register`, `boot` | [Căutare și import din WorkoutX](../../06-jurnal/workoutx/README.md) · [Controlere, servicii, modele și injecție de dependențe](../../02-backend/straturi/README.md) |

## `app/Services`

| Fișier | Metode publice declarate | Capitol |
|---|---|---|
| [BookingService.php](../../../app/Services/BookingService.php) | `create`, `cancel`, `listForUser` | [Crearea, listarea și anularea unei rezervări](../../05-clase/rezervari/README.md) · [Regula comună de acces la sală și la clasă](../../04-sali/eligibilitate/README.md) |

## `app/Services/Crm`

| Fișier | Metode publice declarate | Capitol |
|---|---|---|
| [Access.php](../../../app/Services/Crm/Access.php) | `gyms`, `forGym`, `canDelegate`, `log` | [Ierarhia și matricea rolurilor](../../07-crm/ierarhie/README.md) · [Delegarea drepturilor și exemple de echipe](../../07-crm/drepturi/README.md) · [Izolarea datelor între săli](../../07-crm/izolare/README.md) |
| [Checkout.php](../../../app/Services/Crm/Checkout.php) | `record` | [Casa, vânzările și reînnoirile](../../07-crm/casa/README.md) · [Contul demonstrativ CRM și datele din dashboard](../../09-operare/demo/README.md) |
| [Dashboard.php](../../../app/Services/Crm/Dashboard.php) | `page` | [Navigarea web și structura interfeței Blade](../../07-crm/interfata/README.md) · [Cum se calculează statisticile sălii](../../07-crm/statistici/README.md) |
| [DemoAccounts.php](../../../app/Services/Crm/DemoAccounts.php) | `forRequest`, `label`, `profiles`, `rememberOrigin` | [Schimbarea contului în sala demo](../../07-crm/schimbare-cont/README.md) |
| [DemoWorkspace.php](../../../app/Services/Crm/DemoWorkspace.php) | `isolated`, `enter`, `account`, `currentId`, `profiles`, `switchAccount` | [Super admin demo](../../07-crm/super-admin-demo/README.md) |
| [TrainerSchedule.php](../../../app/Services/Crm/TrainerSchedule.php) | `assignment`, `release`, `own`, `calendar`, `cancel`, `book`, `busy` | [Orarul antrenorilor](../../07-crm/antrenori/README.md) |

## `app/Services`

| Fișier | Metode publice declarate | Capitol |
|---|---|---|
| [ExerciseCatalog.php](../../../app/Services/ExerciseCatalog.php) | `find`, `search` | [Căutare și import din WorkoutX](../../06-jurnal/workoutx/README.md) |
| [ExerciseHistoryService.php](../../../app/Services/ExerciseHistoryService.php) | `previousFor` | [Ultima execuție a aceluiași exercițiu](../../06-jurnal/istoric/README.md) |
| [ExploreService.php](../../../app/Services/ExploreService.php) | `gyms`, `plans`, `locations`, `options` | [Explore, filtrele de preț și harta](../../04-sali/explore/README.md) |
| [GymOpeningHourService.php](../../../app/Services/GymOpeningHourService.php) | `setWeeklySchedule` | [Programul de funcționare pe zile](../../04-sali/orar/README.md) |
| [GymService.php](../../../app/Services/GymService.php) | `listActiveGyms`, `details` | [Lista sălilor și fișa unei săli](../../04-sali/sali/README.md) |
| [GymVisitService.php](../../../app/Services/GymVisitService.php) | `occupancy`, `checkIn`, `checkOut` | [Fotografia de identificare la prima intrare](../../07-crm/fotografii/README.md) · [Regula comună de acces la sală și la clasă](../../04-sali/eligibilitate/README.md) |
| [JournalService.php](../../../app/Services/JournalService.php) | `weeks`, `currentWeek` | [Sumarul anual și zilele active](../../06-jurnal/jurnal/README.md) |
| [MembershipAccessService.php](../../../app/Services/MembershipAccessService.php) | `accessEndsAt`, `allowsAccessAt`, `allowsInterval` | [Regula comună de acces la sală și la clasă](../../04-sali/eligibilitate/README.md) · [Exemplu complet de la proprietar la membru](../../01-proiect/fluxuri/README.md) |
| [MembershipPlanService.php](../../../app/Services/MembershipPlanService.php) | `listActivePlans`, `findActivePlan` | [Planurile oferite de o sală](../../04-sali/planuri/README.md) |
| [MembershipOrderService.php](../../../app/Services/MembershipOrderService.php) | `canSimulate`, `create`, `simulate` | [Plata de test](../../04-sali/plati-test/README.md) |
| [MembershipService.php](../../../app/Services/MembershipService.php) | `listForUser`, `findForUser` | [Abonamentele deținute de membru](../../04-sali/abonamente/README.md) |
| [ProgressService.php](../../../app/Services/ProgressService.php) | `historyForUser` | [Datele și graficele de progres personal](../../06-jurnal/progres/README.md) |
| [TrainingScheduleService.php](../../../app/Services/TrainingScheduleService.php) | `generateForWeek` | [Cum devine o regulă săptămânală o clasă](../../05-clase/recurenta/README.md) · [Generarea automată a calendarului](../../05-clase/scheduler/README.md) |
| [TrainingSessionService.php](../../../app/Services/TrainingSessionService.php) | `listForDate`, `findForGym` | [Calendarul zilnic, săptămânal și locurile](../../05-clase/sedinte/README.md) · [Profilurile de antrenor din aplicație](../../05-clase/antrenori/README.md) |
| [WorkoutXExerciseService.php](../../../app/Services/WorkoutXExerciseService.php) | `find`, `search` | [Căutare și import din WorkoutX](../../06-jurnal/workoutx/README.md) |
