<?php

namespace App\Services\AI;

use App\Models\InventoryItem;
use App\Models\Restaurant;

class AIInventoryAssistantService
{
    protected AIService $aiService;

    public function __construct(AIService $aiService)
    {
        $this->aiService = $aiService;
    }

    public function analyzeInventory(Restaurant $restaurant): array
    {
        $lowStockItems = InventoryItem::where('restaurant_id', $restaurant->id)
            ->whereColumn('current_stock', '<=', 'min_stock')
            ->get();

        $expiringItems = InventoryItem::where('restaurant_id', $restaurant->id)
            ->whereNotNull('expiry_date')
            ->where('expiry_date', '<=', now()->addDays(7))
            ->get();

        $reorderSuggestions = $lowStockItems->map(function ($item) {
            $suggestedQty = max(20, ($item->min_stock * 3) - $item->current_stock);
            return [
                'item_name' => $item->name,
                'current_stock' => $item->current_stock,
                'min_stock' => $item->min_stock,
                'unit' => $item->unit,
                'suggested_reorder_qty' => $suggestedQty,
                'risk_level' => $item->current_stock <= 0 ? 'CRITICAL' : 'WARNING',
            ];
        });

        $systemPrompt = "You are RestroMind AI Inventory Risk Assistant. Analyze ingredient quantities, minimum safety thresholds, and expiry dates to recommend reorders.";
        $userPrompt = sprintf("Analyze %d low stock items and %d expiring items for reorder.", $lowStockItems->count(), $expiringItems->count());

        $aiResult = $this->aiService->generateResponse($systemPrompt, $userPrompt);

        return [
            'low_stock_count' => $lowStockItems->count(),
            'expiring_count' => $expiringItems->count(),
            'reorder_suggestions' => $reorderSuggestions,
            'ai_inventory_insights' => $aiResult['response'],
            'is_demo' => $aiResult['is_demo'],
        ];
    }
}
