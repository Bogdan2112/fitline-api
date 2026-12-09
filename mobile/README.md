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

Android uses native Google Maps through `react-native-maps` 1.29.11; iOS uses its default native map provider. Marker selection opens a gym preview with details and, in plan mode, filtering on the same page. The map supports expansion and explicit result fitting while preserving the camera during filter changes. Expo Go supplies the native map configuration. A standalone Android build requires a separate Maps SDK for Android key/configuration; the web key alone does not configure it. Physical-device validation remains pending.

## Included

- Home, memberships, gym/plan exploration, filters and pagination.
- Photo galleries, opening hours, presentation schedules and compact searchable offers.
- Backend trainer profiles, specialties, experience and trainer-specific weekly classes.
- Membership class schedule, current/next-week navigation and eligibility checks.
- Class booking confirmation, upcoming/in-progress bookings under the profile and cancellation of upcoming bookings with confirmation. Booking changes invalidate cached booking and class data.
- Manual gym entry/exit with API membership checks and occupancy refreshed every 10 seconds while the relevant screen is focused. Expired visits stop contributing to occupancy.
- Compact workout journal, exercise suggestion menu, cardio and inline sets.
- Week/month volume and time bars; 3-month, 6-month and year line charts; historical weeks, weight/volume exercise evolution and activity calendar.
- Browser session persistence and consistent membership card backgrounds across screens.

Payment, active workout timing, QR scanning/validation and remaining account actions are unfinished. Gym entry/exit currently uses buttons; the QR artwork is not a working scanner or access credential. Workout time displays recorded duration when available.

After pulling the bookings/visits update, run `php artisan migrate --no-interaction` from the repository root to create `gym_visits`. The occupancy percentage uses a reference capacity of 30 and includes a stable simulated baseline for designated local demo gyms; it is not a measured per-gym capacity.

## Checks

```bash
npm run lint
npm run typecheck
node --test src/*.test.js
npx expo export --platform web
```

The tracked app is now `mobile/` inside `fitline-api`. The earlier standalone `C:\fitline-mobile` folder is not a separate Git repository; use this tracked folder for subsequent work and pushes.
