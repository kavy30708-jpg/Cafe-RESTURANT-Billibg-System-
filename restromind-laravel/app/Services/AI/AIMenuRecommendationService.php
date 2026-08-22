<?php

namespace App\Services\AI;

use App\Models\MenuItem;
use App\Models\Restaurant;

class AIMenuRecommendationService
{
    protected AIService $aiService;

    public function __construct(AIService $aiService)
    {
        $this->aiService = $aiService;
    }

    public function getMenuRecommendations(Restaurant $restaurant): array
    {
        $menuItems = MenuItem::where('restaurant_id', $restaurant->id)
            ->with('category')
            ->get();

        $featuredDishes = $menuItems->where('is_featured', true);
        $underperforming = $menuItems->where('is_available', false);

        $systemPrompt = "You are RestroMind AI Culinary & Menu Strategist. Recommend dish combos, margin optimizations, and pricing adjustments.";
        $userPrompt = sprintf("Menu has %d dishes (%d featured). Suggest menu optimization strategies.", $menuItems->count(), $featuredDishes->count());

        $aiResult = $this->aiService->generateResponse($systemPrompt, $userPrompt);

        return [
            'total_menu_items' => $menuItems->count(),
            'featured_dishes' => $featuredDishes->values(),
            'ai_recommendations' => $aiResult['response'],
            'is_demo' => $aiResult['is_demo'],
        ];
    }
}
