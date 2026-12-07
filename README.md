# Fitline

A multi-gym fitness application with a Laravel REST API and an Expo / React Native member app.

The API lives at the repository root. The member app lives in [mobile/](mobile/README.md). Current status and implementation history are recorded in [LEARNING_PROGRESS.md](LEARNING_PROGRESS.md).

**Stack:** PHP 8.4 · Laravel 13 · Sanctum · MySQL / SQLite · Expo 58 · React Native 0.88 · React 19.

## Current functionality

| Area | Available |
| --- | --- |
| Authentication | Registration, bearer-token sign-in, current user and sign-out. |
| Discovery | Gym/plan search, filters, sorting and numbered pagination. |
| Gym details | Animated horizontal gallery, opening hours, facilities, recurring presentation schedule and searchable membership offers. |
| Memberships | Own memberships, active gym selection, access rules and plan duration selection. Checkout is a preview; payment remains pending. |
| Classes | Generated sessions, remaining places, eligibility checks and current/next-week browsing. Presentation schedules do not show booking availability. |
| Booking API | Create, list and cancel bookings with ownership and capacity checks. Final member-facing submission remains pending. |
| Recurring sessions | Time-zone-aware generation for the current week and, from Friday, the next week. Reruns do not duplicate rule-based sessions. |
| Journal | Weeks, workouts, strength exercises, cardio duration and sets; compact rows and numbered history pages. |
| Exercise entry | Suggestion menu, custom exercises and automatic optional WorkoutX lookup; adding an exercise returns to the workout. |
| Sets | Inline editing, empty new-set fields and comparison with the previous exercise session. |
| Progress | Volume/time charts, exercise records, historical week navigation and compact activity calendar. Missing durations remain unknown. |

## Run the API

Requirements: PHP 8.4, Composer and the database extension for MySQL or SQLite. For a fresh SQLite setup:

```bash
git clone https://github.com/Bogdan2112/fitline-api.git
cd fitline-api
composer install
php -r "file_exists('.env') || copy('.env.example', '.env');"
php -r "file_exists('database/database.sqlite') || touch('database/database.sqlite');"
php artisan key:generate --no-interaction
php artisan migrate --no-interaction
php artisan serve --no-interaction
```

Configure the database in `.env` before migrations. For an existing installation, keep the current environment and migrate without resetting the database.

## Local demo data

These seeders are restricted to local/testing environments. They prepare demo gyms, memberships, sessions, presentation rules, discovery fields and historical workouts:

```bash
php artisan db:seed --class=WeeklyDemoScheduleSeeder --no-interaction
php artisan db:seed --class=TrainingScheduleSeeder --no-interaction
php artisan db:seed --class=GymPresentationDemoSeeder --no-interaction
php artisan db:seed --class=ExploreDemoSeeder --no-interaction
php artisan db:seed --class=WorkoutHistoryDemoSeeder --no-interaction
```

Demo credentials: **member@fitline.example** / **password**. The weekly demo seeder prepopulates eight weeks of sessions; fixture data is separate from normal Friday generation.

```bash
php artisan training-sessions:generate --no-interaction
php artisan schedule:work --no-interaction
```

The scheduled command fills the current week in each gym's local time zone and also the following week from Friday onward. Deployment needs Laravel's scheduler configured; this repository does not install a Windows service or server cron.

## Run the member app

Start the API, then open a second terminal:

```bash
cd mobile
npm ci
npm run web
```

On PowerShell, use `npm.cmd ci` and `npm.cmd run web` if execution policy blocks `npm.ps1`. See [mobile/README.md](mobile/README.md) for API address configuration and native targets. Local Expo web origins on port 8081 are allowed by the API; set `FRONTEND_URL` for another browser origin.

WorkoutX requires `WORKOUTX_API_KEY` in the backend `.env`. History suggestions and custom exercise creation remain available without it.

## API entry points

Sign in with `POST /api/login`. Authenticated requests use `Authorization: Bearer <token>` and `Accept: application/json`.

| Request | Purpose |
| --- | --- |
| `GET /api/v1/explore/gyms`, `/explore/plans`, `/explore/options` | Filtered discovery and filter options. |
| `GET /api/v1/gyms/{gym}` | Photos, opening hours, facilities and presentation schedule. |
| `GET /api/v1/gyms/{gym}/membership-plans` | Available plans. |
| `GET /api/v1/gyms/{gym}/training-sessions?date=YYYY-MM-DD` | Generated sessions for a local date. |
| `GET /api/v1/gyms/{gym}/training-sessions?week=YYYY-MM-DD` | Sessions for the containing Monday–Sunday week. Use either `date` or `week`. |
| `GET /api/v1/memberships`, `/bookings` | Own memberships and bookings. |
| `GET /api/v1/journal/weeks?year=2026&per_page=6` | Paginated journal summaries. |
| `GET /api/v1/progress` | Own workout history from the last year. |
| `GET /api/v1/exercises/{exercise}/previous` | Previous matching exercise session. |

## Verification

```bash
php artisan test --compact
php vendor/bin/pint --dirty --format agent
cd mobile
npm run lint
npm run typecheck
node --test src/*.test.js
```

Latest verification, 7 December 2026: **218 backend tests / 749 assertions**, **25 frontend tests**, lint and typecheck passed. Backend tests use in-memory SQLite. Browser checks cover mobile widths; physical-device testing and real multi-process MySQL contention checks remain pending.

## Remaining work

- Membership payment simulator, purchase and activation.
- Final member-facing booking submission and simultaneous last-place request verification.
- Active workout timer and measured-duration persistence. The UI currently displays recorded durations.
- QR visits, check-in/check-out, occupancy and notifications.
- Profile editing, password recovery and remaining account screens.
- Physical-device validation; owner/staff CRM in a later phase.

## Design preview

These are prototype images, not screenshots of the running app. Later screens also use [the current Figma file](https://www.figma.com/design/w3ujnm7neO9ClYD9SlZZZM/Untitled?node-id=0-1) and supplied HTML references.

| Home | Classes | Journal |
| :---: | :---: | :---: |
| <img src="docs/fitline/home.png" width="220" alt="Home design"> | <img src="docs/fitline/classes.png" width="220" alt="Classes design"> | <img src="docs/fitline/journal.png" width="220" alt="Journal design"> |
