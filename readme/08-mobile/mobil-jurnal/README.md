[Fitline](../../README.md) / [Aplicația membrului](../README.md)

# Jurnalul și progresul în interfața mobilă

Flux de urmărit pentru un exercițiu nou în aplicație, cu numerele din [Inventarul celor 59 de ecrane Expo](../../08-mobile/navigare/README.md).

1. Din Jurnal 8 citește [Sumarul anual și zilele active](../../06-jurnal/jurnal/README.md), creează o săptămână prin 9 sau deschide săptămâna în 27. Dacă `meta.current_week` lipsește sau e nul, interfața permite crearea săptămânii curente.
2. Din 19 creează un antrenament în săptămâna aleasă. 20, 25 și 26 folosesc componenta `Workout` pentru stări diferite ale detaliului.
3. 10 deschide catalogul. `ExercisePicker` combină istoricul propriu și [Căutare și import din WorkoutX](../../06-jurnal/workoutx/README.md). 23 permite un exercițiu personalizat.
4. La forță, 21 salvează seria. În detaliu se poate compara cu [Ultima execuție a aceluiași exercițiu](../../06-jurnal/istoric/README.md). La cardio se transmite durata prin [Exerciții de forță și cardio](../../06-jurnal/exercitii/README.md).
5. Verifică reîncărcarea săptămânii și activității prin [Sesiunea, memoria temporară și paginarea](../../08-mobile/sesiune/README.md). Ecranele de activitate refolosesc `Activity` și calculele din [Datele și graficele de progres personal](../../06-jurnal/progres/README.md).

Fișierele de date conțin calcule testabile fără a porni interfața. Pentru o diferență între grafic și jurnal, verifică mai întâi datele sursă, perioada, gruparea exercițiilor și duratele necunoscute.

## În proiect

- [mobile/src/journal.jsx](../../../mobile/src/journal.jsx)
- [mobile/src/workoutDetail.jsx](../../../mobile/src/workoutDetail.jsx)
- [mobile/src/workoutData.js](../../../mobile/src/workoutData.js)
- [mobile/src/compactWorkout.test.js](../../../mobile/src/compactWorkout.test.js)
- [mobile/src/ExercisePicker.jsx](../../../mobile/src/ExercisePicker.jsx)
- [mobile/src/exercisePickerData.js](../../../mobile/src/exercisePickerData.js)
- [mobile/src/progress.jsx](../../../mobile/src/progress.jsx)
- [mobile/src/progressData.js](../../../mobile/src/progressData.js)
- [mobile/src/ui.jsx](../../../mobile/src/ui.jsx)
