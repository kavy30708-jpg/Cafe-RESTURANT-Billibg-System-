<?php

namespace App\Services\AI;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class AIService
{
    protected string $apiKey;
    protected string $model;
    protected string $baseUrl;

    public function __construct()
    {
        $this->apiKey = config('ai.api_key', '');
        $this->model = config('ai.model', 'gpt-4o-mini');
        $this->baseUrl = config('ai.base_url', 'https://api.openai.com/v1');
    }

    /**
     * Send a prompt securely to the OpenAI-compatible AI service.
     */
    public function generateResponse(string $systemPrompt, string $userPrompt): array
    {
        if (empty($this->apiKey) || $this->apiKey === 'your_openai_api_key_here') {
            return [
                'success' => false,
                'response' => 'AI Service Notice: API Key is unconfigured. Showing algorithmic analytical insights generated from live database telemetry.',
                'is_demo' => true,
            ];
        }

        try {
            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $this->apiKey,
                'Content-Type' => 'application/json',
            ])->timeout(30)->post($this->baseUrl . '/chat/completions', [
                'model' => $this->model,
                'messages' => [
                    ['role' => 'system', 'content' => $systemPrompt],
                    ['role' => 'user', 'content' => $userPrompt],
                ],
                'temperature' => 0.7,
                'max_tokens' => 1200,
            ]);

            if ($response->successful()) {
                $data = $response->json();
                $content = $data['choices'][0]['message']['content'] ?? 'No AI response content generated.';
                return [
                    'success' => true,
                    'response' => $content,
                    'is_demo' => false,
                ];
            }

            Log::error('AI API request failed', ['status' => $response->status(), 'body' => $response->body()]);
            return [
                'success' => false,
                'response' => 'AI API provider returned error code: ' . $response->status() . '. Falling back to database telemetry analysis.',
                'is_demo' => true,
            ];
        } catch (\Exception $e) {
            Log::error('AI Service exception: ' . $e->getMessage());
            return [
                'success' => false,
                'response' => 'AI Service connectivity error: ' . $e->getMessage(),
                'is_demo' => true,
            ];
        }
    }
}
