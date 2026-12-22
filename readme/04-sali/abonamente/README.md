[Fitline](../../README.md) / [Săli, abonamente și acces](../README.md)

# Abonamentele deținute de membru

Lista se obține pentru utilizatorul autentificat. Politica de detaliu verifică proprietarul. Un membru nu poate folosi acest endpoint pentru a căuta contractele altui cont. Pentru administrarea la nivel de sală vezi [Căutarea și anularea contractelor](../../07-crm/contracte/README.md).

Un abonament reține condițiile de la cumpărare. `MembershipResource` prezintă și relația cu planul și sala când sunt încărcate. Starea se recalculează în raport cu momentul curent.

| Stare | Semnificație |
|---|---|
| `scheduled` | Începutul se află în viitor. Este posibil la reînnoire. |
| `active` | Perioada a început și este în curs. Verifică și [Regula comună de acces la sală și la clasă](../../04-sali/eligibilitate/README.md). |
| `expired` | S-a atins sfârșitul perioadei. |
| `cancelled` | Anularea a intrat în vigoare. |

[Plata de test](../../04-sali/plati-test/README.md) din Expo creează la aprobare un contract cu `is_demo=true`. Vânzarea prin [casă](../../07-crm/casa/README.md) creează un contract cu `is_demo=false` și o încasare. Reînnoirea la casă este o vânzare nouă, fără debitare periodică automată.

## Rute

| Metodă | Cale | Acțiune |
| --- | --- | --- |
| `GET` | `/api/v1/memberships` | `MembershipController@index` |
| `GET` | `/api/v1/memberships/{membership}` | `MembershipController@show` |

## În proiect

- [app/Services/MembershipService.php](../../../app/Services/MembershipService.php)
- [app/Http/Controllers/MembershipController.php](../../../app/Http/Controllers/MembershipController.php)
- [app/Http/Resources/MembershipResource.php](../../../app/Http/Resources/MembershipResource.php)
- [app/Models/Membership.php](../../../app/Models/Membership.php)
- [mobile/src/membershipDisplay.js](../../../mobile/src/membershipDisplay.js)
- [tests/Feature/MembershipApiTest.php](../../../tests/Feature/MembershipApiTest.php)
