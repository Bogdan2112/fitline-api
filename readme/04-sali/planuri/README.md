[Fitline](../../README.md) / [Săli, abonamente și acces](../README.md)

# Planurile oferite de o sală

O ofertă din [Ofertele de abonament · membership_plans](../../03-date/membership_plans/README.md) definește un tip de acces pe care sala îl poate vinde. [Catalogul de abonamente și produse](../../07-crm/catalog/README.md) creează planuri și schimbă disponibilitatea lor. `MembershipPlanService` listează ofertele active ale sălii în ordinea duratei, numelui și ID-ului.

La detaliu, ambele ID-uri din adresă contează. Un plan al altei săli nu trebuie afișat sub sala selectată. Interfața prezintă prețul, moneda, durata, zilele de acces și limita zilnică. Durata e în zile, inclusiv când eticheta vizuală folosește luni.

Pentru a urmări o vânzare, pornește de la ID-ul planului, verifică [Casa, vânzările și reînnoirile](../../07-crm/casa/README.md), apoi identifică noul ID în [Abonamentele deținute de membru](../../04-sali/abonamente/README.md). Oprirea vânzării unui plan lasă înregistrările istorice în bază.

## Rute

| Metodă | Cale | Acțiune |
| --- | --- | --- |
| `GET` | `/api/v1/gyms/{gym}/membership-plans` | `MembershipPlanController@index` |
| `GET` | `/api/v1/gyms/{gym}/membership-plans/{membershipPlan}` | `MembershipPlanController@show` |

## În proiect

- [app/Http/Controllers/MembershipPlanController.php](../../../app/Http/Controllers/MembershipPlanController.php)
- [app/Services/MembershipPlanService.php](../../../app/Services/MembershipPlanService.php)
- [app/Policies/MembershipPlanPolicy.php](../../../app/Policies/MembershipPlanPolicy.php)
- [mobile/src/membershipPlanData.js](../../../mobile/src/membershipPlanData.js)
- [tests/Feature/MembershipApiTest.php](../../../tests/Feature/MembershipApiTest.php)
