[Fitline](../../README.md) / [Proiect și instalare](../README.md)

# Cum se leagă aplicația, API-ul și CRM-ul

Fitline are două interfețe pentru același sistem. Membrul folosește aplicația Expo pe telefon sau în browser. Personalul deschide `/crm` în browser. Ambele ajung în același proiect Laravel, cu aceleași conturi și înregistrări de domeniu. Un abonament vândut la casă poate fi citit imediat de API. Un ecran deja deschis îl va vedea la următoarea încărcare a datelor.

```mermaid
flowchart LR
  M[Expo · membru] -->|JSON și token| API[routes/api.php]
  W[Browser · personal] -->|Formulare și sesiune| CRM[routes/crm.php]
  API --> C[Controlere API]
  CRM --> D[Controlere CRM]
  C --> V[GymVisitService]
  D --> V
  D --> S[Checkout]
  C --> B[BookingService]
  B --> A[MembershipAccessService]
  V --> A
  S --> DB[(MySQL sau SQLite)]
  V --> DB
  B --> DB
  C --> DB
  D --> DB
  T[Scheduler] --> G[TrainingScheduleService]
  G --> DB
```

## Unde se face o schimbare

| Cerință | Începe aici | Verifică apoi |
|---|---|---|
| Un nou tip de abonament | [Catalogul de abonamente și produse](../../07-crm/catalog/README.md) | [Planurile oferite de o sală](../../04-sali/planuri/README.md), [Explore, filtrele de preț și harta](../../04-sali/explore/README.md), [Regula comună de acces la sală și la clasă](../../04-sali/eligibilitate/README.md) |
| Alt drept pentru manager | [Delegarea drepturilor și exemple de echipe](../../07-crm/drepturi/README.md) | [Izolarea datelor între săli](../../07-crm/izolare/README.md), [Navigarea web și structura interfeței Blade](../../07-crm/interfata/README.md) |
| O clasă nu apare | [Cum devine o regulă săptămânală o clasă](../../05-clase/recurenta/README.md) | [Calendarul zilnic, săptămânal și locurile](../../05-clase/sedinte/README.md), [Acasă, abonamente, acces și clase](../../08-mobile/mobil-club/README.md) |
| O cifră din dashboard pare greșită | [Cum se calculează statisticile sălii](../../07-crm/statistici/README.md) | [Casa, vânzările și reînnoirile](../../07-crm/casa/README.md), [Intrare, ieșire și grad de ocupare](../../04-sali/vizite/README.md) |
| O problemă la exerciții | [Exerciții de forță și cardio](../../06-jurnal/exercitii/README.md) | [Serii, repetări și volum](../../06-jurnal/seturi/README.md), [Datele și graficele de progres personal](../../06-jurnal/progres/README.md) |

## Trei lucruri care se numesc „antrenament”

**Workout** este însemnarea privată din jurnalul unui membru. **TrainingSession** este o clasă datată a unei săli, la care pot exista rezervări. **Ședința personală de 90 de minute** apare în [Orarul antrenorilor](../../07-crm/antrenori/README.md) și se păstrează separat de clasele de grup.

Aplicația web a membrului și CRM-ul au interfețe și mecanisme de autentificare diferite. Pentru CRM nu e necesar să pornești Expo. Vezi [Pornire locală și instalare](../../01-proiect/pornire/README.md).

## În proiect

- [routes/api.php](../../../routes/api.php)
- [routes/web.php](../../../routes/web.php)
- [routes/crm.php](../../../routes/crm.php)
- [bootstrap/app.php](../../../bootstrap/app.php)
- [mobile/src/api.js](../../../mobile/src/api.js)
- [app/Services/Crm/Checkout.php](../../../app/Services/Crm/Checkout.php)
- [app/Services/GymVisitService.php](../../../app/Services/GymVisitService.php)
