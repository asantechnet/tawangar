<?php

namespace App;

use Illuminate\Support\Str;

class ServiceSlug
{
    public static function make(string $title, callable $taken): string
    {
        $base = Str::limit(trim(Str::slug($title), '-'), 90, '');
        if ($base === '' || ctype_digit($base)) {
            $base = 'service'.($base !== '' ? '-'.$base : '');
        }
        $slug = $base;
        $suffix = 2;
        while ($taken($slug)) {
            $slug = $base.'-'.$suffix++;
        }

        return $slug;
    }
}
