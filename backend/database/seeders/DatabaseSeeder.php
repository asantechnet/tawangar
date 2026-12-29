<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        $this->call(BannerContentSeeder::class);
        $this->call(ProcessStepSeeder::class);
        $this->call(TestimonialSeeder::class);
        $this->call(BlogContentSeeder::class);
    }
}
