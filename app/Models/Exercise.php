<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Exercise extends Model
{
    use HasFactory;

    protected $attributes = ['kind' => 'strength'];

    protected $fillable = [
        'name',
        'workoutx_id',
        'target_muscle',
        'instructions',
        'mechanic',
        'kind',
        'duration_seconds',
    ];

    protected function casts(): array
    {
        return [
            'instructions' => 'array',
            'duration_seconds' => 'integer',
        ];
    }

    public function workout()
    {
        return $this->belongsTo(Workout::class);
    }

    public function sets()
    {
        return $this->hasMany(Set::class);
    }

    public function volume(): Attribute
    {
        return Attribute::make(
            get: fn (): float => $this->kind === 'cardio' ? 0 : $this->sets->sum('volume'),
        );
    }
}
