[Fitline](../../README.md) / [CRM pentru administrarea sălilor](../README.md)

# Catalogul de abonamente și produse

Managerul autorizat deschide **Abonamente și produse**, alege `plan` sau `product` și introduce numele și prețul. Numele acceptă cel mult 120 de caractere. Prețul este pozitiv, cu până la șapte cifre înaintea separatorului și cel mult două după el. `65,50` sau `65.50` se salvează ca 6 550 de bani.

| Câmp suplimentar pentru plan | Regulă la creare în CRM |
|---|---|
| `duration_days` | 1–3 650 de zile |
| `allowed_days` | Între una și șapte zile ISO distincte, 1–7 |
| `access_ends_at` | Opțional, ora maximă zilnică în format `H:i` |
| `category` | `full_access`, `part_time` sau `weekend` |
| `description` | Opțional, cel mult 1 500 de caractere |

Condițiile reale sunt date de zile, oră și [Programul de funcționare pe zile](../../04-sali/orar/README.md). Verifică explicit zilele la un plan de weekend. Planurile noi sunt active și în MDL. [Explore, filtrele de preț și harta](../../04-sali/explore/README.md) acceptă și categoria `student` la filtrare, deși formularul curent de creare nu o acceptă.

Comutatorul de stare actualizează articolul din sala curentă. Pentru a schimba oferta păstrând istoricul se poate dezactiva articolul vechi și crea altul. Nu există aici editare de stoc sau decontare. Vezi [Ofertele de abonament · membership_plans](../../03-date/membership_plans/README.md), [Produse la casă · crm_products](../../03-date/crm_products/README.md) și [Casa, vânzările și reînnoirile](../../07-crm/casa/README.md).

## Rute

| Metodă | Cale | Acțiune |
| --- | --- | --- |
| `POST` | `/crm/gyms/{gym}/catalog` | `Crm\CatalogController@store` |
| `PATCH` | `/crm/gyms/{gym}/catalog/{kind}/{id}` | `Crm\CatalogController@toggle` |

## În proiect

- [app/Http/Controllers/Crm/CatalogController.php](../../../app/Http/Controllers/Crm/CatalogController.php)
- [resources/views/crm/catalog.blade.php](../../../resources/views/crm/catalog.blade.php)
- [tests/Feature/CrmOperationsTest.php](../../../tests/Feature/CrmOperationsTest.php)
