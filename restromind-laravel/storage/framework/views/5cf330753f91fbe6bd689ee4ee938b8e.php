<?php $__env->startSection('title', 'RestroMind AI - Intelligence Suite'); ?>

<?php $__env->startSection('content'); ?>
<div x-data="aiSuite()" class="space-y-6">
    <!-- Banner -->
    <div class="glass-card p-6 rounded-2xl border border-white/5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
            <div class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-amber-500/10 text-amber-300 border border-amber-500/20 mb-2">
                <i data-lucide="sparkles" class="w-3.5 h-3.5 text-amber-400"></i> AI Business Intelligence & Forecasting Suite
            </div>
            <h1 class="text-2xl font-extrabold text-white tracking-tight">RestroMind AI Assistant</h1>
            <p class="text-xs text-zinc-400">Natural language business Q&A, predictive sales forecasting, inventory reorder risk, and customer insight engine.</p>
        </div>
    </div>

    <!-- AI Interactive Q&A Console -->
    <div class="glass-card p-6 rounded-2xl border border-white/5 space-y-4">
        <h3 class="font-extrabold text-sm text-white flex items-center gap-2">
            <i data-lucide="bot" class="w-4 h-4 text-purple-400"></i> Ask Business Assistant
        </h3>

        <div class="flex gap-2">
            <input type="text" x-model="userQuery" @keydown.enter="askAI()" placeholder="Ask e.g. 'Today's sales?', 'Which dishes have low stock?', 'Top revenue items?'" class="w-full p-3 rounded-xl bg-zinc-900 border border-white/10 text-xs text-white placeholder-zinc-500 focus:border-purple-500">
            <button @click="askAI()" :disabled="loading" class="purple-blue-gradient text-white px-5 py-3 rounded-xl font-bold text-xs shrink-0 disabled:opacity-50">
                <span x-show="!loading">Ask AI</span>
                <span x-show="loading">Analyzing...</span>
            </button>
        </div>

        <!-- AI Output Box -->
        <template x-if="aiAnswer">
            <div class="p-4 rounded-xl border border-purple-500/20 bg-purple-500/5 text-xs text-zinc-200 whitespace-pre-line leading-relaxed">
                <strong class="text-purple-300 block mb-1">🤖 RestroMind AI Response:</strong>
                <span x-text="aiAnswer"></span>
            </div>
        </template>
    </div>

    <!-- 4 AI Analysis Action Cards -->
    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <!-- Sales Forecast -->
        <div class="glass-card p-5 rounded-2xl border border-white/5 space-y-3">
            <h4 class="font-extrabold text-sm text-white flex items-center gap-2">
                <i data-lucide="trending-up" class="w-4 h-4 text-emerald-400"></i> AI Sales Demand Forecast
            </h4>
            <p class="text-xs text-zinc-400">Generates 7-day predictive sales projections using moving average demand telemetry.</p>
            <button @click="runForecast()" class="px-4 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-xs font-bold text-emerald-400 border border-emerald-500/20">
                Generate Sales Forecast
            </button>
            <template x-if="forecastData">
                <div class="p-3 rounded-xl bg-zinc-900 border border-white/5 text-xs space-y-1 text-zinc-300">
                    <div>Projected Next 7-Day Revenue: <strong class="text-emerald-400" x-text="'$' + forecastData.projected_next_7_days.toFixed(2)"></strong></div>
                    <div>Daily Demand Average: <strong class="text-white" x-text="'$' + forecastData.daily_average.toFixed(2)"></strong></div>
                    <div class="text-[10px] text-zinc-500" x-text="forecastData.disclaimer"></div>
                </div>
            </template>
        </div>

        <!-- Inventory Risk Assistant -->
        <div class="glass-card p-5 rounded-2xl border border-white/5 space-y-3">
            <h4 class="font-extrabold text-sm text-white flex items-center gap-2">
                <i data-lucide="box" class="w-4 h-4 text-amber-400"></i> AI Inventory Restock Assistant
            </h4>
            <p class="text-xs text-zinc-400">Identifies items reaching safety thresholds and calculates optimal reorder quantities.</p>
            <button @click="runInventory()" class="px-4 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-xs font-bold text-amber-400 border border-amber-500/20">
                Check Reorder Risks
            </button>
            <template x-if="inventoryData">
                <div class="p-3 rounded-xl bg-zinc-900 border border-white/5 text-xs space-y-1 text-zinc-300">
                    <div>Low Stock Items Count: <strong class="text-amber-400" x-text="inventoryData.low_stock_count"></strong></div>
                    <div>Expiring Items Count: <strong class="text-red-400" x-text="inventoryData.expiring_count"></strong></div>
                </div>
            </template>
        </div>
    </div>
</div>
<?php $__env->stopSection(); ?>

<?php $__env->startPush('scripts'); ?>
<script>
    function aiSuite() {
        return {
            userQuery: '',
            aiAnswer: '',
            loading: false,
            forecastData: null,
            inventoryData: null,
            async askAI() {
                if (!this.userQuery.trim()) return;
                this.loading = true;
                let res = await fetch("<?php echo e(route('ai.ask')); ?>", {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        "X-CSRF-TOKEN": "<?php echo e(csrf_token()); ?>"
                    },
                    body: JSON.stringify({ question: this.userQuery })
                });
                let data = await res.json();
                this.aiAnswer = data.answer;
                this.loading = false;
            },
            async runForecast() {
                let res = await fetch("<?php echo e(route('ai.sales-forecast')); ?>");
                this.forecastData = await res.json();
            },
            async runInventory() {
                let res = await fetch("<?php echo e(route('ai.inventory-assistant')); ?>");
                this.inventoryData = await res.json();
            }
        }
    }
</script>
<?php $__env->stopPush(); ?>

<?php echo $__env->make('layouts.app', \Illuminate\Support\Arr::except(get_defined_vars(), ['__data', '__path']))->render(); ?><?php /**PATH F:\SanDiskSecureAccess Vault\projects\restromind-laravel\resources\views/ai/assistant.blade.php ENDPATH**/ ?>