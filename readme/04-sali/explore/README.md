[Fitline](../../README.md) / [Săli, abonamente și acces](../README.md)

# Explore, filtrele de preț și harta

`ExploreController` separă catalogul de săli, catalogul de oferte, valorile pentru filtre și coordonatele hărții. `ExploreService` construiește interogările pe baza lui `ExploreRequest`. Opțiunile ajută interfața să compună filtrele. Locațiile cer coordonate și întorc o listă fără paginare pentru modul ales, `gyms` sau `plans`.

| Parametru | Interpretare |
|---|---|
| `q` | Până la 100 de caractere. Căutarea acoperă nume, oraș, zonă, adresă și ofertele active după interogare. |
| `areas[]`, `gym_ids[]`, `facilities[]` | Cel mult 20 de valori distincte pe listă. Facilitățile se verifică individual în JSON, toate cele cerute trebuie să existe. |
| `categories[]`, `duration_days` | `full_access`, `part_time`, `weekend`, `student`. Filtrul de durată acceptă 30, 90, 180 sau 360 de zile. |
| `min_price`, `max_price`, `currency` | Suma normalizată pentru 30 de zile. Implicit MDL, se acceptă și EUR, RON, USD. Nu se face conversie valutară. |
| `access[]` | Variante alternative. Dimineața 06–12, ziua 12–17, seara 17–22, permanent 00–23:59 în toate cele șapte zile. Se verifică acoperirea intervalului prin program și condițiile planului. |
| `group_classes` | Pentru filtrul activ se caută o ședință neanulată care nu s-a terminat sau o regulă activă. |
| `sort` | `name`, `price_asc` sau `price_desc`. |

**Exemplu** · `GET /api/v1/explore/plans?currency=MDL&duration_days=90&max_price=500&sort=price_asc`. Un plan de 1 200 MDL pe 90 de zile intră în buget deoarece `120000 × 30 / 90 / 100 = 400` MDL. La [Casa, vânzările și reînnoirile](../../07-crm/casa/README.md) se încasează costul integral. Un plan de 45 de zile se poate crea din CRM, însă 45 nu este o durată selectabilă în acest filtru.

Când un rezultat lipsește de pe hartă, verifică separat coordonatele, filtrele aplicate și furnizorul de [Hărțile web, Android și iOS](../../08-mobile/harti/README.md).

## Rute

| Metodă | Cale | Acțiune |
| --- | --- | --- |
| `GET` | `/api/v1/explore/gyms` | `ExploreController@gyms` |
| `GET` | `/api/v1/explore/locations/{mode}` | `ExploreController@locations` |
| `GET` | `/api/v1/explore/options` | `ExploreController@options` |
| `GET` | `/api/v1/explore/plans` | `ExploreController@plans` |

## În proiect

- [app/Http/Controllers/ExploreController.php](../../../app/Http/Controllers/ExploreController.php)
- [app/Http/Requests/ExploreRequest.php](../../../app/Http/Requests/ExploreRequest.php)
- [app/Services/ExploreService.php](../../../app/Services/ExploreService.php)
- [mobile/src/exploreData.js](../../../mobile/src/exploreData.js)
- [tests/Feature/ExploreApiTest.php](../../../tests/Feature/ExploreApiTest.php)
