[Fitline](../../README.md) / [Baza de date și relațiile](../README.md)

# Galeria sălii · gym_photos

Modelul Gym sortează imaginile după sort_order și apoi id. Primul rezultat este coperta în Explorează. La ștergerea sălii, legăturile se șterg în cascadă.

## Coloane

`id` · `gym_id` · `path` · `sort_order` · `created_at` · `updated_at`

Accesul Eloquent se face prin `GymPhoto`. Metodele declarate pe model includ `casts()`, `gym()`.

## Fluxuri care folosesc tabelul

[Lista sălilor și fișa unei săli](../../04-sali/sali/README.md) · [Galeria publică, imaginile private și resursele vizuale](../../09-operare/fisiere/README.md) · [Schema relațională și proprietatea datelor](../../03-date/schema/README.md)

## În proiect

- [app/Models/GymPhoto.php](../../../app/Models/GymPhoto.php)
- [database/factories/GymPhotoFactory.php](../../../database/factories/GymPhotoFactory.php)
- [database/migrations/2026_11_11_135729_create_gym_photos_table.php](../../../database/migrations/2026_11_11_135729_create_gym_photos_table.php)
