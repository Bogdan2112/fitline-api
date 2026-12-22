[Fitline](../../README.md) / [CRM pentru administrarea sălilor](../README.md)

# Casa, vânzările și reînnoirile

La **Casă** se văd planurile active în MDL, produsele active și ultimele zece vânzări ale operatorului din sală. Pentru toate vânzările din perioadă deschide [Cum se calculează statisticile sălii](../../07-crm/statistici/README.md).

1. Operatorul alege articolul și metoda `cash` sau `card`. Pentru plan introduce e-mailul unui cont existent. Pentru produs nu e necesar un cont de cumpărător.
2. Formularul trimite `kind`, `id`, `payment`, `receipt` de tip UUID și după caz `email`. Serverul verifică sala activă și respinge reutilizarea identificatorului în aceeași sală.
3. `Checkout::record` citește articolul activ sub blocare și ia prețul din bază. La plan blochează și contul cumpărătorului.
4. Dacă există un contract neanulat, fără marcaj demo, pentru același plan cu sfârșit viitor, începutul nou este cel mai târziu sfârșit găsit. Altfel contractul începe acum. Se adaugă zile calendaristice în fusul sălii și se salvează sfârșitul în UTC.
5. Se copiază condițiile în [Contractele membrilor · memberships](../../03-date/memberships/README.md), se înregistrează [Registrul încasărilor · crm_sales](../../03-date/crm_sales/README.md) și evenimentul din [Jurnalul acțiunilor administrative](../../07-crm/audit/README.md). Fluxul HTTP este în tranzacția din [Izolarea datelor între săli](../../07-crm/izolare/README.md).

**Exemplu** · Un contract valabil până pe 20 decembrie la ora 16 este reînnoit pe 15 decembrie cu același plan. Încasarea apare pe 15, iar noul contract începe pe 20 la ora 16. Pentru alt plan, regula de prelungire nu se aplică între planuri.

Metoda card consemnează modalitatea de plată. Nu există aici integrare cu terminalul, autorizarea bancară sau emiterea bonului fiscal. UUID-ul este identificatorul tehnic folosit pentru a evita dublarea formularului.

În [spațiul de test](../super-admin-demo/README.md), vânzarea unui abonament către o adresă nouă creează clientul în aceeași tranzacție. La eșec, și crearea contului este anulată.

## Rute

| Metodă | Cale | Acțiune |
| --- | --- | --- |
| `POST` | `/crm/gyms/{gym}/sales` | `Crm\DeskController@sell` |

## În proiect

- [app/Http/Controllers/Crm/DeskController.php](../../../app/Http/Controllers/Crm/DeskController.php)
- [app/Services/Crm/Checkout.php](../../../app/Services/Crm/Checkout.php)
- [resources/views/crm/desk.blade.php](../../../resources/views/crm/desk.blade.php)
- [resources/views/crm/sales.blade.php](../../../resources/views/crm/sales.blade.php)
- [tests/Feature/CrmOperationsTest.php](../../../tests/Feature/CrmOperationsTest.php)
