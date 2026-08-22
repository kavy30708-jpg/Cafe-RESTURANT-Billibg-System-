<?php

namespace App\Services\AI;

use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Restaurant;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;

class AISalesAnalysisService
{
    protected AIService $aiService;

    public function __construct(AIService $aiService)
    {
        $this->aiService = $aiService;
    }

    public function analyzeSales(Restaurant $restaurant): array
    {
        $last30DaysSales = Order::where('restaurant_id', $restaurant->id)
            ->where('created_at', '>=', Carbon::now()->subDays(30))
            ->where('payment_status', 'PAID')
            ->sum('total_amount');

        $topSellingDishes = OrderItem::join('orders', 'order_items.order_id', '=', 'orders.id')
            ->where('orders.restaurant_id', $restaurant->id)
            ->select('order_items.item_name', DB::raw('SUM(order_items.quantity) as total_qty'), DB::raw('SUM(order_items.subtotal) as total_revenue'))
            ->groupBy('order_items.item_name')
            ->orderByDesc('total_qty')
            ->take(5)
            ->get();

        $analysisSummary = sprintf(
            "30-Day Total Sales: $%.2f. Top Sellers: %s.",
            $last30DaysSales,
            $topSellingDishes->map(fn($d) => "{$d->item_name} ({$d->total_qty} units, ${$d->total_revenue})")->implode(', ')
        );

        $systemPrompt = "You are RestroMind AI Sales Analyst. Analyze sales velocity, peak hours, and top-selling food items. Present clear strategic insights.";
        $aiResult = $this->aiService->generateResponse($systemPrompt, "Provide a comprehensive sales performance analysis based on data: " . $analysisSummary);

        return [
            'total_sales_30_days' => $last30DaysSales,
            'top_sellers' => $topSellingDishes,
            'ai_insights' => $aiResult['response'],
            'is_demo' => $aiResult['is_demo'],
        ];
    }
}
