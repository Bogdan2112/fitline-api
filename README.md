# Fitline

**Documentație în română** · [Cuprins pe capitole](readme/README.md) · [Unde am rămas](readme/UNDE-AM-RAMAS.md) · [Ierarhia CRM](readme/07-crm/ierarhie/README.md)

A multi-gym fitness application with a Laravel REST API and an Expo / React Native member app.

The API lives at the repository root. The member app lives in [mobile/](mobile/README.md). See [current project status](readme/UNDE-AM-RAMAS.md) and the [learning history](LEARNING_PROGRESS.md).

**Stack:** PHP 8.4 · Laravel 13 · Sanctum · MySQL / SQLite · Expo 58 · React Native 0.88 · React 19.

## Current functionality

The [web CRM](readme/07-crm/README.md) shares the Laravel database with the member app. It supports gym-scoped roles, sales, check-ins, contracts, reporting and audit history. Simulated purchases in the member app create demo memberships and are separate from CRM sales.

| Area | Available |
| --- | --- |
| Authentication | Registration, bearer-token sign-in, current user and sign-out. Web sessions survive refresh when browser storage is available. |
| Discovery | One Explore page with independent gym/plan searches and filters, sorting and numbered pagination. Google Maps on web updates markers without recreating the map or resetting its camera. |
| Gym details | Animated horizontal gallery, opening hours, facilities, recurring presentation schedule and compact membership offers that open the selected plan directly. |
| Trainers | Gym-scoped profiles with photo, bio, experience, specialties and weekly classes linked by `trainer_id`. |
| Memberships | Own memberships, active gym selection, consistent gym-based card backgrounds, access rules and plan duration selection. Local test checkout creates orders and activates a demo membership after approval. |
| Classes | Generated sessions, remaining places, eligibility checks and current/next-week browsing. Presentation schedules do not show booking availability. |
| Bookings | Members can confirm bookings from class details, view their upcoming/in-progress bookings and cancel upcoming classes with confirmation. Ownership, membership access and capacity checks run in the API. |
| Gym visits | Manual check-in/check-out with membership access validation, one active gym per member and automatic visit expiry at the access cutoff. Home shows occupancy, refreshed every 10 seconds while focused. QR scanning is not implemented. |
| Recurring sessions | Time-zone-aware generation for the current week and, from Friday, the next week. Reruns do not duplicate rule-based sessions. |
| Journal | Explicitly named calendar weeks, workouts, strength exercises, cardio duration and sets; compact rows and numbered history pages. Weeks end on Monday at 00:00 Europe/Chisinau; an unstarted current week shows an action to create it. |
| Exercise entry | Suggestion menu, custom exercises and automatic optional WorkoutX lookup; adding an exercise returns to the workout. |
| Sets | Inline editing, empty new-set fields and comparison with the previous exercise session. |
| Progress | Daily bars for week/month volume and time; line charts for 3 months, 6 months and year. Exercise evolution offers weight/volume, historical week navigation and a compact activity calendar. Missing durations remain unknown. |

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

The 8 December evening update adds `2026_12_08_191825_create_gym_visits_table`; run `php artisan migrate --no-interaction` after pulling it to create the visit table.

## Agent handoff: local purchase flow (11 December 2026)

The local `main` branch includes the purchase flow from `codex/lucru-oficiu` through `4ec3b98`. The checkout is a **local simulator**. It does not contact a bank or charge money.

After pulling/merging, run `php artisan migrate --no-interaction` to apply `2026_12_11_094627_create_membership_orders_table`. Do not reset the existing database. Enable the simulator in the **backend** `.env`:

```dotenv
TEST_PAYMENTS_ENABLED=true
TEST_PAYMENTS_GYM_ID=3
```

Then run `php artisan config:clear --no-interaction` and reload the member app. On the office database, gym ID `3` is **Fitline Botanica**. Check the actual gym ID on another database and configure it accordingly. `.env`, database contents and generated `output/` files are not pushed; `.env.example` leaves test payments disabled by default. Existing active plans are reused; no additional seeding is required to test checkout.

### Purchase and activation

1. Open Fitline Botanica, choose a membership plan and duration, then continue with the test payment.
2. The API creates a `pending` order belonging to the authenticated user. Price, currency, duration and access conditions are copied from the server-side plan, not accepted from the client.
3. The local payment form accepts only the two fictitious cards below. The frontend sends a `test_card` identifier; it does not send the entered card number, expiry or CVV. The test-payment endpoint rejects those raw card fields.
4. An accepted card changes the order to `paid` and creates one membership with `is_demo=true`, starting at approval. A declined card changes it to `failed`; cancelling changes it to `cancelled`. Neither failure nor cancellation activates a membership.
5. Confirmation opens membership details (screen `32`), not the legacy expired-membership screen (`30`). The details header also reflects the actual membership status.
6. Membership/order caches are invalidated after payment. Orders can be reopened under **Profile → Payment history** (screen `50`); pending orders can be completed. Retry after refusal/cancellation creates a new order through checkout.

| Fictitious card | Result | Expiry | CVV |
| --- | --- | --- | --- |
| `4242 4242 4242 4242` | Approved | `12/30` | `123` |
| `4000 0000 0000 0002` | Declined | `12/30` | `123` |

The form also offers buttons to fill these test cards. Never use real card details. Repeated confirmation is idempotent: it does not create duplicate memberships. Only the order owner can read/pay it. Creation and payment are restricted to the configured test gym in `local`/`testing`, even if the flag is enabled in production. An active Weekend membership can still deny Friday access: membership validity and allowed access days are separate checks.

### Code map and verification

- Backend: `MembershipOrder`, `MembershipOrderService`, `MembershipOrderController`, payment form requests, `MembershipOrderResource`, and `services.test_payments`.
- Frontend: `mobile/src/payments.jsx` (checkout, payment form, history), `paymentData.js` (fictitious-card validation), `session.jsx` / resource hooks (cache invalidation), and `MembershipBackground.jsx` (shared membership/payment artwork). The plan details no longer show the gym photo below the membership card.
- Journal: `JournalService`, `JournalWeekResource`, and `mobile/src/journal.jsx`. The calendar interval is anchored to week creation, not the first workout. The current-week summary is supplied in `meta.current_week`, independently of history pagination/year filters. Delete confirmations now use the shared custom dialog.
- Focused checks: `php artisan test --compact tests/Feature/MembershipOrderApiTest.php tests/Feature/JournalApiTest.php`, plus `node --test src/paymentData.test.js src/membershipDisplay.test.js src/navigation.test.js` from `mobile/`.

The latest payment checks passed **15 backend tests / 92 assertions** and **2 card-validation tests**. Lint, typecheck, Pint and web export passed during implementation; subsequent membership-navigation/background/photo changes passed lint/typecheck, with 12 navigation/display tests passing for the details fix. These are scoped results, not a claim that the entire current suite was rerun. The user confirmed approval, refusal, cancellation and correct active-membership details in the app.

### Next step: processor sandbox

No maib API client, hosted checkout, signed callback or bank credentials are implemented. Do not describe the local simulator as a bank integration. Before replacing it, obtain test access from maib and confirm support for Fitline connecting multiple gyms, each receiving its own payments. Keep secrets in the backend environment. A real integration must verify the processor confirmation, order, amount and currency before activation, preserve idempotency and expose an HTTPS callback reachable by the processor. See the [official maib integration steps](https://docs.maibmerchants.md/e-commerce/ro/etape-si-cerinte-pentru-integrare/etapele-integrarii).

## Local demo data

These seeders are restricted to local/testing environments. They prepare demo gyms, memberships, sessions, presentation rules, discovery fields and historical workouts:

```bash
php artisan db:seed --class=WeeklyDemoScheduleSeeder --no-interaction
php artisan db:seed --class=TrainingScheduleSeeder --no-interaction
php artisan db:seed --class=GymPresentationDemoSeeder --no-interaction
php artisan db:seed --class=ExploreDemoSeeder --no-interaction
php artisan db:seed --class=TrainerSeeder --no-interaction
php artisan db:seed --class=ChisinauGymLocationsSeeder --no-interaction
php artisan db:seed --class=BaltiClassDescriptionsSeeder --no-interaction
php artisan db:seed --class=WorkoutHistoryDemoSeeder --no-interaction
```

Demo credentials: **member@fitline.example** / **password**. The weekly demo seeder prepopulates eight weeks of sessions; fixture data is separate from normal Friday generation.

Run `php artisan migrate --no-interaction` before these seeders on an existing checkout. `TrainerSeeder` adds real trainer records and assigns schedules/sessions to them. The location seeder supplies illustrative Chișinău coordinates and local addresses for existing demo gyms; these are demonstration locations, not verified business addresses. The Bălți seeder updates descriptions on existing sessions and recurring schedules.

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

## Google Maps on web

Copy `mobile/.env.example` to `mobile/.env`, preserving any existing local configuration, and set:

```dotenv
EXPO_PUBLIC_GOOGLE_MAPS_API_KEY=your_google_maps_key
EXPO_PUBLIC_GOOGLE_MAPS_MAP_ID=DEMO_MAP_ID
```

Use a key with Maps JavaScript API enabled and website restrictions for your development/production origins. Supply your own map ID for deployment. Restart Expo after changing environment values (`npm.cmd run web -- --clear` on PowerShell). Never commit a populated `.env` or put an actual key in `.env.example`.

Explore keeps one Google Maps instance while tabs, filters and results change. Selecting a marker shows the gym preview; “Vezi abonamentele” filters offers on the same page and keeps existing plan filters. Offer cards open concrete plan details; gym cards open gym details. “Arată rezultatele” explicitly fits the current markers. The initial empty map centers on Chișinău.

Quota or authentication errors can make the web map unavailable; the search and result list remain usable. Android now uses native Google Maps through `react-native-maps` 1.29.11, including markers, gym details, plan filtering and an expanded map. iOS uses its default native map provider. Expo Go supplies the native map configuration; a standalone Android build needs its own Maps SDK for Android key and signing restrictions. Physical-device validation of this integration remains pending.

## API entry points

Sign in with `POST /api/login`. Authenticated requests use `Authorization: Bearer <token>` and `Accept: application/json`.

| Request | Purpose |
| --- | --- |
| `GET /api/v1/explore/gyms`, `/explore/plans`, `/explore/options` | Filtered discovery and filter options. |
| `GET /api/v1/explore/locations/{mode}` | Matching map locations for `gyms` or `plans`, with photo, opening hours, facilities and matching offer count. |
| `GET /api/v1/gyms/{gym}` | Photos, opening hours, facilities and presentation schedule. |
| `GET /api/v1/gyms/{gym}/trainers`, `/trainers/{trainer}` | Active trainer list and profile scoped to the gym. |
| `GET /api/v1/gyms/{gym}/trainers/{trainer}/training-sessions` | That trainer's class schedule. |
| `GET /api/v1/gyms/{gym}/membership-plans` | Available plans. |
| `POST /api/v1/gyms/{gym}/membership-plans/{membershipPlan}/orders` | Create an own pending order for the configured local test gym. |
| `GET /api/v1/membership-orders`, `/membership-orders/{order}` | Own paginated purchase history and order details. |
| `POST /api/v1/membership-orders/{order}/test-payment` | Pay with `test_card`: `test_approved` or `test_declined`. Local simulator only. |
| `POST /api/v1/membership-orders/{order}/simulate` | Local outcome endpoint (`approved`, `declined`, `cancelled`); the current form uses it for cancellation. |
| `GET /api/v1/gyms/{gym}/training-sessions?date=YYYY-MM-DD` | Generated sessions for a local date. |
| `GET /api/v1/gyms/{gym}/training-sessions?week=YYYY-MM-DD` | Sessions for the containing Monday–Sunday week. Use either `date` or `week`. |
| `GET /api/v1/memberships`, `/bookings` | Own memberships and bookings. |
| `GET /api/v1/bookings?active=1` | Own bookings whose sessions have not ended, including sessions in progress. |
| `POST /api/v1/gyms/{gym}/training-sessions/{trainingSession}/bookings` | Reserve a class using `membership_id`. |
| `DELETE /api/v1/bookings/{booking}` | Cancel an own upcoming booking. |
| `GET /api/v1/gyms/{gym}/occupancy` | Current visit count, whether the member is inside and occupancy percentage. |
| `POST`, `DELETE /api/v1/gyms/{gym}/visit` | Check in or check out manually. |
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

Recorded verification before the 8 December evening update: **234 backend tests / 853 assertions**, **45 frontend tests**, Pint, lint, typecheck and web export passed. These are historical results, not a verification of the later bookings/visits update. Backend tests use in-memory SQLite. Browser checks covered mobile widths, map filtering, camera preservation and direct plan navigation; physical-device testing and real multi-process MySQL contention checks remain pending.

Occupancy uses a reference capacity of 30. In the local environment, designated demo gyms add a stable simulated baseline to the percentage; `count` remains the real active visit count. The percentage is an indicator, not a configured physical capacity for each gym.

## Remaining work

- Processor sandbox integration, verified payment callbacks and eventual real payments to each gym. Local simulated purchase/activation is implemented.
- Simultaneous last-place booking request verification against a real multi-process database setup.
- Active workout timer and measured-duration persistence. The UI currently displays recorded durations.
- QR scanning and validation, per-gym occupancy capacity configuration and notifications.
- Profile editing, password recovery and remaining account screens.
- Physical-device validation of native Google Maps.

### CRM trainers and personal training

The [trainer calendar](readme/07-crm/antrenori/README.md) is available in the CRM. Apply migrations with `php artisan migrate --no-interaction`. Under Team, assign an existing Fitline account to a trainer profile and optionally set weekly hours. Staff with team access can consult the gym’s calendars. Only the assigned trainer can book and cancel their own future personal sessions.

For local demonstration data, run `php artisan db:seed --class=CrmTrainerDemoSeeder --no-interaction` after `CrmDemoSeeder`. The seeder displays the generated password for `antrenor@puls-demo.example` only on first creation. See the [CRM demo guide](readme/09-operare/demo/README.md).

- **Trainer role.** Assign the trainer as a staff member at each gym where they work. Link their Fitline account to their trainer profile for that gym.
- **Personal schedule.** Trainers see their own assigned classes and personal training sessions together, with the date, start time and end time in the gym's local time zone.
- **Member selection.** Trainers can search and select members of the current gym for a personal training session. This role grants no access to member lists at other gyms.
- **Scheduling.** Trainers choose an available start time within their working hours. Each personal training session lasts **90 minutes**. For example, a session starting at 16:00 ends at 17:30. The session appears on the trainer's schedule with the selected members.

## Design preview

These are prototype images, not screenshots of the running app.

| Home | Classes | Journal |
| :---: | :---: | :---: |
| <img src="docs/fitline/home.png" width="220" alt="Home design"> | <img src="docs/fitline/classes.png" width="220" alt="Classes design"> | <img src="docs/fitline/journal.png" width="220" alt="Journal design"> |
