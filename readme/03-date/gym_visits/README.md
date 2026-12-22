[Fitline](../../README.md) / [Baza de date și relațiile](../README.md)

# Prezența în sală · gym_visits

Un rând este o vizită. Serviciul serializează intrările aceluiași utilizator prin blocare. Indexurile susțin căutarea după sală, utilizator, expirare și momentul intrării.

## Coloane

`id` · `gym_id` · `user_id` · `checked_in_at` · `expires_at` · `checked_out_at` · `created_at` · `updated_at`

Accesul Eloquent se face prin `GymVisit`. Metodele declarate pe model includ `casts()`, `gym()`, `user()`, `presentAt()`.

## Fluxuri care folosesc tabelul

[Intrare, ieșire și grad de ocupare](../../04-sali/vizite/README.md) · [Recepția și lista celor prezenți](../../07-crm/receptie/README.md) · [Schema relațională și proprietatea datelor](../../03-date/schema/README.md)

## În proiect

- [app/Models/GymVisit.php](../../../app/Models/GymVisit.php)
- [database/factories/GymVisitFactory.php](../../../database/factories/GymVisitFactory.php)
- [database/migrations/2026_12_08_191825_create_gym_visits_table.php](../../../database/migrations/2026_12_08_191825_create_gym_visits_table.php)
- [database/migrations/2026_12_14_185652_add_crm_operations.php](../../../database/migrations/2026_12_14_185652_add_crm_operations.php)
