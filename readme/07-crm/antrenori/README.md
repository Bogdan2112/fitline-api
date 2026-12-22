[Fitline](../../README.md) / [CRM](../README.md)

# Orarul antrenorilor și ședințele personale

## Configurarea din Echipă

1. Selectează sala, apoi **Echipă**. Folosește un cont Fitline existent și rolul **Antrenor**.
2. Alege un profil activ, liber, al sălii. Astfel apar și clasele deja atribuite. Dacă nu există un profil, îl poți crea din numele contului. Profilul nou este vizibil în aplicația membrilor.
3. Implicit, orele de lucru coincid cu [orarul sălii](../../04-sali/orar/README.md). Pentru un program diferit bifează opțiunea de personalizare. Fiecare zi are cel mult un interval. Lasă ambele câmpuri goale pentru o zi liberă. Intervalul efectiv este intersecția cu programul sălii.
4. Verifică [drepturile](../drepturi/README.md). Antrenorul primește automat orarul propriu. Alte drepturi se acordă separat. Persoanele cu `team` pot consulta calendarele din sala administrată.

**Atenție** · Revocarea, schimbarea rolului sau înlocuirea profilului anulează ședințele personale viitoare din acea sală. Clasele de grup rămân asociate profilului. Schimbarea simplă a orelor nu reprogramează ședințele salvate.

## Programarea de către antrenor

În **Orarul meu**, săgețile schimbă săptămâna. Albastrul indică o clasă de grup, verdele indică o ședință personală. Se afișează orele în fusul sălii. Indicatorii se referă la săptămâna afișată.

Apasă **+ Antrenament personal** sau plusul dintr-o zi. Formularul poate sugera primul interval liber în calendarul afișat, în pași de 15 minute. Ora se poate edita. Finalul se calculează automat la 90 de minute după început. La 16:00 programarea se termină la 17:30.

Caută după nume sau e-mail, folosind cel puțin două caractere. Rezultatele conțin numele și ID-ul a cel mult 15 membri cu abonamente neanulate care nu au expirat în această sală. Selectează între 1 și 20 de persoane distincte. La salvare serverul verifică [accesul pe întreaga durată](../../04-sali/eligibilitate/README.md) pentru fiecare membru.

Antrenorul poate anula doar o ședință proprie viitoare din sala selectată. Pentru schimbarea intervalului anulează și creează o nouă programare.

## Verificări pe server

- Identitatea antrenorului vine din sesiune și din [crm_staff](../../03-date/crm_staff/README.md). Serverul verifică profilul activ și sala. Programarea folosește durata fixă și salvează intervalul în UTC.
- `CrmAccess` rulează scrierile în tranzacție cu blocarea sălii. Serviciul blochează conturile implicate după ID și verifică programările personale, rezervările și clasele atribuite, inclusiv regulile recurente încă negenerate. Un conflict în altă locație produce un mesaj generic.
- Două ședințe se pot atinge la capete. O suprapunere blochează întreaga programare. [Rezervările de grup](../../05-clase/rezervari/README.md) verifică și direcția inversă.
- [Ședințele](../../03-date/personal_sessions/README.md) și [participanții](../../03-date/personal_session_members/README.md) sunt separați de jurnalul privat și de API-ul claselor publice. Crearea și anularea manuală sunt consemnate în [audit](../audit/README.md).

## Implementare

- [Rutele CRM](../../../routes/crm.php) și [controlerul](../../../app/Http/Controllers/Crm/TrainerController.php)
- [Serviciul de orar](../../../app/Services/Crm/TrainerSchedule.php) și [atribuirea profilului](../../../app/Http/Controllers/Crm/TeamController.php)
- [Calendarul](../../../resources/views/crm/schedule.blade.php), [formularul echipei](../../../resources/views/crm/rights.blade.php) și [căutarea membrilor](../../../public/training.js)
- [Teste](../../../tests/Feature/CrmTrainerTest.php) și [date demonstrative](../../../database/seeders/CrmTrainerDemoSeeder.php)
