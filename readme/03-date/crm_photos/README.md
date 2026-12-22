[Fitline](../../README.md) / [Baza de date și relațiile](../README.md)

# Identificarea membrilor · crm_photos

O fotografie criptată pentru perechea sală–membru. Nu are cale publică. Controlerul cere ID-ul membrului în ruta de fotografie.

## Coloane

`gym_id` · `user_id` · `encrypted_image` · `created_at`

Codul CRM folosește Query Builder pentru acest tabel. Verifică explicit filtrul de sală în operațiile de citire și scriere.

## Fluxuri care folosesc tabelul

[Fotografia de identificare la prima intrare](../../07-crm/fotografii/README.md) · [Recepția și lista celor prezenți](../../07-crm/receptie/README.md) · [Schema relațională și proprietatea datelor](../../03-date/schema/README.md)

## În proiect

- [app/Http/Controllers/Crm/ReceptionController.php](../../../app/Http/Controllers/Crm/ReceptionController.php)
- [app/Services/GymVisitService.php](../../../app/Services/GymVisitService.php)
- [database/migrations/2026_12_14_185652_add_crm_operations.php](../../../database/migrations/2026_12_14_185652_add_crm_operations.php)
