<?php

namespace App\Models;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class CounselingCase extends Model
{
    use HasFactory;

    protected $fillable = [
        'case_number',
        'subject',
        'description',
        'is_anonymous',
        'client_name',
        'client_phone',
        'client_email',
        'priority',
        'status',
        'assigned_to',
        'created_by',
        'resolved_at',
        'closed_at',
    ];

    protected function casts(): array
    {
        return [
            'is_anonymous' => 'boolean',
            'resolved_at' => 'datetime',
            'closed_at' => 'datetime',
        ];
    }

    public function assignedCounselor(): BelongsTo
    {
        return $this->belongsTo(User::class, 'assigned_to');
    }

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }
    public function referrals(): HasMany
{
    return $this->hasMany(Referral::class);
}
}