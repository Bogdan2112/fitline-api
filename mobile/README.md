# Fitline mobile

Expo 58 / React Native member app for the Laravel API in the repository root.

## Start

Start the API first, then run from this directory:

```bash
npm ci
npm run web
```

On PowerShell use `npm.cmd ci` and `npm.cmd run web` if `npm.ps1` is blocked. Native targets use `npm run android` or `npm run ios` with the corresponding development environment; physical-device validation remains pending.

## API address

Copy `.env.example` to `.env` to override `EXPO_PUBLIC_API_URL`. Keep existing values if the file already exists. Defaults: `http://127.0.0.1:8000/api` for web/iOS, `http://10.0.2.2:8000/api` for the Android emulator. A physical phone needs an API address reachable from that phone; these defaults do not configure a physical device.

Only public configuration belongs in `EXPO_PUBLIC_*` variables. Keep the WorkoutX secret in the backend environment.

Prepare demo data using the [root README](../README.md). Demo account: `member@fitline.example` / `password`.

## Google Maps

Set these public values in this directory's `.env` and restart Expo:

```dotenv
EXPO_PUBLIC_GOOGLE_MAPS_API_KEY=your_google_maps_key
EXPO_PUBLIC_GOOGLE_MAPS_MAP_ID=DEMO_MAP_ID
```

The web map uses Maps JavaScript API. Restrict the key to the appropriate websites and API; use your own map ID for deployment. Keep actual keys out of `.env.example` and Git. A quota or authorization failure shows an unavailable-map message while results remain usable.

Explore keeps its map instance and camera while switching between independent gym/plan searches. Marker previews retain the gym card design; “Vezi abonamentele” filters the same result list, preserving the selected plan type, price and duration. Plan cards open the individual plan directly. “Arată rezultatele” fits the visible search results.

Google Maps is currently integrated on web only. Native targets retain the existing OpenStreetMap map; adding a native Google Maps container and testing on a physical phone were deferred. No `react-native-webview` dependency has been installed.

## Included

- Home, memberships, gym/plan exploration, filters and pagination.
- Photo galleries, opening hours, presentation schedules and compact searchable offers.
- Backend trainer profiles, specialties, experience and trainer-specific weekly classes.
- Membership class schedule, current/next-week navigation and eligibility checks.
- Compact workout journal, exercise suggestion menu, cardio and inline sets.
- Week/month volume and time bars; 3-month, 6-month and year line charts; historical weeks, weight/volume exercise evolution and activity calendar.
- Browser session persistence and consistent membership card backgrounds across screens.

Payment, final booking submission, active workout timing, QR visits and remaining account actions are unfinished. Workout time displays recorded duration when available.

## Checks

```bash
npm run lint
npm run typecheck
node --test src/*.test.js
npx expo export --platform web
```

The tracked app is now `mobile/` inside `fitline-api`. The earlier standalone `C:\fitline-mobile` folder is not a separate Git repository; use this tracked folder for subsequent work and pushes.
