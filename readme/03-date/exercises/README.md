[Fitline](../../README.md) / [Baza de date și relațiile](../README.md)

# Exerciții · exercises

Un exercițiu poate fi local sau importat. Tipul implicit este strength. Durata cardio este separată de durata întregului antrenament. Ștergerea părintelui se propagă.

## Coloane

`id` · `workout_id` · `name` · `workoutx_id` · `target_muscle` · `instructions` · `mechanic` · `kind` · `duration_seconds` · `created_at` · `updated_at`

Accesul Eloquent se face prin `Exercise`. Metodele declarate pe model includ `casts()`, `workout()`, `sets()`, `volume()`.

## Fluxuri care folosesc tabelul

[Exerciții de forță și cardio](../../06-jurnal/exercitii/README.md) · [Căutare și import din WorkoutX](../../06-jurnal/workoutx/README.md) · [Schema relațională și proprietatea datelor](../../03-date/schema/README.md)

## În proiect

- [app/Models/Exercise.php](../../../app/Models/Exercise.php)
- [database/factories/ExerciseFactory.php](../../../database/factories/ExerciseFactory.php)
- [database/migrations/2026_09_11_093711_create_exercises_table.php](../../../database/migrations/2026_09_11_093711_create_exercises_table.php)
- [database/migrations/2026_09_29_084828_add_workoutx_fields_to_exercises_table.php](../../../database/migrations/2026_09_29_084828_add_workoutx_fields_to_exercises_table.php)
- [database/migrations/2026_11_09_083715_make_exercise_mechanic_nullable.php](../../../database/migrations/2026_11_09_083715_make_exercise_mechanic_nullable.php)
- [database/migrations/2026_12_07_110858_add_cardio_fields_to_exercises_table.php](../../../database/migrations/2026_12_07_110858_add_cardio_fields_to_exercises_table.php)
