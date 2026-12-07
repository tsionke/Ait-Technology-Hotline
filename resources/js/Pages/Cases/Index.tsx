
import { FormEvent, useState } from 'react';
import { Head, Link, router, useForm } from '@inertiajs/react';
import {
    ClipboardList,
    Plus,
    Search,
    X,
    Eye,
    Pencil,
    Archive,
    RotateCcw,
} from 'lucide-react';

import AppLayout from '@/Layouts/AppLayout';

type Counselor = {
    id: number;
    name: string;
};

type CounselingCase = {
    id: number;
    case_number: string;
    subject: string;
    description: string | null;
    is_anonymous: boolean;
    client_name: string | null;
    client_phone: string | null;
    client_email: string | null;
    priority: string;
    status: string;
    assigned_to: number | null;
    assigned_counselor: string | null;
    created_at: string | null;
    archived_at: string | null;
};

type PaginationLink = {
    url: string | null;
    label: string;
    active: boolean;
};

type CasePageProps = {
    cases: {
        data: CounselingCase[];
        current_page: number;
        last_page: number;
        total: number;
        from: number | null;
        to: number | null;
        links: PaginationLink[];
    };
    filters: {
        search?: string;
        status?: string;
        priority?: string;
        archived?: string;
    };
    canViewConfidential: boolean;
    canCreate: boolean;
    canEdit: boolean;
    canArchive: boolean;
    counselors: Counselor[];
};

type CaseForm = {
    subject: string;
    description: string;
    is_anonymous: boolean;
    client_name: string;
    client_phone: string;
    client_email: string;
    priority: string;
};

const priorities = ['low', 'medium', 'high', 'urgent'];

const statuses = [
    'open',
    'in_progress',
    'pending',
    'resolved',
    'closed',
];

const priorityStyle: Record<string, string> = {
    low: 'bg-slate-100 text-slate-700',
    medium: 'bg-blue-100 text-blue-700',
    high: 'bg-orange-100 text-orange-700',
    urgent: 'bg-red-100 text-red-700',
};

const statusStyle: Record<string, string> = {
    open: 'bg-blue-100 text-blue-700',
    in_progress: 'bg-indigo-100 text-indigo-700',
    pending: 'bg-amber-100 text-amber-700',
    resolved: 'bg-emerald-100 text-emerald-700',
    closed: 'bg-slate-100 text-slate-700',
};

function formatLabel(value: string) {
    return value.replaceAll('_', ' ').replace(/\b\w/g, (letter) =>
        letter.toUpperCase(),
    );
}

export default function CasesIndex({
    cases,
    filters,
    canViewConfidential,
    canCreate,
    canEdit,
    canArchive,
    counselors,
}: CasePageProps) {
    const [showCreate, setShowCreate] = useState(false);
    const [search, setSearch] = useState(filters.search ?? '');
    const [status, setStatus] = useState(filters.status ?? '');
    const [priority, setPriority] = useState(filters.priority ?? '');
    const [archived, setArchived] = useState(
        filters.archived ?? 'active',
    );

    const form = useForm<CaseForm>({
        subject: '',
        description: '',
        is_anonymous: true,
        client_name: '',
        client_phone: '',
        client_email: '',
        priority: 'medium',
    });

    function applyFilters(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        router.get(
            '/cases',
            {
                search,
                status,
                priority,
                archived,
            },
            {
                preserveState: true,
                preserveScroll: true,
                replace: true,
            },
        );
    }

    function clearFilters() {
        setSearch('');
        setStatus('');
        setPriority('');
        setArchived('active');

        router.get(
            '/cases',
            { archived: 'active' },
            {
                preserveState: true,
                preserveScroll: true,
                replace: true,
            },
        );
    }

    function submitCase(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        form.post('/cases', {
            preserveScroll: true,
            onSuccess: () => {
                form.reset();
                setShowCreate(false);
            },
        });
    }

    function updateCase(
        id: number,
        field: 'status' | 'priority' | 'assigned_to',
        value: string | number | null,
    ) {
        router.put(
            `/cases/${id}`,
            { [field]: value },
            { preserveScroll: true },
        );
    }

    function archiveCase(id: number, caseNumber: string) {
        if (
            !window.confirm(
                `Are you sure you want to archive case ${caseNumber}?`,
            )
        ) {
            return;
        }

        router.patch(
            `/cases/${id}/archive`,
            {},
            {
                preserveScroll: true,
            },
        );
    }

    function restoreCase(id: number, caseNumber: string) {
        if (
            !window.confirm(
                `Do you want to restore case ${caseNumber}?`,
            )
        ) {
            return;
        }

        router.patch(
            `/cases/${id}/restore`,
            {},
            {
                preserveScroll: true,
            },
        );
    }

    return (
        <AppLayout>
            <Head title="Counseling Cases" />

            <div className="space-y-6">
                {/* Page heading */}
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <div className="flex items-center gap-2">
                            <ClipboardList className="size-6 text-[#0057c6]" />
                            <h1 className="text-2xl font-bold tracking-tight text-[#0a1f44]">
                                Counseling Cases
                            </h1>
                        </div>

                        <p className="mt-1 text-sm text-slate-500">
                            Register, manage, and follow up on counseling
                            cases securely.
                        </p>
                    </div>

                    {canCreate && (
                        <button
                            type="button"
                            onClick={() => setShowCreate(true)}
                            className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#0057c6] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-800"
                        >
                            <Plus className="size-4" />
                            New Case
                        </button>
                    )}
                </div>

                {/* Summary */}
                <div className="rounded-xl border border-slate-200 bg-white p-5">
                    <p className="text-sm font-medium text-slate-500">
                        {archived === 'archived'
                            ? 'Archived cases'
                            : archived === 'all'
                              ? 'Total cases'
                              : 'Active cases'}
                    </p>
                    <p className="mt-1 text-3xl font-bold text-[#0a1f44]">
                        {cases.total}
                    </p>
                </div>

                {/* Filters */}
                <form
                    onSubmit={applyFilters}
                    className="rounded-xl border border-slate-200 bg-white p-4"
                >
                    <div className="grid gap-3 md:grid-cols-5">
                        <div className="relative md:col-span-2">
                            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />

                            <input
                                type="search"
                                value={search}
                                onChange={(event) =>
                                    setSearch(event.target.value)
                                }
                                placeholder="Search case number or subject..."
                                className="h-11 w-full rounded-lg border border-slate-200 bg-white pl-10 pr-3 text-sm outline-none focus:border-[#0057c6] focus:ring-2 focus:ring-blue-100"
                            />
                        </div>

                        <select
                            value={status}
                            onChange={(event) =>
                                setStatus(event.target.value)
                            }
                            className="h-11 rounded-lg border border-slate-200 bg-white px-3 text-sm outline-none focus:border-[#0057c6]"
                        >
                            <option value="">All statuses</option>
                            {statuses.map((item) => (
                                <option key={item} value={item}>
                                    {formatLabel(item)}
                                </option>
                            ))}
                        </select>

                        <select
                            value={priority}
                            onChange={(event) =>
                                setPriority(event.target.value)
                            }
                            className="h-11 rounded-lg border border-slate-200 bg-white px-3 text-sm outline-none focus:border-[#0057c6]"
                        >
                            <option value="">All priorities</option>
                            {priorities.map((item) => (
                                <option key={item} value={item}>
                                    {formatLabel(item)}
                                </option>
                            ))}
                        </select>

                        <select
                            value={archived}
                            onChange={(event) =>
                                setArchived(event.target.value)
                            }
                            className="h-11 rounded-lg border border-slate-200 bg-white px-3 text-sm outline-none focus:border-[#0057c6]"
                        >
                            <option value="active">Active cases</option>
                            <option value="archived">Archived cases</option>
                            <option value="all">All cases</option>
                        </select>
                    </div>

                    <div className="mt-3 flex flex-wrap gap-2">
                        <button
                            type="submit"
                            className="rounded-lg bg-[#0a1f44] px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
                        >
                            Apply filters
                        </button>

                        <button
                            type="button"
                            onClick={clearFilters}
                            className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
                        >
                            Clear filters
                        </button>
                    </div>
                </form>

                {/* Cases table */}
                <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
                    <div className="border-b border-slate-200 px-5 py-4">
                        <h2 className="font-semibold text-[#0a1f44]">
                            Case Register
                        </h2>
                        <p className="mt-1 text-sm text-slate-500">
                            Review and manage registered counseling cases.
                        </p>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[1200px] text-left text-sm">
                            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                                <tr>
                                    <th className="px-5 py-3 font-semibold">
                                        Case
                                    </th>
                                    <th className="px-5 py-3 font-semibold">
                                        Subject
                                    </th>
                                    <th className="px-5 py-3 font-semibold">
                                        Client
                                    </th>
                                    <th className="px-5 py-3 font-semibold">
                                        Priority
                                    </th>
                                    <th className="px-5 py-3 font-semibold">
                                        Status
                                    </th>
                                    <th className="px-5 py-3 font-semibold">
                                        Assigned to
                                    </th>
                                    <th className="px-5 py-3 font-semibold">
                                        Created
                                    </th>
                                    <th className="px-5 py-3 text-right font-semibold">
                                        Actions
                                    </th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-slate-100">
                                {cases.data.length === 0 ? (
                                    <tr>
                                        <td
                                            colSpan={8}
                                            className="px-5 py-14 text-center"
                                        >
                                            <ClipboardList className="mx-auto size-9 text-slate-300" />
                                            <p className="mt-3 font-medium text-slate-600">
                                                No counseling cases found
                                            </p>
                                            <p className="mt-1 text-sm text-slate-400">
                                                Register a new case or change
                                                your filters.
                                            </p>
                                        </td>
                                    </tr>
                                ) : (
                                    cases.data.map((item) => (
                                        <tr
                                            key={item.id}
                                            className={`transition hover:bg-slate-50 ${
                                                item.archived_at
                                                    ? 'bg-slate-50/70'
                                                    : ''
                                            }`}
                                        >
                                            <td className="whitespace-nowrap px-5 py-4 font-semibold text-[#0057c6]">
                                                <Link
                                                    href={`/cases/${item.id}`}
                                                    className="hover:underline"
                                                >
                                                    {item.case_number}
                                                </Link>

                                                {item.archived_at && (
                                                    <span className="ml-2 rounded-full bg-slate-200 px-2 py-0.5 text-[10px] font-semibold text-slate-600">
                                                        Archived
                                                    </span>
                                                )}
                                            </td>

                                            <td className="max-w-[220px] px-5 py-4 font-medium text-slate-800">
                                                {item.subject}
                                            </td>

                                            <td className="px-5 py-4 text-slate-600">
                                                {canViewConfidential &&
                                                !item.is_anonymous
                                                    ? item.client_name ||
                                                      'Not provided'
                                                    : item.is_anonymous
                                                      ? 'Anonymous'
                                                      : 'Restricted'}
                                            </td>

                                            <td className="px-5 py-4">
                                                {canEdit && !item.archived_at ? (
                                                    <select
                                                        value={item.priority}
                                                        onChange={(event) =>
                                                            updateCase(
                                                                item.id,
                                                                'priority',
                                                                event.target
                                                                    .value,
                                                            )
                                                        }
                                                        className="rounded-md border border-slate-200 bg-white px-2 py-1.5 text-xs"
                                                        aria-label={`Priority for ${item.case_number}`}
                                                    >
                                                        {priorities.map(
                                                            (value) => (
                                                                <option
                                                                    key={value}
                                                                    value={value}
                                                                >
                                                                    {formatLabel(
                                                                        value,
                                                                    )}
                                                                </option>
                                                            ),
                                                        )}
                                                    </select>
                                                ) : (
                                                    <span
                                                        className={`rounded-full px-2.5 py-1 text-xs font-semibold ${priorityStyle[item.priority] ?? ''}`}
                                                    >
                                                        {formatLabel(
                                                            item.priority,
                                                        )}
                                                    </span>
                                                )}
                                            </td>

                                            <td className="px-5 py-4">
                                                {canEdit && !item.archived_at ? (
                                                    <select
                                                        value={item.status}
                                                        onChange={(event) =>
                                                            updateCase(
                                                                item.id,
                                                                'status',
                                                                event.target
                                                                    .value,
                                                            )
                                                        }
                                                        className="rounded-md border border-slate-200 bg-white px-2 py-1.5 text-xs"
                                                        aria-label={`Status for ${item.case_number}`}
                                                    >
                                                        {statuses.map(
                                                            (value) => (
                                                                <option
                                                                    key={value}
                                                                    value={value}
                                                                >
                                                                    {formatLabel(
                                                                        value,
                                                                    )}
                                                                </option>
                                                            ),
                                                        )}
                                                    </select>
                                                ) : (
                                                    <span
                                                        className={`rounded-full px-2.5 py-1 text-xs font-semibold ${statusStyle[item.status] ?? ''}`}
                                                    >
                                                        {formatLabel(
                                                            item.status,
                                                        )}
                                                    </span>
                                                )}
                                            </td>

                                            <td className="px-5 py-4">
                                                {canEdit && !item.archived_at ? (
                                                    <select
                                                        value={
                                                            item.assigned_to ??
                                                            ''
                                                        }
                                                        onChange={(event) =>
                                                            updateCase(
                                                                item.id,
                                                                'assigned_to',
                                                                event.target
                                                                    .value
                                                                    ? Number(
                                                                          event
                                                                              .target
                                                                              .value,
                                                                      )
                                                                    : null,
                                                            )
                                                        }
                                                        className="max-w-[180px] rounded-md border border-slate-200 bg-white px-2 py-1.5 text-xs"
                                                        aria-label={`Assignee for ${item.case_number}`}
                                                    >
                                                        <option value="">
                                                            Unassigned
                                                        </option>
                                                        {counselors.map(
                                                            (person) => (
                                                                <option
                                                                    key={
                                                                        person.id
                                                                    }
                                                                    value={
                                                                        person.id
                                                                    }
                                                                >
                                                                    {
                                                                        person.name
                                                                    }
                                                                </option>
                                                            ),
                                                        )}
                                                    </select>
                                                ) : (
                                                    <span className="text-slate-600">
                                                        {item.assigned_counselor ??
                                                            'Unassigned'}
                                                    </span>
                                                )}
                                            </td>

                                            <td className="whitespace-nowrap px-5 py-4 text-slate-500">
                                                {item.created_at ?? '—'}
                                            </td>

                                            {/* Actions */}
                                            <td className="whitespace-nowrap px-5 py-4">
                                                <div className="flex items-center justify-end gap-2">
                                                    <Link
                                                        href={`/cases/${item.id}`}
                                                        title="View case"
                                                        aria-label={`View ${item.case_number}`}
                                                        className="rounded-md border border-slate-200 p-2 text-slate-600 transition hover:bg-slate-100"
                                                    >
                                                        <Eye className="size-4" />
                                                    </Link>

                                                    {canEdit &&
                                                        !item.archived_at && (
                                                            <Link
                                                                href={`/cases/${item.id}`}
                                                                title="Edit case"
                                                                aria-label={`Edit ${item.case_number}`}
                                                                className="rounded-md border border-slate-200 p-2 text-blue-600 transition hover:bg-blue-50"
                                                            >
                                                                <Pencil className="size-4" />
                                                            </Link>
                                                        )}

                                                    {canArchive &&
                                                        !item.archived_at && (
                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    archiveCase(
                                                                        item.id,
                                                                        item.case_number,
                                                                    )
                                                                }
                                                                title="Archive case"
                                                                aria-label={`Archive ${item.case_number}`}
                                                                className="rounded-md border border-slate-200 p-2 text-red-600 transition hover:bg-red-50"
                                                            >
                                                                <Archive className="size-4" />
                                                            </button>
                                                        )}

                                                    {canArchive &&
                                                        item.archived_at && (
                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    restoreCase(
                                                                        item.id,
                                                                        item.case_number,
                                                                    )
                                                                }
                                                                title="Restore case"
                                                                aria-label={`Restore ${item.case_number}`}
                                                                className="rounded-md border border-slate-200 p-2 text-emerald-600 transition hover:bg-emerald-50"
                                                            >
                                                                <RotateCcw className="size-4" />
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

                    {/* Pagination */}
                    <div className="flex flex-col justify-between gap-3 border-t border-slate-200 px-5 py-4 sm:flex-row sm:items-center">
                        <p className="text-sm text-slate-500">
                            Showing {cases.from ?? 0}–{cases.to ?? 0} of{' '}
                            {cases.total} cases
                        </p>

                        <div className="flex flex-wrap gap-1">
                            {cases.links.map((link, index) => (
                                <Link
                                    key={index}
                                    href={link.url ?? '#'}
                                    preserveScroll
                                    className={`rounded-md px-3 py-2 text-sm ${
                                        link.active
                                            ? 'bg-[#0057c6] text-white'
                                            : link.url
                                              ? 'border border-slate-200 text-slate-600 hover:bg-slate-50'
                                              : 'cursor-not-allowed text-slate-300'
                                    }`}
                                    onClick={(event) => {
                                        if (!link.url) {
                                            event.preventDefault();
                                        }
                                    }}
                                    dangerouslySetInnerHTML={{
                                        __html: link.label,
                                    }}
                                />
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            {/* Create Case Modal */}
            {showCreate && (
                <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/50 p-4">
                    <div className="my-6 w-full max-w-2xl rounded-2xl bg-white shadow-xl">
                        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
                            <div>
                                <h2 className="text-lg font-bold text-[#0a1f44]">
                                    Register New Case
                                </h2>
                                <p className="mt-1 text-sm text-slate-500">
                                    Enter the counseling case information.
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={() => {
                                    setShowCreate(false);
                                    form.reset();
                                    form.clearErrors();
                                }}
                                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                                aria-label="Close form"
                            >
                                <X className="size-5" />
                            </button>
                        </div>

                        <form onSubmit={submitCase} className="space-y-5 p-6">
                            <div>
                                <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                                    Case subject <span className="text-red-500">*</span>
                                </label>
                                <input
                                    value={form.data.subject}
                                    onChange={(event) =>
                                        form.setData(
                                            'subject',
                                            event.target.value,
                                        )
                                    }
                                    className="h-11 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-[#0057c6] focus:ring-2 focus:ring-blue-100"
                                    placeholder="Enter a brief case subject"
                                />
                                {form.errors.subject && (
                                    <p className="mt-1 text-xs text-red-600">
                                        {form.errors.subject}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                                    Case description
                                </label>
                                <textarea
                                    value={form.data.description}
                                    onChange={(event) =>
                                        form.setData(
                                            'description',
                                            event.target.value,
                                        )
                                    }
                                    rows={3}
                                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#0057c6] focus:ring-2 focus:ring-blue-100"
                                    placeholder="Enter a brief case summary"
                                />
                                {form.errors.description && (
                                    <p className="mt-1 text-xs text-red-600">
                                        {form.errors.description}
                                    </p>
                                )}
                            </div>

                            <div className="rounded-lg border border-slate-200 p-4">
                                <label className="flex cursor-pointer items-center gap-3">
                                    <input
                                        type="checkbox"
                                        checked={form.data.is_anonymous}
                                        onChange={(event) => {
                                            const anonymous =
                                                event.target.checked;

                                            form.setData((data) => ({
                                                ...data,
                                                is_anonymous: anonymous,
                                                client_name: anonymous
                                                    ? ''
                                                    : data.client_name,
                                                client_phone: anonymous
                                                    ? ''
                                                    : data.client_phone,
                                                client_email: anonymous
                                                    ? ''
                                                    : data.client_email,
                                            }));
                                        }}
                                        className="size-4 rounded border-slate-300 text-[#0057c6] focus:ring-[#0057c6]"
                                    />
                                    <span className="text-sm font-semibold text-slate-700">
                                        Register as anonymous client
                                    </span>
                                </label>

                                <p className="mt-1 pl-7 text-xs text-slate-500">
                                    Client identity will not be collected.
                                </p>
                            </div>

                            {!form.data.is_anonymous && (
                                <div className="grid gap-4 sm:grid-cols-2">
                                    <div>
                                        <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                                            Client name <span className="text-red-500">*</span>
                                        </label>
                                        <input
                                            value={form.data.client_name}
                                            onChange={(event) =>
                                                form.setData(
                                                    'client_name',
                                                    event.target.value,
                                                )
                                            }
                                            className="h-11 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-[#0057c6]"
                                        />
                                        {form.errors.client_name && (
                                            <p className="mt-1 text-xs text-red-600">
                                                {form.errors.client_name}
                                            </p>
                                        )}
                                    </div>

                                    <div>
                                        <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                                            Client phone
                                        </label>
                                        <input
                                            value={form.data.client_phone}
                                            onChange={(event) =>
                                                form.setData(
                                                    'client_phone',
                                                    event.target.value,
                                                )
                                            }
                                            className="h-11 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-[#0057c6]"
                                        />
                                        {form.errors.client_phone && (
                                            <p className="mt-1 text-xs text-red-600">
                                                {form.errors.client_phone}
                                            </p>
                                        )}
                                    </div>

                                    <div className="sm:col-span-2">
                                        <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                                            Client email
                                        </label>
                                        <input
                                            type="email"
                                            value={form.data.client_email}
                                            onChange={(event) =>
                                                form.setData(
                                                    'client_email',
                                                    event.target.value,
                                                )
                                            }
                                            className="h-11 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-[#0057c6]"
                                        />
                                        {form.errors.client_email && (
                                            <p className="mt-1 text-xs text-red-600">
                                                {form.errors.client_email}
                                            </p>
                                        )}
                                    </div>
                                </div>
                            )}

                            <div>
                                <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                                    Priority <span className="text-red-500">*</span>
                                </label>
                                <select
                                    value={form.data.priority}
                                    onChange={(event) =>
                                        form.setData(
                                            'priority',
                                            event.target.value,
                                        )
                                    }
                                    className="h-11 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm outline-none focus:border-[#0057c6]"
                                >
                                    {priorities.map((value) => (
                                        <option key={value} value={value}>
                                            {formatLabel(value)}
                                        </option>
                                    ))}
                                </select>
                                {form.errors.priority && (
                                    <p className="mt-1 text-xs text-red-600">
                                        {form.errors.priority}
                                    </p>
                                )}
                            </div>

                            <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setShowCreate(false);
                                        form.reset();
                                        form.clearErrors();
                                    }}
                                    className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    disabled={form.processing}
                                    className="rounded-lg bg-[#0057c6] px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60"
                                >
                                    {form.processing
                                        ? 'Saving...'
                                        : 'Create Case'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </AppLayout>
    );
}
