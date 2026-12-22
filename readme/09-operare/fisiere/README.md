[Fitline](../../README.md) / [Operare, teste și diagnostic](../README.md)

# Galeria publică, imaginile private și resursele vizuale

| Tip | Unde se află | Cine îl citește |
|---|---|---|
| Fotografie de prezentare | Cale în [Galeria sălii · gym_photos](../../03-date/gym_photos/README.md), conținut pe discul `public` | `GymPhotoResource` generează URL-ul galeriei pentru aplicație |
| Fotografie de identificare | Conținut criptat în [Identificarea membrilor · crm_photos](../../03-date/crm_photos/README.md) | Controlerul de [Fotografia de identificare la prima intrare](../../07-crm/fotografii/README.md) după autorizare |
| Stiluri și comportament CRM | `public/crm.css`, `public/crm.js` | Browserul, din șablonul Blade |
| Prototipuri și imagini Expo | `mobile/src/design/` și `mobile/assets/` | Interfața membrului, inclusiv [Inventarul celor 59 de ecrane Expo](../../08-mobile/navigare/README.md) |

Pe discul local, `storage/app/public` devine accesibil prin `public/storage`. Verifică legătura înainte de a folosi `php artisan storage:link --no-interaction`. Dacă poza se deschide pe calculator dar nu pe telefon, verifică adresa generată din `APP_URL`. Pentru fișiere lipsă verifică existența fizică, calea din tabel și permisiunile.

O copie de siguranță completă trebuie să țină cont de baza de date, fișierele galeriei și cheia de criptare păstrată securizat. Restaurarea exclusivă a rândurilor de galerie nu reface fișierele.

## În proiect

- [config/filesystems.php](../../../config/filesystems.php)
- [app/Http/Resources/GymPhotoResource.php](../../../app/Http/Resources/GymPhotoResource.php)
- [app/Http/Controllers/Crm/ReceptionController.php](../../../app/Http/Controllers/Crm/ReceptionController.php)
- [resources/views/crm/layout.blade.php](../../../resources/views/crm/layout.blade.php)
- [mobile/src/DesignScreen.jsx](../../../mobile/src/DesignScreen.jsx)
