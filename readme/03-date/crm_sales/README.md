[Fitline](../../README.md) / [Baza de date și relațiile](../README.md)

# Registrul încasărilor · crm_sales

Perechea gym_id și receipt este unică. Un contract poate avea o singură vânzare asociată. Checkout scrie fie contractul, fie produsul. Denumirea și suma rămân pe document.

## Coloane

`id` · `gym_id` · `cashier_id` · `membership_id` · `product_id` · `item` · `amount` · `payment` · `receipt` · `sold_at`

Codul CRM folosește Query Builder pentru acest tabel. Verifică explicit filtrul de sală în operațiile de citire și scriere.

## Fluxuri care folosesc tabelul

[Casa, vânzările și reînnoirile](../../07-crm/casa/README.md) · [Cum se calculează statisticile sălii](../../07-crm/statistici/README.md) · [Schema relațională și proprietatea datelor](../../03-date/schema/README.md)

## În proiect

- [app/Services/Crm/Checkout.php](../../../app/Services/Crm/Checkout.php)
- [app/Services/Crm/Dashboard.php](../../../app/Services/Crm/Dashboard.php)
- [database/migrations/2026_12_14_185652_add_crm_operations.php](../../../database/migrations/2026_12_14_185652_add_crm_operations.php)
