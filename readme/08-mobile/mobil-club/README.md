[Fitline](../../README.md) / [Aplicația membrului](../README.md)

# Acasă, abonamente, acces și clase

`club.jsx` reunește ecranele de club. `explore.jsx` și `gymDetail.jsx` acoperă descoperirea sălilor și prezentarea unei locații. Vezi [Inventarul celor 59 de ecrane Expo](../../08-mobile/navigare/README.md) pentru ID-uri.

| Acțiune în aplicație | Date și schimbări |
|---|---|
| Caută și selectează o sală | [Explore, filtrele de preț și harta](../../04-sali/explore/README.md) și [Hărțile web, Android și iOS](../../08-mobile/harti/README.md) aplică filtrele, [Lista sălilor și fișa unei săli](../../04-sali/sali/README.md) livrează detaliul. |
| Consultă o ofertă sau un contract | `Plan` poate primi perechea sală–plan ori un ID de abonament. Vezi [Planurile oferite de o sală](../../04-sali/planuri/README.md) și [Abonamentele deținute de membru](../../04-sali/abonamente/README.md). |
| Intră sau iese manual | Clientul scrie vizita și reîncarcă ocuparea la 10 secunde cât ecranul relevant are focus. Prima fotografie se rezolvă prin [Recepția și lista celor prezenți](../../07-crm/receptie/README.md). |
| Selectează o clasă | Calendarul citește [Calendarul zilnic, săptămânal și locurile](../../05-clase/sedinte/README.md). `Trainer` folosește profilul și programul din [Profilurile de antrenor din aplicație](../../05-clase/antrenori/README.md). |
| Rezervă sau anulează | Clientul trimite ID-ul contractului sau șterge rezervarea prin [Crearea, listarea și anularea unei rezervări](../../05-clase/rezervari/README.md), apoi invalidează datele implicate. |

**Diferență de verificat** · `eligibleMembership` caută un contract activ deja la momentul curent și verifică ziua, orele și întreaga ședință. Serviciul de pe server aplică regula la intervalul clasei. La un contract programat să înceapă în viitor pot apărea opțiuni diferite între client și server.

[Plata de test](../../04-sali/plati-test/README.md) deschide ecranul 16 cu ID-ul comenzii. Din profil, ecranul 50 permite reluarea comenzilor în așteptare. Aprobarea deschide detaliile abonamentului pe ecranul 32. Codul QR rămâne ilustrativ.

## În proiect

- [mobile/src/club.jsx](../../../mobile/src/club.jsx)
- [mobile/src/gymDetail.jsx](../../../mobile/src/gymDetail.jsx)
- [mobile/src/explore.jsx](../../../mobile/src/explore.jsx)
- [mobile/src/MembershipPlanCard.jsx](../../../mobile/src/MembershipPlanCard.jsx)
- [mobile/src/bookingEligibility.js](../../../mobile/src/bookingEligibility.js)
- [mobile/src/bookingEligibility.test.js](../../../mobile/src/bookingEligibility.test.js)
- [mobile/src/classScheduleData.js](../../../mobile/src/classScheduleData.js)
- [mobile/src/ClassArtwork.jsx](../../../mobile/src/ClassArtwork.jsx)
- [mobile/src/trainerData.js](../../../mobile/src/trainerData.js)
- [mobile/src/membershipDisplay.js](../../../mobile/src/membershipDisplay.js)
- [mobile/src/useClock.js](../../../mobile/src/useClock.js)
- [mobile/src/classScheduleData.test.js](../../../mobile/src/classScheduleData.test.js)
- [mobile/src/membershipDisplay.test.js](../../../mobile/src/membershipDisplay.test.js)
- [mobile/src/membershipPlanData.test.js](../../../mobile/src/membershipPlanData.test.js)
- [mobile/src/trainerData.test.js](../../../mobile/src/trainerData.test.js)
