<?php

use App\Http\Controllers\Crm\CatalogController;
use App\Http\Controllers\Crm\DeskController;
use App\Http\Controllers\Crm\GymController;
use App\Http\Controllers\Crm\ReceptionController;
use App\Http\Controllers\Crm\SessionController;
use App\Http\Controllers\Crm\TeamController;
use App\Http\Controllers\Crm\TrainerController;
use App\Http\Middleware\CrmAccess;
use App\Http\Middleware\CrmSandbox;
use App\Services\Crm\Access;
use Illuminate\Support\Facades\Route;

Route::view('/login', 'crm.login')->name('login');
Route::post('/login', [SessionController::class, 'login'])->middleware('throttle:8,1')->name('signin');
Route::post('/activate', [SessionController::class, 'activate'])->middleware('throttle:5,1')->name('activate');
Route::post('/logout', [SessionController::class, 'logout'])->name('logout');

Route::middleware([CrmSandbox::class, CrmAccess::class])->group(function (): void {
    Route::get('/', [GymController::class, 'index'])->name('home');
    Route::post('/switch-account', [SessionController::class, 'switchAccount'])->middleware('throttle:30,1')->name('switch');
    Route::post('/owners', [TeamController::class, 'owner'])->name('owner');
    Route::post('/gyms', [GymController::class, 'store'])->name('create');
    Route::get('/gyms/{gym}/{page?}', [GymController::class, 'show'])->whereIn('page', array_keys(Access::PAGES))->name('gym');
});

Route::prefix('gyms/{gym}')->middleware(CrmSandbox::class)->whereNumber(['gym', 'id'])->group(function (): void {
    Route::put('/', [GymController::class, 'update'])->middleware(CrmAccess::class.':settings')->name('update');
    Route::post('/team', [TeamController::class, 'save'])->middleware(CrmAccess::class.':team')->name('team');
    Route::middleware(CrmAccess::class.':schedule')->group(function (): void {
        Route::get('/schedule/members', [TrainerController::class, 'members'])->name('trainer.members');
        Route::post('/schedule/personal', [TrainerController::class, 'store'])->name('trainer.store');
        Route::delete('/schedule/personal/{id}', [TrainerController::class, 'cancel'])->name('trainer.cancel');
    });
    Route::delete('/team/{id}', [TeamController::class, 'remove'])->middleware(CrmAccess::class.':team')->name('remove');
    Route::post('/catalog', [CatalogController::class, 'store'])->middleware(CrmAccess::class.':catalog')->name('catalog');
    Route::patch('/catalog/{kind}/{id}', [CatalogController::class, 'toggle'])->whereIn('kind', ['plan', 'product'])->middleware(CrmAccess::class.':catalog')->name('toggle');
    Route::post('/sales', [DeskController::class, 'sell'])->middleware(CrmAccess::class.':desk')->name('sell');
    Route::post('/contracts/{id}/cancel', [DeskController::class, 'cancel'])->middleware(CrmAccess::class.':contracts')->name('cancel');

    Route::middleware(CrmAccess::class.':reception')->group(function (): void {
        Route::post('/entry', [ReceptionController::class, 'enter'])->name('enter');
        Route::post('/exit/{id}', [ReceptionController::class, 'leave'])->name('leave');
        Route::get('/photos/{id}', [ReceptionController::class, 'photo'])->name('photo');
        Route::delete('/photos/{id}', [ReceptionController::class, 'forget'])->name('forget');
    });
});
