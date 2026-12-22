[Fitline](../../README.md) / [Decizii și funcționalități viitoare](../README.md)

# Lucrări rămase și ce trebuie decis

Lista reunește puncte deschise din [README principal](../../../README.md), [README mobil](../../../mobile/README.md), istoricul proiectului și verificarea codului. Ordinea nu reprezintă o promisiune de livrare.

| Domeniu | Există | Ce rămâne |
|---|---|---|
| Personal CRM | [Ierarhia și matricea rolurilor](../../07-crm/ierarhie/README.md) și drepturi configurabile pe module | Revizuirea ierarhiei cu proprietarul proiectului, inclusiv necesitatea unor drepturi separate de citire, modificare și anulare |
| Antrenori | [Orarul antrenorilor](../../07-crm/antrenori/README.md), program de lucru, ședințe de 90 de minute, anulare | Reprogramare directă, excepții de orar, notificări și tarifare, dacă se decid |
| Dashboard | [Design albastru și alb](../design/README.md), hartă a intrărilor pe ore, venituri și contracte active | Eventuală comparație cu perioada precedentă. Fără obiectiv lunar |
| Abonamente | [Plata de test](../../04-sali/plati-test/README.md) în Expo și vânzare prin [casă](../../07-crm/casa/README.md) | Integrarea procesatorului bancar, confirmări verificate și plăți reale |
| Rezervări | Verificări și blocări în tranzacție | Două procese simultane pe ultimul loc, pe motorul real al bazei |
| Acces | Intrare manuală, fotografie și ocupare | Scanare și validare QR, capacitate configurabilă pe sală, notificări |
| Jurnal | Durate stocate și afișate | Cronometru activ și salvarea duratei măsurate |
| Cont membru | Înregistrare, autentificare, profil | Editare profil, recuperare parolă și ecrane de cont rămase în [Inventarul celor 59 de ecrane Expo](../../08-mobile/navigare/README.md) |
| Hărți | Componente web și native, comportament Android observat anterior | Validarea completă în build instalabil și pe dispozitive, inclusiv configurarea Android |
| Operațiuni | Cod, teste, scenarii locale | Verificările din [Ce trebuie verificat înainte de lansare](../../09-operare/productie/README.md), politica fotografiilor și tratamentul anulărilor comerciale |

## Verificări tehnice înainte de extindere

- Revizuiește excepția `delete posts` din [Autorizare în API și separarea datelor](../../02-backend/politici/README.md) și atribuirea rolurilor didactice după ID în [Date inițiale, scenarii de demonstrație și fabrici](../../09-operare/seedere/README.md).
- Decide eliminarea sau implementarea rutei `exercises/suggestions` și revizuiește rutele experimentale din [Rute de studiu, versiuni și trasare](../../02-backend/legacy/README.md).
- Compară filtrul de contract activ din [Acasă, abonamente, acces și clase](../../08-mobile/mobil-club/README.md) cu validarea serverului la data clasei.
- Actualizează OpenAPI când se schimbă un contract public. Compară cu [Inventarul complet al rutelor HTTP](../../02-backend/rute/README.md) și testele aferente.

Pentru o reluare rapidă vezi [Unde am rămas](../../UNDE-AM-RAMAS.md).

## În proiect

- [README.md](../../../README.md)
- [mobile/README.md](../../../mobile/README.md)
- [FITLINE_PLAN.md](../../../FITLINE_PLAN.md)
- [LEARNING_PROGRESS.md](../../../LEARNING_PROGRESS.md)
- [docs/openapi.yaml](../../../docs/openapi.yaml)
