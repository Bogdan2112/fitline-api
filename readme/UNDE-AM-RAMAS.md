[Înapoi la cuprins](README.md)

# Unde am rămas cu Fitline

**Ultima actualizare · 22 decembrie 2026**

Am salvat în Git, pe ramura `crm`, CRM-ul, orarul antrenorilor, documentația din `readme/` și ajustările din aplicația mobilă. Ramura include și commiturile de pe `codex/lucru-oficiu`. Înainte de commit au trecut 294 de teste PHPUnit (1 506 aserțiuni), 55 de teste Node, ESLint și TypeScript. Integrarea în `main` pe GitHub rămâne de făcut. Comportamentul nu s-a schimbat, iar interfața nu a fost reverificată în browser.

Am activat [Super admin demo](07-crm/super-admin-demo/README.md) cu salvare în SQLite, separat de MySQL. În browser am creat proprietara Mara Sandu și sala Studio Botanica · Demo. Mara vede o singură sală, iar administratorul le vede pe ambele. Am verificat revenirea la Radu Pavel și păstrarea datelor la redeschidere. Acest exemplu există în baza locală de test, în afara Git. Comanda `php artisan crm:prepare-demo --no-interaction` a fost rulată și verificată la repetare.

Am activat local [schimbarea contului din meniu](07-crm/schimbare-cont/README.md) pentru Puls Centru · Demo, ID 12. În browser am verificat trecerea de la Radu la Mihai, apoi la Alex și înapoi la Radu. Accesul la casă și la orar s-a schimbat odată cu identitatea. Cele cinci teste noi acoperă inclusiv izolarea, revenirea super adminului și blocarea în producție.

Am implementat [orarul antrenorilor](07-crm/antrenori/README.md), legarea profilurilor pe sală și programările personale de 90 de minute. Migrarea a fost aplicată în MySQL local. În Puls Centru · Demo, contul `antrenor@puls-demo.example` are clase și programări de exemplu. Detalii în [conturi demo](09-operare/demo/README.md). Interfața CRM a fost adaptată la designul B, cu rapoarte de frecvență, venituri și abonamente.

Am integrat pe `main` local cele două commituri de pe `codex/lucru-oficiu` până la `4ec3b98`. Modificările locale CRM și documentația au fost păstrate. Am combinat manual cele două variante ale README-ului principal. Copia Git de dinaintea integrării are identificatorul `b714cc1`. Modificările locale au fost deja reaplicate.

Am aplicat migrarea `membership_orders` pe MySQL local și am activat [simulatorul de plăți](04-sali/plati-test/README.md) pentru Fitline Botanica, ID 3. Am verificat cele 12 oferte active și disponibilitatea simulatorului doar pentru sala configurată. [Jurnalul](06-jurnal/jurnal/README.md) identifică acum săptămâna calendaristică după data creării.

Starea de mai jos descrie codul de pe ramura `crm`. Nu confirmă o publicare sau starea unui server pornit.

## De aici continuăm

Pentru probă, selectează **Super admin demo**, adaugă un proprietar și atribuie-i o sală. Verifică în selector accesul proprietarului la locațiile sale. În Puls Centru · Demo, compară accesul Dianei, al lui Mihai și al Anei înainte de a decide ce operații separăm.

1. Pentru revizuirea ierarhiei pornește din [Ierarhia și matricea rolurilor](07-crm/ierarhie/README.md) și [Delegarea drepturilor și exemple de echipe](07-crm/drepturi/README.md). Stabilește ce operații trebuie separate. Astăzi accesul la contracte include anularea, iar recepția poate și șterge fotografii.
2. Stabilește dacă sunt necesare reprogramarea directă, pauzele, tarifele și notificările. Acum, antrenorul anulează și creează o altă ședință. Vezi [deciziile pentru antrenori](10-plan/viitor-antrenori/README.md).
3. În [designul CRM](10-plan/design/README.md), frecvența se calculează după numărul de intrări. Verifică dacă mai trebuie rapoarte despre durata vizitelor. Obiectivul lunar rămâne exclus.

## Ce este deja în cod

| Zonă | Stare actuală |
|---|---|
| Backend Laravel | Autentificare Sanctum, resurse JSON, politici, servicii, 31 de migrări și [Inventarul complet al rutelor HTTP](02-backend/rute/README.md). |
| CRM | Super admin, proprietar, manager principal, manager, angajat și antrenor. Acces local prin [Izolarea datelor între săli](07-crm/izolare/README.md), module configurabile, administrare săli și echipă. |
| Operațiuni la sală | Catalog, vânzări și reînnoiri prin [Casa, vânzările și reînnoirile](07-crm/casa/README.md), contracte, anulări, recepție, fotografii criptate, statistici și audit. |
| Clase | Profiluri de antrenori pentru membri, reguli, ședințe generate și rezervări. [Generarea automată a calendarului](05-clase/scheduler/README.md) trebuie să ruleze pentru generarea continuă. |
| Aplicația membrului | Expo web și mobil, explorare, hartă, contracte, intrare manuală, clase, rezervări, jurnal, exerciții, serii și progres. [Inventarul celor 59 de ecrane Expo](08-mobile/navigare/README.md) descrie diferența dintre componente și previzualizări. |
| Demonstrație | Există un scenariu separat pentru **Puls Centru · Demo**, cu echipă, vânzări, contracte și vizite. Vezi [Contul demonstrativ CRM și datele din dashboard](09-operare/demo/README.md). |

## Cum redeschizi local

1. Deschide proiectul care conține `artisan` și verifică `git status --short`. Codul CRM este pe ramura `crm`. Păstrează eventualele modificări locale când continui.
2. Urmează [Pornire locală și instalare](01-proiect/pornire/README.md) și verifică baza configurată înainte de orice migrare. Pentru CRM este suficient backendul și baza lui. Adresa locală obișnuită după pornire este [autentificarea CRM](http://127.0.0.1:8000/crm/login).
3. Pentru contul de proprietar demonstrativ consultă [Contul demonstrativ CRM și datele din dashboard](09-operare/demo/README.md). Comanda de populare se oprește dacă acel cont există deja. Pentru administrator vezi [Autentificare CRM și codul de activare](07-crm/login-crm/README.md).
4. Pentru a urmări datele în ambele interfețe pornește și Expo din `mobile/`. Urmărește [Exemplu complet de la proprietar la membru](01-proiect/fluxuri/README.md). Nu este necesară repopularea bazei pentru o simplă repornire.

## Ultima verificare

| Verificare | Rezultat la 15 decembrie 2026 |
|---|---|
| PHPUnit pe SQLite în memorie | 294 de teste trecute, 1 506 de aserțiuni, inclusiv 10 pentru selector și spațiul de test și 9 pentru orar, izolare și statistici |
| Testele Node ale aplicației | 55 de teste trecute |
| ESLint și TypeScript | Fără erori |
| Inventar HTTP | 88 de rute proprii afișate cu `--except-vendor`, inclusiv rute de studiu |

În browser am verificat autentificarea antrenorului demo, calendarul la lățime mică și pe desktop, căutarea și alegerea unui membru și calculul sfârșitului. Crearea, anularea și conflictele au fost testate automat. Concurența efectivă între procese MySQL separate rămâne de verificat. Testele Node, ESLint, TypeScript și exportul web provin din integrarea precedentă. Vezi [testele](09-operare/teste/README.md).

## Ce merită verificat înainte de lansare

- [Autorizare în API și separarea datelor](02-backend/politici/README.md) descrie o excepție de ștergere a săptămânilor prin permisiunea istorică `delete posts`. [Rute de studiu, versiuni și trasare](02-backend/legacy/README.md) consemnează ruta de sugestii cu metoda comentată.
- Rezervarea ultimului loc are nevoie de verificare cu procese MySQL concurente. Interfața mobilă folosește și o condiție de abonament activ la momentul prezent.
- Procesarea bancară reală în Expo, scanarea QR, cronometrul și o parte dintre acțiunile contului rămân deschise. Vânzarea la casă este funcțională. Plata cu cardul este înregistrată ca metodă, fără procesare bancară în CRM.
- Vezi [Lucrări rămase și ce trebuie decis](10-plan/restante/README.md) pentru lista extinsă și [Ce trebuie verificat înainte de lansare](09-operare/productie/README.md) pentru verificările de operare.

## La următoarea actualizare

Actualizează data, ultima schimbare implementată, verificările efectiv rulate și prima decizie rămasă. Păstrează istoricul didactic separat în [LEARNING_PROGRESS.md](../LEARNING_PROGRESS.md).
