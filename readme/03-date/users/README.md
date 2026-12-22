[Fitline](../../README.md) / [Baza de date și relațiile](../README.md)

# Conturi · users

Același ID poate fi membru, proprietar și angajat în locații diferite. E-mailul este unic. Parola este transformată prin cast, iar parola și tokenul de memorare sunt ascunse la serializarea modelului.

## Coloane

`id` · `name` · `email` · `password` · `email_verified_at` · `remember_token` · `created_at` · `updated_at`

Accesul Eloquent se face prin `User`. Metodele declarate pe model includ `casts()`, `weeks()`, `ownedGyms()`, `memberships()`, `bookings()`.

## Fluxuri care folosesc tabelul

[Autentificarea membrului și tokenurile Sanctum](../../02-backend/autentificare/README.md) · [Ierarhia și matricea rolurilor](../../07-crm/ierarhie/README.md) · [Schema relațională și proprietatea datelor](../../03-date/schema/README.md)

## În proiect

- [app/Models/User.php](../../../app/Models/User.php)
- [database/factories/UserFactory.php](../../../database/factories/UserFactory.php)
- [database/migrations/0001_01_01_000000_create_users_table.php](../../../database/migrations/0001_01_01_000000_create_users_table.php)
