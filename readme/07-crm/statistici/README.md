[Fitline](../../README.md) / [CRM pentru administrarea sălilor](../README.md)

# Cum se calculează statisticile sălii

Adresa `/crm/gyms/{gym}/stats?days=30` selectează perioada. `days` acceptă 1, 7 sau 30. O valoare neacceptată revine la 7. Intervalul pornește la începutul primei zile în fusul sălii și se termină acum. Pentru șapte zile se includ azi și cele șase zile precedente.

| Indicator | Sursă și calcul | Depinde de perioadă |
|---|---|---|
| Încasări brute | Suma `crm_sales.amount` după `sold_at`, afișată în MDL | Da |
| Vânzări | Numărul înregistrărilor de vânzare | Da |
| Card și numerar | Card este suma cu `payment=card`. Numerar este diferența față de total. | Da |
| Intrări | Numărul vizitelor începute în interval, inclusiv reveniri ale aceluiași membru | Da |
| Acum în sală | Vizitele prezente la momentul curent | Nu |
| Membri activi | Utilizatori distincți cu contract început, neexpirat, neanulat și `is_demo=false` | Nu |
| Contracte care expiră | Contracte active în aceleași condiții, cu final în următoarele șapte zile | Nu |

Graficul curent folosește coloane zilnice, cu limitele fiecărei zile convertite în UTC. Istoricul de jos afișează 12 vânzări pe pagină, cu operatorul, păstrând filtrul. O pagină din istoric reprezintă doar o parte a totalului.

## Frecvență și rapoarte

Fila `section=visits` grupează fiecare intrare după ziua ISO și ora locală din `checked_in_at`. Intensitatea culorii este raportată la celula cu cele mai multe intrări. Cele trei ore de vârf folosesc totalul fiecărei ore pe toate zilele. Sunt numărate intrările, inclusiv revenirile, fără a estima durata de ocupare. Doar conturile cu `reception` văd și ultimele opt vizite cu numele membrilor.

Fila `revenue` adaugă venitul mediu, calculat ca total brut împărțit la numărul de vânzări. Fila `plans` grupează contractele active, fără demo, după numele planului salvat la cumpărare. Acest ultim raport privește momentul curent.

Vezi [tabelul de frecvență](../../../resources/views/crm/frequency.blade.php).

**Exemplu** · Două planuri active diferite ale aceleiași persoane pot însemna două vânzări, un singur membru și două contracte aproape de expirare. Anularea ulterioară lasă încasarea brută în raport. [Contul demonstrativ CRM și datele din dashboard](../../09-operare/demo/README.md) explică de ce datele demonstrative create prin casă pot fi numărate.

Pentru verificare compară întâi sala și ora locală, apoi [Registrul încasărilor · crm_sales](../../03-date/crm_sales/README.md), [Contractele membrilor · memberships](../../03-date/memberships/README.md) și [Prezența în sală · gym_visits](../../03-date/gym_visits/README.md). Preferințele pentru o versiune viitoare sunt în [Deciziile de design pentru CRM](../../10-plan/design/README.md).

## În proiect

- [app/Services/Crm/Dashboard.php](../../../app/Services/Crm/Dashboard.php)
- [resources/views/crm/stats.blade.php](../../../resources/views/crm/stats.blade.php)
- [resources/views/crm/sales.blade.php](../../../resources/views/crm/sales.blade.php)
- [tests/Feature/CrmOperationsTest.php](../../../tests/Feature/CrmOperationsTest.php)
- [tests/Feature/CrmDemoSeederTest.php](../../../tests/Feature/CrmDemoSeederTest.php)
