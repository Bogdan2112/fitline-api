[Fitline](../../README.md) / [Baza de date și relațiile](../README.md)

# Tabele Laravel, Sanctum și Spatie

| Familie | Rol în proiect |
|---|---|
| `migrations` | Laravel consemnează migrările aplicate și loturile. Starea diferă între instalări. |
| `sessions` | Sesiuni web pentru CRM dacă driverul este database. |
| `password_reset_tokens` | Suportul brokerului folosit și la activarea administratorului. Expirarea configurată este 60 minute. |
| `personal_access_tokens` | Tokenurile Sanctum. Legătura polimorfă identifică deținătorul. Vezi [Autentificarea membrului și tokenurile Sanctum](../../02-backend/autentificare/README.md). |
| `roles`, `permissions` | Rolurile globale și permisiunile Spatie. Denumirile sunt configurabile. |
| `model_has_roles`, `model_has_permissions`, `role_has_permissions` | Leagă modelul de roluri și permisiuni, respectiv rolurile de permisiuni. Pentru rolul per locație se folosește separat [Apartenența la echipă · crm_staff](../../03-date/crm_staff/README.md). |
| `cache`, `cache_locks` | Valori temporare și blocări pentru driverul database. |
| `jobs`, `job_batches`, `failed_jobs` | Coada de lucru, loturi și încercări eșuate. Vezi [Coada de lucru și raportul de antrenament](../../09-operare/cozi/README.md). |

Nu confunda `sessions` (autentificare web) cu `training_sessions` (clase sportive). O resetare a cache-ului nu este echivalentă cu revocarea unui rol sau token.

## În proiect

- [config/auth.php](../../../config/auth.php)
- [config/permission.php](../../../config/permission.php)
- [config/sanctum.php](../../../config/sanctum.php)
- [config/cache.php](../../../config/cache.php)
- [config/session.php](../../../config/session.php)
- [config/queue.php](../../../config/queue.php)
