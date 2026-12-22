[Fitline](../../README.md) / [Baza de date și relațiile](../README.md)

# Produse la casă · crm_products

Prețul se păstrează în bani MDL. Catalogul înregistrează produsul și starea de vânzare. Nu stochează stoc sau mișcări de depozit.

## Coloane

`id` · `gym_id` · `name` · `price_amount` · `is_active`

Codul CRM folosește Query Builder pentru acest tabel. Verifică explicit filtrul de sală în operațiile de citire și scriere.

## Fluxuri care folosesc tabelul

[Catalogul de abonamente și produse](../../07-crm/catalog/README.md) · [Casa, vânzările și reînnoirile](../../07-crm/casa/README.md) · [Schema relațională și proprietatea datelor](../../03-date/schema/README.md)

## În proiect

- [app/Http/Controllers/Crm/CatalogController.php](../../../app/Http/Controllers/Crm/CatalogController.php)
- [app/Services/Crm/Checkout.php](../../../app/Services/Crm/Checkout.php)
- [database/migrations/2026_12_14_185652_add_crm_operations.php](../../../database/migrations/2026_12_14_185652_add_crm_operations.php)
