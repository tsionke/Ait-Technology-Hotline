<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Call extends Model
{
    protected $fillable = [
        'call_reference',
        'caller_name',
        'caller_phone',
        'caller_gender',
        'caller_age',
        'counselor_id',
        'started_at',
        'ended_at',
        'duration_seconds',
        'presenting_issue',
        'presenting_issue_details',
        'disposition',
        'outcome_notes',
        'session_notes',
        'session_status',
        'counseling_case_id',
        'status',
    ];

    protected function casts(): array
    {
        return [
            'started_at' => 'datetime',
            'ended_at' => 'datetime',
            'caller_age' => 'integer',
            'duration_seconds' => 'integer',
        ];
    }

    public function counselor(): BelongsTo
    {
        return $this->belongsTo(User::class, 'counselor_id');
    }

    public function counselingCase(): BelongsTo
    {
        return $this->belongsTo(CounselingCase::class);
    }
}
