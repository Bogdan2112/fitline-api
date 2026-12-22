# Fitline · Documentația proiectului

**[Unde am rămas la 15 decembrie 2026](UNDE-AM-RAMAS.md)** · [README principal](../README.md) · [Cum se leagă aplicația, API-ul și CRM-ul](01-proiect/arhitectura/README.md) · [Pornire locală și instalare](01-proiect/pornire/README.md)

Fitline are un backend Laravel, o aplicație Expo pentru membri și o interfață web CRM pentru personal. Folosesc aceleași conturi și aceeași bază de date. Pentru prima lectură, urmărește [Exemplu complet de la proprietar la membru](01-proiect/fluxuri/README.md).

## Cuprins

Fiecare capitol are un cuprins propriu. Cele 96 de subiecte au câte un `README.md` separat, cu trimiteri la implementare și la verificări acolo unde există.

| Nr. | Capitol | Fișe | Conținut |
|---|---|---|---|
| 01 | [Proiect și instalare](01-proiect/README.md) | 5 | Arhitectură, pornire, configurare, surse și un exemplu complet |
| 02 | [Laravel și contractele HTTP](02-backend/README.md) | 10 | Cereri, securitate, cele 88 de rute ale proiectului, clase și răspunsuri |
| 03 | [Baza de date și relațiile](03-date/README.md) | 26 | Diagramă, migrări și 23 de fișe de tabele de domeniu |
| 04 | [Săli, abonamente și acces](04-sali/README.md) | 8 | Oferte, plăți de test, Explore, contracte, orar, intrare și ocupare |
| 05 | [Clase și rezervări](05-clase/README.md) | 5 | Antrenori, recurență, calendar și rezervări |
| 06 | [Jurnal personal și progres](06-jurnal/README.md) | 8 | Săptămâni, antrenamente, cardio, serii, WorkoutX și grafice |
| 07 | [CRM pentru administrarea sălilor](07-crm/README.md) | 18 | Conturi demo, antrenori, roluri, administrare, vânzări, recepție, statistici și audit |
| 08 | [Aplicația membrului](08-mobile/README.md) | 6 | Expo, conexiune, 59 de ecrane, hărți, jurnal și sesiune |
| 09 | [Operare, teste și diagnostic](09-operare/README.md) | 7 | Conturi demonstrative, seedere, fișiere, cozi, teste și lansare |
| 10 | [Decizii și funcționalități viitoare](10-plan/README.md) | 3 | Antrenori în CRM, design și funcționalități rămase |

## Acces rapid după activitate

| Am nevoie să… | Deschide |
|---|---|
| Reiau proiectul într-o nouă sesiune | [Unde am rămas](UNDE-AM-RAMAS.md) și [Lucrări rămase și ce trebuie decis](10-plan/restante/README.md) |
| Obțin un cod pentru super admin | [Autentificare CRM și codul de activare](07-crm/login-crm/README.md) |
| Văd CRM-ul cu date exemplu | [Contul demonstrativ CRM și datele din dashboard](09-operare/demo/README.md) și [Cum se calculează statisticile sălii](07-crm/statistici/README.md) |
| Configurez cine ce poate face | [Ierarhia și matricea rolurilor](07-crm/ierarhie/README.md), [Delegarea drepturilor și exemple de echipe](07-crm/drepturi/README.md), [Izolarea datelor între săli](07-crm/izolare/README.md) |
| Deschid o sală și organizez personalul | [Activarea și suspendarea unui proprietar](07-crm/proprietari/README.md), [Crearea, publicarea și setările sălii](07-crm/administrare/README.md), [Adăugarea, modificarea și retragerea unui angajat](07-crm/echipa/README.md) |
| Înțeleg o vânzare sau o anulare | [Catalogul de abonamente și produse](07-crm/catalog/README.md), [Casa, vânzările și reînnoirile](07-crm/casa/README.md), [Căutarea și anularea contractelor](07-crm/contracte/README.md) |
| Testez cumpărarea unui abonament în Expo | [Simulatorul local](04-sali/plati-test/README.md) și [comenzile de test](03-date/membership_orders/README.md) |
| Rezolv o intrare refuzată | [Recepția și lista celor prezenți](07-crm/receptie/README.md), [Regula comună de acces la sală și la clasă](04-sali/eligibilitate/README.md), [Fotografia de identificare la prima intrare](07-crm/fotografii/README.md) |
| Identific fișierul unei funcții | [Inventarul complet al rutelor HTTP](02-backend/rute/README.md), [Indexul fișierelor PHP din app](02-backend/index-cod/README.md), [Schema relațională și proprietatea datelor](03-date/schema/README.md), [Inventarul celor 59 de ecrane Expo](08-mobile/navigare/README.md) |
| Organizez programul antrenorilor | [Orar și programări](07-crm/antrenori/README.md) și [profiluri în aplicație](05-clase/antrenori/README.md) |
| Pregătesc o versiune de livrat | [Testele automate și limitele verificărilor](09-operare/teste/README.md), [Diagnostic după simptom](09-operare/diagnostic/README.md), [Ce trebuie verificat înainte de lansare](09-operare/productie/README.md) |

## Cum se menține documentația

Conform [regulii din AGENTS.md](../AGENTS.md), fiecare modificare a proiectului include în aceeași sarcină actualizarea README-urilor afectate și a fișierului [Unde am rămas](UNDE-AM-RAMAS.md). Pentru un subiect nou creează o fișă separată și adaugă legăturile în cuprinsul corespunzător. La final verifică informațiile și linkurile modificate.

Comenzile pornesc din directorul proiectului `fitline-api`, cu excepția cazurilor unde este indicat `mobile/`. Exemplele de ID-uri sunt locale. Nu salva în aceste fișiere parole, tokenuri, chei reale sau date private ale membrilor.

La o schimbare actualizează fișa funcției, legăturile spre tabele și teste, apoi [Unde am rămas](UNDE-AM-RAMAS.md). Pentru o rută nouă actualizează și inventarul. Pentru un drept nou verifică și matricea rolurilor. Păstrează separat cerințele viitoare până când există implementare și verificări. Pentru documentele anterioare vezi [Ce documente existau și cum se citesc](01-proiect/surse/README.md).
