<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Yajra\DataTables\Facades\DataTables;

class RoleController extends Controller
{
    /**
     * Display roles and available permissions.
     */
    public function index(): Response
    {
        $user = auth()->user();

        $permissions = Permission::query()
            ->where('guard_name', 'web')
            ->orderBy('name')
            ->get(['id', 'name']);

        $groups = $permissions
            ->groupBy(fn ($permission) => explode('.', $permission->name)[0])
            ->map(fn ($items, $group) => [
                'name' => $group,
                'permissions' => $items->values(),
            ])
            ->values();

        return Inertia::render('Roles/Index', [
            'permissionGroups' => $groups,
            'can' => [
                'create' => $user->can('roles.create'),
                'edit' => $user->can('roles.edit'),
                'delete' => $user->can('roles.delete'),
                'assignPermissions' => $user->can('permissions.assign'),
                'manageAdministrator' => $user->hasRole('Administrator'),
            ],
        ]);
    }

    /**
     * Return roles for DataTables.
     */
    public function data(): JsonResponse
    {
        $query = Role::query()
            ->where('guard_name', 'web')
            ->with('permissions:id,name')
            ->select('roles.*');

        return DataTables::eloquent($query)
            ->addColumn('users_count', function (Role $role) {
                return DB::table('model_has_roles')
                    ->where('role_id', $role->id)
                    ->where('model_type', User::class)
                    ->count();
            })
            ->addColumn('permissions', function (Role $role) {
                return $role->permissions
                    ->pluck('name')
                    ->implode(', ');
            })
            ->addColumn('permission_ids', function (Role $role) {
                return $role->permissions
                    ->pluck('id')
                    ->values()
                    ->all();
            })
            ->addColumn('is_protected', function (Role $role) {
                return $role->name === 'Administrator';
            })
            ->toJson();
    }

    /**
     * Create a role.
     */
    public function store(Request $request): RedirectResponse
    {
        abort_unless(
            $request->user()->can('roles.create'),
            403,
            'You do not have permission to create roles.'
        );

        $validated = $request->validate([
            'name' => [
                'required',
                'string',
                'max:100',
                'regex:/^[a-zA-Z0-9_-]+$/',
                Rule::unique('roles', 'name')
                    ->where('guard_name', 'web'),
            ],
            'permissions' => ['sometimes', 'array'],
            'permissions.*' => [
                'integer',
                'distinct',
                Rule::exists('permissions', 'id')
                    ->where('guard_name', 'web'),
            ],
        ]);

        if (array_key_exists('permissions', $validated)) {
            abort_unless(
                $request->user()->can('permissions.assign'),
                403,
                'You do not have permission to assign permissions.'
            );
        }

        DB::transaction(function () use ($validated) {
            $role = Role::create([
                'name' => $validated['name'],
                'guard_name' => 'web',
            ]);

            if (array_key_exists('permissions', $validated)) {
                $permissions = Permission::query()
                    ->where('guard_name', 'web')
                    ->whereIn('id', $validated['permissions'] ?? [])
                    ->get();

                $role->syncPermissions($permissions);
            }
        });

        return back()->with('success', 'Role created successfully.');
    }

    /**
     * Update a role.
     */
    public function update(
        Request $request,
        Role $role
    ): RedirectResponse {
        abort_unless($role->guard_name === 'web', 404);

        $user = $request->user();

        abort_unless(
            $user->can('roles.edit'),
            403,
            'You do not have permission to edit roles.'
        );

        $isAdministratorRole = $role->name === 'Administrator';

        if ($isAdministratorRole) {
            abort_unless(
                $user->hasRole('Administrator'),
                403,
                'Only an Administrator can edit the Administrator role.'
            );
        }

        $validated = $request->validate([
            'name' => [
                'required',
                'string',
                'max:100',
                'regex:/^[a-zA-Z0-9_-]+$/',
                $isAdministratorRole
                    ? Rule::in(['Administrator'])
                    : Rule::unique('roles', 'name')
                        ->where('guard_name', 'web')
                        ->ignore($role->id),
            ],
            'permissions' => ['sometimes', 'array'],
            'permissions.*' => [
                'integer',
                'distinct',
                Rule::exists('permissions', 'id')
                    ->where('guard_name', 'web'),
            ],
        ]);

        if (array_key_exists('permissions', $validated)) {
            abort_unless(
                $user->can('permissions.assign'),
                403,
                'You do not have permission to assign permissions.'
            );
        }

        DB::transaction(function () use (
            $validated,
            $role,
            $isAdministratorRole
        ) {
            if (!$isAdministratorRole) {
                $role->name = $validated['name'];
                $role->save();
            }

            if (array_key_exists('permissions', $validated)) {
                $permissionIds = $validated['permissions'] ?? [];

                /*
                 * Keep essential permissions on the Administrator role
                 * to prevent accidental loss of administrative access.
                 */
                if ($isAdministratorRole) {
                    $essentialPermissions = [
                        'dashboard.view',
                        'roles.view',
                        'roles.edit',
                        'permissions.assign',
                    ];

                    $essentialIds = Permission::query()
                        ->where('guard_name', 'web')
                        ->whereIn('name', $essentialPermissions)
                        ->pluck('id')
                        ->all();

                    $permissionIds = array_unique(array_merge(
                        $permissionIds,
                        $essentialIds
                    ));
                }

                $permissions = Permission::query()
                    ->where('guard_name', 'web')
                    ->whereIn('id', $permissionIds)
                    ->get();

                $role->syncPermissions($permissions);
            }
        });

        return back()->with('success', 'Role updated successfully.');
    }

    /**
     * Delete a role.
     */
    public function destroy(Role $role): RedirectResponse
    {
        abort_unless($role->guard_name === 'web', 404);

        abort_unless(
            request()->user()->can('roles.delete'),
            403,
            'You do not have permission to delete roles.'
        );

        if ($role->name === 'Administrator') {
            return back()->withErrors([
                'role' => 'The Administrator role cannot be deleted.',
            ]);
        }

        if ($role->users()->exists()) {
            return back()->withErrors([
                'role' => 'This role has assigned users and cannot be deleted.',
            ]);
        }

        $role->delete();

        return back()->with('success', 'Role deleted successfully.');
    }
}
