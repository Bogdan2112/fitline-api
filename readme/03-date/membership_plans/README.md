[Fitline](../../README.md) / [Baza de date și relațiile](../README.md)

# Ofertele de abonament · membership_plans

Un plan poate avea mai multe contracte. Zilele permise sunt o listă JSON de întregi. Dezactivarea oprește vânzările noi. Contractele au propria copie a condițiilor.

## Coloane

`id` · `gym_id` · `name` · `description` · `image_path` · `price_amount` · `currency` · `duration_days` · `allowed_days` · `access_ends_at` · `is_active` · `category` · `created_at` · `updated_at`

Accesul Eloquent se face prin `MembershipPlan`. Metodele declarate pe model includ `casts()`, `gym()`, `memberships()`, `active()`.

## Fluxuri care folosesc tabelul

[Planurile oferite de o sală](../../04-sali/planuri/README.md) · [Catalogul de abonamente și produse](../../07-crm/catalog/README.md) · [Schema relațională și proprietatea datelor](../../03-date/schema/README.md)

## În proiect

- [app/Models/MembershipPlan.php](../../../app/Models/MembershipPlan.php)
- [database/factories/MembershipPlanFactory.php](../../../database/factories/MembershipPlanFactory.php)
- [database/migrations/2026_11_12_133241_create_membership_plans_table.php](../../../database/migrations/2026_11_12_133241_create_membership_plans_table.php)
- [database/migrations/2026_12_07_110857_add_exploration_fields_to_gyms_and_membership_plans.php](../../../database/migrations/2026_12_07_110857_add_exploration_fields_to_gyms_and_membership_plans.php)
