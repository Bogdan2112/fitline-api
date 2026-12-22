[Fitline](../../README.md) / [CRM pentru administrarea sălilor](../README.md)

# Recepția și lista celor prezenți

1. Operatorul selectează sala și introduce e-mailul membrului. `ReceptionController` caută contul printr-un abonament legat de sala respectivă. Existența unui contract istoric nu garantează intrarea.
2. Dacă lipsește imaginea cerută de sala curentă, operatorul poate folosi camera sau un fișier. Vezi [Fotografia de identificare la prima intrare](../../07-crm/fotografii/README.md).
3. `GymVisitService` verifică accesul efectiv, inclusiv dacă există o vizită în altă sală. La succes se înregistrează intrarea și evenimentul.
4. La ieșire, `{id}` este ID-ul vizitei prezente în sala curentă. Se caută titularul acelei vizite și se înregistrează ieșirea.

Fila **Prezenți** arată vizitele active. Fila **Istoric** (`?history=1`) include și vizitele încheiate. Aici se poate șterge fotografia unui membru. Lista este ordonată după momentul intrării și ID, câte 20 de vizite pe pagină. Contorul celor prezenți rămâne calculat la momentul curent în ambele file.

`crm.js` verifică actualizările la 15 secunde. Sare peste cerere când pagina e ascunsă sau focusul este în zona listei. La o eroare temporară afișează reîncercarea. O revocare de acces poate provoca reîncărcarea paginii.

Aceeași prezență este folosită în [Intrare, ieșire și grad de ocupare](../../04-sali/vizite/README.md) și [Cum se calculează statisticile sălii](../../07-crm/statistici/README.md). Un buton de acces în aplicație nu dovedește existența unui cititor fizic de coduri QR.

## Rute

| Metodă | Cale | Acțiune |
| --- | --- | --- |
| `POST` | `/crm/gyms/{gym}/entry` | `Crm\ReceptionController@enter` |
| `POST` | `/crm/gyms/{gym}/exit/{id}` | `Crm\ReceptionController@leave` |

## În proiect

- [app/Http/Controllers/Crm/ReceptionController.php](../../../app/Http/Controllers/Crm/ReceptionController.php)
- [app/Services/Crm/Dashboard.php](../../../app/Services/Crm/Dashboard.php)
- [resources/views/crm/reception.blade.php](../../../resources/views/crm/reception.blade.php)
- [public/crm.js](../../../public/crm.js)
- [tests/Feature/CrmOperationsTest.php](../../../tests/Feature/CrmOperationsTest.php)
