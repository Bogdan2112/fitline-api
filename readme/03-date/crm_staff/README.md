[Fitline](../../README.md) / [Baza de date și relațiile](../README.md)

# Apartenența la echipă · crm_staff

Cheie primară compusă sală–utilizator. Există un singur rol local pentru acea pereche. Permisiunile efective sunt JSON. Revocarea șterge această legătură.

## Coloane

`gym_id` · `user_id` · `role` · `permissions` · `trainer_id` · `working_hours`

`trainer_id` este unic și opțional. Leagă contul de profilul public din aceeași sală. `working_hours` este un obiect JSON cu perechi început–sfârșit pe zile ISO. O valoare nulă folosește programul sălii. Vezi [Orarul antrenorilor](../../07-crm/antrenori/README.md).

Codul CRM folosește Query Builder pentru acest tabel. Verifică explicit filtrul de sală în operațiile de citire și scriere.

## Fluxuri care folosesc tabelul

[Delegarea drepturilor și exemple de echipe](../../07-crm/drepturi/README.md) · [Adăugarea, modificarea și retragerea unui angajat](../../07-crm/echipa/README.md) · [Schema relațională și proprietatea datelor](../../03-date/schema/README.md)

## În proiect

- [app/Services/Crm/Access.php](../../../app/Services/Crm/Access.php)
- [app/Http/Controllers/Crm/TeamController.php](../../../app/Http/Controllers/Crm/TeamController.php)
- [database/migrations/2026_12_14_185652_add_crm_operations.php](../../../database/migrations/2026_12_14_185652_add_crm_operations.php)
