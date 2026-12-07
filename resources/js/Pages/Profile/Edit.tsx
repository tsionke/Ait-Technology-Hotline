
import { Head, useForm } from '@inertiajs/react';
import { type FormEvent, useState } from 'react';
import AppLayout from '@/Layouts/AppLayout';
import {
    User,
    Mail,
    LockKeyhole,
    Trash2,
    ShieldCheck,
    Save,
    X,
} from 'lucide-react';

interface ProfileEditProps {
    user: {
        name: string;
        email: string;
    };
}

export default function Edit({ user }: ProfileEditProps) {
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [profileSaved, setProfileSaved] = useState(false);
    const [passwordSaved, setPasswordSaved] = useState(false);

    const profileForm = useForm({
        name: user.name,
        email: user.email,
    });

    const passwordForm = useForm({
        current_password: '',
        password: '',
        password_confirmation: '',
    });

    const deleteForm = useForm({
        password: '',
    });

    const submitProfile = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        setProfileSaved(false);

        profileForm.patch('/profile', {
            preserveScroll: true,
            onSuccess: () => setProfileSaved(true),
        });
    };

    const submitPassword = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        setPasswordSaved(false);

        passwordForm.put('/password', {
            preserveScroll: true,
            onSuccess: () => {
                setPasswordSaved(true);
                passwordForm.reset();
            },
            onError: () => setPasswordSaved(false),
        });
    };

    const submitDelete = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        deleteForm.delete('/profile', {
            onSuccess: () => {
                setShowDeleteModal(false);
            },
        });
    };

    const inputClass =
        'w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-[#0a1f44] outline-none transition focus:border-[#0057c6] focus:ring-2 focus:ring-[#0057c6]/10';

    const labelClass =
        'mb-2 block text-sm font-semibold text-slate-700';

    return (
        <AppLayout>
            <Head title="My Profile" />

            <div className="mx-auto max-w-5xl space-y-7">
                <div>
                    <p className="text-sm font-semibold uppercase tracking-wider text-[#0057c6]">
                        Account settings
                    </p>

                    <h1 className="mt-2 text-2xl font-extrabold text-[#0a1f44]">
                        My Profile
                    </h1>

                    <p className="mt-2 text-sm text-[#5b6b86]">
                        Manage your personal information and account security.
                    </p>
                </div>

                {/* Profile information */}
                <section className="rounded-2xl border border-[#dce7f5] bg-white p-6 shadow-sm sm:p-8">
                    <div className="mb-7 flex items-start gap-4">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-[#0057c6]">
                            <User size={23} />
                        </div>

                        <div>
                            <h2 className="text-lg font-bold text-[#0a1f44]">
                                Profile Information
                            </h2>

                            <p className="mt-1 text-sm text-[#5b6b86]">
                                Update your account name and email address.
                            </p>
                        </div>
                    </div>

                    <form onSubmit={submitProfile} className="max-w-2xl space-y-5">
                        <div>
                            <label htmlFor="name" className={labelClass}>
                                Full name <span className="text-red-500">*</span>
                            </label>

                            <div className="relative">
                                <User
                                    size={18}
                                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                                />

                                <input
                                    id="name"
                                    type="text"
                                    value={profileForm.data.name}
                                    onChange={(event) =>
                                        profileForm.setData('name', event.target.value)
                                    }
                                    required
                                    autoComplete="name"
                                    className={`${inputClass} pl-11`}
                                />
                            </div>

                            {profileForm.errors.name && (
                                <p className="mt-2 text-sm text-red-600">
                                    {profileForm.errors.name}
                                </p>
                            )}
                        </div>

                        <div>
                            <label htmlFor="email" className={labelClass}>
                                Email address <span className="text-red-500">*</span>
                            </label>

                            <div className="relative">
                                <Mail
                                    size={18}
                                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                                />

                                <input
                                    id="email"
                                    type="email"
                                    value={profileForm.data.email}
                                    onChange={(event) =>
                                        profileForm.setData('email', event.target.value)
                                    }
                                    required
                                    autoComplete="username"
                                    className={`${inputClass} pl-11`}
                                />
                            </div>

                            {profileForm.errors.email && (
                                <p className="mt-2 text-sm text-red-600">
                                    {profileForm.errors.email}
                                </p>
                            )}
                        </div>

                        <div className="flex flex-wrap items-center gap-4 pt-2">
                            <button
                                type="submit"
                                disabled={profileForm.processing}
                                className="inline-flex items-center gap-2 rounded-xl bg-[#0057c6] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#0046a3] disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                <Save size={17} />
                                {profileForm.processing ? 'Saving...' : 'Save changes'}
                            </button>

                            {profileSaved && (
                                <span className="text-sm font-medium text-green-600">
                                    Profile updated successfully.
                                </span>
                            )}
                        </div>
                    </form>
                </section>

                {/* Password */}
                <section className="rounded-2xl border border-[#dce7f5] bg-white p-6 shadow-sm sm:p-8">
                    <div className="mb-7 flex items-start gap-4">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-[#0057c6]">
                            <ShieldCheck size={23} />
                        </div>

                        <div>
                            <h2 className="text-lg font-bold text-[#0a1f44]">
                                Update Password
                            </h2>

                            <p className="mt-1 text-sm text-[#5b6b86]">
                                Use a strong password to protect your account.
                            </p>
                        </div>
                    </div>

                    <form onSubmit={submitPassword} className="max-w-2xl space-y-5">
                        <div>
                            <label htmlFor="current_password" className={labelClass}>
                                Current password <span className="text-red-500">*</span>
                            </label>

                            <input
                                id="current_password"
                                type="password"
                                value={passwordForm.data.current_password}
                                onChange={(event) =>
                                    passwordForm.setData(
                                        'current_password',
                                        event.target.value,
                                    )
                                }
                                required
                                autoComplete="current-password"
                                className={inputClass}
                            />

                            {passwordForm.errors.current_password && (
                                <p className="mt-2 text-sm text-red-600">
                                    {passwordForm.errors.current_password}
                                </p>
                            )}
                        </div>

                        <div>
                            <label htmlFor="password" className={labelClass}>
                                New password <span className="text-red-500">*</span>
                            </label>

                            <input
                                id="password"
                                type="password"
                                value={passwordForm.data.password}
                                onChange={(event) =>
                                    passwordForm.setData('password', event.target.value)
                                }
                                required
                                autoComplete="new-password"
                                className={inputClass}
                            />

                            {passwordForm.errors.password && (
                                <p className="mt-2 text-sm text-red-600">
                                    {passwordForm.errors.password}
                                </p>
                            )}
                        </div>

                        <div>
                            <label
                                htmlFor="password_confirmation"
                                className={labelClass}
                            >
                                Confirm new password{' '}
                                <span className="text-red-500">*</span>
                            </label>

                            <input
                                id="password_confirmation"
                                type="password"
                                value={passwordForm.data.password_confirmation}
                                onChange={(event) =>
                                    passwordForm.setData(
                                        'password_confirmation',
                                        event.target.value,
                                    )
                                }
                                required
                                autoComplete="new-password"
                                className={inputClass}
                            />

                            {passwordForm.errors.password_confirmation && (
                                <p className="mt-2 text-sm text-red-600">
                                    {passwordForm.errors.password_confirmation}
                                </p>
                            )}
                        </div>

                        <div className="flex flex-wrap items-center gap-4 pt-2">
                            <button
                                type="submit"
                                disabled={passwordForm.processing}
                                className="inline-flex items-center gap-2 rounded-xl bg-[#0057c6] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#0046a3] disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                <LockKeyhole size={17} />
                                {passwordForm.processing
                                    ? 'Updating...'
                                    : 'Update password'}
                            </button>

                            {passwordSaved && (
                                <span className="text-sm font-medium text-green-600">
                                    Password updated successfully.
                                </span>
                            )}
                        </div>
                    </form>
                </section>

                {/* Delete account */}
                <section className="rounded-2xl border border-red-200 bg-white p-6 shadow-sm sm:p-8">
                    <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
                        <div className="flex items-start gap-4">
                            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-600">
                                <Trash2 size={22} />
                            </div>

                            <div>
                                <h2 className="text-lg font-bold text-red-700">
                                    Delete Account
                                </h2>

                                <p className="mt-1 max-w-xl text-sm leading-6 text-[#5b6b86]">
                                    Permanently delete your account and its associated
                                    resources. This action cannot be undone.
                                </p>
                            </div>
                        </div>

                        <button
                            type="button"
                            onClick={() => {
                                deleteForm.reset();
                                deleteForm.clearErrors();
                                setShowDeleteModal(true);
                            }}
                            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-red-200 px-5 py-3 text-sm font-bold text-red-600 transition hover:bg-red-50"
                        >
                            <Trash2 size={17} />
                            Delete account
                        </button>
                    </div>
                </section>
            </div>

            {/* Delete confirmation modal */}
            {showDeleteModal && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[#0a1f44]/50 p-4">
                    <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
                        <div className="mb-5 flex items-start justify-between">
                            <div>
                                <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-red-600">
                                    <Trash2 size={22} />
                                </div>

                                <h2 className="text-xl font-bold text-[#0a1f44]">
                                    Confirm account deletion
                                </h2>
                            </div>

                            <button
                                type="button"
                                onClick={() => setShowDeleteModal(false)}
                                aria-label="Close dialog"
                                className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <p className="mb-5 text-sm leading-6 text-[#5b6b86]">
                            This action is permanent. Enter your current password
                            to confirm that you want to delete your account.
                        </p>

                        <form onSubmit={submitDelete} className="space-y-5">
                            <div>
                                <label htmlFor="delete_password" className={labelClass}>
                                    Current password
                                </label>

                                <input
                                    id="delete_password"
                                    type="password"
                                    value={deleteForm.data.password}
                                    onChange={(event) =>
                                        deleteForm.setData('password', event.target.value)
                                    }
                                    required
                                    autoFocus
                                    autoComplete="current-password"
                                    className={inputClass}
                                />

                                {deleteForm.errors.password && (
                                    <p className="mt-2 text-sm text-red-600">
                                        {deleteForm.errors.password}
                                    </p>
                                )}
                            </div>

                            <div className="flex justify-end gap-3">
                                <button
                                    type="button"
                                    onClick={() => setShowDeleteModal(false)}
                                    className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    disabled={deleteForm.processing}
                                    className="rounded-xl bg-red-600 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
                                >
                                    {deleteForm.processing
                                        ? 'Deleting...'
                                        : 'Permanently delete'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </AppLayout>
    );
}
