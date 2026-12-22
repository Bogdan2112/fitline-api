[Fitline](../../README.md) / [Operare, teste și diagnostic](../README.md)

# Contul demonstrativ CRM și datele din dashboard

Contul de proprietar este `demo@fitline.example`, pentru **Puls Centru · Demo**, Chișinău. În dezvoltare, intră prin `/crm/login`, alege sala, apoi Statistici și 30 de zile. ID-ul din URL variază între baze. Acest cont este diferit de membrul Expo `member@fitline.example`.

Pentru orarul demo rulează o singură dată `php artisan db:seed --class=CrmTrainerDemoSeeder --no-interaction` în mediul local după migrare și crearea sălii. Contul `antrenor@puls-demo.example` primește o parolă aleatoare afișată doar la prima creare. Repetarea comenzii păstrează datele și parola. Vezi [Orarul antrenorilor](../../07-crm/antrenori/README.md).

Activează [schimbarea contului din meniu](../../07-crm/schimbare-cont/README.md) cu ID-ul local al sălii pentru a testa cele șapte conturi fără parole separate. Pentru [Super admin demo](../../07-crm/super-admin-demo/README.md), rulează și `php artisan crm:prepare-demo --no-interaction`. Această comandă pregătește o bază separată cu acces complet la administrare.

## Pregătirea unei baze locale noi

După [Pornire locală și instalare](../../01-proiect/pornire/README.md), dacă lipsește scenariul și baza este destinată demonstrației, rulează o singură dată comanda de mai jos.

```powershell
php artisan db:seed --class=CrmDemoSeeder --no-interaction
```

`CrmDemoSeeder` permite numai `local` și `testing`. Generează o parolă aleatoare pentru proprietar și o afișează la prima creare. Păstreaz-o privat. Dacă găsește deja adresa, se oprește fără să reseteze parola sau să actualizeze istoricul. Un cod de super admin nu este metoda de conectare a acestui proprietar.

## Ce ar trebui să găsești

- Cinci angajați, cu un manager principal, un manager și trei combinații de drepturi pentru personal.
- Patru planuri de 7, 14, 30 și 90 de zile și cinci produse. Vânzări cash și card, distribuite pe 30 de zile, cu doi membri noi pe zi.
- 60 de contracte, inclusiv anulări, și vizite istorice cu o parte inițial deschise. Prezențele expiră, iar fereastra raportului avansează zilnic. Un raport văzut mai târziu poate avea alte valori.

**De ce se văd membrii în statistici** · Scenariul folosește `Checkout` și creează contracte cu `is_demo=false` pentru a reproduce fluxul casei. Filtrul de demo din [Cum se calculează statisticile sălii](../../07-crm/statistici/README.md) nu exclude automat sala demonstrativă. Păstrează aceste date separate de baza operațională.

Verifică în ordine [Cum se calculează statisticile sălii](../../07-crm/statistici/README.md), [Adăugarea, modificarea și retragerea unui angajat](../../07-crm/echipa/README.md), [Căutarea și anularea contractelor](../../07-crm/contracte/README.md), [Recepția și lista celor prezenți](../../07-crm/receptie/README.md) și [Jurnalul acțiunilor administrative](../../07-crm/audit/README.md). Pagina de casă afișează doar ultimele vânzări ale operatorului curent.

## În proiect

- [database/seeders/CrmDemoSeeder.php](../../../database/seeders/CrmDemoSeeder.php)
- [app/Services/Crm/Checkout.php](../../../app/Services/Crm/Checkout.php)
- [tests/Feature/CrmDemoSeederTest.php](../../../tests/Feature/CrmDemoSeederTest.php)
