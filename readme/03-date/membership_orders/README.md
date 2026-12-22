[Fitline](../../README.md) / [Baza de date](../README.md)

# Comenzile de test · membership_orders

O comandă aparține unui utilizator și unui plan. Legătura opțională `membership_id` este unică. Doar aprobarea leagă o comandă de un abonament. Cheile externe restricționează ștergerea înregistrărilor referite. Indexul pe `user_id` și `created_at` servește istoricul membrului.

| Câmpuri | Rol |
|---|---|
| `id`, `user_id`, `membership_plan_id`, `membership_id` | Identificare și relații |
| `plan_name`, `price_amount`, `currency`, `duration_days`, `allowed_days`, `access_ends_at` | Copia condițiilor comerciale la momentul comenzii |
| `status`, `is_test`, `completed_at` | Starea, marcajul de test și momentul finalizării |
| `created_at`, `updated_at` | Creare și actualizare |

Vezi [plata de test](../../04-sali/plati-test/README.md), [modelul](../../../app/Models/MembershipOrder.php), [migrarea](../../../database/migrations/2026_12_11_094627_create_membership_orders_table.php) și [fabrica pentru teste](../../../database/factories/MembershipOrderFactory.php).
