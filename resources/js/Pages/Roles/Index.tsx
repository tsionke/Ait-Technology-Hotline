
import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import { Head, router, useForm, usePage } from '@inertiajs/react';
import {
    Search,
    Plus,
    Pencil,
    Trash2,
    X,
    ShieldCheck,
    ChevronLeft,
    ChevronRight,
    LoaderCircle,
    Users,
    KeyRound,
    CheckSquare,
    Lock,
} from 'lucide-react';

import AppLayout from '@/Layouts/AppLayout';

interface Permission {
    id: number;
    name: string;
}

interface PermissionGroup {
    name: string;
    permissions: Permission[];
}

interface RoleRecord {
    id: number;
    name: string;
    users_count: number;
    permissions: string;
    permission_ids: number[];
    is_protected: boolean;
}

interface PageProps {
    permissionGroups: PermissionGroup[];
    can: {
        create: boolean;
        edit: boolean;
        delete: boolean;
        assignPermissions: boolean;
        manageAdministrator: boolean;
    };
}

interface DataResponse {
    data: RoleRecord[];
    recordsTotal: number;
    recordsFiltered: number;
}

interface SharedProps {
    flash?: {
        success?: string;
        error?: string;
    };
}

export default function Index({ permissionGroups, can }: PageProps) {
    const { props } = usePage();
    const flash = (props as unknown as SharedProps).flash;

    const [roles, setRoles] = useState<RoleRecord[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [page, setPage] = useState(0);
    const [perPage, setPerPage] = useState(10);
    const [total, setTotal] = useState(0);
    const [modalOpen, setModalOpen] = useState(false);
    const [editingRole, setEditingRole] = useState<RoleRecord | null>(null);
    const [notice, setNotice] = useState('');

    const form = useForm<{
        name: string;
        permissions: number[];
    }>({
        name: '',
        permissions: [],
    });

    const fetchRoles = useCallback(async () => {
        setLoading(true);

        try {
            const params = new URLSearchParams({
                draw: '1',
                start: String(page * perPage),
                length: String(perPage),
                'search[value]': search,
            });

            const response = await fetch(`/roles/data?${params.toString()}`, {
                headers: {
                    Accept: 'application/json',
                    'X-Requested-With': 'XMLHttpRequest',
                },
                credentials: 'same-origin',
            });

            if (!response.ok) {
                throw new Error('Unable to load roles.');
            }

            const result: DataResponse = await response.json();

            setRoles(result.data ?? []);
            setTotal(result.recordsFiltered ?? 0);
        } catch (error) {
            setNotice(
                error instanceof Error
                    ? error.message
                    : 'Unable to load roles.',
            );
        } finally {
            setLoading(false);
        }
    }, [page, perPage, search]);

    useEffect(() => {
        const timer = window.setTimeout(() => {
            void fetchRoles();
        }, 300);

        return () => window.clearTimeout(timer);
    }, [fetchRoles]);

    useEffect(() => {
        if (flash?.success) {
            setNotice(flash.success);
        } else if (flash?.error) {
            setNotice(flash.error);
        }
    }, [flash]);

    const totalPages = Math.max(1, Math.ceil(total / perPage));

    const permissionCount = useMemo(
        () =>
            permissionGroups.reduce(
                (count, group) => count + group.permissions.length,
                0,
            ),
        [permissionGroups],
    );

    const closeModal = () => {
        setModalOpen(false);
        setEditingRole(null);
        form.reset();
        form.clearErrors();
    };

    const openCreateModal = () => {
        setEditingRole(null);
        form.reset();
        form.clearErrors();
        setModalOpen(true);
    };

    const openEditModal = (role: RoleRecord) => {
        const canEditThisRole =
            can.edit &&
            (!role.is_protected || can.manageAdministrator);

        if (!canEditThisRole) {
            return;
        }

        setEditingRole(role);
        form.clearErrors();

        form.setData({
            name: role.name,
            permissions: role.permission_ids ?? [],
        });

        setModalOpen(true);
    };

    const togglePermission = (id: number, checked: boolean) => {
        const current = form.data.permissions;

        form.setData(
            'permissions',
            checked
                ? [...new Set([...current, id])]
                : current.filter((permissionId) => permissionId !== id),
        );
    };

    const toggleGroup = (group: PermissionGroup, checked: boolean) => {
        const ids = group.permissions.map((permission) => permission.id);

        form.setData(
            'permissions',
            checked
                ? [...new Set([...form.data.permissions, ...ids])]
                : form.data.permissions.filter((id) => !ids.includes(id)),
        );
    };

    const submitForm = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        const options = {
            preserveScroll: true,
            onSuccess: () => {
                closeModal();
                setNotice(
                    editingRole
                        ? 'Role updated successfully.'
                        : 'Role created successfully.',
                );
                void fetchRoles();
            },
        };

        if (editingRole) {
            router.put(`/roles/${editingRole.id}`, form.data, options);
        } else {
            router.post('/roles', form.data, options);
        }
    };

    const deleteRole = (role: RoleRecord) => {
        if (
            role.is_protected ||
            role.users_count > 0 ||
            !can.delete
        ) {
            return;
        }

        if (!window.confirm(`Are you sure you want to delete "${role.name}"?`)) {
            return;
        }

        router.delete(`/roles/${role.id}`, {
            preserveScroll: true,
            onSuccess: () => {
                setNotice('Role deleted successfully.');
                void fetchRoles();
            },
        });
    };

    const generalRoleError = (
        form.errors as Record<string, string | undefined>
    ).role;

    return (
        <AppLayout>
            <Head title="Role Management" />

            <div className="space-y-6 p-4 sm:p-6 lg:p-8">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <h1 className="text-2xl font-bold text-[#0a1f44]">
                            Role Management
                        </h1>
                        <p className="mt-1 text-sm text-[#5b6b86]">
                            Manage system roles and their permissions.
                        </p>
                    </div>

                    {can.create && (
                        <button
                            type="button"
                            onClick={openCreateModal}
                            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0057c6] px-5 py-3 text-sm font-semibold text-white hover:bg-[#0049a8]"
                        >
                            <Plus size={18} />
                            Create Role
                        </button>
                    )}
                </div>

                {notice && (
                    <div className="flex items-center justify-between rounded-xl border border-[#dce7f5] bg-white px-4 py-3 text-sm text-[#0a1f44]">
                        <span>{notice}</span>
                        <button
                            type="button"
                            onClick={() => setNotice('')}
                            aria-label="Dismiss message"
                        >
                            <X size={17} />
                        </button>
                    </div>
                )}

                <div className="grid gap-4 sm:grid-cols-2">
                    <div className="rounded-2xl border border-[#e7eef8] bg-white p-5 shadow-sm">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-[#5b6b86]">
                                    Total Roles
                                </p>
                                <p className="mt-2 text-2xl font-bold text-[#0a1f44]">
                                    {total}
                                </p>
                            </div>
                            <ShieldCheck size={28} className="text-[#0057c6]" />
                        </div>
                    </div>

                    <div className="rounded-2xl border border-[#e7eef8] bg-white p-5 shadow-sm">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-[#5b6b86]">
                                    Available Permissions
                                </p>
                                <p className="mt-2 text-2xl font-bold text-[#0a1f44]">
                                    {permissionCount}
                                </p>
                            </div>
                            <KeyRound size={28} className="text-[#0057c6]" />
                        </div>
                    </div>
                </div>

                <section className="overflow-hidden rounded-2xl border border-[#e7eef8] bg-white shadow-sm">
                    <div className="flex flex-col justify-between gap-4 border-b border-[#e7eef8] px-5 py-5 sm:flex-row sm:items-center">
                        <div>
                            <h2 className="font-bold text-[#0a1f44]">
                                System Roles
                            </h2>
                            <p className="mt-1 text-xs text-[#8da0bb]">
                                View and manage role permissions.
                            </p>
                        </div>

                        <div className="relative w-full sm:max-w-xs">
                            <Search
                                size={17}
                                className="absolute left-3 top-1/2 -translate-y-1/2 text-[#8da0bb]"
                            />
                            <input
                                type="search"
                                value={search}
                                onChange={(event) => {
                                    setSearch(event.target.value);
                                    setPage(0);
                                }}
                                placeholder="Search roles..."
                                className="w-full rounded-xl border border-[#dce7f5] py-2.5 pl-10 pr-4 text-sm outline-none focus:border-[#0057c6]"
                            />
                        </div>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[750px] text-left text-sm">
                            <thead className="bg-[#f5f8fd] text-xs uppercase text-[#5b6b86]">
                                <tr>
                                    <th className="px-5 py-4">#</th>
                                    <th className="px-5 py-4">Role Name</th>
                                    <th className="px-5 py-4">Assigned Users</th>
                                    <th className="px-5 py-4">Permissions</th>
                                    <th className="px-5 py-4 text-right">Actions</th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-[#eef2f8]">
                                {loading ? (
                                    <tr>
                                        <td colSpan={5} className="py-12 text-center text-[#5b6b86]">
                                            <LoaderCircle size={22} className="mx-auto animate-spin" />
                                            <p className="mt-2">Loading roles...</p>
                                        </td>
                                    </tr>
                                ) : roles.length === 0 ? (
                                    <tr>
                                        <td colSpan={5} className="py-12 text-center text-[#8da0bb]">
                                            No roles found.
                                        </td>
                                    </tr>
                                ) : (
                                    roles.map((role, index) => {
                                        const canEditThisRole =
                                            can.edit &&
                                            (!role.is_protected || can.manageAdministrator);

                                        return (
                                            <tr
                                                key={role.id}
                                                className="transition hover:bg-[#f8faff]"
                                            >
                                                <td className="px-5 py-4 text-[#8da0bb]">
                                                    {page * perPage + index + 1}
                                                </td>

                                                <td className="px-5 py-4">
                                                    <div className="flex items-center gap-2 font-semibold text-[#0a1f44]">
                                                        <ShieldCheck size={17} className="shrink-0 text-[#0057c6]" />
                                                        <span>{role.name}</span>

                                                        {role.is_protected && (
                                                            <span className="inline-flex items-center gap-1 rounded-full bg-[#e8f1ff] px-2 py-1 text-[10px] font-semibold text-[#0057c6]">
                                                                <Lock size={11} />
                                                                Protected
                                                            </span>
                                                        )}
                                                    </div>
                                                </td>

                                                <td className="px-5 py-4 text-[#5b6b86]">
                                                    <span className="inline-flex items-center gap-2">
                                                        <Users size={15} />
                                                        {role.users_count}
                                                    </span>
                                                </td>

                                                <td className="px-5 py-4">
                                                    <div
                                                        className="max-w-[280px] truncate text-[#5b6b86]"
                                                        title={role.permissions}
                                                    >
                                                        {role.permissions || 'No permissions assigned'}
                                                    </div>
                                                </td>

                                                <td className="px-5 py-4">
                                                    <div className="flex min-h-9 items-center justify-end gap-2">
                                                        {canEditThisRole && (
                                                            <button
                                                                type="button"
                                                                title="Edit role"
                                                                aria-label={`Edit ${role.name}`}
                                                                onClick={() => openEditModal(role)}
                                                                className="rounded-lg p-2 text-[#0057c6] hover:bg-[#e8f1ff]"
                                                            >
                                                                <Pencil size={17} />
                                                            </button>
                                                        )}

                                                        {can.delete && !role.is_protected && (
                                                            <button
                                                                type="button"
                                                                title={
                                                                    role.users_count > 0
                                                                        ? 'Cannot delete a role with assigned users'
                                                                        : 'Delete role'
                                                                }
                                                                aria-label={`Delete ${role.name}`}
                                                                disabled={role.users_count > 0}
                                                                onClick={() => deleteRole(role)}
                                                                className="rounded-lg p-2 text-red-600 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-30"
                                                            >
                                                                <Trash2 size={17} />
                                                            </button>
                                                        )}

                                                        {role.is_protected && !canEditThisRole && (
                                                            <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#f5f8fd] px-3 py-2 text-xs font-medium text-[#5b6b86]">
                                                                <Lock size={14} />
                                                                Protected
                                                            </span>
                                                        )}

                                                        {!role.is_protected && !can.edit && !can.delete && (
                                                            <span className="text-xs text-[#8da0bb]">
                                                                No actions available
                                                            </span>
                                                        )}
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })
                                )}
                            </tbody>
                        </table>
                    </div>

                    <div className="flex flex-col justify-between gap-3 border-t border-[#e7eef8] px-5 py-4 sm:flex-row sm:items-center">
                        <div className="flex items-center gap-3">
                            <p className="text-xs text-[#5b6b86]">
                                Showing {total === 0 ? 0 : page * perPage + 1}
                                {' '}to {Math.min((page + 1) * perPage, total)}
                                {' '}of {total} roles
                            </p>

                            <select
                                value={perPage}
                                onChange={(event) => {
                                    setPerPage(Number(event.target.value));
                                    setPage(0);
                                }}
                                className="rounded-lg border border-[#dce7f5] px-2 py-1 text-xs text-[#5b6b86]"
                            >
                                <option value={10}>10</option>
                                <option value={25}>25</option>
                                <option value={50}>50</option>
                                <option value={100}>100</option>
                            </select>
                        </div>

                        <div className="flex items-center gap-2">
                            <button
                                type="button"
                                disabled={page === 0 || loading}
                                onClick={() => setPage((value) => Math.max(0, value - 1))}
                                title="Previous page"
                                className="rounded-lg border border-[#dce7f5] p-2 text-[#5b6b86] hover:bg-[#f5f8fd] disabled:opacity-40"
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
                                className="rounded-lg border border-[#dce7f5] p-2 text-[#5b6b86] hover:bg-[#f5f8fd] disabled:opacity-40"
                            >
                                <ChevronRight size={18} />
                            </button>
                        </div>
                    </div>
                </section>
            </div>

            {modalOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-[#0a1f44]/50 p-4">
                    <div className="my-auto max-h-[95vh] w-full max-w-4xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
                        <div className="flex items-center justify-between border-b border-[#e7eef8] px-6 py-5">
                            <div>
                                <h2 className="text-lg font-bold text-[#0a1f44]">
                                    {editingRole ? 'Edit Role' : 'Create Role'}
                                </h2>
                                <p className="mt-1 text-xs text-[#5b6b86]">
                                    {editingRole?.is_protected
                                        ? 'Manage Administrator permissions. Its name and deletion are protected.'
                                        : 'Configure the role name and permissions.'}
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

                        <form onSubmit={submitForm} className="space-y-6 p-6">
                            <div>
                                <label className="mb-1.5 block text-sm font-medium text-[#0a1f44]">
                                    Role Name <span className="text-red-600">*</span>
                                </label>

                                <input
                                    type="text"
                                    value={form.data.name}
                                    onChange={(event) => form.setData('name', event.target.value)}
                                    placeholder="Example: Supervisor"
                                    maxLength={100}
                                    required
                                    readOnly={editingRole?.is_protected}
                                    className="w-full rounded-xl border border-[#dce7f5] px-4 py-2.5 text-sm outline-none focus:border-[#0057c6] focus:ring-2 focus:ring-[#0057c6]/10 read-only:cursor-not-allowed read-only:bg-[#f5f8fd]"
                                />

                                {form.errors.name && (
                                    <p className="mt-1 text-xs text-red-600">
                                        {form.errors.name}
                                    </p>
                                )}

                                <p className="mt-1 text-xs text-[#8da0bb]">
                                    {editingRole?.is_protected
                                        ? 'The Administrator role name cannot be changed.'
                                        : 'Use letters, numbers, underscores, and hyphens only.'}
                                </p>
                            </div>

                            {can.assignPermissions ? (
                                <div>
                                    <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                                        <div>
                                            <h3 className="text-sm font-semibold text-[#0a1f44]">
                                                Assign Permissions
                                            </h3>
                                            <p className="mt-1 text-xs text-[#8da0bb]">
                                                Select the permissions this role should have.
                                            </p>
                                        </div>

                                        <button
                                            type="button"
                                            onClick={() =>
                                                form.setData(
                                                    'permissions',
                                                    form.data.permissions.length === permissionCount
                                                        ? []
                                                        : permissionGroups.flatMap((group) =>
                                                              group.permissions.map((permission) => permission.id),
                                                          ),
                                                )
                                            }
                                            className="inline-flex items-center gap-2 rounded-lg border border-[#dce7f5] px-3 py-2 text-xs font-semibold text-[#0057c6] hover:bg-[#f5f8fd]"
                                        >
                                            <CheckSquare size={15} />
                                            {form.data.permissions.length === permissionCount
                                                ? 'Clear All'
                                                : 'Select All'}
                                        </button>
                                    </div>

                                    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                                        {permissionGroups.map((group) => {
                                            const allSelected = group.permissions.every(
                                                (permission) =>
                                                    form.data.permissions.includes(permission.id),
                                            );

                                            return (
                                                <div
                                                    key={group.name}
                                                    className="rounded-xl border border-[#e7eef8] p-4"
                                                >
                                                    <div className="mb-3 flex items-center justify-between border-b border-[#eef2f8] pb-2">
                                                        <h4 className="text-sm font-semibold capitalize text-[#0a1f44]">
                                                            {group.name.replace(/[-_]/g, ' ')}
                                                        </h4>

                                                        <button
                                                            type="button"
                                                            onClick={() => toggleGroup(group, !allSelected)}
                                                            className="text-[11px] font-semibold text-[#0057c6]"
                                                        >
                                                            {allSelected ? 'Clear' : 'Select group'}
                                                        </button>
                                                    </div>

                                                    <div className="space-y-2">
                                                        {group.permissions.map((permission) => (
                                                            <label
                                                                key={permission.id}
                                                                className="flex cursor-pointer items-center gap-2 rounded-lg p-1.5 text-xs text-[#5b6b86] hover:bg-[#f5f8fd]"
                                                            >
                                                                <input
                                                                    type="checkbox"
                                                                    checked={form.data.permissions.includes(permission.id)}
                                                                    onChange={(event) =>
                                                                        togglePermission(
                                                                            permission.id,
                                                                            event.target.checked,
                                                                        )
                                                                    }
                                                                    className="h-4 w-4 rounded border-[#cbd7e6] text-[#0057c6] focus:ring-[#0057c6]"
                                                                />
                                                                {permission.name}
                                                            </label>
                                                        ))}
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>

                                    {form.errors.permissions && (
                                        <p className="mt-2 text-xs text-red-600">
                                            {form.errors.permissions}
                                        </p>
                                    )}

                                    {form.errors['permissions.0'] && (
                                        <p className="mt-2 text-xs text-red-600">
                                            {form.errors['permissions.0']}
                                        </p>
                                    )}
                                </div>
                            ) : (
                                <p className="rounded-xl bg-[#f5f8fd] p-4 text-sm text-[#5b6b86]">
                                    You do not have permission to assign permissions.
                                </p>
                            )}

                            {generalRoleError && (
                                <p className="text-sm text-red-600">
                                    {generalRoleError}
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
                                        <LoaderCircle size={16} className="animate-spin" />
                                    )}
                                    {editingRole ? 'Save Changes' : 'Create Role'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </AppLayout>
    );
}
