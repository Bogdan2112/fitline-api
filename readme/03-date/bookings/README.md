[Fitline](../../README.md) / [Baza de date și relațiile](../README.md)

# Locuri rezervate · bookings

Unicitate pe ședință și membru. Abonamentul se verifică la creare, dar ID-ul lui nu este păstrat pe rezervare. Anularea elimină rândul.

## Coloane

`id` · `user_id` · `training_session_id` · `created_at` · `updated_at`

Accesul Eloquent se face prin `Booking`. Metodele declarate pe model includ `user()`, `trainingSession()`.

## Fluxuri care folosesc tabelul

[Crearea, listarea și anularea unei rezervări](../../05-clase/rezervari/README.md) · [Regula comună de acces la sală și la clasă](../../04-sali/eligibilitate/README.md) · [Schema relațională și proprietatea datelor](../../03-date/schema/README.md)

## În proiect

- [app/Models/Booking.php](../../../app/Models/Booking.php)
- [database/factories/BookingFactory.php](../../../database/factories/BookingFactory.php)
- [database/migrations/2026_11_25_083951_create_bookings_table.php](../../../database/migrations/2026_11_25_083951_create_bookings_table.php)
