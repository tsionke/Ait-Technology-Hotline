
import { Head } from '@inertiajs/react';
import {
    Activity,
    Headset,
    Users,
    ClipboardList,
    ArrowUpRight,
} from 'lucide-react';

import AppLayout from '@/Layouts/AppLayout';

const stats = [
    {
        title: 'Total Calls',
        value: '0',
        description: 'Calls received today',
        icon: Headset,
    },
    {
        title: 'Active Cases',
        value: '0',
        description: 'Cases currently open',
        icon: ClipboardList,
    },
    {
        title: 'Available Counselors',
        value: '0',
        description: 'Ready to receive calls',
        icon: Users,
    },
    {
        title: 'Calls in Progress',
        value: '0',
        description: 'Currently being handled',
        icon: Activity,
    },
];

export default function Dashboard() {
    return (
        <AppLayout>
            <Head title="Dashboard" />

            <div className="mx-auto max-w-7xl space-y-6">
                <header>
                    <h1 className="text-2xl font-bold text-[#0a1f44]">
                        Dashboard
                    </h1>
                    <p className="mt-1 text-sm text-[#5b6b86]">
                        Overview of hotline operations and counseling
                        activities.
                    </p>
                </header>

                <section className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
                    {stats.map((stat) => {
                        const Icon = stat.icon;

                        return (
                            <article
                                key={stat.title}
                                className="rounded-2xl border border-[#dce7f5] bg-white p-5 shadow-sm"
                            >
                                <div className="flex items-center justify-between">
                                    <p className="text-sm font-medium text-[#5b6b86]">
                                        {stat.title}
                                    </p>

                                    <div className="rounded-xl bg-[#e8f1ff] p-3 text-[#0057c6]">
                                        <Icon size={21} />
                                    </div>
                                </div>

                                <p className="mt-5 text-3xl font-bold text-[#0a1f44]">
                                    {stat.value}
                                </p>

                                <p className="mt-1 text-xs text-[#5b6b86]">
                                    {stat.description}
                                </p>
                            </article>
                        );
                    })}
                </section>

                <section className="grid gap-5 lg:grid-cols-3">
                    <div className="rounded-2xl border border-[#dce7f5] bg-white p-6 shadow-sm lg:col-span-2">
                        <div className="flex items-center justify-between">
                            <div>
                                <h2 className="font-semibold text-[#0a1f44]">
                                    Welcome to Hotline
                                </h2>
                                <p className="mt-1 text-sm text-[#5b6b86]">
                                    Your hotline operations workspace.
                                </p>
                            </div>

                            <div className="rounded-xl bg-[#e8f1ff] p-3 text-[#0057c6]">
                                <Headset size={24} />
                            </div>
                        </div>

                        <div className="mt-6 rounded-xl bg-[#f5f8fd] p-5">
                            <h3 className="text-sm font-semibold text-[#0a1f44]">
                                System foundation
                            </h3>
                            <p className="mt-2 text-sm leading-6 text-[#5b6b86]">
                                Manage incoming calls, counseling cases,
                                referrals, counselors, and operational
                                reports from one centralized system.
                            </p>
                        </div>
                    </div>

                    <div className="rounded-2xl border border-[#dce7f5] bg-white p-6 shadow-sm">
                        <h2 className="font-semibold text-[#0a1f44]">
                            Quick Overview
                        </h2>

                        <div className="mt-5 space-y-4">
                            {[
                                'Call Management',
                                'Counseling Cases',
                                'User Management',
                                'Operational Reports',
                            ].map((item) => (
                                <div
                                    key={item}
                                    className="flex items-center justify-between border-b border-[#eef2f8] pb-3 last:border-0"
                                >
                                    <span className="text-sm text-[#5b6b86]">
                                        {item}
                                    </span>
                                    <ArrowUpRight
                                        size={16}
                                        className="text-[#8da0bb]"
                                    />
                                </div>
                            ))}
                        </div>
                    </div>
                </section>
            </div>
        </AppLayout>
    );
}
