[Fitline](../../README.md) / [CRM pentru administrarea sălilor](../README.md)

# Fotografia de identificare la prima intrare

Obligativitatea este o setare a sălii controlată de proprietar și super admin. În lipsa unei fotografii pentru acea sală, verificarea poate bloca intrarea din aplicație. La [Recepția și lista celor prezenți](../../07-crm/receptie/README.md) se încarcă un fișier sau se folosește camera, dacă browserul și permisiunile permit.

- Sunt acceptate imagini JPEG, PNG și WebP de cel mult 1 536 KB, cu lățimea și înălțimea între 80 și 4 096 de pixeli.
- Imaginea se criptează în [Identificarea membrilor · crm_photos](../../03-date/crm_photos/README.md). Citirea necesită dreptul `reception`, iar adresa conține ID-ul utilizatorului în sala selectată. Controlerul decriptează conținutul și determină tipul imaginii.
- Ștergerea folosește aceeași pereche de ID-uri și se înregistrează în [Jurnalul acțiunilor administrative](../../07-crm/audit/README.md). La următoarea intrare, dacă setarea rămâne activă, imaginea va fi solicitată din nou.

O imagine din sala A nu înlocuiește fotografia necesară la B. Nu publica aceste imagini prin galeria din [Galeria publică, imaginile private și resursele vizuale](../../09-operare/fisiere/README.md). Schimbarea neplanificată a `APP_KEY` poate face imaginile existente imposibil de citit. Înainte de lansare trebuie stabilite regulile operaționale de păstrare, ștergere și acces la copii.

## Rute

| Metodă | Cale | Acțiune |
| --- | --- | --- |
| `GET` | `/crm/gyms/{gym}/photos/{id}` | `Crm\ReceptionController@photo` |
| `DELETE` | `/crm/gyms/{gym}/photos/{id}` | `Crm\ReceptionController@forget` |

## În proiect

- [app/Http/Controllers/Crm/ReceptionController.php](../../../app/Http/Controllers/Crm/ReceptionController.php)
- [app/Services/GymVisitService.php](../../../app/Services/GymVisitService.php)
- [resources/views/crm/reception.blade.php](../../../resources/views/crm/reception.blade.php)
- [public/crm.js](../../../public/crm.js)
- [tests/Feature/CrmOperationsTest.php](../../../tests/Feature/CrmOperationsTest.php)
