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
use Spatie\Permission\Models\Role;
use Yajra\DataTables\Facades\DataTables;

class UserController extends Controller
{
    /**
     * Display the User Management page.
     */
    public function index(): Response
    {
        $user = auth()->user();

        $roles = $user->can('users.assign-roles')
            ? Role::query()
                ->where('guard_name', 'web')
                ->orderBy('name')
                ->get(['id', 'name'])
            : [];

        return Inertia::render('Users/Index', [
            'roles' => $roles,
            'can' => [
                'create' => $user->can('users.create'),
                'edit' => $user->can('users.edit'),
                'delete' => $user->can('users.delete'),
                'assignRoles' => $user->can('users.assign-roles'),
            ],
        ]);
    }

    /**
     * Return server-side DataTables user data.
     */
    public function data(): JsonResponse
    {
        $query = User::query()
            ->with('roles:id,name')
            ->select([
                'id',
                'name',
                'email',
                'is_active',
                'created_at',
            ]);

        return DataTables::eloquent($query)
            ->addColumn('roles', function (User $user) {
                return $user->roles
                    ->pluck('name')
                    ->implode(', ');
            })
            ->addColumn('role_ids', function (User $user) {
                return $user->roles
                    ->pluck('id')
                    ->values();
            })
            ->addColumn('status', function (User $user) {
                return $user->is_active ? 'Active' : 'Inactive';
            })
            ->toJson();
    }

    /**
     * Store a new user.
     */
    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => [
                'required',
                'string',
                'email',
                'max:255',
                'unique:users,email',
            ],
            'password' => [
                'required',
                'string',
                'min:8',
                'confirmed',
            ],
            'roles' => ['sometimes', 'array'],
            'roles.*' => [
                'integer',
                Rule::exists('roles', 'id')
                    ->where('guard_name', 'web'),
            ],
        ]);

        if (
            ! empty($validated['roles']) &&
            ! $request->user()->can('users.assign-roles')
        ) {
            abort(403, 'You do not have permission to assign roles.');
        }

        DB::transaction(function () use ($validated) {
            $user = User::create([
                'name' => $validated['name'],
                'email' => $validated['email'],
                'password' => $validated['password'],
                'is_active' => true,
            ]);

            if (! empty($validated['roles'])) {
                $roles = Role::query()
                    ->where('guard_name', 'web')
                    ->whereIn('id', $validated['roles'])
                    ->get();

                $user->syncRoles($roles);
            }
        });

        return back()->with('success', 'User created successfully.');
    }

    /**
     * Update an existing user.
     */
    public function update(
        Request $request,
        User $user
    ): RedirectResponse {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => [
                'required',
                'string',
                'email',
                'max:255',
                Rule::unique('users', 'email')->ignore($user->id),
            ],
            'password' => [
                'nullable',
                'string',
                'min:8',
                'confirmed',
            ],
            'roles' => ['sometimes', 'nullable', 'array'],
            'roles.*' => [
                'integer',
                Rule::exists('roles', 'id')
                    ->where('guard_name', 'web'),
            ],
        ]);

        // Only check role-assignment permission when roles were submitted.
        if (
            array_key_exists('roles', $validated) &&
            ! $request->user()->can('users.assign-roles')
        ) {
            abort(403, 'You do not have permission to assign roles.');
        }

        DB::transaction(function () use ($validated, $user) {
            $user->name = $validated['name'];
            $user->email = $validated['email'];

            if (! empty($validated['password'])) {
                $user->password = $validated['password'];
            }

            $user->save();

            // Update roles only when the roles field was submitted.
            // If omitted, existing roles remain unchanged.
            if (array_key_exists('roles', $validated)) {
                $roles = Role::query()
                    ->where('guard_name', 'web')
                    ->whereIn('id', $validated['roles'] ?? [])
                    ->get();

                $user->syncRoles($roles);
            }
        });

        return back()->with('success', 'User updated successfully.');
    }

    /**
     * Activate or deactivate a user account.
     */
    public function toggleStatus(
        Request $request,
        User $user
    ): RedirectResponse {
        // Prevent users from deactivating their own accounts.
        if ($request->user()->id === $user->id) {
            return back()->withErrors([
                'user' => 'You cannot deactivate your own account.',
            ]);
        }

        // Protect the last active Administrator.
        if ($user->is_active && $user->hasRole('Administrator')) {
            $activeAdministrators = User::query()
                ->where('is_active', true)
                ->whereHas('roles', function ($query) {
                    $query->where('name', 'Administrator')
                        ->where('guard_name', 'web');
                })
                ->count();

            if ($activeAdministrators <= 1) {
                return back()->withErrors([
                    'user' => 'You cannot deactivate the last active Administrator.',
                ]);
            }
        }

        $user->is_active = ! $user->is_active;
        $user->save();

        // Revoke existing database sessions when deactivating.
        if (
            ! $user->is_active &&
            config('session.driver') === 'database'
        ) {
            DB::table('sessions')
                ->where('user_id', $user->id)
                ->delete();
        }

        $message = $user->is_active
            ? 'User account activated successfully.'
            : 'User account deactivated successfully.';

        return back()->with('success', $message);
    }
}
