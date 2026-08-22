<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\BillingController;
use App\Http\Controllers\AIAssistantController;
use App\Http\Controllers\BranchController;
use App\Http\Controllers\CategoryController;
use App\Http\Controllers\MenuItemController;
use App\Http\Controllers\RestaurantProfileController;
use App\Http\Controllers\GlobalSearchController;
use App\Http\Controllers\CustomerController;
use App\Http\Controllers\CustomerQRController;

/*
|--------------------------------------------------------------------------
| Web Routes - RestroMind AI (Laravel 12 SaaS Edition)
|--------------------------------------------------------------------------
*/

// Customer QR Entry Landing Page (Public / Guest Accessible)
Route::get('/customer/login', [CustomerQRController::class, 'customerLoginForm'])->name('customer.login');
Route::post('/customer/login', [CustomerQRController::class, 'customerLoginSubmit']);

// Guest Authentication Routes
Route::middleware('guest')->group(function () {
    Route::get('/login', [AuthController::class, 'showLoginForm'])->name('login');
    Route::get('/auth/login', [AuthController::class, 'showLoginForm']);
    Route::post('/login', [AuthController::class, 'login']);
    Route::post('/auth/login', [AuthController::class, 'login']);

    Route::get('/register', [AuthController::class, 'showRegisterForm'])->name('register');
    Route::get('/auth/register', [AuthController::class, 'showRegisterForm']);
    Route::post('/register', [AuthController::class, 'register']);
    Route::post('/auth/register', [AuthController::class, 'register']);
});

// Logout Route
Route::post('/logout', [AuthController::class, 'logout'])->name('logout');
Route::get('/logout', [AuthController::class, 'logout']);

// Redirect Root to Dashboard
Route::get('/', function () {
    return redirect()->route('dashboard');
});

// Protected Management Dashboard Routes
Route::middleware(['auth', 'ensure.restaurant'])->prefix('dashboard')->group(function () {
    // Executive Dashboard
    Route::get('/', [DashboardController::class, 'index'])->name('dashboard');

    // MODULE 1: Restaurant Profile Management
    Route::get('/profile', [RestaurantProfileController::class, 'index'])->name('profile.index');
    Route::put('/profile', [RestaurantProfileController::class, 'update'])->name('profile.update');

    // MODULE 1: Branch Management
    Route::get('/branches', [BranchController::class, 'index'])->name('branches.index');
    Route::post('/branches', [BranchController::class, 'store'])->name('branches.store');
    Route::put('/branches/{branch}', [BranchController::class, 'update'])->name('branches.update');
    Route::post('/branches/{branch}/toggle', [BranchController::class, 'toggleStatus'])->name('branches.toggle');
    Route::delete('/branches/{branch}', [BranchController::class, 'destroy'])->name('branches.destroy');

    // MODULE 1: Category Management
    Route::get('/categories', [CategoryController::class, 'index'])->name('categories.index');
    Route::post('/categories', [CategoryController::class, 'store'])->name('categories.store');
    Route::put('/categories/{category}', [CategoryController::class, 'update'])->name('categories.update');
    Route::post('/categories/{category}/toggle', [CategoryController::class, 'toggleStatus'])->name('categories.toggle');
    Route::delete('/categories/{category}', [CategoryController::class, 'destroy'])->name('categories.destroy');

    // MODULE 1: Menu Management
    Route::get('/menu', [MenuItemController::class, 'index'])->name('menu.index');
    Route::post('/menu', [MenuItemController::class, 'store'])->name('menu.store');
    Route::put('/menu/{menuItem}', [MenuItemController::class, 'update'])->name('menu.update');
    Route::post('/menu/{menuItem}/toggle', [MenuItemController::class, 'toggleAvailability'])->name('menu.toggle');
    Route::delete('/menu/{menuItem}', [MenuItemController::class, 'destroy'])->name('menu.destroy');

    // MODULE 1: Customer QR System Management
    Route::get('/customer-qr', [CustomerQRController::class, 'index'])->name('customer.qr.index');

    // MODULE 1: Global Search Engine
    Route::get('/search', [GlobalSearchController::class, 'index'])->name('search.index');

    // MODULE 2: POS Billing Routes
    Route::get('/billing', [BillingController::class, 'index'])->name('billing.index');
    Route::post('/billing/generate', [BillingController::class, 'generateBill'])->name('billing.generate');

    // MODULE 2: AI Assistant & Intelligence Features Routes
    Route::get('/ai-assistant', [AIAssistantController::class, 'index'])->name('ai.assistant');
    Route::post('/ai-assistant/ask', [AIAssistantController::class, 'ask'])->name('ai.ask');
    Route::get('/ai-assistant/sales-analysis', [AIAssistantController::class, 'salesAnalysis'])->name('ai.sales-analysis');
    Route::get('/ai-assistant/sales-forecast', [AIAssistantController::class, 'salesForecast'])->name('ai.sales-forecast');
    Route::get('/ai-assistant/inventory-assistant', [AIAssistantController::class, 'inventoryAssistant'])->name('ai.inventory-assistant');
    Route::get('/ai-assistant/menu-recommendations', [AIAssistantController::class, 'menuRecommendations'])->name('ai.menu-recommendations');
    Route::get('/ai-assistant/customer-insights', [AIAssistantController::class, 'customerInsights'])->name('ai.customer-insights');
    Route::get('/ai-assistant/generate-report', [AIAssistantController::class, 'generateReport'])->name('ai.generate-report');
});

// NEW MODULE: Protected Customer Portal Routes
Route::middleware(['auth', 'ensure.customer'])->prefix('customer')->group(function () {
    Route::get('/dashboard', [CustomerController::class, 'dashboard'])->name('customer.dashboard');
    Route::get('/menu', [CustomerController::class, 'menu'])->name('customer.menu');
    Route::get('/cart', [CustomerController::class, 'cart'])->name('customer.cart');
    Route::post('/checkout', [CustomerController::class, 'checkout'])->name('customer.checkout');
    Route::get('/orders', [CustomerController::class, 'orders'])->name('customer.orders');
    Route::get('/favorites', [CustomerController::class, 'favorites'])->name('customer.favorites');
    Route::post('/favorites/toggle', [CustomerController::class, 'toggleFavorite'])->name('customer.favorites.toggle');
    Route::get('/offers', [CustomerController::class, 'offers'])->name('customer.offers');
    Route::get('/profile', [CustomerController::class, 'profile'])->name('customer.profile');
    Route::post('/profile', [CustomerController::class, 'updateProfile'])->name('customer.profile.update');
    Route::get('/notifications', [CustomerController::class, 'notifications'])->name('customer.notifications');
});
