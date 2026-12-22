[Fitline](../../README.md) / [CRM pentru administrarea sălilor](../README.md)

# Activarea și suspendarea unui proprietar

Super adminul caută un cont Fitline existent după e-mail în pagina principală și acordă `crm-owner`. Contul poate apoi să creeze săli. Pentru un cont inexistent este necesară întâi [Autentificarea membrului și tokenurile Sanctum](../../02-backend/autentificare/README.md) și înregistrarea în Fitline. Codul de activare al super adminului nu se folosește aici.

La suspendare, `TeamController::owner` retrage rolul global. Proprietatea din `gyms.owner_id` rămâne în bază. Sălile, contractele, vânzările și angajații rămân asociate, deci reactivarea rolului poate reda accesul. Pentru retragerea completă a accesului verifică și orice rol separat de personal prin [Adăugarea, modificarea și retragerea unui angajat](../../07-crm/echipa/README.md).

Acțiunea se înregistrează în [Jurnalul administrativ · crm_events](../../03-date/crm_events/README.md) cu `gym_id` nul. Transferul unei săli către alt proprietar nu este o operație expusă de acest formular.

În [Super admin demo](../super-admin-demo/README.md), o adresă nouă poate crea direct un cont de test, cu numele furnizat sau derivat din adresă. Poți suspenda și reactiva rolul fără să schimbi accesul persoanelor din baza principală.

## Rute

| Metodă | Cale | Acțiune |
| --- | --- | --- |
| `POST` | `/crm/owners` | `Crm\TeamController@owner` |

## În proiect

- [app/Http/Controllers/Crm/TeamController.php](../../../app/Http/Controllers/Crm/TeamController.php)
- [app/Services/Crm/Access.php](../../../app/Services/Crm/Access.php)
- [resources/views/crm/home.blade.php](../../../resources/views/crm/home.blade.php)
- [tests/Feature/CrmAccessTest.php](../../../tests/Feature/CrmAccessTest.php)
