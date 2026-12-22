[Fitline](../../README.md) / [Baza de date și relațiile](../README.md)

# Săli · gyms

Un singur owner_id obligatoriu. Ștergerea proprietarului este restricționată. Facilitățile sunt JSON, coordonatele pot lipsi. Schimbarea stării afectează listarea și eligibilitatea.

## Coloane

`id` · `owner_id` · `name` · `description` · `city` · `address` · `timezone` · `contact_email` · `phone` · `is_active` · `area` · `facilities` · `latitude` · `longitude` · `requires_photo` · `created_at` · `updated_at`

Accesul Eloquent se face prin `Gym`. Metodele declarate pe model includ `casts()`, `owner()`, `photos()`, `openingHours()`, `membershipPlans()`, `trainingSessions()`, `trainingSchedules()`, `trainers()`, `active()`, `inCity()`.

## Fluxuri care folosesc tabelul

[Lista sălilor și fișa unei săli](../../04-sali/sali/README.md) · [Crearea, publicarea și setările sălii](../../07-crm/administrare/README.md) · [Schema relațională și proprietatea datelor](../../03-date/schema/README.md)

## În proiect

- [app/Models/Gym.php](../../../app/Models/Gym.php)
- [database/factories/GymFactory.php](../../../database/factories/GymFactory.php)
- [database/migrations/2026_11_11_115552_create_gyms_table.php](../../../database/migrations/2026_11_11_115552_create_gyms_table.php)
- [database/migrations/2026_12_07_110857_add_exploration_fields_to_gyms_and_membership_plans.php](../../../database/migrations/2026_12_07_110857_add_exploration_fields_to_gyms_and_membership_plans.php)
- [database/migrations/2026_12_07_110859_add_coordinates_to_gyms_table.php](../../../database/migrations/2026_12_07_110859_add_coordinates_to_gyms_table.php)
- [database/migrations/2026_12_14_185652_add_crm_operations.php](../../../database/migrations/2026_12_14_185652_add_crm_operations.php)
