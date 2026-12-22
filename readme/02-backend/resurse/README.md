[Fitline](../../README.md) / [Laravel și contractele HTTP](../README.md)

# Răspunsuri JSON și API Resources

O resursă traduce modelul în contractul pe care îl consumă aplicația. Datele relaționale depind de ce a încărcat controlerul sau serviciul. `whenLoaded` poate omite o cheie, iar `whenCounted` poate omite un contor. Un câmp absent nu înseamnă automat zero.

- `GymResource` este reprezentarea compactă. `GymDetailResource` adaugă galerie, descriere și orar. `ExploreGymResource` este optimizată pentru listă.
- `MembershipPlanResource` descrie oferta. `MembershipResource` descrie condițiile cumpărate și starea calculată.
- La listarea rezervărilor, `training_session` poate fi inclusă. După creare, ID-ul este suficient pentru reîncărcarea datelor.
- Unele rute de jurnal răspund direct cu modele sau liste. `data()` și `list()` din aplicație tratează ambele forme.

## Câmpurile declarate în resurse

Lista de mai jos include și chei condiționale sau imbricate. `ExplorePlanResource` extinde rezultatul planului de bază. Urmează linkul clasei pentru structura exactă.

| Clasă | Chei declarate, inclusiv în obiectele interne |
| --- | --- |
| [BookingResource](../../../app/Http/Resources/BookingResource.php) | `id`, `training_session`, `user_id`, `training_session_id`, `created_at` |
| [ExploreGymResource](../../../app/Http/Resources/ExploreGymResource.php) | `id`, `name`, `city`, `area`, `address`, `description`, `timezone`, `facilities`, `photo_url`, `opening_hours`, `plans_count`, `min_price_per_30_days`, `currency` |
| [ExploreLocationResource](../../../app/Http/Resources/ExploreLocationResource.php) | `id`, `name`, `city`, `address`, `timezone`, `latitude`, `longitude`, `facilities`, `photo_url`, `opening_hours`, `plans_count` |
| [ExplorePlanResource](../../../app/Http/Resources/ExplorePlanResource.php) | `category`, `price_per_30_days`, `gym` |
| [GymDetailResource](../../../app/Http/Resources/GymDetailResource.php) | `id`, `name`, `description`, `city`, `address`, `area`, `facilities`, `timezone`, `contact_email`, `phone`, `photos`, `opening_hours`, `weekly_schedule` |
| [GymOpeningHourResource](../../../app/Http/Resources/GymOpeningHourResource.php) | `day_of_week`, `opens_at`, `closes_at`, `is_closed` |
| [GymPhotoResource](../../../app/Http/Resources/GymPhotoResource.php) | `id`, `url`, `sort_order` |
| [GymResource](../../../app/Http/Resources/GymResource.php) | `id`, `name`, `city`, `timezone`, `opening_hours` |
| [JournalWeekResource](../../../app/Http/Resources/JournalWeekResource.php) | `id`, `name`, `starts_on`, `ends_on`, `workouts_count`, `duration_seconds`, `active_days`, `is_current`, `workouts`, `created_at`, `exercises_count` |
| [MembershipPlanResource](../../../app/Http/Resources/MembershipPlanResource.php) | `test_payment_available`, `id`, `gym_id`, `name`, `description`, `image_url`, `price_amount`, `currency`, `duration_days`, `allowed_days`, `access_ends_at` |
| [MembershipOrderResource](../../../app/Http/Resources/MembershipOrderResource.php) | `id`, `status`, `is_test`, `membership_plan_id`, `membership_id`, `gym` (`id`, `name`), `plan_name`, `price_amount`, `currency`, `duration_days`, `allowed_days`, `access_ends_at`, `created_at`, `completed_at` |
| [MembershipResource](../../../app/Http/Resources/MembershipResource.php) | `id`, `membership_plan_id`, `plan_name`, `gym`, `price_amount`, `currency`, `duration_days`, `allowed_days`, `access_ends_at`, `starts_at`, `ends_at`, `status`, `is_demo` |
| [ProgressWorkoutResource](../../../app/Http/Resources/ProgressWorkoutResource.php) | `id`, `name`, `created_at`, `duration_seconds`, `volume`, `week`, `exercises`, `kind`, `target_muscle`, `mechanic`, `sets`, `kg`, `reps` |
| [TrainerResource](../../../app/Http/Resources/TrainerResource.php) | `id`, `gym_id`, `name`, `headline`, `bio`, `specialties`, `experience_years`, `photo_url` |
| [TrainingScheduleResource](../../../app/Http/Resources/TrainingScheduleResource.php) | `id`, `trainer_id`, `trainer`, `name`, `description`, `day_of_week`, `starts_at`, `duration_minutes` |
| [TrainingSessionResource](../../../app/Http/Resources/TrainingSessionResource.php) | `id`, `gym`, `gym_id`, `trainer_id`, `trainer`, `name`, `description`, `starts_at`, `ends_at`, `capacity`, `bookings_count`, `available_places`, `cancelled_at` |
| [WeekResource](../../../app/Http/Resources/WeekResource.php) | `id`, `name`, `workouts` |

## În proiect

- [mobile/src/api.js](../../../mobile/src/api.js)
