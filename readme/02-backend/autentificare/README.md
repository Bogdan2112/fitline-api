[Fitline](../../README.md) / [Laravel și contractele HTTP](../README.md)

# Autentificarea membrului și tokenurile Sanctum

## De la cont la prima cerere

1. `POST /api/register` cere `name`, `email` unic și `password` de cel puțin 8 caractere. Modelul User aplică transformarea `hashed`. Răspunsul 201 conține utilizatorul. Înregistrarea nu acordă drepturi de personal.
2. `POST /api/login` verifică e-mailul și parola prin `Auth::attempt`. Dacă sunt acceptate, creează un token personal `api-token` și îl întoarce în câmpul `token`. Eșecul autentificării produce 401.
3. `GET /api/user` cu tokenul recitește contul. Expo îl păstrează în contextul sesiunii. Vezi [Sesiunea, memoria temporară și paginarea](../../08-mobile/sesiune/README.md).
4. `POST /api/v1/logout` șterge tokenul personal curent. Alte tokenuri emise pentru același cont au un ciclu separat.

```http
GET /api/v1/memberships HTTP/1.1
Accept: application/json
Authorization: Bearer <tokenul-sesiunii>
```

`throttle:api` este atașat explicit la login. Limitatorul definit în provider folosește patru cereri pe minut, după ID sau IP. Nu presupune că fiecare rută are aceeași limitare. Înregistrarea și autentificarea sunt în afara prefixului `v1`.

Un cont valid de membru nu acordă singur acces la CRM. Vezi [Autentificare CRM și codul de activare](../../07-crm/login-crm/README.md).

## Rute

| Metodă | Cale | Acțiune |
| --- | --- | --- |
| `POST` | `/api/login` | `AuthController@login` |
| `POST` | `/api/register` | `AuthController@register` |
| `GET` | `/api/user` | `Closure` |
| `POST` | `/api/v1/logout` | `AuthController@logout` |

## În proiect

- [app/Http/Controllers/AuthController.php](../../../app/Http/Controllers/AuthController.php)
- [app/Http/Requests/RegisterRequest.php](../../../app/Http/Requests/RegisterRequest.php)
- [app/Models/User.php](../../../app/Models/User.php)
- [config/auth.php](../../../config/auth.php)
- [config/sanctum.php](../../../config/sanctum.php)
- [app/Providers/AppServiceProvider.php](../../../app/Providers/AppServiceProvider.php)
- [mobile/src/session.jsx](../../../mobile/src/session.jsx)
