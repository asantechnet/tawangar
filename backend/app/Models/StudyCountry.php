<?php

namespace App\Models;

use App\StudyCountrySlug;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class StudyCountry extends Model
{
    protected $fillable = ['country_code', 'translations', 'media_id', 'position', 'reading_minutes', 'students_in_process', 'visas_approved', 'admissions', 'partner_universities'];
    protected function casts(): array { return ['translations' => 'array']; }
    protected static function booted(): void
    {
        static::saving(function (self $country): void {
            $previous = json_decode($country->getRawOriginal('translations') ?? '{}', true) ?: [];
            $title = $country->translations['en']['title'] ?? '';
            if ($country->slug && $title === ($previous['en']['title'] ?? '')) return;
            $country->slug = StudyCountrySlug::make($title, $country->country_code, fn ($slug) => self::query()->where('slug', $slug)->when($country->exists, fn ($query) => $query->whereKeyNot($country->getKey()))->exists());
        });
    }
    public function media(): BelongsTo { return $this->belongsTo(MediaItem::class, 'media_id'); }
}
