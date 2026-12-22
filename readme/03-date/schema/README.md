[Fitline](../../README.md) / [Baza de date și relațiile](../README.md)

# Schema relațională și proprietatea datelor

Cheia de pornire pentru personal este sala selectată. Pentru membru este contul autentificat. Un abonament ajunge la sală prin plan. O rezervare ajunge la sală prin ședință. Un antrenament din jurnal ajunge la membru prin săptămână.

```mermaid
erDiagram
    users ||--o{ gyms : owner_id
    users ||--o{ crm_staff : user_id
    gyms ||--o{ crm_staff : gym_id
    gyms ||--o{ gym_photos : gym_id
    gyms ||--o{ gym_opening_hours : gym_id
    gyms ||--o{ membership_plans : gym_id
    membership_plans ||--o{ memberships : membership_plan_id
    users ||--o{ memberships : user_id
    users ||--o{ membership_orders : user_id
    membership_plans ||--o{ membership_orders : membership_plan_id
    memberships o|--o| membership_orders : membership_id
    gyms ||--o{ gym_visits : gym_id
    users ||--o{ gym_visits : user_id
    gyms ||--o{ trainers : gym_id
    trainers o|--o| crm_staff : trainer_id
    trainers ||--o{ personal_sessions : trainer_id
    gyms ||--o{ personal_sessions : gym_id
    users ||--o{ personal_sessions : coach_id
    personal_sessions ||--o{ personal_session_members : personal_session_id
    users ||--o{ personal_session_members : user_id
    gyms ||--o{ training_schedules : gym_id
    trainers o|--o{ training_schedules : trainer_id
    training_schedules o|--o{ training_sessions : training_schedule_id
    trainers o|--o{ training_sessions : trainer_id
    gyms ||--o{ training_sessions : gym_id
    training_sessions ||--o{ bookings : training_session_id
    users ||--o{ bookings : user_id
    gyms ||--o{ crm_products : gym_id
    gyms ||--o{ crm_sales : gym_id
    users ||--o{ crm_sales : cashier_id
    memberships o|--o| crm_sales : membership_id
    crm_products o|--o{ crm_sales : product_id
    gyms ||--o{ crm_photos : gym_id
    users ||--o{ crm_photos : user_id
    gyms o|--o{ crm_events : gym_id
    users ||--o{ crm_events : actor_id
    users ||--o{ weeks : user_id
    weeks ||--o{ workouts : week_id
    workouts ||--o{ exercises : workout_id
    exercises ||--o{ sets : exercise_id
```

## Cum citești schema

Linia cu `owner_id` descrie proprietarul înregistrat. Permisiunea efectivă se decide în [Izolarea datelor între săli](../../07-crm/izolare/README.md). Legătura opțională a ședinței cu regula permite păstrarea ședințelor create separat. În vânzare, casierul este angajatul care a înregistrat operația. Cumpărătorul unui abonament este utilizatorul de pe contract.

Fiecare tabel de domeniu are o fișă în acest capitol. Pentru restul tabelelor vezi [Tabele Laravel, Sanctum și Spatie](../../03-date/infrastructura/README.md). Pentru modificarea schemei consultă [Ordinea migrărilor și evoluția schemei](../../03-date/migrari/README.md).
