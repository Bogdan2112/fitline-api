[Fitline](../../README.md) / [Proiect și instalare](../README.md)

# Exemplu complet de la proprietar la membru

Urmărește o locație de test pe care ai dreptul să o administrezi. Pașii care scriu în bază sunt pentru un mediu de test. Pentru o demonstrație deja pregătită vezi [Contul demonstrativ CRM și datele din dashboard](../../09-operare/demo/README.md).

| Pas | Cine și ce face | Unde se vede rezultatul |
|---|---|---|
| 1 | Super adminul acordă rolul de proprietar unui cont existent prin [Activarea și suspendarea unui proprietar](../../07-crm/proprietari/README.md). | În CRM apare opțiunea de creare a sălii. |
| 2 | Proprietarul creează sala și orarul prin [Crearea, publicarea și setările sălii](../../07-crm/administrare/README.md). | `gyms.owner_id` identifică proprietarul, iar zilele ajung în `gym_opening_hours`. |
| 3 | Adaugă un manager principal și un operator cu `desk` și `reception` prin [Adăugarea, modificarea și retragerea unui angajat](../../07-crm/echipa/README.md). | Fiecare are o asociere locală și propriul meniu. |
| 4 | Managerul principal creează o ofertă de 30 de zile prin [Catalogul de abonamente și produse](../../07-crm/catalog/README.md). | Oferta activă poate apărea în aplicație și la casă. |
| 5 | Operatorul vinde oferta pe e-mailul membrului la [Casa, vânzările și reînnoirile](../../07-crm/casa/README.md). | Se creează un contract, o vânzare și o înregistrare în jurnal. |
| 6 | Membrul reîncarcă [Abonamentele deținute de membru](../../04-sali/abonamente/README.md) și consultă [Calendarul zilnic, săptămânal și locurile](../../05-clase/sedinte/README.md). | API-ul citește din aceeași bază. O rezervare necesită ID-ul contractului și ID-ul ședinței. |
| 7 | Recepția confirmă prima intrare și colectează [Fotografia de identificare la prima intrare](../../07-crm/fotografii/README.md) dacă setarea o cere. | Vizita contează în prezența din CRM și în ocuparea citită de mobil. |
| 8 | Proprietarul deschide [Cum se calculează statisticile sălii](../../07-crm/statistici/README.md) și [Jurnalul acțiunilor administrative](../../07-crm/audit/README.md). | Poate verifica separat încasarea, vizita, operatorul și acțiunile înregistrate. |

**Control de izolare** · Repetă citirea cu proprietarul unei alte locații fără atribuire locală. Accesul la dashboardul primei săli trebuie refuzat. Accesul la catalogul publicat pentru membri are propriile reguli.

**Cum urmărești o eroare** · Pentru „am plătit, dar nu pot intra” pornește de la `crm_sales.membership_id`, verifică `memberships.user_id`, apoi `membership_plan_id → gym_id`. Verifică perioada, ziua, ora locală, cerința de fotografie și prezența într-o altă sală. Vezi [Regula comună de acces la sală și la clasă](../../04-sali/eligibilitate/README.md) și [Diagnostic după simptom](../../09-operare/diagnostic/README.md).

## În proiect

- [app/Services/Crm/Checkout.php](../../../app/Services/Crm/Checkout.php)
- [app/Services/MembershipAccessService.php](../../../app/Services/MembershipAccessService.php)
- [app/Services/GymVisitService.php](../../../app/Services/GymVisitService.php)
- [app/Services/Crm/Dashboard.php](../../../app/Services/Crm/Dashboard.php)
- [tests/Feature/CrmOperationsTest.php](../../../tests/Feature/CrmOperationsTest.php)
