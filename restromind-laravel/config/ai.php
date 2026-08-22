<?php

return [

    /*
    |--------------------------------------------------------------------------
    | RestroMind AI Engine Configuration
    |--------------------------------------------------------------------------
    |
    | Secure server-side AI integration settings for automated business insights,
    | sales forecasting, inventory restocking alerts, and menu optimization.
    |
    */

    'api_key' => env('AI_API_KEY'),

    'model' => env('AI_MODEL', 'gpt-4o-mini'),

    'base_url' => env('AI_BASE_URL', 'https://api.openai.com/v1'),

    'timeout' => env('AI_TIMEOUT', 30),

    'temperature' => 0.7,

    'max_tokens' => 1500,

];
