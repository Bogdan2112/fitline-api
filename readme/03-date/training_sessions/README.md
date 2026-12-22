[Fitline](../../README.md) / [Baza de date și relațiile](../README.md)

# Ședințe datate · training_sessions

Începutul și sfârșitul sunt momente UTC. Perechea regulă–început este unică. Regula și antrenorul pot lipsi. Capacitatea nulă indică lipsa plafonului numeric.

## Coloane

`id` · `gym_id` · `trainer_id` · `training_schedule_id` · `name` · `description` · `starts_at` · `ends_at` · `capacity` · `cancelled_at` · `created_at` · `updated_at`

Accesul Eloquent se face prin `TrainingSession`. Metodele declarate pe model includ `casts()`, `gym()`, `trainer()`, `trainingSchedule()`, `bookings()`.

## Fluxuri care folosesc tabelul

[Calendarul zilnic, săptămânal și locurile](../../05-clase/sedinte/README.md) · [Crearea, listarea și anularea unei rezervări](../../05-clase/rezervari/README.md) · [Schema relațională și proprietatea datelor](../../03-date/schema/README.md)

## În proiect

- [app/Models/TrainingSession.php](../../../app/Models/TrainingSession.php)
- [database/factories/TrainingSessionFactory.php](../../../database/factories/TrainingSessionFactory.php)
- [database/migrations/2026_11_24_105519_create_training_sessions_table.php](../../../database/migrations/2026_11_24_105519_create_training_sessions_table.php)
- [database/migrations/2026_11_25_083955_make_training_session_capacity_nullable.php](../../../database/migrations/2026_11_25_083955_make_training_session_capacity_nullable.php)
- [database/migrations/2026_12_01_083924_add_training_schedule_id_to_training_sessions_table.php](../../../database/migrations/2026_12_01_083924_add_training_schedule_id_to_training_sessions_table.php)
- [database/migrations/2026_12_08_091506_add_trainer_id_to_training_tables.php](../../../database/migrations/2026_12_08_091506_add_trainer_id_to_training_tables.php)
