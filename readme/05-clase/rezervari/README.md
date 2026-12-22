[Fitline](../../README.md) / [Clase și rezervări](../README.md)

# Crearea, listarea și anularea unei rezervări

**Exemplu de creare** · Pe ruta de sub sala și ședința alese, membrul transmite propriul ID de contract.

```json
{"membership_id": 42}
```

1. Controlerul verifică accesul și legătura dintre sală și ședință. Serviciul lucrează în tranzacție cu ședința blocată pentru scriere.
2. Ședința trebuie să fie viitoare și neanulată. Abonamentul trebuie să aparțină contului, să corespundă sălii și să permită întreaga durată prin [Regula comună de acces la sală și la clasă](../../04-sali/eligibilitate/README.md).
3. Se verifică duplicatul pentru același utilizator și limita de locuri. Se salvează [Locuri rezervate · bookings](../../03-date/bookings/README.md). La un conflict reîncarcă ședința înainte să afișezi din nou locurile.
4. Lista aparține utilizatorului, cu rezervările create recent primele. `active=1` filtrează prin `ends_at > acum`, deci poate include o clasă în desfășurare.
5. Titularul poate anula înainte de început, folosind ID-ul rezervării. La succes răspunsul este 204. Aplicația reîncarcă lista și disponibilitatea.

Rezervarea clasei și intrarea în clădire sunt operații distincte. Pentru prezență vezi [Intrare, ieșire și grad de ocupare](../../04-sali/vizite/README.md). O rezervare care se suprapune cu o ședință personală este respinsă. Vezi [Orarul antrenorilor](../../07-crm/antrenori/README.md).

## Rute

| Metodă | Cale | Acțiune |
| --- | --- | --- |
| `GET` | `/api/v1/bookings` | `BookingController@index` |
| `DELETE` | `/api/v1/bookings/{booking}` | `BookingController@destroy` |
| `POST` | `/api/v1/gyms/{gym}/training-sessions/{trainingSession}/bookings` | `BookingController@store` |

## În proiect

- [app/Http/Controllers/BookingController.php](../../../app/Http/Controllers/BookingController.php)
- [app/Services/BookingService.php](../../../app/Services/BookingService.php)
- [app/Policies/BookingPolicy.php](../../../app/Policies/BookingPolicy.php)
- [mobile/src/bookingEligibility.js](../../../mobile/src/bookingEligibility.js)
- [tests/Feature/BookingApiTest.php](../../../tests/Feature/BookingApiTest.php)
