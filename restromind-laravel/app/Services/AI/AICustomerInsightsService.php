<?php

namespace App\Services\AI;

use App\Models\Customer;
use App\Models\Restaurant;

class AICustomerInsightsService
{
    protected AIService $aiService;

    public function __construct(AIService $aiService)
    {
        $this->aiService = $aiService;
    }

    public function getCustomerInsights(Restaurant $restaurant): array
    {
        $totalCustomers = Customer::where('restaurant_id', $restaurant->id)->count();
        $vipCustomers = Customer::where('restaurant_id', $restaurant->id)
            ->orderByDesc('total_spending')
            ->take(5)
            ->get();

        $systemPrompt = "You are RestroMind AI Customer Loyalty Consultant. Segment diner spending habits and recommend retention programs.";
        $userPrompt = sprintf("Total diners: %d. Top VIP diner: %s ($%.2f spent). Recommend retention rewards.", $totalCustomers, $vipCustomers->first()?->name ?? 'None', $vipCustomers->first()?->total_spending ?? 0);

        $aiResult = $this->aiService->generateResponse($systemPrompt, $userPrompt);

        return [
            'total_customers' => $totalCustomers,
            'vip_customers' => $vipCustomers,
            'ai_customer_insights' => $aiResult['response'],
            'is_demo' => $aiResult['is_demo'],
        ];
    }
}
