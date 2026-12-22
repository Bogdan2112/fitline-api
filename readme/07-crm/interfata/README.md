[Fitline](../../README.md) / [CRM pentru administrarea sălilor](../README.md)

# Navigarea web și structura interfeței Blade

`routes/web.php` include rutele CRM. După alegerea sălii `GymController::show` intersectează paginile din `Access::PAGES` cu permisiunile curente. Fără parametrul `page` se face redirecționare spre prima pagină permisă în ordinea de mai jos.

| Pagină în adresă | Capitol | Date principale |
|---|---|---|
| `stats` | [Cum se calculează statisticile sălii](../../07-crm/statistici/README.md) | Vânzări, membri, vizite |
| `reception` | [Recepția și lista celor prezenți](../../07-crm/receptie/README.md) | Prezență și identificare |
| `desk` | [Casa, vânzările și reînnoirile](../../07-crm/casa/README.md) | Oferte și vânzări proprii |
| `contracts` | [Căutarea și anularea contractelor](../../07-crm/contracte/README.md) | Abonamentele sălii |
| `catalog` | [Catalogul de abonamente și produse](../../07-crm/catalog/README.md) | Planuri și produse |
| `schedule` | [Orarul antrenorilor](../../07-crm/antrenori/README.md) | Clase, ședințe personale, orar de lucru |
| `team` | [Adăugarea, modificarea și retragerea unui angajat](../../07-crm/echipa/README.md) | Roluri și module |
| `settings` | [Crearea, publicarea și setările sălii](../../07-crm/administrare/README.md) | Prezentare și orar |
| `audit` | [Jurnalul acțiunilor administrative](../../07-crm/audit/README.md) | Operații administrative |

`Dashboard::page` construiește datele pentru modulul solicitat. `layout.blade.php` și `gym.blade.php` alcătuiesc structura comună. Formularele folosesc sesiunea Laravel și CSRF. `public/crm.css` și `public/crm.js` se servesc direct. Pentru o schimbare vizuală verifică pagina și pe un cont cu un singur modul, atât pe telefon cât și pe desktop. Vezi [Deciziile de design pentru CRM](../../10-plan/design/README.md).

Profilul din stânga jos deschide [selectorul de conturi demo](../schimbare-cont/README.md) atunci când este activat local. Pe mobil se află sus în dreapta. În celelalte medii profilul păstrează butonul obișnuit de deconectare.

În selector, [Super admin demo](../super-admin-demo/README.md) deschide pagina **Săli** și permite salvarea. Banda albastră indică spațiul de test și oferă revenirea la profilul inițial.

## Rute

| Metodă | Cale | Acțiune |
| --- | --- | --- |
| `GET` | `/crm/gyms/{gym}/{page?}` | `Crm\GymController@show` |

## În proiect

- [routes/web.php](../../../routes/web.php)
- [routes/crm.php](../../../routes/crm.php)
- [app/Http/Controllers/Crm/GymController.php](../../../app/Http/Controllers/Crm/GymController.php)
- [app/Services/Crm/Dashboard.php](../../../app/Services/Crm/Dashboard.php)
- [resources/views/crm/layout.blade.php](../../../resources/views/crm/layout.blade.php)
- [resources/views/crm/gym.blade.php](../../../resources/views/crm/gym.blade.php)
- [resources/views/crm/pagination.blade.php](../../../resources/views/crm/pagination.blade.php)
- [public/crm.css](../../../public/crm.css)
- [public/crm.js](../../../public/crm.js)
