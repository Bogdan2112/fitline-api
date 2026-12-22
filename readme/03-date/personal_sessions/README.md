[Fitline](../../README.md) / [Baza de date](../README.md)

# Ședințe personale · personal_sessions

`id` identifică programarea. `gym_id` este locația, `trainer_id` este profilul public, iar `coach_id` este contul responsabil la momentul creării. Calendarul filtrează după toate trei pentru a evita transferul programărilor către alt cont.

`starts_at` și `ends_at` delimitează cele 90 de minute în UTC. `cancelled_at` exclude o programare anulată din calendar și din verificarea suprapunerilor. `created_at` și `updated_at` păstrează momentele operațiilor. Indexurile acoperă căutarea pe cont și pe perechea sală–profil, împreună cu începutul.

Vezi [Orarul antrenorilor](../../07-crm/antrenori/README.md), [participanții](../personal_session_members/README.md) și [migrarea](../../../database/migrations/2026_12_15_201108_add_crm_trainer_schedule.php).
