<?php

namespace App\Http\Controllers;

use App\Models\Category;
use App\Models\MenuItem;
use App\Models\Branch;
use App\Models\AuditLog;
use App\Models\Order;
use App\Models\InventoryItem;
use App\Models\Customer;
use App\Models\Table;
use App\Models\Reservation;
use App\Services\AI\AIBusinessAssistantService;
use Carbon\Carbon;
use Illuminate\Http\Request;

class DashboardController extends Controller
{
    protected AIBusinessAssistantService $aiAssistant;

    public function __construct(AIBusinessAssistantService $aiAssistant)
    {
        $this->aiAssistant = $aiAssistant;
    }

    public function index(Request $request)
    {
        $user = $request->user() ?? \App\Models\User::first();
        $restaurant = $user ? $user->restaurant : null;

        if (!$restaurant) {
            $restaurant = \App\Models\Restaurant::first();
        }

        // Original Module 1 Metrics
        $totalCategories = Category::where('restaurant_id', $restaurant->id)->count();
        $totalMenuItems = MenuItem::where('restaurant_id', $restaurant->id)->count();
        $availableItems = MenuItem::where('restaurant_id', $restaurant->id)->where('is_available', true)->count();
        $outOfStockItems = MenuItem::where('restaurant_id', $restaurant->id)->where('is_available', false)->count();
        $featuredItems = MenuItem::where('restaurant_id', $restaurant->id)->where('is_featured', true)->count();
        $totalBranches = Branch::where('restaurant_id', $restaurant->id)->count();
        $activeBranches = Branch::where('restaurant_id', $restaurant->id)->where('is_active', true)->count();

        $metrics = [
            'totalCategories' => $totalCategories,
            'totalMenuItems' => $totalMenuItems,
            'availableItems' => $availableItems,
            'outOfStockItems' => $outOfStockItems,
            'featuredItems' => $featuredItems,
            'totalBranches' => $totalBranches,
            'activeBranches' => $activeBranches,
        ];

        // Category Pie Chart Allocation Data
        $categories = Category::where('restaurant_id', $restaurant->id)->withCount('menuItems')->get();
        $categoryData = $categories->map(function ($cat) {
            return [
                'name' => $cat->name,
                'value' => $cat->menu_items_count,
            ];
        })->toArray();

        // Price Brackets Data (in INR ₹)
        $priceData = [
            [
                'name' => 'Under ₹100',
                'count' => MenuItem::where('restaurant_id', $restaurant->id)->where('price', '<', 100)->count(),
            ],
            [
                'name' => '₹100 - ₹200',
                'count' => MenuItem::where('restaurant_id', $restaurant->id)->whereBetween('price', [100, 200])->count(),
            ],
            [
                'name' => '₹200 - ₹300',
                'count' => MenuItem::where('restaurant_id', $restaurant->id)->whereBetween('price', [200, 300])->count(),
            ],
            [
                'name' => '₹300+',
                'count' => MenuItem::where('restaurant_id', $restaurant->id)->where('price', '>', 300)->count(),
            ],
        ];

        // Recent Audit Activity Logs
        $recentLogs = AuditLog::with('user')
            ->orderByDesc('created_at')
            ->take(6)
            ->get();

        // Module 2 Telemetry & AI Assistance
        $todayRevenue = Order::where('restaurant_id', $restaurant->id)
            ->whereDate('created_at', Carbon::today())
            ->where('payment_status', 'PAID')
            ->sum('total_amount');

        $todayOrders = Order::where('restaurant_id', $restaurant->id)
            ->whereDate('created_at', Carbon::today())
            ->count();

        $aiBriefing = $this->aiAssistant->askQuestion($restaurant, "Summarize today's executive business status.");

        return view('dashboard.index', compact(
            'restaurant',
            'metrics',
            'categoryData',
            'priceData',
            'recentLogs',
            'todayRevenue',
            'todayOrders',
            'aiBriefing'
        ));
    }
}
