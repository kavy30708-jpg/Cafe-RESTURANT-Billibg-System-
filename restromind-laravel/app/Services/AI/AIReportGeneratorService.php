<?php

namespace App\Services\AI;

use App\Models\Order;
use App\Models\InventoryItem;
use App\Models\Restaurant;
use Carbon\Carbon;

class AIReportGeneratorService
{
    protected AIService $aiService;

    public function __construct(AIService $aiService)
    {
        $this->aiService = $aiService;
    }

    public function generateExecutiveSummary(Restaurant $restaurant): array
    {
        $todayRevenue = Order::where('restaurant_id', $restaurant->id)
            ->whereDate('created_at', Carbon::today())
            ->where('payment_status', 'PAID')
            ->sum('total_amount');

        $todayOrders = Order::where('restaurant_id', $restaurant->id)
            ->whereDate('created_at', Carbon::today())
            ->count();

        $lowStockCount = InventoryItem::where('restaurant_id', $restaurant->id)
            ->whereColumn('current_stock', '<=', 'min_stock')
            ->count();

        $systemPrompt = "You are RestroMind AI Executive Reporter. Generate a concise operational summary report covering sales revenue, inventory alerts, order volume, and key strategic recommendations.";
        $userPrompt = sprintf("Generate business summary report for %s: Revenue: $%.2f, Orders: %d, Low Stock Items: %d.", $restaurant->name, $todayRevenue, $todayOrders, $lowStockCount);

        $aiResult = $this->aiService->generateResponse($systemPrompt, $userPrompt);

        return [
            'restaurant_name' => $restaurant->name,
            'report_date' => Carbon::now()->toFormattedDateString(),
            'today_revenue' => $todayRevenue,
            'today_orders' => $todayOrders,
            'low_stock_count' => $lowStockCount,
            'executive_report' => $aiResult['response'],
            'is_demo' => $aiResult['is_demo'],
        ];
    }
}
