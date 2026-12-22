[Fitline](../../README.md) / [Operare, teste și diagnostic](../README.md)

# Ce trebuie verificat înainte de lansare

Aceasta este o listă de verificare propusă pentru o instalare reală. Nu certifică o publicare existentă.

- [ ] Include în versiunea livrată și fișierele CRM noi, migrările, resursele publice și testele. Verifică `git status --short` și diferențele înainte de livrare.
- [ ] Folosește un mediu distinct de demonstrație, cu debug dezactivat, HTTPS, domenii CORS explicite, cookie-uri adecvate și acces web limitat la `public/`.
- [ ] Verifică variabilele din [Configurare, medii și secrete](../../01-proiect/configurare/README.md), inclusiv cheia stabilă de criptare. Separă secretele serverului de valorile compilate în Expo.
- [ ] Revizuiește rutele didactice și referințele istorice descrise în [Rute de studiu, versiuni și trasare](../../02-backend/legacy/README.md). Verifică rolurile și drepturile pe două săli independente.
- [ ] Testează restaurarea bazei și galeriei într-un mediu izolat, apoi aplicarea migrărilor. Verifică accesul la fotografiile private după restaurare.
- [ ] Rulează [Testele automate și limitele verificărilor](../../09-operare/teste/README.md) și verifică pe motorul folosit în producție două cereri simultane pentru ultimul loc, dublarea unui formular de vânzare și intrări simultane la două săli.
- [ ] Configurează [Generarea automată a calendarului](../../05-clase/scheduler/README.md), monitorizarea erorilor, rotația logurilor și, dacă sunt necesare, procesele din [Coada de lucru și raportul de antrenament](../../09-operare/cozi/README.md).
- [ ] Verifică pe dispozitive reale adresa API, imaginile, hărțile, camera recepției, accesul și expirarea sesiunilor.
- [ ] Stabilește fluxul de plată și anulare, politica fotografiilor și modul de gestionare a incidentelor. Consultă [Lucrări rămase și ce trebuie decis](../../10-plan/restante/README.md) înainte de a prezenta funcții parțiale ca fiind disponibile.

## În proiect

- [config/app.php](../../../config/app.php)
- [config/database.php](../../../config/database.php)
- [config/auth.php](../../../config/auth.php)
- [config/cors.php](../../../config/cors.php)
- [config/permission.php](../../../config/permission.php)
- [config/sanctum.php](../../../config/sanctum.php)
- [config/session.php](../../../config/session.php)
- [config/services.php](../../../config/services.php)
