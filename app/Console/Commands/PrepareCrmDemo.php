<?php

namespace App\Console\Commands;

use App\Models\User;
use App\Services\Crm\Access;
use App\Services\Crm\DemoWorkspace;
use Database\Seeders\CrmDemoSeeder;
use Database\Seeders\CrmTrainerDemoSeeder;
use Illuminate\Console\Attributes\Description;
use Illuminate\Console\Attributes\Signature;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Spatie\Permission\Models\Role;
use Spatie\Permission\PermissionRegistrar;

#[Signature('crm:prepare-demo')]
#[Description('Pregătește baza izolată pentru Super admin demo fără să reseteze datele existente.')]
class PrepareCrmDemo extends Command
{
    public function handle(): int
    {
        if (! DemoWorkspace::isolated()) {
            $this->error('Este necesară o conexiune SQLite separată, în local sau testing.');

            return self::FAILURE;
        }
        $path = config('database.connections.crm_demo.database');
        if ($path !== ':memory:' && ! is_file($path) && ! touch($path)) {
            return self::FAILURE;
        }
        $store = config('permission.cache.store');
        $registrar = app(PermissionRegistrar::class);
        try {
            config(['permission.cache.store' => 'array']);
            $registrar->initializeCache();

            return $this->prepare();
        } finally {
            config(['permission.cache.store' => $store]);
            $registrar->initializeCache();
        }
    }

    private function prepare(): int
    {
        if ($this->call('migrate', ['--database' => 'crm_demo', '--no-interaction' => true]) !== self::SUCCESS) {
            return self::FAILURE;
        }
        DB::usingConnection('crm_demo', function (): void {
            DB::transaction(function (): void {
                if (User::where('email', DemoWorkspace::ADMIN)->exists()) {
                    return;
                }
                $admin = User::create(['email' => DemoWorkspace::ADMIN, 'name' => 'Super admin demo', 'password' => Str::random(48)]);
                $admin->assignRole(Role::findOrCreate(Access::ADMIN, 'web'));
                app()->call([new CrmDemoSeeder, 'run']);
                app()->call([new CrmTrainerDemoSeeder, 'run']);
            });
        });
        $this->info('Spațiul Super admin demo este pregătit.');

        return self::SUCCESS;
    }
}
