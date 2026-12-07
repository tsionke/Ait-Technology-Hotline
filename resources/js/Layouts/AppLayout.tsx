
import { useState, type ReactNode } from 'react';
import { Link, router, usePage } from '@inertiajs/react';
import {
    Activity,
    BarChart3,
    ClipboardList,
    Headset,
    LayoutDashboard,
    LifeBuoy,
    LogOut,
    Menu,
    PhoneCall,
    Settings,
    ShieldCheck,
    Users,
    X,
} from 'lucide-react';

interface AppLayoutProps {
    children: ReactNode;
}

const navigation = [
    {
        title: 'WORKSPACE',
        items: [
            {
                label: 'Dashboard',
                href: '/dashboard',
                icon: LayoutDashboard,
                available: true,
            },
        ],
    },
    {
        title: 'HOTLINE OPERATIONS',
        items: [
            {
                label: 'Call Management',
                href: '/calls',
                icon: PhoneCall,
                available: false,
            },
            {
                label: 'Counseling Cases',
                href: '/cases',
                icon: ClipboardList,
                available: true,
            },
            {
                label: 'Counselor Availability',
                href: '/counselors/availability',
                icon: Activity,
                available: true,
            },
            {
                label: 'Referrals',
                href: '/referrals',
                icon: LifeBuoy,
                available: true,
            },
        ],
    },
    {
        title: 'PEOPLE',
        items: [
            {
                label: 'Users',
                href: '/users',
                icon: Users,
                available: true,
            },
            {
                label: 'Roles & Permissions',
                href: '/roles',
                icon: ShieldCheck,
                available: true,
            },
        ],
    },
    {
        title: 'INSIGHTS',
        items: [
            {
                label: 'Reports',
                href: '/reports',
                icon: BarChart3,
                available: false,
            },
        ],
    },
    {
        title: 'SYSTEM',
        items: [
            {
                label: 'Settings',
                href: '/settings',
                icon: Settings,
                available: false,
            },
        ],
    },
];

export default function AppLayout({ children }: AppLayoutProps) {
    const { url } = usePage();
    const [sidebarOpen, setSidebarOpen] = useState(false);

    const isActive = (href: string) =>
        href === '/dashboard'
            ? url === '/dashboard'
            : url.startsWith(href);

    const closeSidebar = () => setSidebarOpen(false);

    const handleLogout = () => {
        router.post('/logout');
    };

    return (
        <div className="min-h-screen bg-[#eef4fb]">
            {/* Mobile sidebar overlay */}
            {sidebarOpen && (
                <button
                    type="button"
                    aria-label="Close sidebar"
                    className="fixed inset-0 z-40 bg-[#0a1f44]/40 md:hidden"
                    onClick={closeSidebar}
                />
            )}

            {/* Sidebar */}
            <aside
                className={`fixed inset-y-0 left-0 z-50 flex w-[260px] flex-col bg-[#0a1f44] text-white transition-transform duration-200 md:translate-x-0 ${
                    sidebarOpen ? 'translate-x-0' : '-translate-x-full'
                }`}
            >
                {/* Brand */}
                <div className="flex h-[72px] items-center justify-between border-b border-white/10 px-6">
                    <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0057c6]">
                            <Headset size={23} />
                        </div>

                        <div>
                            <h1 className="text-lg font-bold tracking-wide">
                                HOTLINE
                            </h1>

                            <p className="text-[10px] tracking-[2px] text-blue-200">
                                CASE MANAGEMENT
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        aria-label="Close navigation"
                        className="rounded-lg p-2 text-blue-200 hover:bg-white/10 md:hidden"
                        onClick={closeSidebar}
                    >
                        <X size={20} />
                    </button>
                </div>

                {/* Navigation */}
                <nav className="flex-1 space-y-7 overflow-y-auto px-4 py-6">
                    {navigation.map((section) => (
                        <div key={section.title}>
                            <p className="mb-3 px-3 text-[10px] font-bold tracking-[1.5px] text-blue-300/70">
                                {section.title}
                            </p>

                            <div className="space-y-1">
                                {section.items.map((item) => {
                                    const Icon = item.icon;
                                    const active = isActive(item.href);

                                    if (!item.available) {
                                        return (
                                            <div
                                                key={item.label}
                                                title="Coming soon"
                                                className="flex cursor-not-allowed items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-blue-100/40"
                                            >
                                                <Icon size={18} />
                                                <span>{item.label}</span>
                                            </div>
                                        );
                                    }

                                    return (
                                        <Link
                                            key={item.label}
                                            href={item.href}
                                            onClick={closeSidebar}
                                            className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                                                active
                                                    ? 'bg-[#0057c6] text-white shadow-lg shadow-blue-950/20'
                                                    : 'text-blue-100/80 hover:bg-white/10 hover:text-white'
                                            }`}
                                        >
                                            <Icon size={18} />
                                            <span>{item.label}</span>
                                        </Link>
                                    );
                                })}
                            </div>
                        </div>
                    ))}
                </nav>

                {/* Sidebar footer */}
                <div className="border-t border-white/10 p-4">
                    <div className="rounded-xl bg-white/5 p-3">
                        <div className="flex items-center gap-3">
                            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#0057c6]">
                                <Activity size={18} />
                            </div>

                            <div>
                                <p className="text-sm font-semibold">
                                    Hotline System
                                </p>

                                <p className="text-xs text-blue-200/70">
                                    Management workspace
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </aside>

            {/* Main content */}
            <div className="min-h-screen md:pl-[260px]">
                {/* Header */}
                <header className="sticky top-0 z-30 flex h-[72px] items-center justify-between border-b border-[#dce7f5] bg-white px-4 shadow-sm sm:px-6">
                    <div className="flex items-center gap-3">
                        <button
                            type="button"
                            aria-label="Open navigation"
                            className="rounded-lg p-2 text-[#0a1f44] hover:bg-[#eef4fb] md:hidden"
                            onClick={() => setSidebarOpen(true)}
                        >
                            <Menu size={22} />
                        </button>

                        <div>
                            <p className="text-sm font-semibold text-[#0a1f44]">
                                Hotline Management
                            </p>

                            <p className="hidden text-xs text-[#5b6b86] sm:block">
                                Call and counseling operations
                            </p>
                        </div>
                    </div>

                    {/* User actions */}
                    <div className="flex items-center gap-3">
                        <div className="hidden text-right sm:block">
                            <p className="text-sm font-semibold text-[#0a1f44]">
                                System User
                            </p>

                            <p className="text-xs text-[#5b6b86]">
                                Management workspace
                            </p>
                        </div>

                        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#e8f1ff] text-sm font-bold text-[#0057c6]">
                            U
                        </div>

                        <button
                            type="button"
                            title="Log out"
                            aria-label="Log out"
                            className="rounded-lg p-2 text-[#5b6b86] transition hover:bg-red-50 hover:text-red-600"
                            onClick={handleLogout}
                        >
                            <LogOut size={19} />
                        </button>
                    </div>
                </header>

                {/* Page content */}
                <main className="p-4 sm:p-6 lg:p-8">
                    {children}
                </main>
            </div>
        </div>
    );
}
