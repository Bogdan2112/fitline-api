<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\BookingController;
use App\Http\Controllers\ExerciseController;
use App\Http\Controllers\ExploreController;
use App\Http\Controllers\GymController;
use App\Http\Controllers\GymVisitController;
use App\Http\Controllers\JournalController;
use App\Http\Controllers\MembershipController;
use App\Http\Controllers\MembershipOrderController;
use App\Http\Controllers\MembershipPlanController;
use App\Http\Controllers\ProgressController;
use App\Http\Controllers\SetController;
use App\Http\Controllers\TrainerController;
use App\Http\Controllers\TrainingSessionController;
use App\Http\Controllers\WeekController;
use App\Http\Controllers\WokoutXCatalogController;
use App\Http\Controllers\WorkoutController;
use App\Http\Middleware\TraceRequest;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::get('/user', function (Request $request) {
    return $request->user();
})->middleware('auth:sanctum');

// User routes
Route::post('/login', [AuthController::class, 'login'])->middleware('throttle:api');
Route::post('/register', [AuthController::class, 'register']);

// Week routes
// Route::get('/weeks', [WeekController::class, 'index']);
// Route::post('/weeks', [WeekController::class, 'store'])
//     ->middleware('auth:sanctum'); // POST /api/weeks poate fi accesat doar de un user autentificat.

Route::prefix('v1')
    ->middleware('auth:sanctum')
    ->group(function () {

        // Log out
        Route::post('/logout', [AuthController::class, 'logout']);

        // Week routes
        Route::get('/progress', [ProgressController::class, 'index'])->name('progress.index');
        Route::get('/explore/gyms', [ExploreController::class, 'gyms'])->name('explore.gyms');
        Route::get('/explore/plans', [ExploreController::class, 'plans'])->name('explore.plans');
        Route::get('/explore/options', [ExploreController::class, 'options'])->name('explore.options');
        Route::get('/explore/locations/{mode}', [ExploreController::class, 'locations'])
            ->whereIn('mode', ['gyms', 'plans'])->name('explore.locations');
        Route::get('/journal/weeks', [JournalController::class, 'index'])->name('journal.weeks');
        Route::get('/weeks', [WeekController::class, 'index'])
            ->middleware(TraceRequest::class);
        Route::post('/weeks', [WeekController::class, 'store']);
        Route::get('/weeks/{week}', [WeekController::class, 'show']);
        Route::put('/weeks/{week}', [WeekController::class, 'update']);
        Route::delete('/weeks/{week}', [WeekController::class, 'destroy']);

        // Workout routes
        Route::get('/weeks/{week}/workouts', [WorkoutController::class, 'index']);
        Route::post('/weeks/{week}/workouts', [WorkoutController::class, 'store']);

        Route::get('/workouts/{workout}', [WorkoutController::class, 'show']);
        Route::put('/workouts/{workout}', [WorkoutController::class, 'update']);
        Route::delete('/workouts/{workout}', [WorkoutController::class, 'destroy']);

        // Exercises routes
        Route::get('/workouts/{workout}/exercises', [ExerciseController::class, 'index']);
        Route::post('/workouts/{workout}/exercises', [ExerciseController::class, 'store']);
        // Suggestion
        Route::get('/exercises/suggestions', [ExerciseController::class, 'suggestions']);

        Route::get('/exercises/{exercise}', [ExerciseController::class, 'show']);
        Route::get('/exercises/{exercise}/previous', [ExerciseController::class, 'previous'])->whereNumber('exercise');
        Route::put('/exercises/{exercise}', [ExerciseController::class, 'update']);
        Route::delete('/exercises/{exercise}', [ExerciseController::class, 'destroy']);

        // WorkoutX Catalog
        Route::get('/catalog/exercises', [WokoutXCatalogController::class, 'index']);

        // Store from WorkoutX
        Route::post('/workouts/{workout}/exercises/from-workoutx',
            [ExerciseController::class, 'storeFromWorkoutX']);

        // Sets routes
        Route::get('/exercises/{exercise}/sets', [SetController::class, 'index']);
        Route::post('/exercises/{exercise}/sets', [SetController::class, 'store']);

        Route::get('/sets/{set}', [SetController::class, 'show']);
        Route::put('/sets/{set}', [SetController::class, 'update']);
        Route::delete('/sets/{set}', [SetController::class, 'destroy']);

        Route::patch('/sets/{set}', [SetController::class, 'update']);

        // GYM
        Route::get('/gyms', [GymController::class, 'index'])
            ->name('gyms.index');

        Route::get('/gyms/{gym}', [GymController::class, 'show'])
            ->whereNumber('gym')->name('gyms.show');
        Route::get('/gyms/{gym}/occupancy', [GymVisitController::class, 'show'])
            ->whereNumber('gym')->name('gyms.occupancy');
        Route::post('/gyms/{gym}/visit', [GymVisitController::class, 'store'])
            ->whereNumber('gym')->name('gyms.visit.store');
        Route::delete('/gyms/{gym}/visit', [GymVisitController::class, 'destroy'])
            ->whereNumber('gym')->name('gyms.visit.destroy');
        Route::get('/gyms/{gym}/membership-plans', [MembershipPlanController::class, 'index'])
            ->whereNumber('gym')->name('membership-plans.index');
        Route::get('/gyms/{gym}/membership-plans/{membershipPlan}', [MembershipPlanController::class, 'show'])
            ->whereNumber(['gym', 'membershipPlan'])->scopeBindings()->name('membership-plans.show');
        Route::get('/memberships', [MembershipController::class, 'index'])->name('memberships.index');
        Route::post('/gyms/{gym}/membership-plans/{membershipPlan}/orders', [MembershipOrderController::class, 'store'])
            ->whereNumber(['gym', 'membershipPlan'])->scopeBindings()->name('membership-orders.store');
        Route::get('/membership-orders', [MembershipOrderController::class, 'index'])->name('membership-orders.index');
        Route::get('/membership-orders/{order}', [MembershipOrderController::class, 'show'])
            ->whereNumber('order')->name('membership-orders.show');
        Route::post('/membership-orders/{order}/simulate', [MembershipOrderController::class, 'simulate'])
            ->whereNumber('order')->name('membership-orders.simulate');
        Route::post('/membership-orders/{order}/test-payment', [MembershipOrderController::class, 'payTest'])
            ->whereNumber('order')->name('membership-orders.test-payment');
        Route::get('/gyms/{gym}/training-sessions', [TrainingSessionController::class, 'index'])
            ->whereNumber('gym')->name('training-sessions.index');
        Route::get('/gyms/{gym}/trainers', [TrainerController::class, 'index'])
            ->whereNumber('gym')->name('trainers.index');
        Route::get('/gyms/{gym}/trainers/{trainer}', [TrainerController::class, 'show'])
            ->whereNumber(['gym', 'trainer'])->scopeBindings()->name('trainers.show');
        Route::get('/gyms/{gym}/trainers/{trainer}/training-sessions', [TrainerController::class, 'trainingSessions'])
            ->whereNumber(['gym', 'trainer'])->scopeBindings()->name('trainers.training-sessions');
        Route::get('/gyms/{gym}/training-sessions/{trainingSession}', [TrainingSessionController::class, 'show'])
            ->whereNumber(['gym', 'trainingSession'])->scopeBindings()->name('training-sessions.show');
        Route::get('/memberships/{membership}', [MembershipController::class, 'show'])
            ->whereNumber('membership')->name('memberships.show');

        // Gate
        Route::get('/test-gate', function () {

            Gate::authorize('test-gate');

            return response()->json([
                'message' => 'Gate passed',
            ]);
        });

        // Test

        //     Route::get('/test-permission', function (Request $request) {

        //     if (!$request->user()->can('delete posts')) {
        //         abort(403);
        //     }

        //     return response()->json([
        //         'message' => 'Permission passed'
        //     ]);
        // });

        Route::middleware('auth:sanctum')->group(function () {

            Route::get('/admin-test', function () {
                return response()->json([
                    'message' => 'Permission passed',
                ]);
            })->middleware('can:delete posts');

        });

        Route::get('/admin-only', function () {
            return response()->json([
                'message' => 'Admin access granted',
            ]);
        })->middleware('role:admin');

        // Throttling
        Route::get('/rate-test', function () {
            return response()->json([
                'message' => 'Request accepted',
            ]);
        })->middleware('throttle:5,1');

        Route::get('/rate-test-2', function () {
            return response()->json([
                'message' => 'Request accepted',
            ]);
        })->middleware('throttle:api');

        // --- /
        Route::post('/gyms/{gym}/training-sessions/{trainingSession}/bookings', [BookingController::class, 'store'])
            ->whereNumber(['gym', 'trainingSession'])
            ->scopeBindings()
            ->name('bookings.store');
        Route::delete('/bookings/{booking}', [BookingController::class, 'destroy'])
            ->whereNumber('booking')
            ->name('bookings.destroy');

        Route::get('/bookings', [BookingController::class, 'index'])
            ->name('bookings.index');
    });

Route::prefix('v2')
    ->middleware('auth:sanctum')
    ->group(function () {

        Route::get('/weeks', function (Request $request) {
            return response()->json([
                'version' => 'v2',
                'data' => $request->user()->weeks()->get(),
            ]);
        });

    });

Route::get('/header-version/weeks', function (Request $request) {
    // Route::get('/weeks', function(Request $request)
    $version = $request->header('API-Version');

    if ($version == 1) {
        return response()->json([
            'version' => 'v1',
            'data' => $request->user()->weeks()->get(),
        ]);
    }

    if ($version == 2) {
        return response()->json([
            'verion' => 'v2',
            'data' => $request->user()
                ->weeks()
                ->with('workouts')
                ->get(),
        ]);
    }

    return response()->json([
        'message' => 'unsuported API verison',
    ]);
})->middleware('auth:sanctum');

// 12|wV68tOfaUi2WZn2dw7wXOFQMKSDQVvPBt42rMo4Lc9d5db26

// 14|Lr9VDKrDticqwuARmdUNf0GmAEM8cGLG4cWp6Fv4d7a6691d
