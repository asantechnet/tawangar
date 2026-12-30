<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Scholarship extends Model
{
    protected $guarded = [];

    protected function casts(): array
    {
        return ['translations' => 'array', 'deadline' => 'date:Y-m-d'];
    }

    public function media()
    {
        return $this->belongsTo(MediaItem::class);
    }
}
