
import { Head, router } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import AppLayout from '@/Layouts/AppLayout';
import {
    Activity,
    CheckCircle2,
    Clock,
    RefreshCw,
    User,
    Users,
    WifiOff,
} from 'lucide-react';

type AvailabilityStatus = 'available' | 'busy' | 'offline';

interface Counselor {
    id: number;
    name: string;
    email: string;
    availability_status: AvailabilityStatus;
    last_seen_at: string | null;
}

interface Props {
    counselors: Counselor[];
    isCounselor: boolean;
    currentUserAvailabilityStatus: AvailabilityStatus;
}

const statusConfig: Record<
    AvailabilityStatus,
    {
        label: string;
        className: string;
        icon: typeof CheckCircle2;
    }
> = {
    available: {
        label: 'Available',
        className: 'bg-green-100 text-green-700',
        icon: CheckCircle2,
    },
    busy: {
        label: 'Busy',
        className: 'bg-amber-100 text-amber-700',
        icon: Clock,
    },
    offline: {
        label: 'Offline',
        className: 'bg-gray-100 text-gray-600',
        icon: WifiOff,
    },
};

export default function Index({
    counselors,
    isCounselor,
    currentUserAvailabilityStatus,
}: Props) {
    const [updating, setUpdating] = useState(false);

    const [selectedStatus, setSelectedStatus] =
        useState<AvailabilityStatus>(currentUserAvailabilityStatus);

    useEffect(() => {
        setSelectedStatus(currentUserAvailabilityStatus);
    }, [currentUserAvailabilityStatus]);

    const availableCount = counselors.filter(
        (counselor) => counselor.availability_status === 'available',
    ).length;

    const busyCount = counselors.filter(
        (counselor) => counselor.availability_status === 'busy',
    ).length;

    const offlineCount = counselors.filter(
        (counselor) => counselor.availability_status === 'offline',
    ).length;

    const updateAvailability = (status: AvailabilityStatus) => {
        if (updating || selectedStatus === status) {
            return;
        }

        setUpdating(true);

        router.patch(
            '/counselors/availability',
            {
                availability_status: status,
            },
            {
                preserveScroll: true,
                onSuccess: () => {
                    setSelectedStatus(status);
                },
                onError: () => {
                    setSelectedStatus(currentUserAvailabilityStatus);
                },
                onFinish: () => {
                    setUpdating(false);
                },
            },
        );
    };

    const formatLastSeen = (value: string | null) => {
        if (!value) {
            return 'Never';
        }

        const date = new Date(value);

        if (Number.isNaN(date.getTime())) {
            return 'Never';
        }

        return date.toLocaleString();
    };

    return (
        <AppLayout>
            <Head title="Counselor Availability" />

            <div className="space-y-6 p-6">
                {/* Page Header */}
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-2xl font-semibold text-gray-900">
                            Counselor Availability
                        </h1>

                        <p className="mt-1 text-sm text-gray-500">
                            Monitor counselor availability and workload.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={() =>
                            router.reload({
                                only: ['counselors', 'currentUserAvailabilityStatus'],
                            })
                        }
                        className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
                    >
                        <RefreshCw className="h-4 w-4" />
                        Refresh
                    </button>
                </div>

                {/* Summary Cards */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <SummaryCard
                        label="Total Counselors"
                        count={counselors.length}
                        icon={Users}
                        color="text-blue-600"
                    />

                    <SummaryCard
                        label="Available"
                        count={availableCount}
                        icon={CheckCircle2}
                        color="text-green-600"
                    />

                    <SummaryCard
                        label="Busy"
                        count={busyCount}
                        icon={Clock}
                        color="text-amber-600"
                    />

                    <SummaryCard
                        label="Offline"
                        count={offlineCount}
                        icon={WifiOff}
                        color="text-gray-500"
                    />
                </div>

                {/* My Availability */}
                {isCounselor && (
                    <div className="rounded-xl border border-gray-200 bg-white p-5">
                        <div className="flex items-center gap-2">
                            <Activity className="h-5 w-5 text-blue-600" />

                            <h2 className="font-semibold text-gray-900">
                                My Availability
                            </h2>
                        </div>

                        <p className="mt-1 text-sm text-gray-500">
                            Update your current availability status.
                        </p>

                        <div className="mt-4 flex flex-wrap gap-3">
                            {(
                                ['available', 'busy', 'offline'] as const
                            ).map((status) => {
                                const config = statusConfig[status];

                                return (
                                    <button
                                        key={status}
                                        type="button"
                                        disabled={
                                            updating || selectedStatus === status
                                        }
                                        onClick={() => updateAvailability(status)}
                                        className={`inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium transition ${
                                            selectedStatus === status
                                                ? 'border-blue-600 bg-blue-50 text-blue-700'
                                                : 'border-gray-300 bg-white text-gray-700 hover:bg-gray-50'
                                        } disabled:cursor-not-allowed disabled:opacity-60`}
                                    >
                                        <config.icon className="h-4 w-4" />
                                        {config.label}
                                    </button>
                                );
                            })}
                        </div>

                        {updating && (
                            <p className="mt-3 text-xs text-gray-500">
                                Updating your availability...
                            </p>
                        )}
                    </div>
                )}

                {/* Counselor List */}
                <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
                    <div className="border-b border-gray-200 px-5 py-4">
                        <h2 className="font-semibold text-gray-900">
                            Counselor Status
                        </h2>

                        <p className="mt-1 text-sm text-gray-500">
                            Current availability of active counselors.
                        </p>
                    </div>

                    {counselors.length === 0 ? (
                        <div className="p-10 text-center">
                            <User className="mx-auto h-10 w-10 text-gray-300" />

                            <p className="mt-3 text-sm text-gray-500">
                                No active counselor profiles found.
                            </p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                                    <tr>
                                        <th className="px-5 py-3 font-medium">
                                            Counselor
                                        </th>

                                        <th className="px-5 py-3 font-medium">
                                            Availability
                                        </th>

                                        <th className="px-5 py-3 font-medium">
                                            Last Seen
                                        </th>
                                    </tr>
                                </thead>

                                <tbody className="divide-y divide-gray-100">
                                    {counselors.map((counselor) => {
                                        const config =
                                            statusConfig[
                                                counselor.availability_status
                                            ] ?? statusConfig.offline;

                                        const StatusIcon = config.icon;

                                        return (
                                            <tr key={counselor.id}>
                                                <td className="px-5 py-4">
                                                    <div className="font-medium text-gray-900">
                                                        {counselor.name}
                                                    </div>

                                                    <div className="text-gray-500">
                                                        {counselor.email}
                                                    </div>
                                                </td>

                                                <td className="px-5 py-4">
                                                    <span
                                                        className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-medium ${config.className}`}
                                                    >
                                                        <StatusIcon className="h-3.5 w-3.5" />
                                                        {config.label}
                                                    </span>
                                                </td>

                                                <td className="px-5 py-4 text-gray-500">
                                                    {formatLastSeen(
                                                        counselor.last_seen_at,
                                                    )}
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>
        </AppLayout>
    );
}

function SummaryCard({
    label,
    count,
    icon: Icon,
    color,
}: {
    label: string;
    count: number;
    icon: typeof Users;
    color: string;
}) {
    return (
        <div className="rounded-xl border border-gray-200 bg-white p-5">
            <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-gray-500">
                    {label}
                </p>

                <Icon className={`h-5 w-5 ${color}`} />
            </div>

            <p className="mt-3 text-2xl font-semibold text-gray-900">
                {count}
            </p>
        </div>
    );
}
