[Fitline](../../README.md) / [CRM pentru administrarea sălilor](../README.md)

# Izolarea datelor între săli

Baza este comună. Izolarea CRM se aplică la fiecare cerere și interogare. `Access::gyms` construiește lista permisă. `Access::forGym` rezolvă în ordine super admin, proprietar valid al sălii, apoi asocierea explicită în `crm_staff`.

| Cerere | Rezultat așteptat |
|---|---|
| Vizitator fără sesiune pe o rută CRM protejată | Redirecționare la autentificare |
| Proprietar A deschide sala lui B fără altă atribuire | 404 |
| Angajat cu acces la sală, fără dreptul paginii | 403 |
| Operator autorizat, dar obiect din altă sală | Selecția este limitată prin `gym_id` sau relația planului. Obiectul străin nu poate fi operat în sala selectată. |

Un proprietar poate avea o atribuire distinctă ca angajat în altă sală. Acolo primește numai drepturile atribuirii locale. Suspendarea rolului global nu șterge acele atribuiri. Accesul API al unui membru la catalogul sălilor active are alte [Autorizare în API și separarea datelor](../../02-backend/politici/README.md).

`CrmAccess` ia permisiunea din ruta de scriere sau parametrul `page`. Pentru operații de modificare execută fluxul în tranzacție și reîncarcă sala sub blocare când ruta o conține. Ridică din nou excepțiile atașate răspunsurilor pentru a permite revenirea tranzacției. Pe răspunsurile protejate adaugă `private, no-store`, `DENY` și `nosniff`.

**Test pentru un modul nou** · Pregătește două săli, un cont doar în prima și un obiect al celei de-a doua. Verifică separat accesul prin adresa celei de-a doua săli și folosirea ID-ului străin în adresa primei. Verifică și că baza a rămas nemodificată.

[Super admin demo](../super-admin-demo/README.md) rulează operațiile în SQLite. Middleware-ul `CrmSandbox` selectează conexiunea înainte de rezolvarea sălii din rută, inclusiv când un ID există în ambele baze.

## În proiect

- [app/Http/Middleware/CrmAccess.php](../../../app/Http/Middleware/CrmAccess.php)
- [app/Services/Crm/Access.php](../../../app/Services/Crm/Access.php)
- [app/Services/Crm/Dashboard.php](../../../app/Services/Crm/Dashboard.php)
- [tests/Feature/CrmAccessTest.php](../../../tests/Feature/CrmAccessTest.php)
- [tests/Feature/CrmOperationsTest.php](../../../tests/Feature/CrmOperationsTest.php)
