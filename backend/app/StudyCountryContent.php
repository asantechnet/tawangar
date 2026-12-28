<?php

namespace App;

class StudyCountryContent
{
    public static function upgrade(array $translations): array
    {
        foreach ($translations as &$entry) {
            if (! is_array($entry)) continue;
            $text = is_string($entry['description'] ?? null) ? trim($entry['description']) : '';
            $paragraphs = preg_split('/\R\s*\R/u', $text, -1, PREG_SPLIT_NO_EMPTY) ?: [];
            $entry['short_description'] ??= mb_substr(trim($paragraphs[0] ?? ''), 0, 500);
            $entry['body'] ??= ['type' => 'doc', 'content' => array_map(fn ($paragraph) => ['type' => 'paragraph', 'content' => [['type' => 'text', 'text' => trim($paragraph)]]], $paragraphs)];
        }
        unset($entry);
        return $translations;
    }
}
