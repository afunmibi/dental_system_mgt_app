<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\PatientController;
use App\Http\Controllers\Api\AppointmentController;
use App\Http\Controllers\Api\DentalChartController;
use App\Http\Controllers\Api\DentalTreatmentController;
use App\Http\Controllers\Api\TreatmentPlanController;
use App\Http\Controllers\Api\VisitController;
use App\Http\Controllers\Api\BillingController;
use App\Http\Controllers\Api\PrescriptionController;
use App\Http\Controllers\Api\DentalLabController;
use App\Http\Controllers\Api\XrayController;
use App\Http\Controllers\Api\QueueController;
use App\Http\Controllers\Api\ReportController;
use App\Http\Controllers\Api\AdminController;
use App\Http\Controllers\Api\DentistController;
use App\Http\Controllers\Api\DrugController;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
*/

// Public routes
Route::post('/login', [AuthController::class, 'login']);
Route::post('/forgot-password', [AuthController::class, 'forgotPassword']);
Route::get('/settings', [AdminController::class, 'publicSettings']);

// Authenticated routes
Route::middleware('auth:sanctum')->group(function () {
    // Auth
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/user', [AuthController::class, 'user']);
    Route::put('/user/profile', [AuthController::class, 'updateProfile']);

    // Dashboard
    Route::get('/dashboard/stats', [DashboardController::class, 'stats']);
    Route::get('/dashboard/recent-activity', [DashboardController::class, 'recentActivity']);

    // Dentist clinical desk (consolidated)
    Route::middleware('role:admin,dentist')->group(function () {
        Route::get('/dentist/workspace', [DentistController::class, 'workspace']);
    });

    // Patients
    Route::get('/patients/search', [PatientController::class, 'search']);
    Route::get('/patients/{patient}/report', [PatientController::class, 'report']);
    Route::post('/patients/{patient}/report/email', [PatientController::class, 'emailReport']);
    Route::apiResource('patients', PatientController::class);

    // Appointments
    Route::get('/appointments/calendar', [AppointmentController::class, 'calendar']);
    Route::put('/appointments/{appointment}/status', [AppointmentController::class, 'updateStatus']);
    Route::apiResource('appointments', AppointmentController::class);

    // Treatments (catalog used by treatment plans)
    Route::apiResource('treatments', DentalTreatmentController::class);

    // Drug catalogue & prices
    Route::apiResource('drugs', DrugController::class)->except(['show']);

    // Dental Chart
    Route::get('/patients/{patient}/dental-chart', [DentalChartController::class, 'show']);
    Route::post('/patients/{patient}/dental-chart', [DentalChartController::class, 'store']);
    Route::put('/dental-chart/{record}', [DentalChartController::class, 'update']);
    Route::delete('/dental-chart/{record}', [DentalChartController::class, 'destroy']);
    Route::get('/patients/{patient}/dental-chart/history', [DentalChartController::class, 'history']);

    // Treatment Plans
    Route::get('/treatment-plans/{treatmentPlan}/print', [TreatmentPlanController::class, 'print']);
    Route::put('/treatment-plans/{treatmentPlan}/status', [TreatmentPlanController::class, 'updateStatus']);
    Route::apiResource('treatment-plans', TreatmentPlanController::class);

    // Visits
    Route::post('/visits/{visit}/complete', [VisitController::class, 'complete']);
    Route::apiResource('visits', VisitController::class)->except(['destroy']);

    // Billing
    Route::get('/invoices/print/{invoice}', [BillingController::class, 'printInvoice']);
    Route::get('/invoices/unpaid', [BillingController::class, 'unpaidInvoices']);
    Route::post('/invoices/{invoice}/pay', [BillingController::class, 'recordPayment']);
    Route::apiResource('invoices', BillingController::class);
    Route::get('/service-charges', [BillingController::class, 'serviceCharges']);
    Route::post('/service-charges', [BillingController::class, 'storeServiceCharge']);
    Route::put('/service-charges/{serviceCharge}', [BillingController::class, 'updateServiceCharge']);

    // Prescriptions
    Route::post('/prescriptions/{prescription}/dispense', [PrescriptionController::class, 'dispense']);
    Route::put('/prescriptions/{prescription}/status', [PrescriptionController::class, 'updateStatus']);
    Route::apiResource('prescriptions', PrescriptionController::class)->except(['destroy']);

    // Dental Lab
    Route::get('/dental-lab/technicians', [DentalLabController::class, 'technicians']);
    Route::put('/dental-lab/{dentalLabCase}/status', [DentalLabController::class, 'updateStatus']);
    Route::apiResource('dental-lab', DentalLabController::class)->except(['destroy'])->parameters(['dental-lab' => 'dentalLabCase']);

    // X-ray
    Route::post('/xrays/{xrayRequest}/result', [XrayController::class, 'addResult']);
    Route::apiResource('xrays', XrayController::class)->except(['destroy']);

    // Queue
    Route::get('/queue', [QueueController::class, 'index']);
    Route::post('/queue/{id}/call', [QueueController::class, 'call']);
    Route::post('/queue/{id}/skip', [QueueController::class, 'skip']);
    Route::post('/queue/{id}/complete', [QueueController::class, 'complete']);
    Route::get('/queue/doctors', [QueueController::class, 'doctors']);

    // Reports
    Route::get('/reports/{report}/export', [ReportController::class, 'export']);
    Route::get('/reports/daily-revenue', [ReportController::class, 'dailyRevenue']);
    Route::get('/reports/revenue-trend', [ReportController::class, 'revenueTrend']);
    Route::get('/reports/treatment-stats', [ReportController::class, 'treatmentStats']);
    Route::get('/reports/lab-summary', [ReportController::class, 'labSummary']);
    Route::get('/reports/patient-summary', [ReportController::class, 'patientSummary']);

    // Admin
    Route::middleware('role:admin')->group(function () {
        Route::get('/admin/dashboard', [AdminController::class, 'dashboard']);
        Route::get('/admin/users', [AdminController::class, 'users']);
        Route::post('/admin/users', [AdminController::class, 'storeUser']);
        Route::put('/admin/users/{user}', [AdminController::class, 'updateUser']);
        Route::get('/admin/roles', [AdminController::class, 'roles']);
        Route::post('/admin/roles', [AdminController::class, 'storeRole']);
        Route::get('/admin/settings', [AdminController::class, 'settings']);
        Route::put('/admin/settings', [AdminController::class, 'updateSettings']);
    });
});
