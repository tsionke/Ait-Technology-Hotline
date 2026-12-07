
import AppLayout from '@/Layouts/AppLayout';
import { Head, Link, useForm } from '@inertiajs/react';
import {
    ArrowLeft,
    ClipboardList,
    Save,
    PlusCircle,
    CalendarDays,
    Phone,
    Mail,
    MapPin,
    Clock,
} from 'lucide-react';
import type { FormEvent } from 'react';

type CounselingCase = {
    id: number;
    case_number: string;
    subject: string;
};

type User = {
    id: number;
    name: string;
};

type ReferralFollowUp = {
    id: number;
    referral_id: number;
    follow_up_date: string;
    follow_up_method: string;
    description: string;
    outcome: string | null;
    next_follow_up_date: string | null;
    creator: User | null;
    created_at: string;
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
    creator: User | null;
    created_at: string;
    follow_ups: ReferralFollowUp[];
};

type PageProps = {
    referral: Referral;
    statuses: string[];
};

type ReferralForm = {
    organization_name: string;
    contact_person: string;
    contact_phone: string;
    contact_email: string;
    referral_date: string;
    reason: string;
    status: string;
    outcome: string;
    notes: string;
};

type FollowUpForm = {
    follow_up_date: string;
    follow_up_method: string;
    description: string;
    outcome: string;
    next_follow_up_date: string;
};

const statusLabels: Record<string, string> = {
    pending: 'Pending',
    accepted: 'Accepted',
    completed: 'Completed',
    declined: 'Declined',
    cancelled: 'Cancelled',
};

const methodLabels: Record<string, string> = {
    phone: 'Phone',
    email: 'Email',
    visit: 'Visit',
    other: 'Other',
};

export default function Show({ referral, statuses }: PageProps) {
    const {
        data,
        setData,
        put,
        processing,
        errors,
    } = useForm<ReferralForm>({
        organization_name: referral.organization_name ?? '',
        contact_person: referral.contact_person ?? '',
        contact_phone: referral.contact_phone ?? '',
        contact_email: referral.contact_email ?? '',
        referral_date: referral.referral_date
            ? referral.referral_date.substring(0, 10)
            : '',
        reason: referral.reason ?? '',
        status: referral.status ?? 'pending',
        outcome: referral.outcome ?? '',
        notes: referral.notes ?? '',
    });

    const followUpForm = useForm<FollowUpForm>({
        follow_up_date: new Date().toISOString().slice(0, 10),
        follow_up_method: 'phone',
        description: '',
        outcome: '',
        next_follow_up_date: '',
    });

    const submit = (event: FormEvent) => {
        event.preventDefault();
        put(`/referrals/${referral.id}`);
    };

    const submitFollowUp = (event: FormEvent) => {
        event.preventDefault();

        followUpForm.post(`/referrals/${referral.id}/follow-ups`, {
            onSuccess: () => {
                followUpForm.reset();
                followUpForm.setData(
                    'follow_up_date',
                    new Date().toISOString().slice(0, 10),
                );
                followUpForm.setData('follow_up_method', 'phone');
            },
        });
    };

    const inputClass =
        'mt-1 block w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500';

    const labelClass =
        'block text-sm font-medium text-gray-700';

    const followUps = referral.follow_ups ?? [];

    return (
        <AppLayout>
            <Head title={`Referral ${referral.id}`} />

            <div className="py-8">
                <div className="mx-auto max-w-5xl space-y-6 px-4 sm:px-6 lg:px-8">

                    {/* Page Header */}
                    <div className="flex items-center justify-between">
                        <div>
                            <Link
                                href="/referrals"
                                className="mb-3 inline-flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900"
                            >
                                <ArrowLeft size={16} />
                                Back to Referrals
                            </Link>

                            <h1 className="text-2xl font-semibold text-gray-900">
                                Referral Details
                            </h1>

                            <p className="mt-1 text-sm text-gray-500">
                                View and manage referral information and follow-ups.
                            </p>
                        </div>

                        <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                            <ClipboardList size={22} />
                        </div>
                    </div>

                    {/* Linked Case */}
                    <div className="rounded-lg border border-gray-200 bg-white p-5 shadow-sm">
                        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-gray-500">
                            Linked Counseling Case
                        </h2>

                        <Link
                            href={`/cases/${referral.counseling_case.id}`}
                            className="font-medium text-indigo-600 hover:text-indigo-800"
                        >
                            {referral.counseling_case.case_number}
                        </Link>

                        <p className="mt-1 text-sm text-gray-700">
                            {referral.counseling_case.subject}
                        </p>
                    </div>

                    {/* Referral Information */}
                    <form
                        onSubmit={submit}
                        className="space-y-6 rounded-lg border border-gray-200 bg-white p-6 shadow-sm"
                    >
                        <div>
                            <h2 className="text-lg font-semibold text-gray-900">
                                Referral Information
                            </h2>
                            <p className="mt-1 text-sm text-gray-500">
                                Update the receiving organization and referral details.
                            </p>
                        </div>

                        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                            <div>
                                <label className={labelClass}>
                                    Organization Name <span className="text-red-600">*</span>
                                </label>
                                <input
                                    type="text"
                                    value={data.organization_name}
                                    onChange={(e) =>
                                        setData('organization_name', e.target.value)
                                    }
                                    className={inputClass}
                                    required
                                />
                                {errors.organization_name && (
                                    <p className="mt-1 text-sm text-red-600">
                                        {errors.organization_name}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label className={labelClass}>
                                    Contact Person
                                </label>
                                <input
                                    type="text"
                                    value={data.contact_person}
                                    onChange={(e) =>
                                        setData('contact_person', e.target.value)
                                    }
                                    className={inputClass}
                                />
                                {errors.contact_person && (
                                    <p className="mt-1 text-sm text-red-600">
                                        {errors.contact_person}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label className={labelClass}>
                                    Contact Phone
                                </label>
                                <input
                                    type="text"
                                    value={data.contact_phone}
                                    onChange={(e) =>
                                        setData('contact_phone', e.target.value)
                                    }
                                    className={inputClass}
                                />
                                {errors.contact_phone && (
                                    <p className="mt-1 text-sm text-red-600">
                                        {errors.contact_phone}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label className={labelClass}>
                                    Contact Email
                                </label>
                                <input
                                    type="email"
                                    value={data.contact_email}
                                    onChange={(e) =>
                                        setData('contact_email', e.target.value)
                                    }
                                    className={inputClass}
                                />
                                {errors.contact_email && (
                                    <p className="mt-1 text-sm text-red-600">
                                        {errors.contact_email}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label className={labelClass}>
                                    Referral Date <span className="text-red-600">*</span>
                                </label>
                                <input
                                    type="date"
                                    value={data.referral_date}
                                    onChange={(e) =>
                                        setData('referral_date', e.target.value)
                                    }
                                    className={inputClass}
                                    required
                                />
                                {errors.referral_date && (
                                    <p className="mt-1 text-sm text-red-600">
                                        {errors.referral_date}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label className={labelClass}>
                                    Status <span className="text-red-600">*</span>
                                </label>
                                <select
                                    value={data.status}
                                    onChange={(e) =>
                                        setData('status', e.target.value)
                                    }
                                    className={inputClass}
                                    required
                                >
                                    {statuses.map((status) => (
                                        <option key={status} value={status}>
                                            {statusLabels[status] ?? status}
                                        </option>
                                    ))}
                                </select>
                                {errors.status && (
                                    <p className="mt-1 text-sm text-red-600">
                                        {errors.status}
                                    </p>
                                )}
                            </div>
                        </div>

                        <div>
                            <label className={labelClass}>
                                Reason for Referral <span className="text-red-600">*</span>
                            </label>
                            <textarea
                                value={data.reason}
                                onChange={(e) =>
                                    setData('reason', e.target.value)
                                }
                                rows={4}
                                className={inputClass}
                                required
                            />
                            {errors.reason && (
                                <p className="mt-1 text-sm text-red-600">
                                    {errors.reason}
                                </p>
                            )}
                        </div>

                        <div>
                            <label className={labelClass}>Outcome</label>
                            <textarea
                                value={data.outcome}
                                onChange={(e) =>
                                    setData('outcome', e.target.value)
                                }
                                rows={3}
                                className={inputClass}
                            />
                            {errors.outcome && (
                                <p className="mt-1 text-sm text-red-600">
                                    {errors.outcome}
                                </p>
                            )}
                        </div>

                        <div>
                            <label className={labelClass}>Notes</label>
                            <textarea
                                value={data.notes}
                                onChange={(e) =>
                                    setData('notes', e.target.value)
                                }
                                rows={3}
                                className={inputClass}
                            />
                            {errors.notes && (
                                <p className="mt-1 text-sm text-red-600">
                                    {errors.notes}
                                </p>
                            )}
                        </div>

                        <div className="flex items-center justify-between border-t border-gray-200 pt-5">
                            <p className="text-xs text-gray-500">
                                Created by: {referral.creator?.name ?? 'Unknown'}
                                {referral.created_at
                                    ? ` · ${new Date(referral.created_at).toLocaleDateString()}`
                                    : ''}
                            </p>

                            <button
                                type="submit"
                                disabled={processing}
                                className="inline-flex items-center gap-2 rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                <Save size={16} />
                                {processing ? 'Saving...' : 'Save Changes'}
                            </button>
                        </div>
                    </form>

                    {/* Add Follow-up */}
                    <form
                        onSubmit={submitFollowUp}
                        className="space-y-5 rounded-lg border border-gray-200 bg-white p-6 shadow-sm"
                    >
                        <div>
                            <h2 className="flex items-center gap-2 text-lg font-semibold text-gray-900">
                                <PlusCircle size={20} className="text-indigo-600" />
                                Record Follow-up
                            </h2>
                            <p className="mt-1 text-sm text-gray-500">
                                Record communication or an action taken regarding this referral.
                            </p>
                        </div>

                        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                            <div>
                                <label className={labelClass}>
                                    Follow-up Date <span className="text-red-600">*</span>
                                </label>
                                <input
                                    type="date"
                                    value={followUpForm.data.follow_up_date}
                                    onChange={(e) =>
                                        followUpForm.setData('follow_up_date', e.target.value)
                                    }
                                    className={inputClass}
                                    required
                                />
                                {followUpForm.errors.follow_up_date && (
                                    <p className="mt-1 text-sm text-red-600">
                                        {followUpForm.errors.follow_up_date}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label className={labelClass}>
                                    Follow-up Method <span className="text-red-600">*</span>
                                </label>
                                <select
                                    value={followUpForm.data.follow_up_method}
                                    onChange={(e) =>
                                        followUpForm.setData('follow_up_method', e.target.value)
                                    }
                                    className={inputClass}
                                    required
                                >
                                    <option value="phone">Phone</option>
                                    <option value="email">Email</option>
                                    <option value="visit">Visit</option>
                                    <option value="other">Other</option>
                                </select>
                                {followUpForm.errors.follow_up_method && (
                                    <p className="mt-1 text-sm text-red-600">
                                        {followUpForm.errors.follow_up_method}
                                    </p>
                                )}
                            </div>
                        </div>

                        <div>
                            <label className={labelClass}>
                                Description <span className="text-red-600">*</span>
                            </label>
                            <textarea
                                value={followUpForm.data.description}
                                onChange={(e) =>
                                    followUpForm.setData('description', e.target.value)
                                }
                                rows={3}
                                className={inputClass}
                                placeholder="Describe the follow-up action taken..."
                                required
                            />
                            {followUpForm.errors.description && (
                                <p className="mt-1 text-sm text-red-600">
                                    {followUpForm.errors.description}
                                </p>
                            )}
                        </div>

                        <div>
                            <label className={labelClass}>Outcome</label>
                            <textarea
                                value={followUpForm.data.outcome}
                                onChange={(e) =>
                                    followUpForm.setData('outcome', e.target.value)
                                }
                                rows={3}
                                className={inputClass}
                                placeholder="Record the result of this follow-up..."
                            />
                            {followUpForm.errors.outcome && (
                                <p className="mt-1 text-sm text-red-600">
                                    {followUpForm.errors.outcome}
                                </p>
                            )}
                        </div>

                        <div>
                            <label className={labelClass}>
                                Next Follow-up Date
                            </label>
                            <input
                                type="date"
                                value={followUpForm.data.next_follow_up_date}
                                min={followUpForm.data.follow_up_date}
                                onChange={(e) =>
                                    followUpForm.setData('next_follow_up_date', e.target.value)
                                }
                                className={inputClass}
                            />
                            {followUpForm.errors.next_follow_up_date && (
                                <p className="mt-1 text-sm text-red-600">
                                    {followUpForm.errors.next_follow_up_date}
                                </p>
                            )}
                        </div>

                        <div className="flex justify-end border-t border-gray-200 pt-5">
                            <button
                                type="submit"
                                disabled={followUpForm.processing}
                                className="inline-flex items-center gap-2 rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                <Save size={16} />
                                {followUpForm.processing
                                    ? 'Recording...'
                                    : 'Record Follow-up'}
                            </button>
                        </div>
                    </form>

                    {/* Follow-up History */}
                    <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
                        <div className="mb-5 flex items-center justify-between">
                            <div>
                                <h2 className="text-lg font-semibold text-gray-900">
                                    Follow-up History
                                </h2>
                                <p className="mt-1 text-sm text-gray-500">
                                    Previous follow-up activities for this referral.
                                </p>
                            </div>

                            <span className="rounded-full bg-gray-100 px-3 py-1 text-sm font-medium text-gray-700">
                                {followUps.length} {followUps.length === 1 ? 'Record' : 'Records'}
                            </span>
                        </div>

                        {followUps.length === 0 ? (
                            <div className="rounded-lg border border-dashed border-gray-300 px-4 py-10 text-center">
                                <CalendarDays className="mx-auto mb-3 text-gray-400" size={28} />
                                <p className="text-sm font-medium text-gray-700">
                                    No follow-ups recorded yet
                                </p>
                                <p className="mt-1 text-sm text-gray-500">
                                    Use the form above to record the first follow-up.
                                </p>
                            </div>
                        ) : (
                            <div className="space-y-5">
                                {followUps.map((followUp) => (
                                    <div
                                        key={followUp.id}
                                        className="rounded-lg border border-gray-200 p-5"
                                    >
                                        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                                            <div className="flex items-center gap-2">
                                                {followUp.follow_up_method === 'phone' ? (
                                                    <Phone size={17} className="text-gray-500" />
                                                ) : followUp.follow_up_method === 'email' ? (
                                                    <Mail size={17} className="text-gray-500" />
                                                ) : followUp.follow_up_method === 'visit' ? (
                                                    <MapPin size={17} className="text-gray-500" />
                                                ) : (
                                                    <ClipboardList size={17} className="text-gray-500" />
                                                )}

                                                <span className="text-sm font-semibold text-gray-900">
                                                    {methodLabels[followUp.follow_up_method] ?? followUp.follow_up_method}
                                                </span>
                                            </div>

                                            <span className="flex items-center gap-1 text-sm text-gray-500">
                                                <CalendarDays size={15} />
                                                {followUp.follow_up_date
                                                    ? followUp.follow_up_date.substring(0, 10)
                                                    : 'No date'}
                                            </span>
                                        </div>

                                        <div className="space-y-3">
                                            <div>
                                                <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                                                    Description
                                                </p>
                                                <p className="mt-1 whitespace-pre-wrap text-sm text-gray-800">
                                                    {followUp.description}
                                                </p>
                                            </div>

                                            {followUp.outcome && (
                                                <div>
                                                    <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                                                        Outcome
                                                    </p>
                                                    <p className="mt-1 whitespace-pre-wrap text-sm text-gray-800">
                                                        {followUp.outcome}
                                                    </p>
                                                </div>
                                            )}

                                            {followUp.next_follow_up_date && (
                                                <div>
                                                    <p className="flex items-center gap-1 text-xs font-semibold uppercase tracking-wide text-gray-500">
                                                        <Clock size={14} />
                                                        Next Follow-up
                                                    </p>
                                                    <p className="mt-1 text-sm font-medium text-indigo-700">
                                                        {followUp.next_follow_up_date.substring(0, 10)}
                                                    </p>
                                                </div>
                                            )}
                                        </div>

                                        <div className="mt-4 border-t border-gray-100 pt-3">
                                            <p className="text-xs text-gray-500">
                                                Recorded by: {followUp.creator?.name ?? 'Unknown'}
                                            </p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
