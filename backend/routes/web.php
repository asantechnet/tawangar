<?php

use App\Http\Controllers\SiteController;
use Illuminate\Support\Facades\Route;

Route::get('/sitemap.xml', [SiteController::class, 'sitemap'])->name('sitemap');
Route::get('/{path?}', [SiteController::class, 'show'])
    ->where('path', '^(?!(?:api|sanctum|storage|site|build)(?:/|$)).*')
    ->name('site');
