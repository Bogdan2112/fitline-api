[Fitline](../../README.md) / [Baza de date și relațiile](../README.md)

# Antrenamente în jurnal · workouts

Ștergerea săptămânii șterge antrenamentele prin cascadă. Durata totală poate fi necunoscută. Volumul se calculează din exerciții.

## Coloane

`id` · `week_id` · `name` · `duration_seconds` · `created_at` · `updated_at`

Accesul Eloquent se face prin `Workout`. Metodele declarate pe model includ `casts()`, `week()`, `exercises()`, `volume()`.

## Fluxuri care folosesc tabelul

[Crearea și detaliul unui antrenament](../../06-jurnal/antrenamente/README.md) · [Datele și graficele de progres personal](../../06-jurnal/progres/README.md) · [Schema relațională și proprietatea datelor](../../03-date/schema/README.md)

## În proiect

- [app/Models/Workout.php](../../../app/Models/Workout.php)
- [database/factories/WorkoutFactory.php](../../../database/factories/WorkoutFactory.php)
- [database/migrations/2026_09_11_085959_create_workouts_table.php](../../../database/migrations/2026_09_11_085959_create_workouts_table.php)
- [database/migrations/2026_12_07_104037_add_duration_seconds_to_workouts_table.php](../../../database/migrations/2026_12_07_104037_add_duration_seconds_to_workouts_table.php)
