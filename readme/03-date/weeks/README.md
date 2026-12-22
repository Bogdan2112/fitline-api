[Fitline](../../README.md) / [Baza de date și relațiile](../README.md)

# Grupări din jurnal · weeks

Săptămâna aparține utilizatorului. Intervalul luni–duminică este calculat din `weeks.created_at` în `Europe/Chisinau`, inclusiv pentru o grupare goală.

## Coloane

`id` · `user_id` · `name` · `created_at` · `updated_at`

Accesul Eloquent se face prin `Week`. Metodele declarate pe model includ `user()`, `workouts()`.

## Fluxuri care folosesc tabelul

[Săptămânile private ale membrului](../../06-jurnal/saptamani/README.md) · [Sumarul anual și zilele active](../../06-jurnal/jurnal/README.md) · [Schema relațională și proprietatea datelor](../../03-date/schema/README.md)

## În proiect

- [app/Models/Week.php](../../../app/Models/Week.php)
- [database/factories/WeekFactory.php](../../../database/factories/WeekFactory.php)
- [database/migrations/2026_09_11_085900_create_weeks_table.php](../../../database/migrations/2026_09_11_085900_create_weeks_table.php)
