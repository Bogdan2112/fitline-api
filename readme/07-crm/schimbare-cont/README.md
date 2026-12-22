[Fitline](../../README.md) / [CRM](../README.md)

# Schimbarea contului în sala demo

Conectează-te o dată în [CRM](http://127.0.0.1:8000/crm/login) ca proprietar demo, antrenor demo sau super admin. Apasă pe numele din partea de jos a meniului din stânga. Pe un telefon, profilul se află sus în dreapta. Bifa indică utilizatorul curent. Selectează alt nume pentru a intra imediat în contul respectiv. Deconectarea se află în același meniu.

## Super admin demo

Prima opțiune din listă deschide [spațiul de test cu administrare completă](../super-admin-demo/README.md). Modificările se păstrează în SQLite. Selectorul afișează conturile acelei baze, inclusiv proprietarii și colegii pe care îi creezi. Apasă **Înapoi la …** ca să revii la contul inițial.

Valoarea `admin-demo` deschide spațiul izolat. În interior, identificatorii `demo-{id}` aleg un profil de test și `exit-demo` revine în CRM-ul principal. ID-urile numerice simple se folosesc numai în afara spațiului.

## Conturile cu drepturi de lucru

| Cont | Rol și acces inițial |
|---|---|
| Alex Rusu | Proprietar, toate modulele sălii |
| Elena Cojocaru | Manager principal, inclusiv catalog, setări și jurnal |
| Victor Lupu | Manager, inclusiv echipă și orar |
| Diana Rotaru | Angajat la recepție și casă |
| Mihai Grosu | Angajat la casă și contracte |
| Ana Ciobanu | Angajată la recepție |
| Radu Pavel | Antrenor cu orar personal |

CRM-ul recitește drepturile la fiecare schimbare. Rămâi în modulul curent dacă ai acces. Altfel se deschide prima secțiune permisă din [ordinea meniului](../interfata/README.md). Filtrele și formularele nesalvate se pierd. Schimbarea se aplică întregii sesiuni web. Reîncarcă celelalte file înainte de a trimite formulare. **Acțiunile modifică datele locale** și apar în jurnal cu identitatea selectată.

## Configurare locală

1. Pregătește [sala și antrenorul demo](../../09-operare/demo/README.md). Deschide Puls Centru · Demo și citește ID-ul din adresa `/crm/gyms/{id}/stats`.
2. În `.env` setează `CRM_DEMO_SWITCH_GYM_ID` la acel ID și rulează `php artisan config:clear --no-interaction`. Valoarea goală dezactivează selectorul. Folosește o bază locală de demonstrație, fără date reale.
3. Accesează direct serverul local prin `127.0.0.1` sau `::1`. Funcția este disponibilă doar în mediile `local` și `testing`. În producție, chiar și cu ID-ul setat, cererea autentificată este refuzată.

## Autorizare și sesiune

[DemoAccounts](../../../app/Services/Crm/DemoAccounts.php) verifică proprietarul demonstrativ și limitează lista la adresele prevăzute în scenariu. Sunt excluși colegii retrași, fără module permise, cu roluri globale sau cu acces la altă sală. Dacă proprietarul demo mai administrează o sală sau pierde rolul, selectorul se dezactivează pentru toți.

Un super admin poate reveni numai la propriul cont dacă a început demonstrația autentificat ca super admin. Serverul verifică sesiunea inițială, rolul și amprenta parolei. Schimbarea parolei sau retragerea rolului blochează revenirea. O nouă autentificare sau deconectarea elimină legătura cu acel cont.

[Meniul Blade](../../../resources/views/crm/account-switcher.blade.php) trimite `POST /crm/switch-account` cu CSRF, `user_id` și opțional `page`. [SessionController](../../../app/Http/Controllers/Crm/SessionController.php) verifică din nou lista, scrie evenimentul în jurnal, invalidează sesiunea veche și autentifică utilizatorul ales. Permisiunile și parolele din baza de date rămân neschimbate.

Verifică scenariile cu `php vendor/bin/phpunit --filter=CrmAccountSwitcherTest` pe baza de test izolată. Vezi [testele](../../../tests/Feature/CrmAccountSwitcherTest.php).
