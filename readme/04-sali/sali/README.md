[Fitline](../../README.md) / [Săli, abonamente și acces](../README.md)

# Lista sălilor și fișa unei săli

Lista servește navigarea simplă în catalog. Pentru căutarea combinată după facilități, planuri și preț, vezi [Explore, filtrele de preț și harta](../../04-sali/explore/README.md).

1. Cererea autentificată ajunge la `GymController`. `ListGymsRequest` verifică filtrul facultativ `city` și paginarea.
2. `GymService` restrânge selecția la săli active. Ordinea după nume și apoi ID stabilizează paginile când două săli au același nume.
3. La detaliu se verifică accesul la sală. `GymDetailResource` combină informațiile de contact, descrierea, facilitățile, imaginile în ordinea `sort_order`, apoi ID, programul și regulile active de clasă.
4. Pentru locuri disponibile într-o anumită zi se citesc [Calendarul zilnic, săptămânal și locurile](../../05-clase/sedinte/README.md). Pentru oamenii aflați acum în clădire se citește [Intrare, ieșire și grad de ocupare](../../04-sali/vizite/README.md).

**Verificare** · Compară `GET /api/v1/gyms?city=Balti&per_page=5` cu detaliul unui ID primit. Dacă sala lipsește, verifică denumirea orașului din bază, starea din [Crearea, publicarea și setările sălii](../../07-crm/administrare/README.md) și filtrele folosite pe mobil.

## Rute

| Metodă | Cale | Acțiune |
| --- | --- | --- |
| `GET` | `/api/v1/gyms` | `GymController@index` |
| `GET` | `/api/v1/gyms/{gym}` | `GymController@show` |

## În proiect

- [app/Http/Controllers/GymController.php](../../../app/Http/Controllers/GymController.php)
- [app/Services/GymService.php](../../../app/Services/GymService.php)
- [app/Http/Resources/GymDetailResource.php](../../../app/Http/Resources/GymDetailResource.php)
- [tests/Feature/GymApiTest.php](../../../tests/Feature/GymApiTest.php)
