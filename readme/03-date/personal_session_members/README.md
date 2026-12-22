[Fitline](../../README.md) / [Baza de date](../README.md)

# Participanți · personal_session_members

Cheia compusă `personal_session_id` și `user_id` împiedică dublarea unui membru în aceeași ședință. Indexul separat pe cont susține verificările pentru suprapuneri. Ștergerea fizică a ședinței elimină legăturile în cascadă. Anularea păstrează istoricul.

Abonamentul este validat la creare. Lista celor înscriși nu reprezintă o dovadă de prezență la recepție.

Vezi [ședințele personale](../personal_sessions/README.md), [Orarul antrenorilor](../../07-crm/antrenori/README.md) și [migrarea](../../../database/migrations/2026_12_15_201108_add_crm_trainer_schedule.php).
