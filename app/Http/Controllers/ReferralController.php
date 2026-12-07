<?php

namespace App\Http\Controllers;

use App\Models\CounselingCase;
use App\Models\Referral;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class ReferralController extends Controller
{
    private const STATUSES = [
        'pending',
        'accepted',
        'completed',
        'declined',
        'cancelled',
    ];

    public function index(Request $request): Response
    {
        $search = $request->input('search');
        $status = $request->input('status');

        $referrals = Referral::query()
            ->with([
                'counselingCase:id,case_number,subject',
                'creator:id,name',
            ])
            ->when($search, function ($query, $search) {
                $query->where(function ($query) use ($search) {
                    $query->where('organization_name', 'like', "%{$search}%")
                        ->orWhere('contact_person', 'like', "%{$search}%")
                        ->orWhereHas('counselingCase', function ($caseQuery) use ($search) {
                            $caseQuery->where('case_number', 'like', "%{$search}%")
                                ->orWhere('subject', 'like', "%{$search}%");
                        });
                });
            })
            ->when($status, fn ($query) => $query->where('status', $status))
            ->latest()
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('Referrals/Index', [
            'referrals' => $referrals,
            'filters' => [
                'search' => $search ?? '',
                'status' => $status ?? '',
            ],
            'statuses' => self::STATUSES,
            'cases' => CounselingCase::query()
                ->whereNull('archived_at')
                ->orderBy('case_number')
                ->get(['id', 'case_number', 'subject']),
        ]);
    }

    public function show(Referral $referral): Response
    {
        $referral->load([
            'counselingCase:id,case_number,subject',
            'creator:id,name',
            'followUps' => fn ($query) => $query
                ->with('creator:id,name')
                ->orderByDesc('follow_up_date')
                ->orderByDesc('id'),
        ]);

        return Inertia::render('Referrals/Show', [
            'referral' => $referral,
            'statuses' => self::STATUSES,
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'counseling_case_id' => [
                'required',
                Rule::exists('counseling_cases', 'id')
                    ->whereNull('archived_at'),
            ],
            'organization_name' => ['required', 'string', 'max:255'],
            'contact_person' => ['nullable', 'string', 'max:255'],
            'contact_phone' => ['nullable', 'string', 'max:50'],
            'contact_email' => ['nullable', 'email', 'max:255'],
            'referral_date' => ['required', 'date'],
            'reason' => ['required', 'string'],
            'outcome' => ['nullable', 'string'],
            'notes' => ['nullable', 'string'],
        ]);

        $validated['status'] = 'pending';
        $validated['created_by'] = $request->user()->id;

        Referral::create($validated);

        return redirect()
            ->route('referrals.index')
            ->with('success', 'Referral created successfully.');
    }

    public function update(Request $request, Referral $referral): RedirectResponse
    {
        $validated = $request->validate([
            'organization_name' => ['required', 'string', 'max:255'],
            'contact_person' => ['nullable', 'string', 'max:255'],
            'contact_phone' => ['nullable', 'string', 'max:50'],
            'contact_email' => ['nullable', 'email', 'max:255'],
            'referral_date' => ['required', 'date'],
            'reason' => ['required', 'string'],
            'status' => ['required', Rule::in(self::STATUSES)],
            'outcome' => ['nullable', 'string'],
            'notes' => ['nullable', 'string'],
        ]);

        $referral->update($validated);

        return back()->with('success', 'Referral updated successfully.');
    }
}
