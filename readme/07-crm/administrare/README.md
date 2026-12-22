[Fitline](../../README.md) / [CRM pentru administrarea sălilor](../README.md)

# Crearea, publicarea și setările sălii

Pagina `/crm` afișează locațiile permise, în ordinea numelui și ID-ului, câte 18. Super adminul vede și proprietarii. Un cont fără drept de creare și fără locații permise primește 403.

1. Proprietarul creează o sală pe numele său. Super adminul poate indica un `owner_id` care are rolul de proprietar. Fără selecție explicită se folosește contul care creează.
2. Se completează nume, oraș, adresă, fus orar și un interval de funcționare valid. Se creează cele șapte zile cu același program inițial. Pentru o sală nouă CRM cere fotografie la intrare.
3. În setări se pot completa telefonul, descrierea, zona, perechea latitudine–longitudine și [Programul de funcționare pe zile](../../04-sali/orar/README.md) pe zile. Fusul orar este ales la creare.
4. Proprietarul și super adminul controlează starea activă și cerința de fotografie. Verifică după salvare vizibilitatea în [Lista sălilor și fișa unei săli](../../04-sali/sali/README.md) și pe hartă. Pentru a comercializa oferte continuă cu [Catalogul de abonamente și produse](../../07-crm/catalog/README.md).

Dezactivarea afectează disponibilitatea sălii pentru membri și vânzările noi. Istoricul rămâne în bază.

În [spațiul de test](../super-admin-demo/README.md) sala creată rămâne în SQLite. Selectează proprietarul în formular, apoi verifică atribuirea pe cardul locației.

## Rute

| Metodă | Cale | Acțiune |
| --- | --- | --- |
| `GET` | `/crm` | `Crm\GymController@index` |
| `POST` | `/crm/gyms` | `Crm\GymController@store` |
| `PUT` | `/crm/gyms/{gym}` | `Crm\GymController@update` |

## În proiect

- [app/Http/Controllers/Crm/GymController.php](../../../app/Http/Controllers/Crm/GymController.php)
- [resources/views/crm/home.blade.php](../../../resources/views/crm/home.blade.php)
- [resources/views/crm/settings.blade.php](../../../resources/views/crm/settings.blade.php)
- [tests/Feature/CrmOperationsTest.php](../../../tests/Feature/CrmOperationsTest.php)
