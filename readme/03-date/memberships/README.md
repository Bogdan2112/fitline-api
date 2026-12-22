[Fitline](../../README.md) / [Baza de date și relațiile](../README.md)

# Contractele membrilor · memberships

Relațiile cu membrul și planul sunt obligatorii și restricționează ștergerile. Starea se calculează la momentul cerut. Pentru ID-ul sălii urmărește membershipPlan.gym_id.

## Coloane

`id` · `user_id` · `membership_plan_id` · `plan_name` · `price_amount` · `currency` · `duration_days` · `allowed_days` · `access_ends_at` · `starts_at` · `ends_at` · `cancelled_at` · `is_demo` · `created_at` · `updated_at`

Accesul Eloquent se face prin `Membership`. Metodele declarate pe model includ `casts()`, `user()`, `membershipPlan()`, `statusAt()`.

## Fluxuri care folosesc tabelul

[Abonamentele deținute de membru](../../04-sali/abonamente/README.md) · [Căutarea și anularea contractelor](../../07-crm/contracte/README.md) · [Schema relațională și proprietatea datelor](../../03-date/schema/README.md)

## În proiect

- [app/Models/Membership.php](../../../app/Models/Membership.php)
- [database/factories/MembershipFactory.php](../../../database/factories/MembershipFactory.php)
- [database/migrations/2026_11_12_133242_create_memberships_table.php](../../../database/migrations/2026_11_12_133242_create_memberships_table.php)
