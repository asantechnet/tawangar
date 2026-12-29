<?php

namespace App;

class GoogleMapsEmbed
{
    public static function clean(string $input): ?string
    {
        $input = html_entity_decode(trim($input), ENT_QUOTES | ENT_HTML5, 'UTF-8');
        if (preg_match('/<iframe\b[^>]*\bsrc\s*=\s*(["\'])(.*?)\1/is', $input, $match)) {
            $input = $match[2];
        }
        if (strlen($input) > 8192 || preg_match('/[\x00-\x20<>"\']/', $input)) {
            return null;
        }
        $parts = parse_url($input);
        if (! is_array($parts) || strtolower($parts['scheme'] ?? '') !== 'https' || ! in_array(strtolower($parts['host'] ?? ''), ['www.google.com', 'google.com', 'maps.google.com'], true) || isset($parts['user']) || isset($parts['pass']) || isset($parts['port'])) {
            return null;
        }
        $path = $parts['path'] ?? '';
        $query = $parts['query'] ?? '';
        parse_str($query, $parameters);
        if (($path === '/maps/embed' || str_starts_with($path, '/maps/embed/v1/')) && $query !== '') {
            return 'https://www.google.com'.$path.'?'.$query;
        }
        $place = is_string($parameters['q'] ?? null) ? $parameters['q'] : null;
        if (! $place && preg_match('~^/maps/place/([^/]+)~', $path, $match)) {
            $place = rawurldecode(str_replace('+', ' ', $match[1]));
        }
        if (str_starts_with($path, '/maps') && is_string($place) && trim($place) !== '') {
            return 'https://www.google.com/maps?'.http_build_query(['q' => $place, 'output' => 'embed'], '', '&', PHP_QUERY_RFC3986);
        }

        return null;
    }
}
