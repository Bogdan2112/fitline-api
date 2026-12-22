[Fitline](../../README.md) / [Operare, teste și diagnostic](../README.md)

# Diagnostic după simptom

Începe cu mediul, URL-ul complet fără token, ora și fusul, ID-ul sălii și modulul. Pentru o eroare API păstrează codul HTTP și mesajul fără informații personale. Pentru CRM verifică sesiunea, pagina și drepturile.

| Simptom | Verificări în ordine |
|---|---|
| Aplicația nu se conectează | Serverul răspunde la `/`, portul corespunde, baza conține `/api`, originea web e permisă. Vezi [Cum ajunge aplicația Expo la Laravel](../../08-mobile/conexiune/README.md). |
| Login CRM respins sau cod expirat | Verifică tipul contului, accesul efectiv, limita de încercări și [Autentificare CRM și codul de activare](../../07-crm/login-crm/README.md). |
| 419 la formular | Reîncarcă pagina, verifică cookie-ul sesiunii, protocolul, domeniul și CSRF. |
| Sală invizibilă sau 403 | Verifică [Izolarea datelor între săli](../../07-crm/izolare/README.md) și dreptul pe pagină. La API verifică starea activă. |
| Abonament activ dar intrare refuzată | Verifică [Regula comună de acces la sală și la clasă](../../04-sali/eligibilitate/README.md), programul, fotografia și vizita din altă sală. |
| Planul nu apare la casă | Verifică sala, starea planului și moneda MDL. |
| Calendar gol | Verifică intervalul local, regula, antrenorul și ultima rulare a [Generarea automată a calendarului](../../05-clase/scheduler/README.md). |
| Date diferite pe mobil și în CRM | Verifică identitatea, sala, perioada locală, paginarea și [Sesiunea, memoria temporară și paginarea](../../08-mobile/sesiune/README.md). |
| Încasări diferite de contractele active | Compară data vânzării cu începutul, reînnoirea, anularea și [Cum se calculează statisticile sălii](../../07-crm/statistici/README.md). |
| Imagini indisponibile | Separă galeria publică de identificarea privată în [Galeria publică, imaginile private și resursele vizuale](../../09-operare/fisiere/README.md). |
| Căutarea exercițiilor eșuează | Verifică integrarea [Căutare și import din WorkoutX](../../06-jurnal/workoutx/README.md) și ruta veche din [Rute de studiu, versiuni și trasare](../../02-backend/legacy/README.md). |

```powershell
php artisan route:list --except-vendor --no-interaction
php artisan migrate:status --no-interaction
php artisan schedule:list --no-interaction
```

Canalul de log este definit în `config/logging.php`. Pentru jurnalul local verifică `storage/logs/`. Nu distribui loguri brute cu tokenuri, coduri de activare, imagini sau date ale membrilor.

## În proiect

- [config/logging.php](../../../config/logging.php)
- [config/session.php](../../../config/session.php)
- [bootstrap/app.php](../../../bootstrap/app.php)
- [routes/api.php](../../../routes/api.php)
- [routes/crm.php](../../../routes/crm.php)
- [routes/console.php](../../../routes/console.php)
