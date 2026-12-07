<?php

namespace App\Http\Controllers;

use App\Models\Referral;
use App\Models\ReferralFollowUp;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class ReferralFollowUpController extends Controller
{
    public function store(Request $request, Referral $referral): RedirectResponse
    {
        $validated = $request->validate([
            'follow_up_date' => ['required', 'date'],
            'follow_up_method' => [
                'required',
                Rule::in(['phone', 'email', 'visit', 'other']),
            ],
            'description' => ['required', 'string'],
            'outcome' => ['nullable', 'string'],
            'next_follow_up_date' => ['nullable', 'date', 'after_or_equal:follow_up_date'],
        ]);

        $validated['created_by'] = $request->user()->id;

        $referral->followUps()->create($validated);

        return back()->with('success', 'Follow-up recorded successfully.');
    }

    public function update(
        Request $request,
        Referral $referral,
        ReferralFollowUp $followUp
    ): RedirectResponse {
        abort_unless($followUp->referral_id === $referral->id, 404);

        $validated = $request->validate([
            'follow_up_date' => ['required', 'date'],
            'follow_up_method' => [
                'required',
                Rule::in(['phone', 'email', 'visit', 'other']),
            ],
            'description' => ['required', 'string'],
            'outcome' => ['nullable', 'string'],
            'next_follow_up_date' => ['nullable', 'date', 'after_or_equal:follow_up_date'],
        ]);

        $followUp->update($validated);

        return back()->with('success', 'Follow-up updated successfully.');
    }

    public function destroy(
        Referral $referral,
        ReferralFollowUp $followUp
    ): RedirectResponse {
        abort_unless($followUp->referral_id === $referral->id, 404);

        $followUp->delete();

        return back()->with('success', 'Follow-up deleted successfully.');
    }
}
