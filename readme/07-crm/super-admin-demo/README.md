[Fitline](../../README.md) / [CRM](../README.md)

# Super admin demo

Deschide [CRM-ul local](http://127.0.0.1:8000/crm), apasă pe profil și selectează **Super admin demo**. Banda albastră **Spațiu de test** confirmă că modificările se salvează în baza separată. Spațiul este comun sesiunilor de test ale acestei instalări. Folosește nume, e-mailuri și fotografii fictive.

## Cum testezi o sală nouă

1. În **Săli → Proprietari**, completează numele opțional și un e-mail de test. **Adaugă proprietar** creează contul dacă lipsește sau acordă rolul unui cont existent. Nu se trimite e-mail. Pentru reactivarea unui proprietar suspendat reintrodu aceeași adresă.
2. Apasă **Adaugă sală**, alege e-mailul proprietarului, completează adresa și programul, apoi apasă **Creează sala de test**. Opțiunea **Contul meu** atribuie sala super adminului demo.
3. În **Echipă** poți crea colegi cu adrese noi, alege roluri și modifica drepturi. La **Casă**, vânzarea unui abonament către o adresă nouă creează și clientul. Pentru recepție, folosește aceeași adresă. Se aplică regulile sălii, inclusiv fotografia dacă este obligatorie.
4. Deschide selectorul pentru a testa un proprietar sau un coleg. Un cont cu o singură sală intră direct în ea. Un proprietar fără săli sau un cont cu mai multe locații ajunge pe pagina **Săli**. Selectorul este un instrument de testare și permite întoarcerea la super admin. Verificările de acces la fiecare pagină și operație folosesc rolul selectat.
5. Apasă **Înapoi la …** pentru a reveni la identitatea din baza principală. Poți redeschide spațiul mai târziu cu datele salvate. Schimbarea afectează toate filele sesiunii. Reîncarcă filele vechi înainte de a folosi formulare.

## Instalare și actualizare

Pregătește [conturile demonstrative](../../09-operare/demo/README.md) și [selectorul local](../schimbare-cont/README.md). Activează extensia PHP PDO SQLite. Rulează din directorul cu `artisan` comanda de mai jos la instalare și după adăugarea unor migrări.

```powershell
php artisan crm:prepare-demo --no-interaction
```

[Comanda](../../../app/Console/Commands/PrepareCrmDemo.php) aplică migrările pe conexiunea `crm_demo`. La prima inițializare creează un administrator, Puls Centru · Demo, proprietarul Alex Rusu, echipa și datele de exemplu. Repetarea păstrează modificările. Baza privată `database/crm-demo.sqlite` este exclusă din Git. Nu seta `DB_CONNECTION` la `crm_demo`. Aplicația mobilă și baza principală rămân separate de acest scenariu.

## Sesiune, acces și date

- [DemoAccounts](../../../app/Services/Crm/DemoAccounts.php) verifică mediul local sau de test, accesul de pe calculatorul local, sala configurată și identitatea inițială. [DemoWorkspace](../../../app/Services/Crm/DemoWorkspace.php) gestionează intrarea, profilurile și revenirea. Sesiunea reține ID-urile sălii și utilizatorului inițial, plus ID-ul profilului de test.
- [CrmSandbox](../../../app/Http/Middleware/CrmSandbox.php) verifică din nou identitatea inițială înainte de a rezolva sala din URL. În timpul cererii protejate, conexiunea implicită este `crm_demo`, iar `$request->user()` furnizează profilul ales. [CrmAccess](../../../app/Http/Middleware/CrmAccess.php) aplică aceleași reguli și tranzacții ca în CRM. Conexiunea și identitatea cererii sunt restaurate la final, inclusiv după excepții.
- Contul de super admin are rolul global doar în SQLite. În baza principală se înregistrează deschiderea spațiului. Evenimentele din spațiu sunt atribuite contului de test activ. Autentificarea obișnuită și deconectarea încheie sesiunea de test.
- [Testele selectorului](../../../tests/Feature/CrmAccountSwitcherTest.php) folosesc două conexiuni SQLite în memorie și verifică inclusiv izolarea sălilor cu ID-uri identice, revocarea rolurilor, vânzarea și revenirea în contul inițial.
