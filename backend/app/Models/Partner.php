<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Partner extends Model
{
    protected $guarded = [];

    public function media()
    {
        return $this->belongsTo(MediaItem::class);
    }
}
