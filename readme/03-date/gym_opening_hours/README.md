[Fitline](../../README.md) / [Baza de date și relațiile](../README.md)

# Ore de funcționare · gym_opening_hours

Perechea sală–zi este unică. Orele sunt locale, iar două valori nule indică o zi închisă. Un rând lipsă nu oferă acces implicit.

## Coloane

`id` · `gym_id` · `day_of_week` · `opens_at` · `closes_at` · `created_at` · `updated_at`

Accesul Eloquent se face prin `GymOpeningHour`. Metodele declarate pe model includ `casts()`, `gym()`.

## Fluxuri care folosesc tabelul

[Programul de funcționare pe zile](../../04-sali/orar/README.md) · [Regula comună de acces la sală și la clasă](../../04-sali/eligibilitate/README.md) · [Schema relațională și proprietatea datelor](../../03-date/schema/README.md)

## În proiect

- [app/Models/GymOpeningHour.php](../../../app/Models/GymOpeningHour.php)
- [database/factories/GymOpeningHourFactory.php](../../../database/factories/GymOpeningHourFactory.php)
- [database/migrations/2026_11_12_130921_create_gym_opening_hours_table.php](../../../database/migrations/2026_11_12_130921_create_gym_opening_hours_table.php)
