[Fitline](../../README.md) / [CRM pentru administrarea sălilor](../README.md)

# Delegarea drepturilor și exemple de echipe

`Access::PAGES` definește modulele. `Access::DEFAULTS` oferă selecția inițială pe rol. La salvare `TeamController` verifică rolul și cere cel puțin o permisiune validă, fără duplicate.

`canDelegate` cere cumulativ dreptul `team`, un rol local recunoscut strict inferior, toate drepturile acordate prezente și la operator și interdicția de a da `team` unui `staff` sau `trainer`. La modificare trebuie să poți administra și vechea configurație. La revocare se verifică rolul și drepturile existente. Nu poți folosi formularul pentru a te promova sau pentru a redefini proprietarul ca angajat.

Dreptul `schedule` este obligatoriu pentru `trainer`. Cei cu `team` au acces de consultare la orarele sălii și pot configura profilul și programul antrenorului dacă îndeplinesc condițiile de delegare. Căutarea membrilor, crearea și anularea programărilor prin acest modul aparțin doar antrenorului conectat. Vezi [Orarul antrenorilor](../../07-crm/antrenori/README.md).

| Exemplu de organizare | Configurație posibilă |
|---|---|
| O singură persoană se ocupă de intrări, contracte și vânzări | `staff` cu `reception`, `contracts`, `desk` |
| Recepție separată | `staff` cu `reception` |
| Casier separat | `staff` cu `desk` |
| Responsabil de contracte | `staff` cu `contracts` |
| Manager care vede rapoarte și gestionează recepția | `manager` cu `stats`, `team`, `reception` |

În ultimul caz managerul nu poate adăuga `desk` unui angajat sau elimina un angajat care îl are deja. Intervine cineva cu drepturile necesare. Granularitatea actuală este pe modul. De exemplu `contracts` include anularea, iar `reception` include ștergerea fotografiei. Accesul numai pentru citire ar necesita drepturi suplimentare și verificări pe rute.

Pentru introducerea unui drept nou urmărește `PAGES`, valorile inițiale, validarea, middleware-ul de scriere, `Dashboard`, navigarea, formularele și testele. Decide explicit ce se întâmplă cu permisiunile JSON deja salvate.

## În proiect

- [app/Services/Crm/Access.php](../../../app/Services/Crm/Access.php)
- [app/Http/Controllers/Crm/TeamController.php](../../../app/Http/Controllers/Crm/TeamController.php)
- [resources/views/crm/rights.blade.php](../../../resources/views/crm/rights.blade.php)
- [resources/views/crm/team.blade.php](../../../resources/views/crm/team.blade.php)
- [routes/crm.php](../../../routes/crm.php)
- [tests/Feature/CrmAccessTest.php](../../../tests/Feature/CrmAccessTest.php)
