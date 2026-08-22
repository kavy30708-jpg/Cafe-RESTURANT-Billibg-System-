<?php

namespace App\Http\Controllers;

use App\Services\AI\AIBusinessAssistantService;
use App\Services\AI\AISalesAnalysisService;
use App\Services\AI\AISalesForecastService;
use App\Services\AI\AIInventoryAssistantService;
use App\Services\AI\AIMenuRecommendationService;
use App\Services\AI\AICustomerInsightsService;
use App\Services\AI\AIReportGeneratorService;
use Illuminate\Http\Request;

class AIAssistantController extends Controller
{
    public function index(Request $request)
    {
        $user = $request->user() ?? \App\Models\User::first();
        $restaurant = $user ? $user->restaurant : \App\Models\Restaurant::first();
        return view('ai.assistant', compact('restaurant'));
    }

    public function ask(Request $request, AIBusinessAssistantService $service)
    {
        $request->validate(['question' => 'required|string|max:500']);
        $user = $request->user() ?? \App\Models\User::first();
        $restaurant = $user ? $user->restaurant : \App\Models\Restaurant::first();

        $result = $service->askQuestion($restaurant, $request->question);
        return response()->json($result);
    }

    public function salesAnalysis(Request $request, AISalesAnalysisService $service)
    {
        $restaurant = $request->user()->restaurant;
        return response()->json($service->analyzeSales($restaurant));
    }

    public function salesForecast(Request $request, AISalesForecastService $service)
    {
        $restaurant = $request->user()->restaurant;
        return response()->json($service->forecastSales($restaurant));
    }

    public function inventoryAssistant(Request $request, AIInventoryAssistantService $service)
    {
        $restaurant = $request->user()->restaurant;
        return response()->json($service->analyzeInventory($restaurant));
    }

    public function menuRecommendations(Request $request, AIMenuRecommendationService $service)
    {
        $restaurant = $request->user()->restaurant;
        return response()->json($service->getMenuRecommendations($restaurant));
    }

    public function customerInsights(Request $request, AICustomerInsightsService $service)
    {
        $restaurant = $request->user()->restaurant;
        return response()->json($service->getCustomerInsights($restaurant));
    }

    public function generateReport(Request $request, AIReportGeneratorService $service)
    {
        $restaurant = $request->user()->restaurant;
        return response()->json($service->generateExecutiveSummary($restaurant));
    }
}
