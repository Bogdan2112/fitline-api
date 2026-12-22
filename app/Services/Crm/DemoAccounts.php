<?php

namespace App\Services\Crm;

use App\Models\Gym;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

final class DemoAccounts
{
    public const ORIGIN = 'crm.demo_origin';

    public const ADMIN_PROFILE = ['name' => 'Super admin demo', 'label' => 'Administrare completă'];

    private const OWNER = 'demo@fitline.example';

    private const EMAILS = [
        self::OWNER,
        'echipa0@puls-demo.example',
        'echipa1@puls-demo.example',
        'echipa2@puls-demo.example',
        'echipa3@puls-demo.example',
        'echipa4@puls-demo.example',
        'antrenor@puls-demo.example',
    ];

    /** @param array<int, array{user: User, label: string}> $accounts */
    private function __construct(
        public readonly Gym $gym,
        public readonly array $accounts,
        private readonly ?User $admin,
    ) {}

    public static function forRequest(Request $request): ?self
    {
        $id = config('services.crm_demo_switch_gym_id');
        $actor = $request->user();
        if (! $id || ! $actor || ! app()->environment('local', 'testing')
            || ! in_array($request->ip(), ['127.0.0.1', '::1'], true)) {
            return null;
        }

        $gym = Gym::find($id);
        if (! $gym) {
            return null;
        }

        $users = User::with('roles')->whereIn('email', self::EMAILS)
            ->whereDoesntHave('ownedGyms', fn ($query) => $query->where('id', '!=', $gym->id))
            ->whereNotIn('id', DB::table('crm_staff')->select('user_id')->where('gym_id', '!=', $gym->id))
            ->get()->keyBy('email');
        $owner = $users->get(self::OWNER);
        if (! $owner || $owner->id !== $gym->owner_id || ! $owner->hasRole(Access::OWNER) || $owner->hasRole(Access::ADMIN)) {
            return null;
        }

        $accounts = [$owner->id => ['user' => $owner, 'label' => 'Proprietar']];
        $team = DB::table('crm_staff')->where('gym_id', $gym->id)->whereIn('user_id', $users->modelKeys())->get()->keyBy('user_id');
        foreach (self::EMAILS as $email) {
            $user = $users->get($email);
            $staff = $user ? $team->get($user->id) : null;
            if (! $staff || ! isset(Access::ROLES[$staff->role]) || $user->hasAnyRole([Access::ADMIN, Access::OWNER])) {
                continue;
            }
            $rights = json_decode($staff->permissions, true, flags: JSON_THROW_ON_ERROR);
            if (array_intersect(array_keys(Access::PAGES), $rights)) {
                $accounts[$user->id] = ['user' => $user, 'label' => self::label($staff->role, $rights)];
            }
        }

        if (! isset($accounts[$actor->id]) && ! $actor->hasRole(Access::ADMIN)) {
            return null;
        }
        $admin = self::originalAdmin($request);
        if ($admin) {
            $accounts[$admin->id] = ['user' => $admin, 'label' => 'Super admin'];
        }

        return new self($gym, $accounts, $admin);
    }

    /** @param list<string> $rights */
    public static function label(string $role, array $rights): string
    {
        $pages = array_intersect_key(Access::PAGES, array_flip($rights));

        return Access::ROLES[$role].($role === 'staff' ? ' · '.mb_strtolower(implode(', ', $pages)) : '');
    }

    /** @return array<int|string, array{name: string, label: string}> */
    public function profiles(): array
    {
        return ['admin-demo' => self::ADMIN_PROFILE]
            + array_map(fn (array $account) => [
                'name' => $account['user']->name, 'label' => $account['label'],
            ], $this->accounts);
    }

    private static function originalAdmin(Request $request): ?User
    {
        if ($request->user()->hasRole(Access::ADMIN)) {
            return $request->user();
        }
        $origin = $request->session()->get(self::ORIGIN);
        if (! $origin || $origin['as'] !== $request->user()->id) {
            return null;
        }
        $admin = User::find($origin['id']);

        return $admin && $admin->hasRole(Access::ADMIN)
            && hash_equals($origin['stamp'], hash('sha256', $admin->getAuthPassword())) ? $admin : null;
    }

    public function rememberOrigin(Request $request, User $target): void
    {
        if ($this->admin && ! $this->admin->is($target)) {
            $request->session()->put(self::ORIGIN, [
                'id' => $this->admin->id, 'as' => $target->id,
                'stamp' => hash('sha256', $this->admin->getAuthPassword()),
            ]);
        }
    }
}
