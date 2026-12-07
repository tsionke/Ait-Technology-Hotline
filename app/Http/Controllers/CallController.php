<?php

namespace App\Http\Controllers;

use App\Models\Call;
use App\Models\CounselingCase;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class CallController extends Controller
{
    public function index(Request $request): Response
    {
        abort_unless($request->user()->can('calls.view'), 403);

        $calls = Call::query()
            ->with(['counselor:id,name', 'counselingCase:id'])
            ->latest('started_at')
            ->paginate(15)
            ->withQueryString();

        return Inertia::render('Calls/Index', [
            'calls' => $calls,
            'counselors' => User::query()
                ->where('is_active', true)
                ->role('Counselor')
                ->select('id', 'name')
                ->orderBy('name')
                ->get(),
            'filters' => $request->only(['search', 'status']),
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        abort_unless($request->user()->can('calls.create'), 403);

        $validated = $request->validate([
            'caller_name' => ['nullable', 'string', 'max:255'],
            'caller_phone' => ['nullable', 'string', 'max:30'],
            'caller_gender' => [
                'nullable',
                Rule::in(['male', 'female', 'other', 'undisclosed']),
            ],
            'caller_age' => ['nullable', 'integer', 'min:1', 'max:120'],
            'counselor_id' => [
                'nullable',
                'integer',
                Rule::exists('users', 'id')->where('is_active', true),
            ],
            'presenting_issue' => ['nullable', 'string', 'max:255'],
            'presenting_issue_details' => ['nullable', 'string', 'max:5000'],
            'started_at' => ['nullable', 'date'],
        ]);

        $call = Call::create([
            ...$validated,
            'call_reference' => 'CALL-' . now()->format('YmdHis') . '-' . strtoupper(substr(uniqid(), -5)),
            'started_at' => $validated['started_at'] ?? now(),
            'status' => 'in_progress',
            'session_status' => 'in_progress',
        ]);

        return response()->json([
            'message' => 'Call registered successfully.',
            'call' => $call,
        ], 201);
    }

    public function show(Request $request, Call $call): Response
    {
        abort_unless($request->user()->can('calls.view'), 403);

        $call->load([
            'counselor:id,name',
            'counselingCase',
        ]);

        return Inertia::render('Calls/Show', [
            'call' => $call,
        ]);
    }

    public function update(Request $request, Call $call): JsonResponse
    {
        abort_unless($request->user()->can('calls.edit'), 403);

        $validated = $request->validate([
            'caller_name' => ['sometimes', 'nullable', 'string', 'max:255'],
            'caller_phone' => ['sometimes', 'nullable', 'string', 'max:30'],
            'caller_gender' => [
                'sometimes',
                'nullable',
                Rule::in(['male', 'female', 'other', 'undisclosed']),
            ],
            'caller_age' => ['sometimes', 'nullable', 'integer', 'min:1', 'max:120'],
            'counselor_id' => [
                'sometimes',
                'nullable',
                'integer',
                Rule::exists('users', 'id')->where('is_active', true),
            ],
            'presenting_issue' => ['sometimes', 'nullable', 'string', 'max:255'],
            'presenting_issue_details' => ['sometimes', 'nullable', 'string', 'max:5000'],
            'disposition' => [
                'sometimes',
                'nullable',
                Rule::in([
                    'counseled',
                    'referred',
                    'follow_up_required',
                    'information_provided',
                    'no_response',
                    'escalated',
                    'other',
                ]),
            ],
            'outcome_notes' => ['sometimes', 'nullable', 'string', 'max:5000'],
            'session_notes' => ['sometimes', 'nullable', 'string', 'max:10000'],
            'session_status' => [
                'sometimes',
                Rule::in(['in_progress', 'completed', 'cancelled']),
            ],
            'status' => [
                'sometimes',
                Rule::in(['in_progress', 'completed', 'missed', 'abandoned']),
            ],
            'counseling_case_id' => [
                'sometimes',
                'nullable',
                Rule::exists('counseling_cases', 'id'),
            ],
        ]);

        DB::transaction(function () use ($call, $validated) {
            if (
                isset($validated['status']) &&
                in_array($validated['status'], ['completed', 'missed', 'abandoned'], true) &&
                !$call->ended_at
            ) {
                $validated['ended_at'] = now();
                $validated['duration_seconds'] = $call->started_at
                    ? $call->started_at->diffInSeconds(now())
                    : 0;
            }

            $call->update($validated);
        });

        return response()->json([
            'message' => 'Call updated successfully.',
            'call' => $call->fresh(),
        ]);
    }

    public function destroy(Request $request, Call $call): JsonResponse
    {
        abort_unless($request->user()->can('calls.delete'), 403);

        $call->delete();

        return response()->json([
            'message' => 'Call deleted successfully.',
        ]);
    }
}
