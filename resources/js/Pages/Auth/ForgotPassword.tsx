
import { Head, Link, useForm } from '@inertiajs/react';
import { FormEvent } from 'react';
import { ArrowLeft, Headset, Mail } from 'lucide-react';

interface ForgotPasswordProps {
    status?: string | null;
}

export default function ForgotPassword({ status }: ForgotPasswordProps) {
    const form = useForm({
        email: '',
    });

    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        form.post('/forgot-password', {
            onSuccess: () => form.reset('email'),
        });
    };

    return (
        <>
            <Head title="Forgot Password" />

            <div className="flex min-h-screen items-center justify-center bg-[#f3f7fc] px-4 py-10">
                <div className="w-full max-w-md">
                    <div className="mb-8 text-center">
                        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#0057c6] text-white shadow-lg">
                            <Headset size={32} />
                        </div>

                        <h1 className="mt-5 text-3xl font-extrabold text-[#0a1f44]">
                            Hotline
                        </h1>

                        <p className="mt-2 text-sm text-[#5b6b86]">
                            Secure counseling and support management system
                        </p>
                    </div>

                    <div className="rounded-2xl border border-[#dce7f5] bg-white p-7 shadow-xl sm:p-9">
                        <div className="mb-8">
                            <p className="text-sm font-semibold uppercase tracking-wider text-[#0057c6]">
                                Account recovery
                            </p>

                            <h2 className="mt-2 text-2xl font-bold text-[#0a1f44]">
                                Forgot password?
                            </h2>

                            <p className="mt-3 text-sm leading-6 text-[#5b6b86]">
                                Enter your email address and we'll send you a
                                password reset link.
                            </p>
                        </div>

                        {status && (
                            <div className="mb-5 rounded-xl bg-green-50 p-3 text-sm text-green-700">
                                {status}
                            </div>
                        )}

                        <form onSubmit={submit} className="space-y-5">
                            <div>
                                <label
                                    htmlFor="email"
                                    className="mb-2 block text-sm font-semibold text-slate-700"
                                >
                                    Email address
                                </label>

                                <div className="relative">
                                    <Mail
                                        size={18}
                                        className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                                    />

                                    <input
                                        id="email"
                                        type="email"
                                        value={form.data.email}
                                        onChange={(event) =>
                                            form.setData('email', event.target.value)
                                        }
                                        autoComplete="email"
                                        autoFocus
                                        required
                                        placeholder="you@example.com"
                                        className="w-full rounded-xl border border-slate-200 py-3 pl-11 pr-4 text-sm outline-none transition focus:border-[#0057c6] focus:ring-2 focus:ring-[#0057c6]/10"
                                    />
                                </div>

                                {form.errors.email && (
                                    <p className="mt-2 text-sm text-red-600">
                                        {form.errors.email}
                                    </p>
                                )}
                            </div>

                            <button
                                type="submit"
                                disabled={form.processing}
                                className="flex w-full items-center justify-center rounded-xl bg-[#0057c6] py-3 text-sm font-bold text-white transition hover:bg-[#0046a3] disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                {form.processing
                                    ? 'Sending...'
                                    : 'Send reset link'}
                            </button>
                        </form>

                        <p className="mt-7 text-center">
                            <Link
                                href="/login"
                                className="inline-flex items-center gap-2 text-sm font-bold text-[#0057c6] hover:underline"
                            >
                                <ArrowLeft size={16} />
                                Back to sign in
                            </Link>
                        </p>
                    </div>

                    <p className="mt-6 text-center text-xs text-slate-400">
                        Hotline — Secure and confidential support workspace
                    </p>
                </div>
            </div>
        </>
    );
}
