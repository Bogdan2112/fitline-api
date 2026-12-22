[Fitline](../../README.md) / [Aplicația membrului](../README.md)

# Hărțile web, Android și iOS

[Explore, filtrele de preț și harta](../../04-sali/explore/README.md) livrează puncte pentru harta modului selectat. Rezultatele de săli și planuri păstrează filtre separate. Alegerea unui marcaj arată un rezumat al sălii. „Vezi abonamentele” restrânge rezultatele după sală. „Arată rezultatele” încadrează punctele vizibile. O schimbare a filtrelor nu ar trebui să reseteze automat poziția hărții.

- **Web** · `ExploreMap.jsx` și `GoogleMapCanvas.web.jsx` folosesc Maps JavaScript API. Cheia publică și identificatorul hărții se citesc din [Configurare, medii și secrete](../../01-proiect/configurare/README.md). Pentru instalarea reală folosește restricții de domeniu și API și un ID propriu. Dacă furnizorul e indisponibil, lista rămâne utilă.
- **Android** · `ExploreMap.native.jsx` folosește `react-native-maps` cu Google. Expo Go și o aplicație instalabilă au configurații diferite. Buildul autonom necesită configurarea Maps SDK pentru Android.
- **iOS** · Se folosește furnizorul nativ implicit.

Verifică întâi dacă API-ul returnează coordonate pentru aceleași filtre. Apoi verifică furnizorul, cheia publică, cotele și consola. Coordonatele demonstrative din Chișinău sunt ilustrative. Validarea completă pe telefon fizic rămâne de efectuat.

## În proiect

- [mobile/src/ExploreMap.jsx](../../../mobile/src/ExploreMap.jsx)
- [mobile/src/ExploreMap.native.jsx](../../../mobile/src/ExploreMap.native.jsx)
- [mobile/src/GoogleMapCanvas.web.jsx](../../../mobile/src/GoogleMapCanvas.web.jsx)
- [mobile/src/googleMaps.js](../../../mobile/src/googleMaps.js)
- [mobile/src/googleMaps.test.js](../../../mobile/src/googleMaps.test.js)
- [mobile/src/mapPreviewData.js](../../../mobile/src/mapPreviewData.js)
- [mobile/src/mapPreviewData.test.js](../../../mobile/src/mapPreviewData.test.js)
- [mobile/src/exploreData.test.js](../../../mobile/src/exploreData.test.js)
- [mobile/app.json](../../../mobile/app.json)
- [mobile/README.md](../../../mobile/README.md)
