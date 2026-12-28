<?php

namespace App\Http\Requests\Service;

use App\Models\MediaItem;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;

class SaveServiceRequest extends FormRequest
{
    public const ICONS = ['education', 'consulting', 'course', 'hosting', 'documentation', 'visa', 'student', 'school', 'book', 'globe', 'users', 'briefcase', 'languages', 'library', 'map-pin', 'clipboard-check', 'clipboard-list', 'book-open-check', 'book-marked', 'notebook', 'award', 'landmark', 'handshake', 'lightbulb', 'wallet', 'user-check', 'building', 'certificate', 'reading', 'calendar', 'help', 'compass', 'file', 'signature', 'folder', 'identity', 'online', 'luggage', 'email', 'map', 'message', 'discussion', 'subjects', 'training', 'search', 'application', 'protection', 'stamp', 'target', 'university'];

    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    public function rules(): array
    {
        $rules = [
            'icon' => ['required', Rule::in(self::ICONS)],
            'media_id' => ['nullable', 'integer', Rule::exists('media_items', 'id')->whereIn('mime_type', ['image/jpeg', 'image/png', 'image/webp']), function (string $attribute, mixed $value, \Closure $fail): void {
                $media = MediaItem::query()->find($value);
                if (! $media || $media->file_size > 5 * 1024 * 1024 || ! Storage::disk('public')->exists($media->path)) {
                    $fail('The selected image is unavailable.');
                }
            }],
            'translations' => ['required', 'array:en,fa,ps,tr,de', 'required_array_keys:en,fa,ps,tr,de'],
        ];
        foreach (['en', 'fa', 'ps', 'tr', 'de'] as $locale) {
            $rules["translations.$locale"] = ['required', 'array:title,description'];
            $rules["translations.$locale.title"] = ['required', 'string', 'max:100'];
            $rules["translations.$locale.description"] = ['required', 'string', 'max:5000'];
        }

        return $rules;
    }
}
