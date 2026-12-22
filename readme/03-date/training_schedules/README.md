[Fitline](../../README.md) / [Baza de date și relațiile](../README.md)

# Reguli săptămânale · training_schedules

starts_at este o oră locală recurentă. Un antrenor șters lasă cheia nulă. O regulă poate genera mai multe ședințe în săptămâni diferite.

## Coloane

`id` · `gym_id` · `trainer_id` · `name` · `description` · `day_of_week` · `starts_at` · `duration_minutes` · `capacity` · `is_active` · `created_at` · `updated_at`

Accesul Eloquent se face prin `TrainingSchedule`. Metodele declarate pe model includ `casts()`, `gym()`, `trainer()`, `trainingSessions()`.

## Fluxuri care folosesc tabelul

[Cum devine o regulă săptămânală o clasă](../../05-clase/recurenta/README.md) · [Generarea automată a calendarului](../../05-clase/scheduler/README.md) · [Schema relațională și proprietatea datelor](../../03-date/schema/README.md)

## În proiect

- [app/Models/TrainingSchedule.php](../../../app/Models/TrainingSchedule.php)
- [database/factories/TrainingScheduleFactory.php](../../../database/factories/TrainingScheduleFactory.php)
- [database/migrations/2026_12_01_083751_create_training_schedules_table.php](../../../database/migrations/2026_12_01_083751_create_training_schedules_table.php)
- [database/migrations/2026_12_08_091506_add_trainer_id_to_training_tables.php](../../../database/migrations/2026_12_08_091506_add_trainer_id_to_training_tables.php)
