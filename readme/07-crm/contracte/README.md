[Fitline](../../README.md) / [CRM pentru administrarea sălilor](../README.md)

# Căutarea și anularea contractelor

Lista pornește de la abonamentele legate prin plan de sala selectată. Se poate căuta prin `q` în numele și e-mailul membrului. Se afișează câte 20 de contracte cu ID-urile mai mari primele. Starea este calculată la afișare prin `statusAt`.

Anularea folosește ID-ul abonamentului și un motiv obligatoriu de cel mult 300 de caractere. Controlerul selectează sub blocare numai un contract al sălii, care nu a fost anulat și nu a expirat. Se marchează anularea, iar motivul intră în [Jurnalul acțiunilor administrative](../../07-crm/audit/README.md).

**Efecte de verificat** · Pentru un contract început, controlerul cere ieșirea membrului din sală. Pentru unul viitor evită această ieșire. Operația nu stornează încasarea, nu recalculează automat data unei reînnoiri și nu șterge rezervările existente. Verifică separat [Intrare, ieșire și grad de ocupare](../../04-sali/vizite/README.md), [Crearea, listarea și anularea unei rezervări](../../05-clase/rezervari/README.md) și [Cum se calculează statisticile sălii](../../07-crm/statistici/README.md) dacă se schimbă politica comercială.

## Rute

| Metodă | Cale | Acțiune |
| --- | --- | --- |
| `POST` | `/crm/gyms/{gym}/contracts/{id}/cancel` | `Crm\DeskController@cancel` |

## În proiect

- [app/Services/Crm/Dashboard.php](../../../app/Services/Crm/Dashboard.php)
- [app/Http/Controllers/Crm/DeskController.php](../../../app/Http/Controllers/Crm/DeskController.php)
- [resources/views/crm/contracts.blade.php](../../../resources/views/crm/contracts.blade.php)
- [tests/Feature/CrmOperationsTest.php](../../../tests/Feature/CrmOperationsTest.php)
