[Fitline](../../README.md) / [Aplicația membrului](../README.md)

# Inventarul celor 59 de ecrane Expo

`_layout.jsx` și Expo Router pornesc navigarea. Ruta `/screen/{number}` trece prin `MobileScreen`. În modul de previzualizare `/design/{number}` se folosește reprezentarea de design. Taburile principale sunt Acasă 1, Clase 3, Jurnal 8, Progres 55 și Profil 13. Ecranele 17, 18 și 40–44 sunt marcate publice. Pentru celelalte, lipsa sesiunii duce la autentificare.

## Cum se citește tabelul

Sunt 40 de asocieri în `liveScreens`, trei ecrane tratate de `Auth` și unul de `ExploreFilters`. Restul de 15 folosesc `DesignScreen` ca rezervă. O componentă poate conține acțiuni parțiale sau demonstrative. Dacă lipsesc parametrii ceruți, chiar și o pagină cu o componentă dedicată poate afișa date demonstrative. Titlul provine din `screenTitles`, iar linkul deschide modelul JSON vizual.

| Nr. | Titlu și model vizual | Componentă | Parametri verificați |
|---|---|---|---|
| 1 | [Acasă](../../../mobile/src/design/screen-1.json) | Home | — |
| 2 | [Abonamentele mele](../../../mobile/src/design/screen-2.json) | Memberships | — |
| 3 | [Program clase](../../../mobile/src/design/screen-3.json) | Classes | — |
| 4 | [Detalii clasă și rezervare](../../../mobile/src/design/screen-4.json) | ClassDetail | gym, session |
| 5 | [Explorează](../../../mobile/src/design/screen-5.json) | Explore | — |
| 6 | [Detalii sală](../../../mobile/src/design/screen-6.json) | Gym | gym |
| 7 | [Cod QR Acces Sală](../../../mobile/src/design/screen-7.json) | GymAccess | — |
| 8 | [Jurnal antrenamente](../../../mobile/src/design/screen-8.json) | Journal | — |
| 9 | [Săptămână nouă](../../../mobile/src/design/screen-9.json) | WeekForm | — |
| 10 | [Catalog exerciții](../../../mobile/src/design/screen-10.json) | Catalog | workout |
| 11 | [Progres · Volum](../../../mobile/src/design/screen-11.json) | Activity | — |
| 12 | [Progres · Timp](../../../mobile/src/design/screen-12.json) | Activity | — |
| 13 | [Profil](../../../mobile/src/design/screen-13.json) | Profile | — |
| 14 | [Rezervările mele](../../../mobile/src/design/screen-14.json) | MyBookings | — |
| 15 | [Finalizare comandă](../../../mobile/src/design/screen-15.json) | Plan | membership sau gym + plan |
| 16 | [Confirmare plată](../../../mobile/src/design/screen-16.json) | Payment | order pentru afișarea comenzii |
| 17 | [Autentificare](../../../mobile/src/design/screen-17.json) | Auth | — |
| 18 | [Creează cont](../../../mobile/src/design/screen-18.json) | Auth | — |
| 19 | [Antrenament nou](../../../mobile/src/design/screen-19.json) | WorkoutForm | week sau workout |
| 20 | [Antrenament activ](../../../mobile/src/design/screen-20.json) | Workout | workout |
| 21 | [Înregistrează setul](../../../mobile/src/design/screen-21.json) | SetForm | exercise |
| 22 | [Organizează exercițiile](../../../mobile/src/design/screen-22.json) | DesignScreen | — |
| 23 | [Exercițiu personalizat](../../../mobile/src/design/screen-23.json) | ExerciseForm | workout |
| 24 | [Finalizează antrenamentul](../../../mobile/src/design/screen-24.json) | WorkoutForm | workout |
| 25 | [Antrenament salvat](../../../mobile/src/design/screen-25.json) | Workout | workout |
| 26 | [Detalii antrenament](../../../mobile/src/design/screen-26.json) | Workout | workout |
| 27 | [Antrenamentele săptămânii](../../../mobile/src/design/screen-27.json) | Week | week |
| 28 | [Istoric activitate](../../../mobile/src/design/screen-28.json) | Activity | — |
| 29 | [Acasă · fără abonament](../../../mobile/src/design/screen-29.json) | Home | — |
| 30 | [Abonament expirat](../../../mobile/src/design/screen-30.json) | Plan | membership |
| 31 | [Schimbă sala activă](../../../mobile/src/design/screen-31.json) | Memberships | — |
| 32 | [Detalii abonament](../../../mobile/src/design/screen-32.json) | Plan | membership sau gym + plan |
| 33 | [Detalii Part Time](../../../mobile/src/design/screen-33.json) | Plan | membership sau gym + plan |
| 34 | [Filtre explorare](../../../mobile/src/design/screen-34.json) | ExploreFilters | — |
| 35 | [Căutare fără rezultate](../../../mobile/src/design/screen-35.json) | DesignScreen | — |
| 36 | [Rezervare confirmată](../../../mobile/src/design/screen-36.json) | DesignScreen | — |
| 37 | [Anulare rezervare](../../../mobile/src/design/screen-37.json) | DesignScreen | — |
| 38 | [Detalii antrenor](../../../mobile/src/design/screen-38.json) | Trainer | gym |
| 39 | [Plată nereușită](../../../mobile/src/design/screen-39.json) | DesignScreen | — |
| 40 | [Recuperare parolă](../../../mobile/src/design/screen-40.json) | DesignScreen | — |
| 41 | [Verifică emailul](../../../mobile/src/design/screen-41.json) | DesignScreen | — |
| 42 | [Resetare parolă](../../../mobile/src/design/screen-42.json) | DesignScreen | — |
| 43 | [Parolă actualizată](../../../mobile/src/design/screen-43.json) | DesignScreen | — |
| 44 | [Autentificare · eroare](../../../mobile/src/design/screen-44.json) | Auth | — |
| 45 | [Editează profilul](../../../mobile/src/design/screen-45.json) | DesignScreen | — |
| 46 | [Securitate și cont](../../../mobile/src/design/screen-46.json) | DesignScreen | — |
| 47 | [Schimbă parola](../../../mobile/src/design/screen-47.json) | DesignScreen | — |
| 48 | [Preferințe](../../../mobile/src/design/screen-48.json) | DesignScreen | — |
| 49 | [Ajutor și suport](../../../mobile/src/design/screen-49.json) | DesignScreen | — |
| 50 | [Istoric plăți](../../../mobile/src/design/screen-50.json) | PaymentHistory | — |
| 51 | [Ștergerea contului](../../../mobile/src/design/screen-51.json) | DesignScreen | — |
| 52 | [Evoluția unui exercițiu](../../../mobile/src/design/screen-52.json) | Activity | — |
| 53 | [Calendar activitate](../../../mobile/src/design/screen-53.json) | Activity | — |
| 54 | [Progres · fără date](../../../mobile/src/design/screen-54.json) | Activity | — |
| 55 | [Progres · Rezumat](../../../mobile/src/design/screen-55.json) | Activity | — |
| 56 | [Progres · Exerciții](../../../mobile/src/design/screen-56.json) | Activity | — |
| 57 | [Progres · Timp](../../../mobile/src/design/screen-57.json) | Activity | — |
| 58 | [Evoluție Ramat la cablu](../../../mobile/src/design/screen-58.json) | Activity | — |
| 59 | [Evoluție Genuflexiuni](../../../mobile/src/design/screen-59.json) | Activity | — |

Pentru a conecta un ecran nou verifică destinațiile, parametrii obligatorii, ruta API și stările de încărcare, lipsă date și eroare. Testează navigarea înapoi, deschiderea directă și expirarea sesiunii.

## În proiect

- [mobile/src/app/_layout.jsx](../../../mobile/src/app/_layout.jsx)
- [mobile/src/app/index.jsx](../../../mobile/src/app/index.jsx)
- [mobile/src/app/screen/\[number\].jsx](../../../mobile/src/app/screen/%5Bnumber%5D.jsx)
- [mobile/src/app/design/index.jsx](../../../mobile/src/app/design/index.jsx)
- [mobile/src/app/design/\[number\].jsx](../../../mobile/src/app/design/%5Bnumber%5D.jsx)
- [mobile/src/MobileScreen.jsx](../../../mobile/src/MobileScreen.jsx)
- [mobile/src/MainNavigation.jsx](../../../mobile/src/MainNavigation.jsx)
- [mobile/src/navigation.js](../../../mobile/src/navigation.js)
- [mobile/src/navigation.test.js](../../../mobile/src/navigation.test.js)
- [mobile/src/routeLinks.js](../../../mobile/src/routeLinks.js)
- [mobile/src/DesignScreen.jsx](../../../mobile/src/DesignScreen.jsx)
- [mobile/src/design/index.js](../../../mobile/src/design/index.js)
