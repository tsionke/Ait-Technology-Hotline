
import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft, Calendar, ClipboardList, UserRound } from 'lucide-react';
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
    priority: 'low' | 'medium' | 'high' | 'urgent';
    status: 'open' | 'in_progress' | 'pending' | 'resolved' | 'closed';
    assigned_to: number | null;
    created_at: string | null;
};

type Props = {
    case: CounselingCase;
    canViewConfidential: boolean;
    counselors: Counselor[];
};

const priorities = [
    { value: 'low', label: 'Low' },
    { value: 'medium', label: 'Medium' },
    { value: 'high', label: 'High' },
    { value: 'urgent', label: 'Urgent' },
] as const;

const statuses = [
    { value: 'open', label: 'Open' },
    { value: 'in_progress', label: 'In Progress' },
    { value: 'pending', label: 'Pending' },
    { value: 'resolved', label: 'Resolved' },
    { value: 'closed', label: 'Closed' },
] as const;

export default function Show({
    case: counselingCase,
    canViewConfidential,
    counselors,
}: Props) {
    const form = useForm({
        subject: counselingCase.subject,
        description: counselingCase.description ?? '',
        priority: counselingCase.priority,
        status: counselingCase.status,
        assigned_to: counselingCase.assigned_to
            ? String(counselingCase.assigned_to)
            : '',
    });

    function submit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();

        form.put(`/cases/${counselingCase.id}`, {
            preserveScroll: true,
        });
    }

    return (
        <AppLayout>
            <Head title={`${counselingCase.case_number} - Case Details`} />

            <div className="space-y-6 p-4 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <Link
                            href="/cases"
                            className="mb-3 inline-flex items-center gap-2 text-sm text-slate-500 hover:text-blue-700"
                        >
                            <ArrowLeft size={16} />
                            Back to Cases
                        </Link>

                        <h1 className="text-2xl font-bold text-slate-900">
                            Case Details
                        </h1>
                        <p className="mt-1 text-sm text-slate-500">
                            {counselingCase.case_number}
                        </p>
                    </div>

                    <span className="rounded-full bg-blue-50 px-3 py-1.5 text-sm font-semibold capitalize text-blue-700">
                        {counselingCase.status.replace('_', ' ')}
                    </span>
                </div>

                <div className="grid gap-6 lg:grid-cols-3">
                    <div className="space-y-6 lg:col-span-2">
                        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                            <div className="mb-5 flex items-center gap-2">
                                <ClipboardList className="text-blue-700" size={20} />
                                <h2 className="font-semibold text-slate-900">
                                    Case Information
                                </h2>
                            </div>

                            <form onSubmit={submit} className="space-y-5">
                                <div>
                                    <label className="mb-1.5 block text-sm font-medium text-slate-700">
                                        Case Subject
                                    </label>
                                    <input
                                        value={form.data.subject}
                                        onChange={(event) =>
                                            form.setData('subject', event.target.value)
                                        }
                                        required
                                        maxLength={255}
                                        className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                                    />
                                    {form.errors.subject && (
                                        <p className="mt-1 text-sm text-red-600">
                                            {form.errors.subject}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <label className="mb-1.5 block text-sm font-medium text-slate-700">
                                        Description
                                    </label>
                                    <textarea
                                        value={form.data.description}
                                        onChange={(event) =>
                                            form.setData('description', event.target.value)
                                        }
                                        rows={5}
                                        className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                                    />
                                    {form.errors.description && (
                                        <p className="mt-1 text-sm text-red-600">
                                            {form.errors.description}
                                        </p>
                                    )}
                                </div>

                                <div className="grid gap-4 sm:grid-cols-2">
                                    <div>
                                        <label className="mb-1.5 block text-sm font-medium text-slate-700">
                                            Priority
                                        </label>
                                        <select
                                            value={form.data.priority}
                                            onChange={(event) =>
                                                form.setData(
                                                    'priority',
                                                    event.target.value as typeof form.data.priority,
                                                )
                                            }
                                            className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm"
                                        >
                                            {priorities.map((priority) => (
                                                <option key={priority.value} value={priority.value}>
                                                    {priority.label}
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    <div>
                                        <label className="mb-1.5 block text-sm font-medium text-slate-700">
                                            Status
                                        </label>
                                        <select
                                            value={form.data.status}
                                            onChange={(event) =>
                                                form.setData(
                                                    'status',
                                                    event.target.value as typeof form.data.status,
                                                )
                                            }
                                            className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm"
                                        >
                                            {statuses.map((status) => (
                                                <option key={status.value} value={status.value}>
                                                    {status.label}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                </div>

                                <div>
                                    <label className="mb-1.5 block text-sm font-medium text-slate-700">
                                        Assigned Counselor
                                    </label>
                                    <select
                                        value={form.data.assigned_to}
                                        onChange={(event) =>
                                            form.setData('assigned_to', event.target.value)
                                        }
                                        className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm"
                                    >
                                        <option value="">Unassigned</option>
                                        {counselors.map((counselor) => (
                                            <option key={counselor.id} value={counselor.id}>
                                                {counselor.name}
                                            </option>
                                        ))}
                                    </select>
                                    {form.errors.assigned_to && (
                                        <p className="mt-1 text-sm text-red-600">
                                            {form.errors.assigned_to}
                                        </p>
                                    )}
                                </div>

                                <div className="flex justify-end border-t border-slate-100 pt-4">
                                    <button
                                        type="submit"
                                        disabled={form.processing}
                                        className="rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-50"
                                    >
                                        {form.processing ? 'Saving...' : 'Save Changes'}
                                    </button>
                                </div>
                            </form>
                        </section>
                    </div>

                    <div className="space-y-6">
                        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                            <div className="mb-4 flex items-center gap-2">
                                <UserRound className="text-blue-700" size={20} />
                                <h2 className="font-semibold text-slate-900">
                                    Client Information
                                </h2>
                            </div>

                            {counselingCase.is_anonymous ? (
                                <p className="text-sm text-slate-500">
                                    This case was registered anonymously.
                                </p>
                            ) : canViewConfidential ? (
                                <div className="space-y-3 text-sm">
                                    <div>
                                        <p className="text-slate-500">Client Name</p>
                                        <p className="font-medium text-slate-900">
                                            {counselingCase.client_name || 'Not provided'}
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-slate-500">Phone</p>
                                        <p className="font-medium text-slate-900">
                                            {counselingCase.client_phone || 'Not provided'}
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-slate-500">Email</p>
                                        <p className="font-medium text-slate-900">
                                            {counselingCase.client_email || 'Not provided'}
                                        </p>
                                    </div>
                                </div>
                            ) : (
                                <p className="text-sm text-slate-500">
                                    Client identity is restricted. You do not have permission to view confidential information.
                                </p>
                            )}
                        </section>

                        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                            <div className="mb-4 flex items-center gap-2">
                                <Calendar className="text-blue-700" size={20} />
                                <h2 className="font-semibold text-slate-900">
                                    Case Record
                                </h2>
                            </div>

                            <p className="text-sm text-slate-500">Created</p>
                            <p className="mt-1 text-sm font-medium text-slate-900">
                                {counselingCase.created_at || 'Not available'}
                            </p>

                            <div className="mt-4">
                                <p className="text-sm text-slate-500">Case Number</p>
                                <p className="mt-1 text-sm font-medium text-slate-900">
                                    {counselingCase.case_number}
                                </p>
                            </div>
                        </section>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
