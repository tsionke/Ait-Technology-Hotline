
import { Head, Link, useForm } from '@inertiajs/react';
import { type FormEvent } from 'react';
import {
    ArrowLeft,
    CheckCircle2,
    Headset,
    Mail,
    Send,
} from 'lucide-react';

interface VerifyEmailProps {
    status?: string | null;
}

export default function VerifyEmail({ status }: VerifyEmailProps) {
    const resendForm = useForm({});
    const logoutForm = useForm({});

    const resend = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        resendForm.post('/email/verification-notification');
    };

    const logout = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        logoutForm.post('/logout');
    };

    return (
        <>
            <Head title="Verify Email" />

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
                            <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-xl bg-blue-50 text-[#0057c6]">
                                <Mail size={28} />
                            </div>

                            <p className="text-sm font-semibold uppercase tracking-wider text-[#0057c6]">
                                Email verification
                            </p>

                            <h2 className="mt-2 text-2xl font-extrabold text-[#0a1f44]">
                                Verify your email
                            </h2>

                            <p className="mt-3 text-sm leading-6 text-[#5b6b86]">
                                Thanks for registering! Before getting started,
                                please verify your email address using the link
                                we sent you.
                            </p>
                        </div>

                        {status === 'verification-link-sent' && (
                            <div className="mb-5 flex items-start gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
                                <CheckCircle2 size={20} className="mt-0.5 shrink-0" />
                                <p>
                                    A new verification link has been sent to
                                    the email address you provided during registration.
                                </p>
                            </div>
                        )}

                        <form onSubmit={resend}>
                            <button
                                type="submit"
                                disabled={resendForm.processing}
                                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#0057c6] py-3 text-sm font-bold text-white transition hover:bg-[#0046a3] disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                <Send size={17} />
                                {resendForm.processing
                                    ? 'Sending...'
                                    : 'Resend verification email'}
                            </button>
                        </form>

                        <form onSubmit={logout} className="mt-5 text-center">
                            <button
                                type="submit"
                                disabled={logoutForm.processing}
                                className="text-sm font-semibold text-slate-500 hover:text-[#0057c6] disabled:opacity-60"
                            >
                                {logoutForm.processing ? 'Logging out...' : 'Log out'}
                            </button>
                        </form>

                        <div className="mt-7 border-t border-slate-100 pt-5">
                            <Link
                                href="/"
                                className="inline-flex items-center gap-2 text-sm font-semibold text-[#0057c6] hover:underline"
                            >
                                <ArrowLeft size={16} />
                                Back to home
                            </Link>
                        </div>
                    </div>

                    <p className="mt-6 text-center text-xs text-slate-400">
                        Hotline — Secure and confidential support workspace
                    </p>
                </div>
            </div>
        </>
    );
}
