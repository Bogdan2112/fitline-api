[Fitline](../../README.md) / [Baza de date și relațiile](../README.md)

# Serii de forță · sets

kg este decimal cu precizie 5 și scară 2. Repetările sunt întregi. Ștergerea exercițiului șterge seriile. Volumul apare la serializare.

## Coloane

`id` · `exercise_id` · `reps` · `kg` · `created_at` · `updated_at`

Accesul Eloquent se face prin `Set`. Metodele declarate pe model includ `exercise()`, `volume()`.

## Fluxuri care folosesc tabelul

[Serii, repetări și volum](../../06-jurnal/seturi/README.md) · [Datele și graficele de progres personal](../../06-jurnal/progres/README.md) · [Schema relațională și proprietatea datelor](../../03-date/schema/README.md)

## În proiect

- [app/Models/Set.php](../../../app/Models/Set.php)
- [database/factories/SetFactory.php](../../../database/factories/SetFactory.php)
- [database/migrations/2026_09_11_094503_create_sets_table.php](../../../database/migrations/2026_09_11_094503_create_sets_table.php)
