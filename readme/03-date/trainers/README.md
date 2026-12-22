[Fitline](../../README.md) / [Baza de date și relațiile](../README.md)

# Profiluri de antrenor · trainers

Numele este unic în cadrul sălii. Specializările sunt JSON. Identitatea pentru [Orarul antrenorilor](../../07-crm/antrenori/README.md) se leagă de profil prin `crm_staff.trainer_id`.

## Coloane

`id` · `gym_id` · `name` · `headline` · `bio` · `specialties` · `experience_years` · `photo_path` · `is_active` · `created_at` · `updated_at`

Accesul Eloquent se face prin `Trainer`. Metodele declarate pe model includ `casts()`, `gym()`, `trainingSessions()`, `trainingSchedules()`.

## Fluxuri care folosesc tabelul

[Profilurile de antrenor din aplicație](../../05-clase/antrenori/README.md) · [Cerința pentru antrenori și ședințe personale de 90 de minute](../../10-plan/viitor-antrenori/README.md) · [Schema relațională și proprietatea datelor](../../03-date/schema/README.md)

## În proiect

- [app/Models/Trainer.php](../../../app/Models/Trainer.php)
- [database/factories/TrainerFactory.php](../../../database/factories/TrainerFactory.php)
- [database/migrations/2026_12_08_091505_create_trainers_table.php](../../../database/migrations/2026_12_08_091505_create_trainers_table.php)
