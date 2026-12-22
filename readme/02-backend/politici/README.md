[Fitline](../../README.md) / [Laravel și contractele HTTP](../README.md)

# Autorizare în API și separarea datelor

Autentificarea stabilește cine face cererea. Politica sau interogarea decide ce înregistrare poate citi ori modifica.

| Domeniu | Verificare |
|---|---|
| Săli și oferte | GymPolicy ascunde sălile inactive. MembershipPlanPolicy verifică și oferta și sala. Resursele indisponibile pot răspunde cu 404. |
| Abonamente | Listarea pornește din relația utilizatorului. La detalii, MembershipPolicy verifică `user_id`. |
| Rezervări | BookingService caută abonamentul sau rezervarea prin utilizator. BookingPolicy conține metode care returnează false, dar nu este mecanismul folosit de aceste acțiuni. |
| Jurnal | Proprietarul se identifică prin `week.user_id`. Verificarea urcă de la set spre exercițiu, antrenament și săptămână. |
| CRM | Drepturile sunt verificate separat prin [Izolarea datelor între săli](../../07-crm/izolare/README.md) și [Delegarea drepturilor și exemple de echipe](../../07-crm/drepturi/README.md). |

**Excepție existentă.** `WeekPolicy::delete` acceptă și permisiunea istorică `delete posts`. Aceasta poate permite ștergerea săptămânii altui utilizator. `DatabaseSeeder` conține roluri didactice și atribuiri după ID. Revizuiește separat acest comportament înainte de distribuire. Rolul didactic `admin` este distinct de `crm-super-admin`.

Nu confunda vizibilitatea ofertei unei săli în Explorează cu accesul la registrul ei de vânzări. Un membru poate răsfoi oferte active fără a fi angajat al sălii.

## În proiect

- [app/Policies/GymPolicy.php](../../../app/Policies/GymPolicy.php)
- [app/Policies/MembershipPlanPolicy.php](../../../app/Policies/MembershipPlanPolicy.php)
- [app/Policies/MembershipPolicy.php](../../../app/Policies/MembershipPolicy.php)
- [app/Policies/BookingPolicy.php](../../../app/Policies/BookingPolicy.php)
- [app/Policies/WeekPolicy.php](../../../app/Policies/WeekPolicy.php)
- [app/Policies/WorkoutPolicy.php](../../../app/Policies/WorkoutPolicy.php)
- [app/Policies/ExercisePolicy.php](../../../app/Policies/ExercisePolicy.php)
- [app/Policies/SetPolicy.php](../../../app/Policies/SetPolicy.php)
- [database/seeders/DatabaseSeeder.php](../../../database/seeders/DatabaseSeeder.php)
