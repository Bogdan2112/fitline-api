<?php

namespace App\Services\Crm;

use App\Models\Gym;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Facades\DB;

final class Access
{
    public const ADMIN = 'crm-super-admin';

    public const OWNER = 'crm-owner';

    public const PAGES = [
        'stats' => 'Statistici', 'reception' => 'Recepție', 'desk' => 'Casă',
        'contracts' => 'Contracte', 'catalog' => 'Abonamente și produse',
        'schedule' => 'Orar antrenori', 'team' => 'Echipă', 'settings' => 'Setări sală', 'audit' => 'Jurnal',
    ];

    public const ROLES = ['lead' => 'Manager principal', 'manager' => 'Manager', 'staff' => 'Angajat', 'trainer' => 'Antrenor'];

    public const DEFAULTS = [
        'lead' => ['stats', 'reception', 'desk', 'contracts', 'catalog', 'team', 'settings', 'audit'],
        'manager' => ['stats', 'reception', 'desk', 'contracts', 'team'],
        'staff' => ['reception', 'desk'],
        'trainer' => ['schedule'],
    ];

    private const LEVEL = ['admin' => 5, 'owner' => 4, 'lead' => 3, 'manager' => 2, 'staff' => 1, 'trainer' => 1];

    public function __construct(public readonly string $role, public readonly array $permissions) {}

    public static function gyms(User $user): Builder
    {
        $query = Gym::query();
        if ($user->hasRole(self::ADMIN)) {
            return $query;
        }

        return $query->where(function (Builder $gyms) use ($user): void {
            $gyms->whereIn('id', DB::table('crm_staff')->select('gym_id')->where('user_id', $user->id));
            if ($user->hasRole(self::OWNER)) {
                $gyms->orWhere('owner_id', $user->id);
            }
        });
    }

    public static function forGym(User $user, Gym $gym): self
    {
        if ($user->hasRole(self::ADMIN)) {
            return new self('admin', array_keys(self::PAGES));
        }
        if ($user->id === $gym->owner_id && $user->hasRole(self::OWNER)) {
            return new self('owner', array_keys(self::PAGES));
        }
        $staff = DB::table('crm_staff')->where(['gym_id' => $gym->id, 'user_id' => $user->id])->first();
        abort_if(! $staff, 404);

        $rights = json_decode($staff->permissions, true, flags: JSON_THROW_ON_ERROR);
        if (in_array('team', $rights, true)) {
            $rights[] = 'schedule';
        }

        return new self($staff->role, array_unique($rights));
    }

    public function canDelegate(string $role, array $permissions = []): bool
    {
        return in_array('team', $this->permissions, true)
            && isset(self::ROLES[$role]) && self::LEVEL[$this->role] > self::LEVEL[$role]
            && ! array_diff($permissions, $this->permissions)
            && ! (in_array($role, ['trainer', 'staff'], true) && in_array('team', $permissions, true))
            && ($role === 'trainer' || ! in_array('schedule', $permissions, true));
    }

    public static function log(User $actor, ?Gym $gym, string $action, array $details): void
    {
        DB::table('crm_events')->insert([
            'gym_id' => $gym?->id, 'actor_id' => $actor->id, 'action' => $action,
            'details' => json_encode($details, JSON_THROW_ON_ERROR | JSON_UNESCAPED_UNICODE), 'created_at' => now('UTC'),
        ]);
    }
}
