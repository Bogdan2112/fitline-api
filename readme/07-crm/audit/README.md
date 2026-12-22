[Fitline](../../README.md) / [CRM pentru administrarea sălilor](../README.md)

# Jurnalul acțiunilor administrative

`Access::log` salvează actorul, sala dacă este cazul, denumirea acțiunii, detalii JSON și momentul UTC. Pagina `audit` selectează doar evenimentele sălii, adaugă numele operatorului prin `users` și afișează câte 25, cu ID-urile cele mai noi primele.

Pentru investigarea unei anulări caută „Contract anulat”, ID-ul din [Căutarea și anularea contractelor](../../07-crm/contracte/README.md) și motivul. Pentru o vânzare urmărește ID-ul din [Registrul încasărilor · crm_sales](../../03-date/crm_sales/README.md). Modificările echipei, setărilor, articolelor, fotografiilor și operațiile de la recepție au evenimente specifice.

Schimbarea rolului global de proprietar este înregistrată cu `gym_id` nul și nu apare în pagina unei locații. Nici o citire obișnuită a unei pagini sau o intrare directă prin API nu trebuie presupusă ca fiind jurnalizată aici. Jurnalul reflectă apelurile explicite ale aplicației. Pentru erori tehnice vezi [Diagnostic după simptom](../../09-operare/diagnostic/README.md).

La [schimbarea contului demo](../schimbare-cont/README.md), evenimentul `Schimbare cont demo` identifică utilizatorul anterior prin `actor_id` și contul ales prin `details.target`.

Evenimentul `Deschidere Super admin demo` reține actorul inițial în baza principală. Operațiile ulterioare din [spațiul de test](../super-admin-demo/README.md) se înregistrează în SQLite cu identitatea de test selectată.

## În proiect

- [app/Services/Crm/Access.php](../../../app/Services/Crm/Access.php)
- [app/Services/Crm/Dashboard.php](../../../app/Services/Crm/Dashboard.php)
- [resources/views/crm/audit.blade.php](../../../resources/views/crm/audit.blade.php)
- [app/Http/Controllers/Crm/TeamController.php](../../../app/Http/Controllers/Crm/TeamController.php)
