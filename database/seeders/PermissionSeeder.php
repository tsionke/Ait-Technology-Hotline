<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\PermissionRegistrar;

class PermissionSeeder extends Seeder
{
    public function run(): void
    {
        app(PermissionRegistrar::class)->forgetCachedPermissions();

        $permissions = [
            // Dashboard
            'dashboard.view',

            // User management
            'users.view',
            'users.create',
            'users.edit',
            'users.delete',
            'users.assign-roles',

            // Role and permission management
            'roles.view',
            'roles.create',
            'roles.edit',
            'roles.delete',
            'permissions.assign',

            // Call management
            'calls.view',
            'calls.create',
            'calls.edit',
            'calls.delete',
            'calls.assign',

            // Counseling cases
            'cases.view',
            'cases.create',
            'cases.edit',
            'cases.delete',
            'cases.view-confidential',

            // Referrals and follow-ups
            'referrals.view',
            'referrals.create',
            'referrals.edit',
            'referrals.manage',

            // Counselor availability
            'counselors.view-availability',
            'counselors.update-availability',
            'counselors.manage-availability',

            // Reports and monitoring
            'reports.view',
            'reports.export',
            'reports.manage',

            // System administration
            'audit-logs.view',
            'settings.manage',
        ];

        foreach ($permissions as $permission) {
            Permission::findOrCreate($permission, 'web');
        }

        app(PermissionRegistrar::class)->forgetCachedPermissions();
    }
}
