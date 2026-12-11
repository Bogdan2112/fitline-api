<?php

namespace App\Models;

use Database\Factories\MembershipOrderFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class MembershipOrder extends Model
{
    /** @use HasFactory<MembershipOrderFactory> */
    use HasFactory;

    protected $fillable = [
        'user_id', 'membership_plan_id', 'membership_id', 'status', 'plan_name',
        'price_amount', 'currency', 'duration_days', 'allowed_days', 'access_ends_at',
        'is_test', 'completed_at',
    ];

    protected function casts(): array
    {
        return [
            'price_amount' => 'integer', 'duration_days' => 'integer',
            'allowed_days' => 'array', 'is_test' => 'boolean', 'completed_at' => 'immutable_datetime',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function membershipPlan(): BelongsTo
    {
        return $this->belongsTo(MembershipPlan::class);
    }

    public function membership(): BelongsTo
    {
        return $this->belongsTo(Membership::class);
    }
}
