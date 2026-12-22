[Fitline](../../README.md) / [Proiect și instalare](../README.md)

# Ce documente existau și cum se citesc

Această documentație descrie copia locală verificată la 15 decembrie 2026. Pot exista fișiere noi fără commit. La o diferență între două note, confruntă ruta înregistrată cu implementarea, migrarea și testul care reproduce comportamentul.

| Document | Pentru ce merită consultat |
|---|---|
| [README principal](../../../README.md) | Instalare, funcționalități, API și propunerea de rol Antrenor |
| [README mobil](../../../mobile/README.md) | Expo, hărți și dependențe native |
| [Planul Fitline](../../../FITLINE_PLAN.md) | Decizii istorice de produs și algoritmul de recurență |
| [Progresul învățării](../../../LEARNING_PROGRESS.md) | Cronologia sesiunilor, decizii și verificări istorice |
| [Brief vizual](../../../rewpise.md) | Intenții de design și funcții propuse |
| [Curs Laravel](../../../docs/README_CURS_LARAVEL.md) | Explicații detaliate despre framework |
| [Traseul unei cereri](../../../docs/FLOW_REQUEST_LARAVEL.txt) | Exemplu cu ședințele unei săli |
| [Reluare din noiembrie](../../../docs/LARAVEL_RELUARE_2026-11-18.txt) | Context didactic anterior |
| [Specificația OpenAPI](../../../docs/openapi.yaml) | Punct de plecare pentru integrare. Compară acoperirea cu [Inventarul complet al rutelor HTTP](../../02-backend/rute/README.md) |

## Diferențe importante

- Planul din 1 decembrie lăsa automatizarea pentru mai târziu. Comanda și programarea la minut sunt acum în cod. Rularea procesului rămâne o sarcină de operare.
- [Plata de test](../../04-sali/plati-test/README.md) din Expo activează un abonament demo. Vânzarea la casă creează separat un contract și o încasare CRM.
- Referințele la directoare de lucru mai vechi din notițe sunt istorice. Folosește `mobile/` din acest proiect.
- Imaginile de design și valorile de test nu sunt dovada că un raport este funcțional. Vezi [Deciziile de design pentru CRM](../../10-plan/design/README.md) și [Unde am rămas](../../UNDE-AM-RAMAS.md).
