<?php

namespace Tests\Feature;

use App\Models\Restaurant;
use App\Models\User;
use App\Services\AI\AIService;
use App\Services\AI\AIBusinessAssistantService;
use App\Services\AI\AISalesForecastService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AIServiceTest extends TestCase
{
    use RefreshDatabase;

    public function test_ai_service_returns_structured_fallback_when_api_key_is_unconfigured()
    {
        $aiService = new AIService();
        $result = $aiService->generateResponse('System Prompt', 'User Question');

        $this->assertIsArray($result);
        $this->assertArrayHasKey('response', $result);
        $this->assertTrue($result['is_demo']);
    }

    public function test_ai_sales_forecast_computes_confidence_score_and_disclaimer()
    {
        $restaurant = Restaurant::factory()->create();
        $aiService = new AIService();
        $forecastService = new AISalesForecastService($aiService);

        $forecast = $forecastService->forecastSales($restaurant);

        $this->assertIsArray($forecast);
        $this->assertArrayHasKey('projected_next_7_days', $forecast);
        $this->assertArrayHasKey('confidence_percentage', $forecast);
        $this->assertStringContainsString('Disclaimer', $forecast['disclaimer']);
    }
}
