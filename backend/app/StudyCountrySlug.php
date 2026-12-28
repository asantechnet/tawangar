<?php

namespace App;

use Illuminate\Support\Str;

class StudyCountrySlug
{
    public static function make(string $title, string $code, callable $taken): string
    {
        $base = Str::limit(trim(Str::slug($title), '-'), 90, '');
        if ($base === '') $base = 'country-'.strtolower($code);
        // Two-letter paths remain reserved for old country-code links.
        if (preg_match('/^[a-z]{2}$/', $base)) $base .= '-'.strtolower($code);
        $slug = $base;
        $suffix = 1;
        while ($taken($slug)) $slug = $base.'-'.strtolower($code).($suffix++ > 1 ? '-'.($suffix - 1) : '');
        return $slug;
    }
}
