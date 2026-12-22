[Fitline](../../README.md) / [Aplicația membrului](../README.md)

# Cum ajunge aplicația Expo la Laravel

`mobile/src/api.js` construiește baza din `EXPO_PUBLIC_API_URL` și elimină slash-urile finale. Baza trebuie să se termine cu `/api`. Fiecare funcție adaugă o cale precum `/user` sau `/v1/gyms`. Dacă baza conține deja `/v1`, autentificarea și rutele versionate vor ajunge la adrese greșite.

| Client | Adresă pentru dezvoltare |
|---|---|
| Browser pe calculatorul serverului sau simulator iOS local | `http://127.0.0.1:8000/api` implicit |
| Emulator Android standard | `http://10.0.2.2:8000/api` implicit |
| Telefon fizic | Adresa serverului accesibilă din rețeaua telefonului, incluzând portul și `/api` |

Pe telefon, `127.0.0.1` indică telefonul. Pentru test LAN folosește o rețea de încredere, ascultare pe IP-ul local relevant și variabila din `mobile/.env`. Repornește Expo. Verifică mai întâi ruta de stare `/` din browserul dispozitivului.

`request` trimite JSON și Bearer dacă există token, transmite semnalul de anulare și extrage primul mesaj de validare sau mesajul general. Pentru Expo web, `config/cors.php` se aplică pe `api/*` și include `localhost` și `127.0.0.1` pe 5173 și 8081, plus `FRONTEND_URL`. Originea include și portul. Pentru mecanismul de autentificare vezi [Sesiunea, memoria temporară și paginarea](../../08-mobile/sesiune/README.md).

## În proiect

- [mobile/src/api.js](../../../mobile/src/api.js)
- [mobile/.env.example](../../../mobile/.env.example)
- [config/cors.php](../../../config/cors.php)
- [mobile/README.md](../../../mobile/README.md)
- [tests/Feature/FrontendIntegrationTest.php](../../../tests/Feature/FrontendIntegrationTest.php)
