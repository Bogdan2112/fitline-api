[Fitline](../../README.md) / [Baza de date și relațiile](../README.md)

# Ordinea migrărilor și evoluția schemei

Citește mai întâi crearea tabelului, apoi toate modificările ulterioare. De exemplu, capacitatea unei clase era obligatorie inițial și a devenit opțională. `trainer_id` s-a adăugat ulterior atât pe reguli cât și pe ședințe. Migrarea CRM adaugă și coloana `gyms.requires_photo` și un index pe vizite.

```powershell
php artisan migrate:status --no-interaction
php artisan migrate --pretend --no-interaction
```

Verifică destinația și fă o copie de siguranță înaintea schimbărilor pe o bază folosită. Pentru instalarea obișnuită aplică migrările în așteptare prin [Pornire locală și instalare](../../01-proiect/pornire/README.md). O revenire la schema anterioară poate șterge tabelele noi și datele lor.

## Fișiere în ordine cronologică

1. [0001_01_01_000000_create_users_table](../../../database/migrations/0001_01_01_000000_create_users_table.php)
2. [0001_01_01_000001_create_cache_table](../../../database/migrations/0001_01_01_000001_create_cache_table.php)
3. [0001_01_01_000002_create_jobs_table](../../../database/migrations/0001_01_01_000002_create_jobs_table.php)
4. [2026_09_11_085900_create_weeks_table](../../../database/migrations/2026_09_11_085900_create_weeks_table.php)
5. [2026_09_11_085959_create_workouts_table](../../../database/migrations/2026_09_11_085959_create_workouts_table.php)
6. [2026_09_11_093711_create_exercises_table](../../../database/migrations/2026_09_11_093711_create_exercises_table.php)
7. [2026_09_11_094503_create_sets_table](../../../database/migrations/2026_09_11_094503_create_sets_table.php)
8. [2026_09_11_114812_create_personal_access_tokens_table](../../../database/migrations/2026_09_11_114812_create_personal_access_tokens_table.php)
9. [2026_09_21_121147_create_permission_tables](../../../database/migrations/2026_09_21_121147_create_permission_tables.php)
10. [2026_09_29_084828_add_workoutx_fields_to_exercises_table](../../../database/migrations/2026_09_29_084828_add_workoutx_fields_to_exercises_table.php)
11. [2026_11_09_083715_make_exercise_mechanic_nullable](../../../database/migrations/2026_11_09_083715_make_exercise_mechanic_nullable.php)
12. [2026_11_11_115552_create_gyms_table](../../../database/migrations/2026_11_11_115552_create_gyms_table.php)
13. [2026_11_11_135729_create_gym_photos_table](../../../database/migrations/2026_11_11_135729_create_gym_photos_table.php)
14. [2026_11_12_130921_create_gym_opening_hours_table](../../../database/migrations/2026_11_12_130921_create_gym_opening_hours_table.php)
15. [2026_11_12_133241_create_membership_plans_table](../../../database/migrations/2026_11_12_133241_create_membership_plans_table.php)
16. [2026_11_12_133242_create_memberships_table](../../../database/migrations/2026_11_12_133242_create_memberships_table.php)
17. [2026_11_24_105519_create_training_sessions_table](../../../database/migrations/2026_11_24_105519_create_training_sessions_table.php)
18. [2026_11_25_083951_create_bookings_table](../../../database/migrations/2026_11_25_083951_create_bookings_table.php)
19. [2026_11_25_083955_make_training_session_capacity_nullable](../../../database/migrations/2026_11_25_083955_make_training_session_capacity_nullable.php)
20. [2026_12_01_083751_create_training_schedules_table](../../../database/migrations/2026_12_01_083751_create_training_schedules_table.php)
21. [2026_12_01_083924_add_training_schedule_id_to_training_sessions_table](../../../database/migrations/2026_12_01_083924_add_training_schedule_id_to_training_sessions_table.php)
22. [2026_12_07_104037_add_duration_seconds_to_workouts_table](../../../database/migrations/2026_12_07_104037_add_duration_seconds_to_workouts_table.php)
23. [2026_12_07_110857_add_exploration_fields_to_gyms_and_membership_plans](../../../database/migrations/2026_12_07_110857_add_exploration_fields_to_gyms_and_membership_plans.php)
24. [2026_12_07_110858_add_cardio_fields_to_exercises_table](../../../database/migrations/2026_12_07_110858_add_cardio_fields_to_exercises_table.php)
25. [2026_12_07_110859_add_coordinates_to_gyms_table](../../../database/migrations/2026_12_07_110859_add_coordinates_to_gyms_table.php)
26. [2026_12_08_091505_create_trainers_table](../../../database/migrations/2026_12_08_091505_create_trainers_table.php)
27. [2026_12_08_091506_add_trainer_id_to_training_tables](../../../database/migrations/2026_12_08_091506_add_trainer_id_to_training_tables.php)
28. [2026_12_08_191825_create_gym_visits_table](../../../database/migrations/2026_12_08_191825_create_gym_visits_table.php)
29. [2026_12_11_094627_create_membership_orders_table](../../../database/migrations/2026_12_11_094627_create_membership_orders_table.php)
30. [2026_12_14_185652_add_crm_operations](../../../database/migrations/2026_12_14_185652_add_crm_operations.php)
31. [2026_12_15_201108_add_crm_trainer_schedule](../../../database/migrations/2026_12_15_201108_add_crm_trainer_schedule.php)
