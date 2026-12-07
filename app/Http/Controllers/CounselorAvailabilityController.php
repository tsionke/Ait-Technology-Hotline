<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class CounselorAvailabilityController extends Controller
{
    private const STATUSES = [
        'available',
        'busy',
        'offline',
    ];

    public function index(): Response
    {
        $user = auth()->user();

        $counselors = User::role('Counselor')
            ->where('is_active', true)
            ->orderBy('name')
            ->get([
                'id',
                'name',
                'email',
                'availability_status',
                'last_seen_at',
            ]);

        return Inertia::render('Counselors/Availability/Index', [
            'counselors' => $counselors,
            'isCounselor' => $user->hasRole('Counselor'),
            'currentUserAvailabilityStatus' => $user->availability_status ?? 'offline',
        ]);
    }

    public function update(Request $request)
    {
        $validated = $request->validate([
            'availability_status' => [
                'required',
                'string',
                'in:' . implode(',', self::STATUSES),
            ],
        ]);

        $user = $request->user();

        if (
            ! $user->hasRole('Counselor') &&
            ! $user->can('counselors.manage-availability')
        ) {
            abort(403);
        }

        $user->update([
            'availability_status' => $validated['availability_status'],
            'last_seen_at' => now(),
        ]);

        return back()->with('success', 'Availability updated successfully.');
    }
}
