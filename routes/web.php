<?php
use App\Http\Controllers\CallController;
use App\Http\Controllers\CounselingCaseController;
use App\Http\Controllers\CounselorAvailabilityController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\ReferralController;
use App\Http\Controllers\ReferralFollowUpController;
use App\Http\Controllers\RoleController;
use App\Http\Controllers\UserController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

// Public Homepage
Route::get('/', function () {
    return view('welcome');
});

// Dashboard
Route::get('/dashboard', function () {
    return Inertia::render('Dashboard');
})->middleware(['auth', 'verified'])->name('dashboard');

Route::middleware('auth')->group(function () {

    // Profile Management
    Route::get('/profile', [ProfileController::class, 'edit'])
        ->name('profile.edit');

    Route::patch('/profile', [ProfileController::class, 'update'])
        ->name('profile.update');

    Route::delete('/profile', [ProfileController::class, 'destroy'])
        ->name('profile.destroy');


    // User Management
    Route::middleware('permission:users.view')->group(function () {
        Route::get('/users', [UserController::class, 'index'])
            ->name('users.index');

        Route::get('/users/data', [UserController::class, 'data'])
            ->name('users.data');
    });

    Route::middleware('permission:users.create')->group(function () {
        Route::post('/users', [UserController::class, 'store'])
            ->name('users.store');
    });

    Route::middleware('permission:users.edit')->group(function () {
        Route::put('/users/{user}', [UserController::class, 'update'])
            ->name('users.update');

        Route::patch('/users/{user}/status', [UserController::class, 'toggleStatus'])
            ->name('users.status');
    });


    // Counselor Availability
    Route::middleware('permission:counselors.view-availability')->group(function () {
        Route::get('/counselors/availability', [CounselorAvailabilityController::class, 'index'])
            ->name('counselors.availability.index');
    });

    Route::middleware('permission:counselors.update-availability')->group(function () {
        Route::patch('/counselors/availability', [CounselorAvailabilityController::class, 'update'])
            ->name('counselors.availability.update');
    });


    // Roles and Permissions
    Route::middleware('permission:roles.view')->group(function () {
        Route::get('/roles', [RoleController::class, 'index'])
            ->name('roles.index');

        Route::get('/roles/data', [RoleController::class, 'data'])
            ->name('roles.data');
    });

    Route::middleware('permission:roles.create')->group(function () {
        Route::post('/roles', [RoleController::class, 'store'])
            ->name('roles.store');
    });

    Route::middleware('permission:roles.edit')->group(function () {
        Route::put('/roles/{role}', [RoleController::class, 'update'])
            ->name('roles.update');
    });

    Route::middleware('permission:roles.delete')->group(function () {
        Route::delete('/roles/{role}', [RoleController::class, 'destroy'])
            ->name('roles.destroy');
    });


    // Counseling Case Management
    Route::middleware('permission:cases.view')->group(function () {
        Route::get('/cases', [CounselingCaseController::class, 'index'])
            ->name('cases.index');

        Route::get('/cases/{counselingCase}', [CounselingCaseController::class, 'show'])
            ->name('cases.show');
    });

    Route::middleware('permission:cases.create')->group(function () {
        Route::post('/cases', [CounselingCaseController::class, 'store'])
            ->name('cases.store');
    });

    Route::middleware('permission:cases.edit')->group(function () {
        Route::put('/cases/{counselingCase}', [CounselingCaseController::class, 'update'])
            ->name('cases.update');

        Route::patch('/cases/{counselingCase}/archive', [CounselingCaseController::class, 'archive'])
            ->name('cases.archive');

        Route::patch('/cases/{counselingCase}/restore', [CounselingCaseController::class, 'restore'])
            ->name('cases.restore');
    });


    // Referral Management
    Route::middleware('permission:referrals.view')->group(function () {
        Route::get('/referrals', [ReferralController::class, 'index'])
            ->name('referrals.index');

        Route::get('/referrals/{referral}', [ReferralController::class, 'show'])
            ->name('referrals.show');
    });

    Route::middleware('permission:referrals.create')->group(function () {
        Route::post('/referrals', [ReferralController::class, 'store'])
            ->name('referrals.store');
    });

    Route::middleware('permission:referrals.edit')->group(function () {
        Route::put('/referrals/{referral}', [ReferralController::class, 'update'])
            ->name('referrals.update');

        Route::post('/referrals/{referral}/follow-ups', [ReferralFollowUpController::class, 'store'])
            ->name('referrals.follow-ups.store');

        Route::put('/referrals/{referral}/follow-ups/{followUp}', [ReferralFollowUpController::class, 'update'])
            ->name('referrals.follow-ups.update');

        Route::delete('/referrals/{referral}/follow-ups/{followUp}', [ReferralFollowUpController::class, 'destroy'])
            ->name('referrals.follow-ups.destroy');
    });
        // Call Management
    Route::middleware('permission:calls.view')->group(function () {
        Route::get('/calls', [CallController::class, 'index'])
            ->name('calls.index');

        Route::get('/calls/{call}', [CallController::class, 'show'])
            ->name('calls.show');
    });

    Route::middleware('permission:calls.create')->group(function () {
        Route::post('/calls', [CallController::class, 'store'])
            ->name('calls.store');
    });

    Route::middleware('permission:calls.edit')->group(function () {
        Route::put('/calls/{call}', [CallController::class, 'update'])
            ->name('calls.update');
    });

    Route::middleware('permission:calls.delete')->group(function () {
        Route::delete('/calls/{call}', [CallController::class, 'destroy'])
            ->name('calls.destroy');
    });

});

require __DIR__.'/auth.php';
