<?php

namespace App\Console\Commands;

use App\Models\User;
use App\Services\Crm\Access;
use Illuminate\Console\Attributes\Description;
use Illuminate\Console\Attributes\Signature;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Password;
use Illuminate\Support\Str;
use Spatie\Permission\Models\Role;

#[Signature('crm:admin {email} {--create : Create a new account and print a single-use setup code} {--code : Issue a fresh setup code for a CRM admin} {--revoke}')]
#[Description('Grant or revoke CRM super administrator access for one account')]
class CrmAdmin extends Command
{
    public function handle(): int
    {
        $email = trim($this->argument('email'));
        if (! filter_var($email, FILTER_VALIDATE_EMAIL) || count(array_filter([$this->option('create'), $this->option('code'), $this->option('revoke')])) > 1) {
            $this->error('Invalid email or options.');

            return self::FAILURE;
        }

        return DB::transaction(function () use ($email): int {
            $user = User::where('email', $email)->lockForUpdate()->first();
            if ($this->option('create')) {
                if ($user) {
                    $this->error('Account already exists.');

                    return self::FAILURE;
                }
                $user = User::create(['email' => $email, 'name' => 'Administrator', 'password' => Str::random(64)]);
            }
            if (! $user) {
                $this->error('Account not found.');

                return self::FAILURE;
            }

            if ($this->option('code')) {
                if (! $user->hasRole(Access::ADMIN)) {
                    $this->error('Account is not a CRM administrator.');

                    return self::FAILURE;
                }
                $this->line(Password::createToken($user));

                return self::SUCCESS;
            }

            $role = Role::findOrCreate(Access::ADMIN, 'web');
            if ($this->option('revoke')) {
                Password::deleteToken($user);
                $user->removeRole($role);
            } else {
                $user->assignRole($role);
            }

            if ($this->option('create')) {
                $this->line(Password::createToken($user));
            } else {
                $this->info('CRM access updated.');
            }

            return self::SUCCESS;
        });
    }
}
