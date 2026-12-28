<?php

namespace App\Models;

use Database\Factories\AchievementFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Achievement extends Model
{
    /** @use HasFactory<AchievementFactory> */
    use HasFactory;

    protected $fillable = ['media_id', 'position', 'translations', 'country_code'];

    protected function casts(): array
    {
        return ['translations' => 'array'];
    }

    public function media(): BelongsTo
    {
        return $this->belongsTo(MediaItem::class, 'media_id');
    }
}
