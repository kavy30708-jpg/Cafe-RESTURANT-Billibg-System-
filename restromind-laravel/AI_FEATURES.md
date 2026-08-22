# RestroMind AI – AI Features & Service Architecture

## 1. Overview
RestroMind AI features a dedicated, secure server-side AI Service Layer (`app/Services/AI/`) communicating with OpenAI-compatible APIs. API keys are kept strictly in server `.env` files and never exposed to the frontend browser.

## 2. Implemented AI Services

### 🤖 1. AI Business Assistant (`AIBusinessAssistantService.php`)
- **Function**: Processes natural language questions from restaurant owners (e.g., *"Today's sales?"*, *"Low stock items?"*, *"Best selling dish?"*).
- **Security**: Injects live database telemetry (revenue, orders, available tables, low stock count) into system prompts.

### 📈 2. AI Sales Analysis (`AISalesAnalysisService.php`)
- **Function**: Analyzes 30-day sales velocity, peak order hours, and dish popularity.

### 🔮 3. AI Sales Demand Forecast (`AISalesForecastService.php`)
- **Function**: Generates 7-day sales projections using 7-day moving averages and trend extrapolation.
- **Safety**: Includes confidence percentages and explicit disclaimer labels stating projections are estimates.

### 📦 4. AI Inventory Assistant (`AIInventoryAssistantService.php`)
- **Function**: Calculates minimum stock threshold risks, ingredient safety buffers, and suggested reorder quantities.

### 🍽️ 5. AI Menu Recommendation (`AIMenuRecommendationService.php`)
- **Function**: Suggests high-margin food combos, featured dish placements, and price optimizations.

### 👥 6. AI Customer Insights (`AICustomerInsightsService.php`)
- **Function**: Segments VIP diner spending habits and suggests loyalty reward strategies.

### 📝 7. AI Report Generator (`AIReportGeneratorService.php`)
- **Function**: Compiles automated executive operational summaries for management.

## 3. Fallback Mechanism
If `AI_API_KEY` is not present in `.env`, all AI services gracefully fall back to algorithmic database telemetry summaries without throwing runtime exceptions.
