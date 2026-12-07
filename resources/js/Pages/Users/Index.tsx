
import { useEffect, useState, type FormEvent } from 'react';
import { Head, router, useForm } from '@inertiajs/react';
import {
    Search,
    Plus,
    Pencil,
    Power,
    X,
    Users,
    ShieldCheck,
    ChevronLeft,
    ChevronRight,
    LoaderCircle,
} from 'lucide-react';

import AppLayout from '@/Layouts/AppLayout';

interface Role {
    id: number;
    name: string;
}

interface UserRecord {
    id: number;
    name: string;
    email: string;
    roles: string;
    role_ids: number[];
    status: string;
    is_active: boolean;
    created_at: string;
}

interface UserPermissions {
    create: boolean;
    edit: boolean;
    delete: boolean;
    assignRoles: boolean;
}

interface Props {
    roles: Role[];
    can: UserPermissions;
}

interface TableResponse {
    data: UserRecord[];
    recordsTotal: number;
    recordsFiltered: number;
    draw: number;
}

export default function Index({ roles, can }: Props) {
    const [users, setUsers] = useState<UserRecord[]>([]);
    const [search, setSearch] = useState('');
    const [page, setPage] = useState(0);
    const perPage = 10;
    const [total, setTotal] = useState(0);
    const [loading, setLoading] = useState(true);
    const [refreshKey, setRefreshKey] = useState(0);

    const [modalOpen, setModalOpen] = useState(false);
    const [editingUser, setEditingUser] = useState<UserRecord | null>(null);

    const form = useForm({
        name: '',
        email: '',
        password: '',
        password_confirmation: '',
        roles: [] as number[],
    });

    const generalUserError = (
        form.errors as Record<string, string | undefined>
    ).user;

    const loadUsers = async () => {
        setLoading(true);

        try {
            const params = new URLSearchParams({
                draw: '1',
                start: String(page * perPage),
                length: String(perPage),
                'search[value]': search,
            });

            const response = await fetch(`/users/data?${params.toString()}`, {
                headers: {
                    Accept: 'application/json',
                    'X-Requested-With': 'XMLHttpRequest',
                },
                credentials: 'same-origin',
            });

            if (!response.ok) {
                throw new Error('Unable to load users.');
            }

            const result: TableResponse = await response.json();

            setUsers(result.data ?? []);
            setTotal(result.recordsFiltered ?? 0);
        } catch (error) {
            console.error(error);
            setUsers([]);
            setTotal(0);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const timeout = window.setTimeout(() => {
            void loadUsers();
        }, 300);

        return () => window.clearTimeout(timeout);
    }, [search, page, refreshKey]);

    const totalPages = Math.max(1, Math.ceil(total / perPage));

    const openCreateModal = () => {
        setEditingUser(null);

        form.reset();
        form.clearErrors();

        form.setData({
            name: '',
            email: '',
            password: '',
            password_confirmation: '',
            roles: [],
        });

        setModalOpen(true);
    };

    const openEditModal = (user: UserRecord) => {
        setEditingUser(user);

        form.clearErrors();

        form.setData({
            name: user.name,
            email: user.email,
            password: '',
            password_confirmation: '',
            roles: Array.isArray(user.role_ids)
                ? user.role_ids.map(Number)
                : [],
        });

        setModalOpen(true);
    };

    const closeModal = () => {
        setModalOpen(false);
        setEditingUser(null);

        form.reset();
        form.clearErrors();
    };

    const submitForm = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        const payload = {
            name: form.data.name,
            email: form.data.email,
            password: form.data.password,
            password_confirmation: form.data.password_confirmation,
            ...(can.assignRoles
                ? {
                      roles: Array.isArray(form.data.roles)
                          ? form.data.roles
                          : [],
                  }
                : {}),
        };

        const options = {
            preserveScroll: true,
            onSuccess: () => {
                closeModal();
                setRefreshKey((value) => value + 1);
            },
        };

        if (editingUser) {
            router.put(`/users/${editingUser.id}`, payload, options);
        } else {
            router.post('/users', payload, options);
        }
    };

    const toggleStatus = (user: UserRecord) => {
        const action = user.is_active ? 'deactivate' : 'activate';

        if (
            !window.confirm(
                `Are you sure you want to ${action} ${user.name}?`,
            )
        ) {
            return;
        }

        router.patch(
            `/users/${user.id}/status`,
            {},
            {
                preserveScroll: true,
                onSuccess: () => {
                    setRefreshKey((value) => value + 1);
                },
            },
        );
    };

    const toggleRole = (roleId: number, checked: boolean) => {
        const currentRoles = Array.isArray(form.data.roles)
            ? form.data.roles
            : [];

        const updatedRoles = checked
            ? [...new Set([...currentRoles, roleId])]
            : currentRoles.filter((id) => id !== roleId);

        form.setData('roles', updatedRoles);
    };

    return (
        <AppLayout>
            <Head title="User Management" />

            <div className="mx-auto max-w-7xl space-y-6">
                <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <h1 className="text-2xl font-bold text-[#0a1f44]">
                            User Management
                        </h1>

                        <p className="mt-1 text-sm text-[#5b6b86]">
                            Manage system users, accounts, and role assignments.
                        </p>
                    </div>

                    {can.create && (
                        <button
                            type="button"
                            onClick={openCreateModal}
                            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0057c6] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#0049a8]"
                        >
                            <Plus size={18} />
                            Add User
                        </button>
                    )}
                </header>

                <section className="grid gap-4 sm:grid-cols-2">
                    <article className="flex items-center gap-4 rounded-2xl border border-[#dce7f5] bg-white p-5 shadow-sm">
                        <div className="rounded-xl bg-[#e8f1ff] p-3 text-[#0057c6]">
                            <Users size={23} />
                        </div>

                        <div>
                            <p className="text-sm text-[#5b6b86]">
                                Total Users
                            </p>

                            <p className="text-2xl font-bold text-[#0a1f44]">
                                {total}
                            </p>
                        </div>
                    </article>

                    <article className="flex items-center gap-4 rounded-2xl border border-[#dce7f5] bg-white p-5 shadow-sm">
                        <div className="rounded-xl bg-[#e8f1ff] p-3 text-[#0057c6]">
                            <ShieldCheck size={23} />
                        </div>

                        <div>
                            <p className="text-sm text-[#5b6b86]">
                                Available Roles
                            </p>

                            <p className="text-2xl font-bold text-[#0a1f44]">
                                {roles.length}
                            </p>
                        </div>
                    </article>
                </section>

                <section className="overflow-hidden rounded-2xl border border-[#dce7f5] bg-white shadow-sm">
                    <div className="flex flex-col justify-between gap-4 border-b border-[#e7eef8] p-5 sm:flex-row sm:items-center">
                        <div>
                            <h2 className="font-semibold text-[#0a1f44]">
                                System Users
                            </h2>

                            <p className="mt-1 text-xs text-[#5b6b86]">
                                Search and manage registered accounts.
                            </p>
                        </div>

                        <div className="relative w-full sm:max-w-xs">
                            <Search
                                size={18}
                                className="absolute left-3 top-1/2 -translate-y-1/2 text-[#8da0bb]"
                            />

                            <input
                                type="search"
                                value={search}
                                onChange={(event) => {
                                    setSearch(event.target.value);
                                    setPage(0);
                                }}
                                placeholder="Search users..."
                                className="w-full rounded-xl border border-[#dce7f5] bg-white py-2.5 pl-10 pr-4 text-sm text-[#0a1f44] outline-none transition placeholder:text-[#9aabc1] focus:border-[#0057c6] focus:ring-2 focus:ring-[#0057c6]/10"
                            />
                        </div>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[850px] text-left text-sm">
                            <thead className="bg-[#f5f8fd] text-xs font-semibold uppercase tracking-wide text-[#5b6b86]">
                                <tr>
                                    <th className="px-5 py-4">#</th>
                                    <th className="px-5 py-4">User</th>
                                    <th className="px-5 py-4">Email</th>
                                    <th className="px-5 py-4">Roles</th>
                                    <th className="px-5 py-4">Status</th>
                                    <th className="px-5 py-4 text-right">
                                        Actions
                                    </th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-[#eef2f8]">
                                {loading ? (
                                    <tr>
                                        <td
                                            colSpan={6}
                                            className="py-12 text-center text-[#5b6b86]"
                                        >
                                            <LoaderCircle
                                                size={22}
                                                className="mx-auto animate-spin"
                                            />
                                            <p className="mt-2">
                                                Loading users...
                                            </p>
                                        </td>
                                    </tr>
                                ) : users.length === 0 ? (
                                    <tr>
                                        <td
                                            colSpan={6}
                                            className="py-12 text-center text-[#8da0bb]"
                                        >
                                            No users found.
                                        </td>
                                    </tr>
                                ) : (
                                    users.map((user, index) => (
                                        <tr
                                            key={user.id}
                                            className="transition hover:bg-[#f8faff]"
                                        >
                                            <td className="px-5 py-4 text-[#8da0bb]">
                                                {page * perPage + index + 1}
                                            </td>

                                            <td className="px-5 py-4">
                                                <div className="font-semibold text-[#0a1f44]">
                                                    {user.name}
                                                </div>
                                            </td>

                                            <td className="px-5 py-4 text-[#5b6b86]">
                                                {user.email}
                                            </td>

                                            <td className="px-5 py-4">
                                                <div
                                                    className="max-w-[220px] truncate text-[#5b6b86]"
                                                    title={user.roles}
                                                >
                                                    {user.roles ||
                                                        'No roles assigned'}
                                                </div>
                                            </td>

                                            <td className="px-5 py-4">
                                                <span
                                                    className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                                                        user.is_active
                                                            ? 'bg-green-50 text-green-700'
                                                            : 'bg-red-50 text-red-700'
                                                    }`}
                                                >
                                                    {user.is_active
                                                        ? 'Active'
                                                        : 'Inactive'}
                                                </span>
                                            </td>

                                            <td className="px-5 py-4">
                                                <div className="flex justify-end gap-2">
                                                    {can.edit && (
                                                        <button
                                                            type="button"
                                                            title="Edit user"
                                                            aria-label={`Edit ${user.name}`}
                                                            onClick={() =>
                                                                openEditModal(user)
                                                            }
                                                            className="rounded-lg p-2 text-[#0057c6] transition hover:bg-[#e8f1ff]"
                                                        >
                                                            <Pencil size={17} />
                                                        </button>
                                                    )}

                                                    {can.edit && (
                                                        <button
                                                            type="button"
                                                            title={
                                                                user.is_active
                                                                    ? 'Deactivate user'
                                                                    : 'Activate user'
                                                            }
                                                            aria-label={
                                                                user.is_active
                                                                    ? `Deactivate ${user.name}`
                                                                    : `Activate ${user.name}`
                                                            }
                                                            onClick={() =>
                                                                toggleStatus(user)
                                                            }
                                                            className={`rounded-lg p-2 transition ${
                                                                user.is_active
                                                                    ? 'text-red-600 hover:bg-red-50'
                                                                    : 'text-green-600 hover:bg-green-50'
                                                            }`}
                                                        >
                                                            <Power size={17} />
                                                        </button>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>

                    <div className="flex flex-col justify-between gap-3 border-t border-[#e7eef8] px-5 py-4 sm:flex-row sm:items-center">
                        <p className="text-xs text-[#5b6b86]">
                            Showing {total === 0 ? 0 : page * perPage + 1}
                            {' '}to {Math.min((page + 1) * perPage, total)}
                            {' '}of {total} users
                        </p>

                        <div className="flex items-center gap-2">
                            <button
                                type="button"
                                disabled={page === 0 || loading}
                                onClick={() =>
                                    setPage((value) => Math.max(0, value - 1))
                                }
                                title="Previous page"
                                aria-label="Previous page"
                                className="rounded-lg border border-[#dce7f5] p-2 text-[#5b6b86] transition hover:bg-[#f5f8fd] disabled:cursor-not-allowed disabled:opacity-40"
                            >
                                <ChevronLeft size={18} />
                            </button>

                            <span className="px-2 text-xs font-medium text-[#5b6b86]">
                                Page {page + 1} of {totalPages}
                            </span>

                            <button
                                type="button"
                                disabled={page + 1 >= totalPages || loading}
                                onClick={() => setPage((value) => value + 1)}
                                title="Next page"
                                aria-label="Next page"
                                className="rounded-lg border border-[#dce7f5] p-2 text-[#5b6b86] transition hover:bg-[#f5f8fd] disabled:cursor-not-allowed disabled:opacity-40"
                            >
                                <ChevronRight size={18} />
                            </button>
                        </div>
                    </div>
                </section>
            </div>

            {modalOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-[#0a1f44]/50 p-4">
                    <div className="my-auto w-full max-w-xl rounded-2xl bg-white shadow-2xl">
                        <div className="flex items-center justify-between border-b border-[#e7eef8] px-6 py-5">
                            <div>
                                <h2 className="text-lg font-bold text-[#0a1f44]">
                                    {editingUser ? 'Edit User' : 'Create User'}
                                </h2>

                                <p className="mt-1 text-xs text-[#5b6b86]">
                                    {editingUser
                                        ? 'Update user details and assigned roles.'
                                        : 'Enter the details for the new account.'}
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={closeModal}
                                title="Close"
                                aria-label="Close modal"
                                className="rounded-lg p-2 text-[#5b6b86] hover:bg-[#f5f8fd]"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <form onSubmit={submitForm} className="space-y-5 p-6">
                            <div>
                                <label className="mb-1.5 block text-sm font-medium text-[#0a1f44]">
                                    Full Name <span className="text-red-600">*</span>
                                </label>

                                <input
                                    type="text"
                                    value={form.data.name}
                                    onChange={(event) =>
                                        form.setData('name', event.target.value)
                                    }
                                    className="w-full rounded-xl border border-[#dce7f5] px-4 py-2.5 text-sm outline-none focus:border-[#0057c6] focus:ring-2 focus:ring-[#0057c6]/10"
                                    required
                                />

                                {form.errors.name && (
                                    <p className="mt-1 text-xs text-red-600">
                                        {form.errors.name}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label className="mb-1.5 block text-sm font-medium text-[#0a1f44]">
                                    Email Address <span className="text-red-600">*</span>
                                </label>

                                <input
                                    type="email"
                                    value={form.data.email}
                                    onChange={(event) =>
                                        form.setData('email', event.target.value)
                                    }
                                    className="w-full rounded-xl border border-[#dce7f5] px-4 py-2.5 text-sm outline-none focus:border-[#0057c6] focus:ring-2 focus:ring-[#0057c6]/10"
                                    required
                                />

                                {form.errors.email && (
                                    <p className="mt-1 text-xs text-red-600">
                                        {form.errors.email}
                                    </p>
                                )}
                            </div>

                            <div className="grid gap-4 sm:grid-cols-2">
                                <div>
                                    <label className="mb-1.5 block text-sm font-medium text-[#0a1f44]">
                                        Password {!editingUser && (
                                            <span className="text-red-600">*</span>
                                        )}
                                    </label>

                                    <input
                                        type="password"
                                        autoComplete="new-password"
                                        value={form.data.password}
                                        onChange={(event) =>
                                            form.setData('password', event.target.value)
                                        }
                                        placeholder={
                                            editingUser
                                                ? 'Leave blank to keep current'
                                                : 'Minimum 8 characters'
                                        }
                                        className="w-full rounded-xl border border-[#dce7f5] px-4 py-2.5 text-sm outline-none focus:border-[#0057c6] focus:ring-2 focus:ring-[#0057c6]/10"
                                        required={!editingUser}
                                    />

                                    {form.errors.password && (
                                        <p className="mt-1 text-xs text-red-600">
                                            {form.errors.password}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <label className="mb-1.5 block text-sm font-medium text-[#0a1f44]">
                                        Confirm Password {!editingUser && (
                                            <span className="text-red-600">*</span>
                                        )}
                                    </label>

                                    <input
                                        type="password"
                                        autoComplete="new-password"
                                        value={form.data.password_confirmation}
                                        onChange={(event) =>
                                            form.setData(
                                                'password_confirmation',
                                                event.target.value,
                                            )
                                        }
                                        placeholder="Repeat password"
                                        className="w-full rounded-xl border border-[#dce7f5] px-4 py-2.5 text-sm outline-none focus:border-[#0057c6] focus:ring-2 focus:ring-[#0057c6]/10"
                                        required={
                                            !editingUser || !!form.data.password
                                        }
                                    />
                                </div>
                            </div>

                            {can.assignRoles && (
                                <div>
                                    <label className="mb-2 block text-sm font-medium text-[#0a1f44]">
                                        Assign Roles{' '}
                                        <span className="text-xs font-normal text-[#8da0bb]">
                                            (Optional)
                                        </span>
                                    </label>

                                    <div className="grid max-h-40 gap-2 overflow-y-auto rounded-xl border border-[#dce7f5] p-3 sm:grid-cols-2">
                                        {roles.length === 0 ? (
                                            <p className="text-xs text-[#8da0bb]">
                                                No roles available.
                                            </p>
                                        ) : (
                                            roles.map((role) => (
                                                <label
                                                    key={role.id}
                                                    className="flex cursor-pointer items-center gap-2 rounded-lg p-2 text-sm text-[#5b6b86] hover:bg-[#f5f8fd]"
                                                >
                                                    <input
                                                        type="checkbox"
                                                        checked={form.data.roles.includes(role.id)}
                                                        onChange={(event) =>
                                                            toggleRole(
                                                                role.id,
                                                                event.target.checked,
                                                            )
                                                        }
                                                        className="h-4 w-4 rounded border-[#cbd7e6] text-[#0057c6] focus:ring-[#0057c6]"
                                                    />
                                                    {role.name}
                                                </label>
                                            ))
                                        )}
                                    </div>

                                    {form.errors.roles && (
                                        <p className="mt-1 text-xs text-red-600">
                                            {form.errors.roles}
                                        </p>
                                    )}

                                    {form.errors['roles.0'] && (
                                        <p className="mt-1 text-xs text-red-600">
                                            {form.errors['roles.0']}
                                        </p>
                                    )}
                                </div>
                            )}

                            {generalUserError && (
                                <p className="text-sm text-red-600">
                                    {generalUserError}
                                </p>
                            )}

                            <div className="flex justify-end gap-3 border-t border-[#e7eef8] pt-5">
                                <button
                                    type="button"
                                    onClick={closeModal}
                                    className="rounded-xl border border-[#dce7f5] px-5 py-2.5 text-sm font-medium text-[#5b6b86] hover:bg-[#f5f8fd]"
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    disabled={form.processing}
                                    className="inline-flex items-center gap-2 rounded-xl bg-[#0057c6] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0049a8] disabled:opacity-50"
                                >
                                    {form.processing && (
                                        <LoaderCircle
                                            size={16}
                                            className="animate-spin"
                                        />
                                    )}

                                    {editingUser ? 'Save Changes' : 'Create User'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </AppLayout>
    );
}
