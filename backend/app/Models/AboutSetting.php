<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class AboutSetting extends Model
{
    protected $fillable = ['site_key', 'translations', 'home_media_id', 'overview_media_id', 'approach_media_id', 'intro_media_id', 'counters'];

    protected function casts(): array
    {
        return ['translations' => 'array', 'counters' => 'array'];
    }
}
