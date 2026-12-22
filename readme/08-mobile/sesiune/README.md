[Fitline](../../README.md) / [Aplicația membrului](../README.md)

# Sesiunea, memoria temporară și paginarea

`AppProviders` montează contextul sesiunii. La login, clientul cere tokenul, citește `/user` și abia apoi păstrează sesiunea. Pe dispozitiv folosește SecureStore, iar în browser `localStorage` cu cheia `fitline.session`. Nu copia valoarea în rapoarte de erori.

La relansare, `readSession` încearcă să recupereze contul. Un 401 pentru tokenul curent curăță sesiunea. O întrerupere de rețea permite reîncercarea. Logout apelează `/v1/logout`, apoi curăță starea locală. `activeGym` ține selecția curentă din interfață. Drepturile se verifică pe server.

## De ce datele pot rămâne vizibile după modificare

`useResource` păstrează răspunsurile 30 de secunde, cu o limită de 80 de resurse. O cerere în curs pentru aceeași cheie poate fi reutilizată. `invalidateJournal` anulează cererile și scoate din memorie cheile `journal:`. `invalidateBookings` face similar pentru rezervări și ședințe. Reviziile anunță ecranele să recitească datele. `invalidateMemberships` reîncarcă datele afectate de o plată, inclusiv istoricul de comenzi, planurile și abonamentele.

`usePagedResource` și `Pagination` gestionează paginile. Unele liste se citesc prin `allPages`, altele cer explicit până la 100 de elemente. Verifică apelul concret înainte de a presupune că o listă reprezintă toate datele. O vânzare CRM nu trimite automat un eveniment unui telefon deja deschis.

## În proiect

- [mobile/src/AppProviders.jsx](../../../mobile/src/AppProviders.jsx)
- [mobile/src/session.jsx](../../../mobile/src/session.jsx)
- [mobile/src/api.js](../../../mobile/src/api.js)
- [mobile/src/webSessionStore.js](../../../mobile/src/webSessionStore.js)
- [mobile/src/webSessionStore.test.js](../../../mobile/src/webSessionStore.test.js)
- [mobile/src/useResource.js](../../../mobile/src/useResource.js)
- [mobile/src/usePagedResource.js](../../../mobile/src/usePagedResource.js)
- [mobile/src/Pagination.jsx](../../../mobile/src/Pagination.jsx)
- [mobile/src/paginationData.js](../../../mobile/src/paginationData.js)
