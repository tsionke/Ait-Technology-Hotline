<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\User;
use Spatie\Permission\Models\Role;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\PermissionRegistrar;

class InitialAdminSeeder extends Seeder
{
    public function run(): void
    {
        app(PermissionRegistrar::class)->forgetCachedPermissions();

        $user = User::find(1);

        if (! $user) {
            throw new \RuntimeException('Initial administrator user was not found.');
        }

        $role = Role::firstOrCreate([
            'name' => 'Administrator',
            'guard_name' => 'web',
        ]);

        $permissions = Permission::where('guard_name', 'web')->get();

        $role->syncPermissions($permissions);

        $user->assignRole($role);

        app(PermissionRegistrar::class)->forgetCachedPermissions();

        $this->command->info('Administrator role assigned successfully.');
        $this->command->info('Permissions assigned: ' . $permissions->count());
    }
}
