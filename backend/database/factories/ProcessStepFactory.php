<?php

namespace Database\Factories;

use App\Models\ProcessStep;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<ProcessStep>
 */
class ProcessStepFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'icon' => 'documentation',
            'position' => 1,
            'translations' => collect(['en', 'fa', 'ps', 'tr', 'de'])->mapWithKeys(fn ($locale) => [$locale => ['title' => 'Title', 'description' => 'Description']])->all(),
        ];
    }
}
