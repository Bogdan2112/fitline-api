[Fitline](../../README.md) / [Clase și rezervări](../README.md)

# Cum devine o regulă săptămânală o clasă

Exemplu de regulă în [Reguli săptămânale · training_schedules](../../03-date/training_schedules/README.md) · luni la 18:00, 60 de minute, 12 locuri. Pentru fiecare săptămână vizată, `generateForWeek` materializează o ședință în [Ședințe datate · training_sessions](../../03-date/training_sessions/README.md). Rezervările indică ședința concretă.

1. În tranzacție, serviciul blochează sala și verifică dacă este activă. Calculează limita de luni până lunea următoare în fusul sălii.
2. Citește regulile active sub blocare. Pentru fiecare regulă caută o ședință în intervalul săptămânii. Dacă o găsește o păstrează, inclusiv la anulare. Repetarea comenzii nu redeschide clasa.
3. Validează datele, inclusiv antrenor activ al aceleiași săli dacă e ales și capacitate între 1 și 65 535 sau nelimitată.
4. Construiește începutul în ora locală. O oră inexistentă la trecerea la ora de vară provoacă eroare și revenirea tranzacției. Calculul duratei se face în minute pe axa UTC.
5. Copiază atributele în ședință și întoarce numărul de înregistrări noi.

Modificarea unei reguli nu rescrie ședințele deja generate. La schimbări de program verifică separat ședințele și rezervările existente. Programarea automată este în [Generarea automată a calendarului](../../05-clase/scheduler/README.md).

## În proiect

- [app/Services/TrainingScheduleService.php](../../../app/Services/TrainingScheduleService.php)
- [app/Models/TrainingSchedule.php](../../../app/Models/TrainingSchedule.php)
- [app/Models/TrainingSession.php](../../../app/Models/TrainingSession.php)
- [tests/Feature/TrainingScheduleServiceTest.php](../../../tests/Feature/TrainingScheduleServiceTest.php)
- [tests/Feature/TrainingScheduleTest.php](../../../tests/Feature/TrainingScheduleTest.php)
