[Fitline](../../README.md) / [Săli, abonamente și acces](../README.md)

# Regula comună de acces la sală și la clasă

`MembershipAccessService::accessEndsAt` primește utilizatorul, abonamentul și momentul. Întoarce limita accesului în UTC sau `null` când intrarea nu e permisă.

1. Verifică titularul și starea abonamentului la momentul cerut.
2. Găsește sala prin plan, convertește momentul în fusul ei, verifică sala activă și ziua ISO din `allowed_days`.
3. Citește [Programul de funcționare pe zile](../../04-sali/orar/README.md). Dacă sala e închisă sau încă nu s-a deschis, accesul este refuzat.
4. Alege cea mai apropiată limită dintre închiderea sălii, ora maximă din contract, sfârșitul valabilității și anulare, acolo unde există.
5. Momentul de intrare trebuie să fie strict anterior limitei. `allowsInterval` acceptă o ședință cu început înainte de sfârșit și sfârșit cel mult egal cu limita.

**Exemplu** · Sala se închide la 22, dar contractul permite acces până la 17. Clasa 15:30–17:00 poate fi rezervată. Clasa 16–17:30 depășește limita. La ora 17 intrarea este deja blocată.

[Intrare, ieșire și grad de ocupare](../../04-sali/vizite/README.md) caută între mai multe contracte eligibile. [Crearea, listarea și anularea unei rezervări](../../05-clase/rezervari/README.md) validează contractul ales de membru. Acest serviciu nu validează fotografia sau capacitatea clasei.

## În proiect

- [app/Services/MembershipAccessService.php](../../../app/Services/MembershipAccessService.php)
- [app/Services/GymVisitService.php](../../../app/Services/GymVisitService.php)
- [app/Services/BookingService.php](../../../app/Services/BookingService.php)
- [tests/Feature/MembershipAccessTest.php](../../../tests/Feature/MembershipAccessTest.php)
