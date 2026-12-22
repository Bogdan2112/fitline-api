[Fitline](../../README.md) / [CRM pentru administrarea sălilor](../README.md)

# Ierarhia și matricea rolurilor

În [Super admin demo](../super-admin-demo/README.md), rolul global se aplică tuturor sălilor din baza separată. Conturile selectate în acest spațiu respectă aceleași reguli ca în tabelul de mai jos.

Există două roluri globale Spatie, `crm-super-admin` și `crm-owner`, și patru roluri locale în [Apartenența la echipă · crm_staff](../../03-date/crm_staff/README.md). Tabelul arată **drepturile implicite** din `Access::DEFAULTS`. Orarul tuturor antrenorilor este inclus pentru cei cu dreptul `team` în sala selectată.

| Modul | Super admin | Proprietar | Manager principal | Manager | Angajat | Antrenor |
|---|---|---|---|---|---|---|
| Statistici | Da | Da | Da | Da | — | — |
| Recepție și fotografii | Da | Da | Da | Da | Da | — |
| Casă | Da | Da | Da | Da | Da | — |
| Contracte | Da | Da | Da | Da | — | — |
| Abonamente și produse | Da | Da | Da | — | — | — |
| Echipă | Da | Da | Da | Da | — | — |
| Setări sală | Da | Da | Da | — | — | — |
| Jurnal administrativ | Da | Da | Da | — | — | — |
| Orar antrenori | Toți | Toți | Toți | Toți | — | Propriu |

## Cine poate administra pe cine

1. **Super admin**, nivel 5, vede toate sălile, acordă și retrage rolul de proprietar. Rolul său se administrează prin [Autentificare CRM și codul de activare](../../07-crm/login-crm/README.md).
2. **Proprietar**, nivel 4, creează săli și controlează propriile locații. Accesul de proprietar cere atât rolul global cât și `owner_id` potrivit.
3. **Manager principal**, `lead`, nivel 3, poate administra manageri și angajați cu drepturile necesare. Poate crea abonamente prin catalog.
4. **Manager**, `manager`, nivel 2, poate administra angajați dacă are `team` și respectă [Delegarea drepturilor și exemple de echipe](../../07-crm/drepturi/README.md).
5. **Angajat**, `staff`, nivel 1, poate avea atribuții specializate. Nu primește `team`.
6. **Antrenor**, `trainer`, nivel 1, vede orarul propriu și programează antrenamente personale cu membri ai sălii. Poate primi și alte drepturi operaționale în limita delegării, cu excepția `team`.

**Excepție la setări** · Activarea sălii și obligativitatea fotografiei rămân la super admin și proprietar, chiar dacă un manager are `settings`. Un manager principal cu toate paginile nu poate crea proprietari sau gestiona un alt manager principal.

Același cont poate fi manager într-o sală și angajat în alta. Un membru obișnuit nu are acces implicit la CRM. Vezi [Orarul antrenorilor](../../07-crm/antrenori/README.md).

## În proiect

- [app/Services/Crm/Access.php](../../../app/Services/Crm/Access.php)
- [app/Http/Controllers/Crm/GymController.php](../../../app/Http/Controllers/Crm/GymController.php)
- [app/Http/Controllers/Crm/TeamController.php](../../../app/Http/Controllers/Crm/TeamController.php)
- [resources/views/crm/rights.blade.php](../../../resources/views/crm/rights.blade.php)
- [tests/Feature/CrmAccessTest.php](../../../tests/Feature/CrmAccessTest.php)
