[Fitline](../../README.md) / [Săli și abonamente](../README.md)

# Plata de test și activarea abonamentului demo

Simulatorul local nu contactează o bancă și nu încasează bani. Folosește doar cardurile fictive din [instrucțiunile mobile](../../../mobile/README.md). În backend este disponibil în `local` și `testing`, cu `TEST_PAYMENTS_ENABLED=true` și `TEST_PAYMENTS_GYM_ID` egal cu ID-ul sălii alese. În baza locală verificată Fitline Botanica are ID 3. În alte instalări verifică ID-ul înainte de configurare. După modificarea configurării rulează `php artisan config:clear --no-interaction`.

1. Pe pagina planului, `test_payment_available` controlează accesul la simulator. Serverul verifică sala, planul activ și asocierea dintre ele. Comanda `pending` copiază prețul și condițiile ofertei.
2. În ecranul 16, formularul transmite doar `test_card` cu `test_approved` sau `test_declined`. API-ul interzice câmpurile de card brut. Renunțarea folosește `outcome=cancelled`.
3. Serviciul blochează comanda titularului în tranzacție. La aprobare, `paid` creează un singur abonament demo cu valabilitate de la aprobare. Refuzul `failed` și anularea `cancelled` nu creează abonament. Repetarea aceluiași rezultat este idempotentă. Schimbarea rezultatului final este respinsă.
4. Din Profil → Istoric plăți, ecranul 50, membrul vede comenzile proprii și le poate relua pe cele în așteptare. O încercare nouă după refuz sau anulare pornește o altă comandă. După aprobare, detaliile abonamentului se deschid în 32.

[Comenzile](../../03-date/membership_orders/README.md) nu produc încasări în [registrul CRM](../../03-date/crm_sales/README.md). Abonamentul are `is_demo=true` și este exclus din numărătoarea contractelor active din statistici.

## Rute

| Metodă | Cale | Acțiune |
|---|---|---|
| `POST` | `/api/v1/gyms/{gym}/membership-plans/{membershipPlan}/orders` | `MembershipOrderController@store` |
| `GET` | `/api/v1/membership-orders` | `MembershipOrderController@index` |
| `GET` | `/api/v1/membership-orders/{order}` | `MembershipOrderController@show` |
| `POST` | `/api/v1/membership-orders/{order}/simulate` | `MembershipOrderController@simulate` |
| `POST` | `/api/v1/membership-orders/{order}/test-payment` | `MembershipOrderController@payTest` |

## În proiect

- [app/Http/Controllers/MembershipOrderController.php](../../../app/Http/Controllers/MembershipOrderController.php)
- [app/Services/MembershipOrderService.php](../../../app/Services/MembershipOrderService.php)
- [app/Http/Resources/MembershipOrderResource.php](../../../app/Http/Resources/MembershipOrderResource.php)
- [tests/Feature/MembershipOrderApiTest.php](../../../tests/Feature/MembershipOrderApiTest.php)
- [mobile/src/payments.jsx](../../../mobile/src/payments.jsx)
- [mobile/src/paymentData.js](../../../mobile/src/paymentData.js)
- [mobile/src/paymentData.test.js](../../../mobile/src/paymentData.test.js)
- [mobile/src/MembershipBackground.jsx](../../../mobile/src/MembershipBackground.jsx)
