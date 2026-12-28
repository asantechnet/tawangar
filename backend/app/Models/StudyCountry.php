<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class StudyCountry extends Model
{
    protected $fillable = ['country_code', 'translations', 'media_id', 'position', 'reading_minutes'];
    protected function casts(): array { return ['translations' => 'array']; }
    public function media(): BelongsTo { return $this->belongsTo(MediaItem::class, 'media_id'); }
}
