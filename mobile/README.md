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

Copy `.env.example` to `.env.local` to override `EXPO_PUBLIC_API_URL`. Defaults: `http://127.0.0.1:8000/api` for web/iOS, `http://10.0.2.2:8000/api` for the Android emulator. A physical phone needs an API address reachable from that phone.

Only public configuration belongs in `EXPO_PUBLIC_*` variables. Keep the WorkoutX secret in the backend environment.

Prepare demo data using the [root README](../README.md). Demo account: `member@fitline.example` / `password`.

## Included

- Home, memberships, gym/plan exploration, filters and pagination.
- Photo galleries, opening hours, presentation schedules and searchable offers.
- Membership class schedule, current/next-week navigation and eligibility checks.
- Compact workout journal, exercise suggestion menu, cardio and inline sets.
- Progress charts, historical weeks, exercise evolution and activity calendar.

Payment, final booking submission, active workout timing, QR visits and remaining account actions are unfinished. Workout time displays recorded duration when available.

## Checks

```bash
npm run lint
npm run typecheck
node --test src/*.test.js
npx expo export --platform web
```

The tracked app is now `mobile/` inside `fitline-api`. The earlier standalone `C:\fitline-mobile` folder is not a separate Git repository; use this tracked folder for subsequent work and pushes.
