[Fitline](../../README.md) / [Baza de date și relațiile](../README.md)

# Jurnalul administrativ · crm_events

Detaliile operației sunt JSON. Un eveniment global de acordare a rolului de owner are gym_id nul. Jurnalul unei săli îl exclude.

## Coloane

`id` · `gym_id` · `actor_id` · `action` · `details` · `created_at`

Codul CRM folosește Query Builder pentru acest tabel. Verifică explicit filtrul de sală în operațiile de citire și scriere.

## Fluxuri care folosesc tabelul

[Jurnalul acțiunilor administrative](../../07-crm/audit/README.md) · [Activarea și suspendarea unui proprietar](../../07-crm/proprietari/README.md) · [Schema relațională și proprietatea datelor](../../03-date/schema/README.md)

## În proiect

- [app/Services/Crm/Access.php](../../../app/Services/Crm/Access.php)
- [app/Http/Controllers/Crm/TeamController.php](../../../app/Http/Controllers/Crm/TeamController.php)
- [database/migrations/2026_12_14_185652_add_crm_operations.php](../../../database/migrations/2026_12_14_185652_add_crm_operations.php)
