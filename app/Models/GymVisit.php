<?php

namespace App\Models;

use Carbon\CarbonImmutable;
use Database\Factories\GymVisitFactory;
use Illuminate\Database\Eloquent\Attributes\Scope;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class GymVisit extends Model
{
    /** @use HasFactory<GymVisitFactory> */
    use HasFactory;

    protected $fillable = ['gym_id', 'user_id', 'checked_in_at', 'expires_at', 'checked_out_at'];

    protected function casts(): array
    {
        return [
            'checked_in_at' => 'immutable_datetime',
            'expires_at' => 'immutable_datetime',
            'checked_out_at' => 'immutable_datetime',
        ];
    }

    public function gym(): BelongsTo
    {
        return $this->belongsTo(Gym::class);
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    #[Scope]
    protected function presentAt(Builder $query, CarbonImmutable $moment): void
    {
        $query->where('checked_in_at', '<=', $moment)
            ->whereNull('checked_out_at')
            ->where('expires_at', '>', $moment);
    }
}
