
import { Head, Link, useForm } from '@inertiajs/react';
import { FormEvent } from 'react';
import { Headset, LockKeyhole, Mail } from 'lucide-react';

interface LoginProps {
    canResetPassword: boolean;
    canRegister: boolean;
    status?: string | null;
}

export default function Login({
    canResetPassword,
    canRegister,
    status,
}: LoginProps) {
    const form = useForm({
        email: '',
        password: '',
        remember: false,
    });

    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        form.post('/login', {
            onFinish: () => form.reset('password'),
        });
    };

    return (
        <>
            <Head title="Sign In" />

            <div className="flex min-h-screen items-center justify-center bg-[#f3f7fc] px-4 py-10">
                <div className="w-full max-w-md">
                    <div className="mb-8 text-center">
                        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#0057c6] text-white shadow-lg">
                            <Headset size={32} />
                        </div>

                        <h1 className="mt-5 text-3xl font-extrabold tracking-tight text-[#0a1f44]">
                            Hotline
                        </h1>

                        <p className="mt-2 text-sm text-[#5b6b86]">
                            Secure counseling and support management system
                        </p>
                    </div>

                    <div className="rounded-2xl border border-[#dce7f5] bg-white p-7 shadow-xl sm:p-9">
                        <div className="mb-8">
                            <p className="text-sm font-semibold uppercase tracking-wider text-[#0057c6]">
                                Welcome back
                            </p>

                            <h2 className="mt-2 text-2xl font-bold text-[#0a1f44]">
                                Sign in to Hotline
                            </h2>

                            <p className="mt-2 text-sm text-[#5b6b86]">
                                Access your secure counseling workspace.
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
                                        autoComplete="username"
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

                            <div>
                                <div className="mb-2 flex items-center justify-between">
                                    <label
                                        htmlFor="password"
                                        className="text-sm font-semibold text-slate-700"
                                    >
                                        Password
                                    </label>

                                    {canResetPassword && (
                                        <Link
                                            href="/forgot-password"
                                            className="text-sm font-semibold text-[#0057c6] hover:underline"
                                        >
                                            Forgot password?
                                        </Link>
                                    )}
                                </div>

                                <div className="relative">
                                    <LockKeyhole
                                        size={18}
                                        className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                                    />

                                    <input
                                        id="password"
                                        type="password"
                                        value={form.data.password}
                                        onChange={(event) =>
                                            form.setData('password', event.target.value)
                                        }
                                        autoComplete="current-password"
                                        required
                                        placeholder="Enter your password"
                                        className="w-full rounded-xl border border-slate-200 py-3 pl-11 pr-4 text-sm outline-none transition focus:border-[#0057c6] focus:ring-2 focus:ring-[#0057c6]/10"
                                    />
                                </div>

                                {form.errors.password && (
                                    <p className="mt-2 text-sm text-red-600">
                                        {form.errors.password}
                                    </p>
                                )}
                            </div>

                            <label className="flex cursor-pointer items-center gap-2">
                                <input
                                    type="checkbox"
                                    checked={form.data.remember}
                                    onChange={(event) =>
                                        form.setData('remember', event.target.checked)
                                    }
                                    className="h-4 w-4 rounded border-slate-300 text-[#0057c6] focus:ring-[#0057c6]"
                                />

                                <span className="text-sm text-slate-600">
                                    Remember me
                                </span>
                            </label>

                            <button
                                type="submit"
                                disabled={form.processing}
                                className="flex w-full items-center justify-center rounded-xl bg-[#0057c6] py-3 text-sm font-bold text-white transition hover:bg-[#0046a3] disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                {form.processing ? 'Signing in...' : 'Sign in'}
                            </button>
                        </form>

                        {canRegister && (
                            <p className="mt-8 text-center text-sm text-slate-500">
                                Don't have an account?{' '}
                                <Link
                                    href="/register"
                                    className="font-bold text-[#0057c6] hover:underline"
                                >
                                    Create account
                                </Link>
                            </p>
                        )}
                    </div>

                    <p className="mt-6 text-center text-xs text-slate-400">
                        Hotline — Secure and confidential support workspace
                    </p>
                </div>
            </div>
        </>
    );
}
