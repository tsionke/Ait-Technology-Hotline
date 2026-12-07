
import { FormEvent, useState } from 'react';
import { Head, Link, router, useForm } from '@inertiajs/react';
import {
    ClipboardList,
    Plus,
    Search,
    X,
    Eye,
} from 'lucide-react';

import AppLayout from '@/Layouts/AppLayout';

type CounselingCase = {
    id: number;
    case_number: string;
    subject: string;
};

type Referral = {
    id: number;
    counseling_case_id: number;
    organization_name: string;
    contact_person: string | null;
    contact_phone: string | null;
    contact_email: string | null;
    referral_date: string;
    reason: string;
    status: string;
    outcome: string | null;
    notes: string | null;
    counseling_case: CounselingCase;
    creator: {
        id: number;
        name: string;
    } | null;
    created_at: string;
};

type PaginationLink = {
    url: string | null;
    label: string;
    active: boolean;
};

type PaginatedReferrals = {
    data: Referral[];
    current_page: number;
    last_page: number;
    from: number | null;
    to: number | null;
    total: number;
    links: PaginationLink[];
};

type PageProps = {
    referrals: PaginatedReferrals;
    filters: {
        search: string;
        status: string;
    };
    statuses: string[];
    cases: CounselingCase[];
};

type ReferralForm = {
    counseling_case_id: string;
    organization_name: string;
    contact_person: string;
    contact_phone: string;
    contact_email: string;
    referral_date: string;
    reason: string;
    outcome: string;
    notes: string;
};

const statusLabels: Record<string, string> = {
    pending: 'Pending',
    accepted: 'Accepted',
    completed: 'Completed',
    declined: 'Declined',
    cancelled: 'Cancelled',
};

const statusColors: Record<string, string> = {
    pending: 'bg-amber-100 text-amber-800',
    accepted: 'bg-blue-100 text-blue-800',
    completed: 'bg-green-100 text-green-800',
    declined: 'bg-red-100 text-red-800',
    cancelled: 'bg-gray-100 text-gray-700',
};

export default function Index({
    referrals,
    filters,
    statuses,
    cases,
}: PageProps) {
    const [showCreate, setShowCreate] = useState(false);
    const [search, setSearch] = useState(filters.search ?? '');
    const [status, setStatus] = useState(filters.status ?? '');

    const { data, setData, post, processing, errors, reset, clearErrors } =
        useForm<ReferralForm>({
            counseling_case_id: '',
            organization_name: '',
            contact_person: '',
            contact_phone: '',
            contact_email: '',
            referral_date: new Date().toISOString().slice(0, 10),
            reason: '',
            outcome: '',
            notes: '',
        });

    function applyFilters() {
        router.get(
            '/referrals',
            { search, status },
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

        router.get(
            '/referrals',
            {},
            {
                preserveState: true,
                preserveScroll: true,
            },
        );
    }

    function submitReferral(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        post('/referrals', {
            preserveScroll: true,
            onSuccess: () => {
                reset();
                setShowCreate(false);
            },
        });
    }

    function closeCreate() {
        setShowCreate(false);
        reset();
        clearErrors();
    }

    function formatDate(date: string) {
        if (!date) return '—';

        return new Date(`${date.slice(0, 10)}T00:00:00`).toLocaleDateString();
    }

    return (
        <AppLayout>
            <Head title="Referral Management" />

            <div className="space-y-6 p-4 sm:p-6">
                {/* Page Header */}
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <div className="flex items-center gap-2">
                            <ClipboardList className="h-6 w-6 text-gray-700" />
                            <h1 className="text-2xl font-semibold text-gray-900">
                                Referral Management
                            </h1>
                        </div>

                        <p className="mt-1 text-sm text-gray-500">
                            Manage referrals to external organizations and service providers.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={() => setShowCreate(true)}
                        className="inline-flex items-center justify-center gap-2 rounded-lg bg-gray-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-gray-800"
                    >
                        <Plus className="h-4 w-4" />
                        New Referral
                    </button>
                </div>

                {/* Summary */}
                <div className="rounded-xl border border-gray-200 bg-white p-5">
                    <p className="text-sm text-gray-500">Total referrals</p>
                    <p className="mt-1 text-2xl font-semibold text-gray-900">
                        {referrals.total}
                    </p>
                </div>

                {/* Filters */}
                <div className="rounded-xl border border-gray-200 bg-white p-4">
                    <div className="flex flex-col gap-3 md:flex-row">
                        <div className="relative flex-1">
                            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />

                            <input
                                type="text"
                                value={search}
                                onChange={(event) => setSearch(event.target.value)}
                                onKeyDown={(event) => {
                                    if (event.key === 'Enter') applyFilters();
                                }}
                                placeholder="Search organization or case number..."
                                className="w-full rounded-lg border border-gray-300 py-2.5 pl-10 pr-3 text-sm focus:border-gray-500 focus:outline-none focus:ring-1 focus:ring-gray-500"
                            />
                        </div>

                        <select
                            value={status}
                            onChange={(event) => {
                                setStatus(event.target.value);

                                router.get(
                                    '/referrals',
                                    {
                                        search,
                                        status: event.target.value,
                                    },
                                    {
                                        preserveState: true,
                                        preserveScroll: true,
                                    },
                                );
                            }}
                            className="rounded-lg border border-gray-300 px-3 py-2.5 text-sm focus:border-gray-500 focus:outline-none"
                        >
                            <option value="">All statuses</option>

                            {statuses.map((item) => (
                                <option key={item} value={item}>
                                    {statusLabels[item] ?? item}
                                </option>
                            ))}
                        </select>

                        <button
                            type="button"
                            onClick={applyFilters}
                            className="rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
                        >
                            Search
                        </button>

                        <button
                            type="button"
                            onClick={clearFilters}
                            className="inline-flex items-center justify-center gap-2 rounded-lg px-3 py-2.5 text-sm text-gray-600 hover:bg-gray-100"
                        >
                            <X className="h-4 w-4" />
                            Clear
                        </button>
                    </div>
                </div>

                {/* Referral Table */}
                <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[900px] text-left text-sm">
                            <thead className="border-b border-gray-200 bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
                                <tr>
                                    <th className="px-5 py-3">Case</th>
                                    <th className="px-5 py-3">Organization</th>
                                    <th className="px-5 py-3">Contact Person</th>
                                    <th className="px-5 py-3">Referral Date</th>
                                    <th className="px-5 py-3">Status</th>
                                    <th className="px-5 py-3">Created By</th>
                                    <th className="px-5 py-3 text-center">Action</th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-gray-100">
                                {referrals.data.length === 0 ? (
                                    <tr>
                                        <td
                                            colSpan={7}
                                            className="px-5 py-12 text-center text-gray-500"
                                        >
                                            <ClipboardList className="mx-auto mb-3 h-8 w-8 text-gray-300" />
                                            No referrals found.
                                        </td>
                                    </tr>
                                ) : (
                                    referrals.data.map((referral) => (
                                        <tr
                                            key={referral.id}
                                            className="hover:bg-gray-50"
                                        >
                                            <td className="px-5 py-4">
                                                <div className="font-medium text-gray-900">
                                                    {referral.counseling_case?.case_number ?? '—'}
                                                </div>
                                                <div className="mt-1 max-w-[220px] truncate text-xs text-gray-500">
                                                    {referral.counseling_case?.subject ?? '—'}
                                                </div>
                                            </td>

                                            <td className="px-5 py-4 font-medium text-gray-800">
                                                {referral.organization_name}
                                            </td>

                                            <td className="px-5 py-4 text-gray-600">
                                                {referral.contact_person || '—'}
                                            </td>

                                            <td className="px-5 py-4 text-gray-600">
                                                {formatDate(referral.referral_date)}
                                            </td>

                                            <td className="px-5 py-4">
                                                <span
                                                    className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${
                                                        statusColors[referral.status] ??
                                                        'bg-gray-100 text-gray-700'
                                                    }`}
                                                >
                                                    {statusLabels[referral.status] ??
                                                        referral.status}
                                                </span>
                                            </td>

                                            <td className="px-5 py-4 text-gray-600">
                                                {referral.creator?.name ?? '—'}
                                            </td>

                                            <td className="px-5 py-4 text-center">
                                                <Link
                                                    href={`/referrals/${referral.id}`}
                                                    title="View referral"
                                                    aria-label="View referral"
                                                    className="inline-flex rounded-md p-2 text-gray-600 hover:bg-gray-100 hover:text-gray-900"
                                                >
                                                    <Eye className="h-4 w-4" />
                                                </Link>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Pagination */}
                    {referrals.last_page > 1 && (
                        <div className="flex flex-col gap-3 border-t border-gray-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                            <p className="text-sm text-gray-500">
                                Showing {referrals.from ?? 0} to {referrals.to ?? 0} of{' '}
                                {referrals.total} referrals
                            </p>

                            <div className="flex flex-wrap gap-1">
                                {referrals.links.map((link, index) => (
                                    <button
                                        key={index}
                                        type="button"
                                        disabled={!link.url}
                                        onClick={() => {
                                            if (link.url) {
                                                router.visit(link.url, {
                                                    preserveScroll: true,
                                                    preserveState: true,
                                                });
                                            }
                                        }}
                                        className={`rounded-md px-3 py-1.5 text-sm ${
                                            link.active
                                                ? 'bg-gray-900 text-white'
                                                : link.url
                                                  ? 'text-gray-700 hover:bg-gray-100'
                                                  : 'cursor-not-allowed text-gray-300'
                                        }`}
                                        dangerouslySetInnerHTML={{
                                            __html: link.label,
                                        }}
                                    />
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Create Referral Modal */}
            {showCreate && (
                <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4">
                    <div className="my-8 w-full max-w-2xl rounded-xl bg-white shadow-xl">
                        <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
                            <div>
                                <h2 className="text-lg font-semibold text-gray-900">
                                    Create Referral
                                </h2>
                                <p className="mt-1 text-sm text-gray-500">
                                    Record a referral for an existing counseling case.
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={closeCreate}
                                title="Close"
                                aria-label="Close"
                                className="rounded-md p-2 text-gray-500 hover:bg-gray-100"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        <form onSubmit={submitReferral}>
                            <div className="max-h-[65vh] space-y-4 overflow-y-auto px-6 py-5">
                                <div>
                                    <label className="mb-1.5 block text-sm font-medium text-gray-700">
                                        Counseling Case <span className="text-red-600">*</span>
                                    </label>

                                    <select
                                        value={data.counseling_case_id}
                                        onChange={(event) =>
                                            setData('counseling_case_id', event.target.value)
                                        }
                                        className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm focus:border-gray-500 focus:outline-none"
                                    >
                                        <option value="">Select a case</option>

                                        {cases.map((item) => (
                                            <option key={item.id} value={item.id}>
                                                {item.case_number} — {item.subject}
                                            </option>
                                        ))}
                                    </select>

                                    {errors.counseling_case_id && (
                                        <p className="mt-1 text-sm text-red-600">
                                            {errors.counseling_case_id}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <label className="mb-1.5 block text-sm font-medium text-gray-700">
                                        Organization / Service Provider <span className="text-red-600">*</span>
                                    </label>

                                    <input
                                        type="text"
                                        value={data.organization_name}
                                        onChange={(event) =>
                                            setData('organization_name', event.target.value)
                                        }
                                        className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm focus:border-gray-500 focus:outline-none"
                                        placeholder="Enter organization name"
                                    />

                                    {errors.organization_name && (
                                        <p className="mt-1 text-sm text-red-600">
                                            {errors.organization_name}
                                        </p>
                                    )}
                                </div>

                                <div className="grid gap-4 sm:grid-cols-2">
                                    <div>
                                        <label className="mb-1.5 block text-sm font-medium text-gray-700">
                                            Contact Person
                                        </label>

                                        <input
                                            type="text"
                                            value={data.contact_person}
                                            onChange={(event) =>
                                                setData('contact_person', event.target.value)
                                            }
                                            className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm focus:border-gray-500 focus:outline-none"
                                        />

                                        {errors.contact_person && (
                                            <p className="mt-1 text-sm text-red-600">
                                                {errors.contact_person}
                                            </p>
                                        )}
                                    </div>

                                    <div>
                                        <label className="mb-1.5 block text-sm font-medium text-gray-700">
                                            Contact Phone
                                        </label>

                                        <input
                                            type="text"
                                            value={data.contact_phone}
                                            onChange={(event) =>
                                                setData('contact_phone', event.target.value)
                                            }
                                            className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm focus:border-gray-500 focus:outline-none"
                                        />

                                        {errors.contact_phone && (
                                            <p className="mt-1 text-sm text-red-600">
                                                {errors.contact_phone}
                                            </p>
                                        )}
                                    </div>
                                </div>

                                <div className="grid gap-4 sm:grid-cols-2">
                                    <div>
                                        <label className="mb-1.5 block text-sm font-medium text-gray-700">
                                            Contact Email
                                        </label>

                                        <input
                                            type="email"
                                            value={data.contact_email}
                                            onChange={(event) =>
                                                setData('contact_email', event.target.value)
                                            }
                                            className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm focus:border-gray-500 focus:outline-none"
                                        />

                                        {errors.contact_email && (
                                            <p className="mt-1 text-sm text-red-600">
                                                {errors.contact_email}
                                            </p>
                                        )}
                                    </div>

                                    <div>
                                        <label className="mb-1.5 block text-sm font-medium text-gray-700">
                                            Referral Date <span className="text-red-600">*</span>
                                        </label>

                                        <input
                                            type="date"
                                            value={data.referral_date}
                                            onChange={(event) =>
                                                setData('referral_date', event.target.value)
                                            }
                                            className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm focus:border-gray-500 focus:outline-none"
                                        />

                                        {errors.referral_date && (
                                            <p className="mt-1 text-sm text-red-600">
                                                {errors.referral_date}
                                            </p>
                                        )}
                                    </div>
                                </div>

                                <div>
                                    <label className="mb-1.5 block text-sm font-medium text-gray-700">
                                        Reason for Referral <span className="text-red-600">*</span>
                                    </label>

                                    <textarea
                                        value={data.reason}
                                        onChange={(event) =>
                                            setData('reason', event.target.value)
                                        }
                                        rows={3}
                                        className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm focus:border-gray-500 focus:outline-none"
                                        placeholder="Explain why this referral is required"
                                    />

                                    {errors.reason && (
                                        <p className="mt-1 text-sm text-red-600">
                                            {errors.reason}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <label className="mb-1.5 block text-sm font-medium text-gray-700">
                                        Initial Notes
                                    </label>

                                    <textarea
                                        value={data.notes}
                                        onChange={(event) =>
                                            setData('notes', event.target.value)
                                        }
                                        rows={2}
                                        className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm focus:border-gray-500 focus:outline-none"
                                    />

                                    {errors.notes && (
                                        <p className="mt-1 text-sm text-red-600">
                                            {errors.notes}
                                        </p>
                                    )}
                                </div>
                            </div>

                            <div className="flex justify-end gap-3 border-t border-gray-200 px-6 py-4">
                                <button
                                    type="button"
                                    onClick={closeCreate}
                                    className="rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="rounded-lg bg-gray-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    {processing ? 'Saving...' : 'Create Referral'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </AppLayout>
    );
}
