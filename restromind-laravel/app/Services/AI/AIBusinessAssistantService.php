<?php

namespace App\Services\AI;

use App\Models\Order;
use App\Models\InventoryItem;
use App\Models\Customer;
use App\Models\Table;
use App\Models\Restaurant;
use Carbon\Carbon;

class AIBusinessAssistantService
{
    protected AIService $aiService;

    public function __construct(AIService $aiService)
    {
        $this->aiService = $aiService;
    }

    /**
     * Process natural language query from restaurant owner.
     */
    public function askQuestion(Restaurant $restaurant, string $userQuery): array
    {
        // Gather database telemetry snapshot for multi-tenant restaurant
        $todaySales = Order::where('restaurant_id', $restaurant->id)
            ->whereDate('created_at', Carbon::today())
            ->where('payment_status', 'PAID')
            ->sum('total_amount');

        $todayOrderCount = Order::where('restaurant_id', $restaurant->id)
            ->whereDate('created_at', Carbon::today())
            ->count();

        $lowStockItems = InventoryItem::where('restaurant_id', $restaurant->id)
            ->whereColumn('current_stock', '<=', 'min_stock')
            ->get(['name', 'current_stock', 'min_stock', 'unit']);

        $totalCustomers = Customer::where('restaurant_id', $restaurant->id)->count();

        $availableTables = Table::where('restaurant_id', $restaurant->id)
            ->where('status', 'AVAILABLE')
            ->count();

        $contextSummary = sprintf(
            "Restaurant Name: %s. Today Sales: $%.2f. Today Orders: %d. Registered Diners: %d. Available Tables: %d. Low Stock Items Count: %d (%s).",
            $restaurant->name,
            $todaySales,
            $todayOrderCount,
            $totalCustomers,
            $availableTables,
            $lowStockItems->count(),
            $lowStockItems->pluck('name')->implode(', ')
        );

        $systemPrompt = "You are RestroMind AI Business Assistant, an expert restaurant consultant. Use the live operational context provided to answer the owner's questions accurately, professionally, and concisely. Context: " . $contextSummary;

        $aiResult = $this->aiService->generateResponse($systemPrompt, $userQuery);

        if ($aiResult['is_demo']) {
            // Provide intelligent fallback database response if API key is not present
            $fallbackMessage = sprintf(
                "📊 **Live Telemetry Insight for %s:**\n\n" .
                "• **Today's Revenue:** $%.2f across %d orders.\n" .
                "• **Available Tables:** %d tables ready for guest seating.\n" .
                "• **Inventory Status:** %d item(s) currently need restocking (%s).\n" .
                "• **Customer Base:** %d registered diners in database.\n\n" .
                "💡 *Recommendation:* Focus on promoting high-margin appetizers during dinner peak hours.",
                $restaurant->name,
                $todaySales,
                $todayOrderCount,
                $availableTables,
                $lowStockItems->count(),
                $lowStockItems->pluck('name')->implode(', ') ?: 'None',
                $totalCustomers
            );

            return [
                'query' => $userQuery,
                'answer' => $fallbackMessage,
                'is_demo' => true,
            ];
        }

        return [
            'query' => $userQuery,
            'answer' => $aiResult['response'],
            'is_demo' => false,
        ];
    }
}
