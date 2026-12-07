<?php

namespace App\Http\Controllers;

use App\Models\CounselingCase;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class CounselingCaseController extends Controller
{
    public function index(Request $request): Response
    {
        $user = $request->user();
        $canViewConfidential = $user->can('cases.view-confidential');

        $archiveFilter = $request->input('archived', 'active');

        $cases = CounselingCase::query()
            ->with('assignedCounselor:id,name')
            ->when($archiveFilter === 'archived', function ($query) {
                $query->whereNotNull('archived_at');
            })
            ->when($archiveFilter !== 'archived' && $archiveFilter !== 'all', function ($query) {
                $query->whereNull('archived_at');
            })
            ->when($request->filled('search'), function ($query) use ($request) {
                $search = $request->string('search')->trim()->toString();

                $query->where(function ($q) use ($search) {
                    $q->where('case_number', 'like', "%{$search}%")
                        ->orWhere('subject', 'like', "%{$search}%");
                });
            })
            ->when($request->filled('status'), fn ($query) =>
                $query->where('status', $request->status)
            )
            ->when($request->filled('priority'), fn ($query) =>
                $query->where('priority', $request->priority)
            )
            ->latest()
            ->paginate(10)
            ->withQueryString()
            ->through(function ($case) use ($canViewConfidential) {
                return [
                    'id' => $case->id,
                    'case_number' => $case->case_number,
                    'subject' => $case->subject,
                    'description' => $canViewConfidential
                        ? $case->description
                        : null,
                    'is_anonymous' => $case->is_anonymous,
                    'client_name' => $canViewConfidential
                        ? $case->client_name
                        : null,
                    'client_phone' => $canViewConfidential
                        ? $case->client_phone
                        : null,
                    'client_email' => $canViewConfidential
                        ? $case->client_email
                        : null,
                    'priority' => $case->priority,
                    'status' => $case->status,
                    'assigned_to' => $case->assigned_to,
                    'assigned_counselor' => $case->assignedCounselor?->name,
                    'created_at' => $case->created_at?->format('Y-m-d H:i'),
                    'archived_at' => $case->archived_at?->format('Y-m-d H:i'),
                ];
            });

        return Inertia::render('Cases/Index', [
            'cases' => $cases,
            'filters' => $request->only([
                'search',
                'status',
                'priority',
                'archived',
            ]),
            'canViewConfidential' => $canViewConfidential,
            'canCreate' => $user->can('cases.create'),
            'canEdit' => $user->can('cases.edit'),
            'canArchive' => $user->can('cases.edit'),
            'counselors' => User::query()
                ->where('is_active', true)
                ->orderBy('name')
                ->get(['id', 'name']),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $user = $request->user();
        $canViewConfidential = $user->can('cases.view-confidential');

        if (! $canViewConfidential) {
            abort_if(
                ($request->has('is_anonymous') && ! $request->boolean('is_anonymous'))
                || $request->filled('description')
                || $request->filled('client_name')
                || $request->filled('client_phone')
                || $request->filled('client_email'),
                403,
                'You do not have permission to submit confidential client information.'
            );
        }

        $validated = $request->validate([
            'subject' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'is_anonymous' => ['required', 'boolean'],
            'client_name' => [
                'nullable',
                'required_if:is_anonymous,false',
                'string',
                'max:255',
            ],
            'client_phone' => ['nullable', 'string', 'max:50'],
            'client_email' => ['nullable', 'email', 'max:255'],
            'priority' => [
                'required',
                Rule::in(['low', 'medium', 'high', 'urgent']),
            ],
        ]);

        if ($validated['is_anonymous']) {
            $validated['client_name'] = null;
            $validated['client_phone'] = null;
            $validated['client_email'] = null;
        }

        DB::transaction(function () use ($validated, $request) {
            CounselingCase::create([
                ...$validated,
                'case_number' => 'CASE-' . now()->format('Ymd') . '-' . Str::upper(Str::random(8)),
                'status' => 'open',
                'created_by' => $request->user()->id,
            ]);
        });

        return back()->with('success', 'Case created successfully.');
    }

    public function update(
        Request $request,
        CounselingCase $counselingCase
    ): RedirectResponse {
        abort_if(
            $counselingCase->archived_at !== null,
            403,
            'Archived cases cannot be edited. Restore the case first.'
        );

        if (! $request->user()->can('cases.view-confidential')) {
            $request->request->remove('description');
        }

        $validated = $request->validate([
            'subject' => ['sometimes', 'required', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'priority' => [
                'sometimes',
                'required',
                Rule::in(['low', 'medium', 'high', 'urgent']),
            ],
            'status' => [
                'sometimes',
                'required',
                Rule::in(['open', 'in_progress', 'pending', 'resolved', 'closed']),
            ],
            'assigned_to' => [
                'nullable',
                'integer',
                Rule::exists('users', 'id')->where('is_active', true),
            ],
        ]);

        if (isset($validated['status'])) {
            $validated['resolved_at'] = $validated['status'] === 'resolved'
                ? ($counselingCase->resolved_at ?? now())
                : null;

            $validated['closed_at'] = $validated['status'] === 'closed'
                ? ($counselingCase->closed_at ?? now())
                : null;
        }

        $counselingCase->update($validated);

        return back()->with('success', 'Case updated successfully.');
    }

    public function archive(
        CounselingCase $counselingCase
    ): RedirectResponse {
        abort_if(
            $counselingCase->archived_at !== null,
            403,
            'This case is already archived.'
        );

        $counselingCase->update([
            'archived_at' => now(),
        ]);

        return redirect()
            ->route('cases.index')
            ->with('success', 'Case archived successfully.');
    }

    public function restore(
        CounselingCase $counselingCase
    ): RedirectResponse {
        abort_if(
            $counselingCase->archived_at === null,
            403,
            'This case is not archived.'
        );

        $counselingCase->update([
            'archived_at' => null,
        ]);

        return redirect()
            ->route('cases.index', ['archived' => 'archived'])
            ->with('success', 'Case restored successfully.');
    }

    public function show(
        Request $request,
        CounselingCase $counselingCase
    ): Response {
        $user = $request->user();
        $canViewConfidential = $user->can('cases.view-confidential');

        return Inertia::render('Cases/Show', [
            'case' => [
                'id' => $counselingCase->id,
                'case_number' => $counselingCase->case_number,
                'subject' => $counselingCase->subject,
                'description' => $canViewConfidential
                    ? $counselingCase->description
                    : null,
                'is_anonymous' => $counselingCase->is_anonymous,
                'client_name' => $canViewConfidential
                    ? $counselingCase->client_name
                    : null,
                'client_phone' => $canViewConfidential
                    ? $counselingCase->client_phone
                    : null,
                'client_email' => $canViewConfidential
                    ? $counselingCase->client_email
                    : null,
                'priority' => $counselingCase->priority,
                'status' => $counselingCase->status,
                'assigned_to' => $counselingCase->assigned_to,
                'created_at' => $counselingCase->created_at?->format('Y-m-d H:i'),
                'archived_at' => $counselingCase->archived_at?->format('Y-m-d H:i'),
            ],
            'canViewConfidential' => $canViewConfidential,
            'canEdit' => $user->can('cases.edit'),
            'counselors' => User::query()
                ->where('is_active', true)
                ->orderBy('name')
                ->get(['id', 'name']),
        ]);
    }
}
