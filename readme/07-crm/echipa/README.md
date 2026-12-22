[Fitline](../../README.md) / [CRM pentru administrarea sălilor](../README.md)

# Adăugarea, modificarea și retragerea unui angajat

În sala selectată deschide **Echipă**, introdu adresa unui cont Fitline existent, alege rolul și verifică modulele bifate. Salvează și controlează lista actualizată. Pentru aceeași persoană în două locații repetă procedura în a doua sală.

Pentru rolul **Antrenor** alege un profil disponibil al sălii sau creează-l din numele contului. Setează opțional orele săptămânale. Revocarea accesului sau schimbarea profilului ori a rolului anulează ședințele personale viitoare ale antrenorului din acea sală. Vezi [Orarul antrenorilor](../../07-crm/antrenori/README.md).

Formularul salvează o singură asociere pe `gym_id` și `user_id`. Retrimiterea cu permisiuni noi actualizează asocierea dacă [Delegarea drepturilor și exemple de echipe](../../07-crm/drepturi/README.md) permite operația. La ștergere `{id}` reprezintă utilizatorul, iar căutarea este restrânsă la sala din adresă.

Retragerea accesului local nu șterge contul Fitline sau istoricul vânzărilor. Schimbarea se verifică la următoarea cerere protejată. Dacă utilizatorul mai poate accesa o sală, verifică dacă are altă atribuire sau un rol global în [Ierarhia și matricea rolurilor](../../07-crm/ierarhie/README.md).

În [spațiul de test](../super-admin-demo/README.md), o adresă nouă creează un coleg local. După atribuire îl poți selecta din meniu pentru a verifica drepturile.

## Rute

| Metodă | Cale | Acțiune |
| --- | --- | --- |
| `POST` | `/crm/gyms/{gym}/team` | `Crm\TeamController@save` |
| `DELETE` | `/crm/gyms/{gym}/team/{id}` | `Crm\TeamController@remove` |

## În proiect

- [app/Http/Controllers/Crm/TeamController.php](../../../app/Http/Controllers/Crm/TeamController.php)
- [app/Services/Crm/Access.php](../../../app/Services/Crm/Access.php)
- [resources/views/crm/team.blade.php](../../../resources/views/crm/team.blade.php)
- [resources/views/crm/rights.blade.php](../../../resources/views/crm/rights.blade.php)
- [tests/Feature/CrmAccessTest.php](../../../tests/Feature/CrmAccessTest.php)
