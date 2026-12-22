[Fitline](../../README.md) / [Săli, abonamente și acces](../README.md)

# Programul de funcționare pe zile

Orarul stabilește intervalul zilnic în care se poate intra. Clasele au separat [Cum devine o regulă săptămânală o clasă](../../05-clase/recurenta/README.md). Schimbarea orei de închidere poate afecta accesul la o clasă care există deja în calendar.

`GymOpeningHourService::setWeeklySchedule` primește săptămâna completă. Sunt obligatorii șapte zile ISO distincte, de la 1 pentru luni la 7 pentru duminică. Pentru o zi deschisă se dau împreună `opens_at` și `closes_at` în format `H:i`, cu închiderea după deschidere. Pentru o zi închisă ambele sunt `null`. Schema acoperă un interval pe zi. O pauză la prânz sau un interval 22–02 ar cere schimbări de model și de validare.

Formularul [Crearea, publicarea și setările sălii](../../07-crm/administrare/README.md) are propria logică de salvare. La modificarea regulilor verifică și controlerul CRM. [Regula comună de acces la sală și la clasă](../../04-sali/eligibilitate/README.md) caută ziua locală în [Ore de funcționare · gym_opening_hours](../../03-date/gym_opening_hours/README.md). O zi lipsă sau închisă blochează accesul chiar dacă abonamentul este activ.

## În proiect

- [app/Services/GymOpeningHourService.php](../../../app/Services/GymOpeningHourService.php)
- [app/Http/Controllers/Crm/GymController.php](../../../app/Http/Controllers/Crm/GymController.php)
- [tests/Feature/GymOpeningHourTest.php](../../../tests/Feature/GymOpeningHourTest.php)
