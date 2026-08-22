<?php $__env->startSection('title', 'RestroMind AI - Executive Dashboard'); ?>

<?php $__env->startSection('content'); ?>
<div class="space-y-6">
    <!-- Top Executive Greeting Banner -->
    <div class="glass-card p-6 rounded-2xl border border-white/5 relative overflow-hidden group">
        <div class="absolute top-0 right-0 w-80 h-80 bg-purple-600/10 rounded-full blur-3xl pointer-events-none"></div>
        <div class="absolute bottom-0 right-1/4 w-60 h-60 bg-blue-600/5 rounded-full blur-3xl pointer-events-none"></div>

        <div class="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div class="space-y-1.5">
                <div class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-purple-500/10 text-purple-300 border border-purple-500/20">
                    <i data-lucide="sparkles" class="h-3.5 w-3.5 text-purple-400"></i> Executive Workspace
                </div>
                <h1 class="text-2xl font-extrabold tracking-tight text-white md:text-3xl">
                    <span id="greetingTime">Welcome to</span> <?php echo e($restaurant->name); ?>

                </h1>
                <p class="text-sm text-zinc-400 max-w-xl">
                    RestroMind RMS multi-tenant management portal. Isolated data workspace for outlet, menu, and operational administration.
                </p>
            </div>

            <div class="flex flex-col sm:flex-row items-start sm:items-center gap-3 self-start md:self-auto shrink-0">
                <div class="glass-card px-4 py-2 rounded-xl border border-white/10 flex items-center gap-2 text-xs font-mono text-zinc-300">
                    <i data-lucide="clock" class="w-4 h-4 text-purple-400"></i>
                    <span id="liveClockDisplay">--:--:--</span>
                </div>
                <a href="<?php echo e(route('menu.index')); ?>" class="purple-blue-gradient hover:opacity-95 text-white font-semibold text-xs px-4 py-3 rounded-xl shadow-lg shadow-purple-500/10 transition-all flex items-center gap-1.5 cursor-pointer">
                    <i data-lucide="plus" class="h-4 w-4"></i> Add Food Item
                </a>
            </div>
        </div>
    </div>

    <!-- 6 Metric Cards Grid -->
    <div class="grid grid-cols-2 md:grid-cols-6 gap-4">
        <!-- Active Outlets -->
        <a href="<?php echo e(route('branches.index')); ?>" class="block h-full">
            <div class="glass-card p-4 rounded-xl border border-white/5 flex flex-col justify-between h-full bg-gradient-to-br from-purple-500/10 to-purple-600/5 hover:scale-[1.02] transition-transform">
                <div class="flex items-center justify-between">
                    <span class="text-[10px] font-bold uppercase tracking-wider text-zinc-500">Active Outlets</span>
                    <i data-lucide="building-2" class="h-4.5 w-4.5 text-purple-400"></i>
                </div>
                <div class="mt-4">
                    <div class="text-2xl font-extrabold text-white tracking-tight"><?php echo e($metrics['activeBranches']); ?>/<?php echo e($metrics['totalBranches']); ?></div>
                    <div class="text-[9px] text-zinc-500 mt-1">Operating outlets</div>
                </div>
            </div>
        </a>

        <!-- Menu Categories -->
        <a href="<?php echo e(route('categories.index')); ?>" class="block h-full">
            <div class="glass-card p-4 rounded-xl border border-white/5 flex flex-col justify-between h-full bg-gradient-to-br from-indigo-500/10 to-indigo-600/5 hover:scale-[1.02] transition-transform">
                <div class="flex items-center justify-between">
                    <span class="text-[10px] font-bold uppercase tracking-wider text-zinc-500">Menu Categories</span>
                    <i data-lucide="tag" class="h-4.5 w-4.5 text-indigo-400"></i>
                </div>
                <div class="mt-4">
                    <div class="text-2xl font-extrabold text-white tracking-tight"><?php echo e($metrics['totalCategories']); ?></div>
                    <div class="text-[9px] text-zinc-500 mt-1">Food groupings</div>
                </div>
            </div>
        </a>

        <!-- Total Menu Items -->
        <a href="<?php echo e(route('menu.index')); ?>" class="block h-full">
            <div class="glass-card p-4 rounded-xl border border-white/5 flex flex-col justify-between h-full bg-gradient-to-br from-blue-500/10 to-blue-600/5 hover:scale-[1.02] transition-transform">
                <div class="flex items-center justify-between">
                    <span class="text-[10px] font-bold uppercase tracking-wider text-zinc-500">Total Menu Items</span>
                    <i data-lucide="utensils" class="h-4.5 w-4.5 text-blue-400"></i>
                </div>
                <div class="mt-4">
                    <div class="text-2xl font-extrabold text-white tracking-tight"><?php echo e($metrics['totalMenuItems']); ?></div>
                    <div class="text-[9px] text-zinc-500 mt-1">Active dishes</div>
                </div>
            </div>
        </a>

        <!-- Available Items -->
        <a href="<?php echo e(route('menu.index')); ?>" class="block h-full">
            <div class="glass-card p-4 rounded-xl border border-white/5 flex flex-col justify-between h-full bg-gradient-to-br from-emerald-500/10 to-emerald-600/5 hover:scale-[1.02] transition-transform">
                <div class="flex items-center justify-between">
                    <span class="text-[10px] font-bold uppercase tracking-wider text-zinc-500">Available Items</span>
                    <i data-lucide="check-circle-2" class="h-4.5 w-4.5 text-emerald-400"></i>
                </div>
                <div class="mt-4">
                    <div class="text-2xl font-extrabold text-white tracking-tight"><?php echo e($metrics['availableItems']); ?></div>
                    <div class="text-[9px] text-zinc-500 mt-1">In stock items</div>
                </div>
            </div>
        </a>

        <!-- Out of Stock -->
        <a href="<?php echo e(route('menu.index')); ?>" class="block h-full">
            <div class="glass-card p-4 rounded-xl border border-white/5 flex flex-col justify-between h-full bg-gradient-to-br from-red-500/10 to-red-600/5 hover:scale-[1.02] transition-transform">
                <div class="flex items-center justify-between">
                    <span class="text-[10px] font-bold uppercase tracking-wider text-zinc-500">Out of Stock</span>
                    <i data-lucide="alert-triangle" class="h-4.5 w-4.5 text-red-400"></i>
                </div>
                <div class="mt-4">
                    <div class="text-2xl font-extrabold text-white tracking-tight"><?php echo e($metrics['outOfStockItems']); ?></div>
                    <div class="text-[9px] text-zinc-500 mt-1">Needs restocking</div>
                </div>
            </div>
        </a>

        <!-- Featured Items -->
        <a href="<?php echo e(route('menu.index')); ?>" class="block h-full">
            <div class="glass-card p-4 rounded-xl border border-white/5 flex flex-col justify-between h-full bg-gradient-to-br from-amber-500/10 to-amber-600/5 hover:scale-[1.02] transition-transform">
                <div class="flex items-center justify-between">
                    <span class="text-[10px] font-bold uppercase tracking-wider text-zinc-500">Featured Items</span>
                    <i data-lucide="star" class="h-4.5 w-4.5 text-amber-400"></i>
                </div>
                <div class="mt-4">
                    <div class="text-2xl font-extrabold text-white tracking-tight"><?php echo e($metrics['featuredItems']); ?></div>
                    <div class="text-[9px] text-zinc-500 mt-1">Starred special dishes</div>
                </div>
            </div>
        </a>
    </div>

    <!-- Main Grid Layout -->
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <!-- Left Side (2/3 width) -->
        <div class="lg:col-span-2 space-y-6">
            <!-- Category Distribution Chart -->
            <div class="glass-card p-6 rounded-2xl border border-white/5 flex flex-col justify-between min-h-[320px]">
                <div class="flex items-start justify-between">
                    <div>
                        <div class="inline-flex items-center gap-1 text-[10px] uppercase font-bold text-purple-400">
                            <i data-lucide="pie-chart" class="h-3.5 w-3.5"></i> Category Distribution
                        </div>
                        <h3 class="text-lg font-bold text-white mt-1">Menu Allocation</h3>
                        <p class="text-xs text-zinc-500">Live breakdown of dishes per category.</p>
                    </div>
                </div>

                <div class="flex-grow flex items-center justify-center min-h-[220px] mt-4">
                    <canvas id="categoryPieChart" class="max-h-[220px]"></canvas>
                </div>
            </div>

            <!-- Menu Price Distribution & Stock Summary -->
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <!-- Price Brackets -->
                <div class="glass-card p-5 rounded-2xl border border-white/5 h-[280px] flex flex-col justify-between">
                    <div>
                        <h3 class="text-sm font-bold text-white flex items-center gap-1.5">
                            <i data-lucide="trending-up" class="h-4 w-4 text-emerald-400"></i> Price Brackets (₹ INR)
                        </h3>
                        <p class="text-[10px] text-zinc-500">Distribution of items across price ranges.</p>
                    </div>

                    <div class="flex-grow flex flex-col justify-center space-y-3 mt-2">
                        <?php $__currentLoopData = $priceData; $__env->addLoop($__currentLoopData); foreach($__currentLoopData as $bracket): $__env->incrementLoopIndices(); $loop = $__env->getLastLoop(); ?>
                        <div class="space-y-1">
                            <div class="flex justify-between text-xs font-semibold text-zinc-300">
                                <span><?php echo e($bracket['name']); ?></span>
                                <span class="text-purple-400 font-bold"><?php echo e($bracket['count']); ?> items</span>
                            </div>
                            <div class="h-2 w-full bg-white/5 rounded-full overflow-hidden">
                                <div class="h-full bg-purple-500 rounded-full" style="width: <?php echo e(min(100, ($bracket['count'] / max(1, $metrics['totalMenuItems'])) * 100)); ?>%"></div>
                            </div>
                        </div>
                        <?php endforeach; $__env->popLoop(); $loop = $__env->getLastLoop(); ?>
                    </div>
                </div>

                <!-- Workspace Status Summary -->
                <div class="glass-card p-5 rounded-2xl border border-white/5 h-[280px] flex flex-col justify-between">
                    <div>
                        <h3 class="text-sm font-bold text-white flex items-center gap-1.5">
                            <i data-lucide="building-2" class="h-4 w-4 text-purple-400"></i> Operational Status
                        </h3>
                        <p class="text-[10px] text-zinc-500">Workspace health & infrastructure.</p>
                    </div>

                    <div class="space-y-3 text-xs my-auto">
                        <div class="flex items-center justify-between border-b border-white/5 pb-2">
                            <span class="text-zinc-400">Total Outlets</span>
                            <span class="font-bold text-white"><?php echo e($metrics['totalBranches']); ?></span>
                        </div>
                        <div class="flex items-center justify-between border-b border-white/5 pb-2">
                            <span class="text-zinc-400">Active Outlets</span>
                            <span class="font-bold text-emerald-400"><?php echo e($metrics['activeBranches']); ?></span>
                        </div>
                        <div class="flex items-center justify-between border-b border-white/5 pb-2">
                            <span class="text-zinc-400">Categories Configured</span>
                            <span class="font-bold text-indigo-400"><?php echo e($metrics['totalCategories']); ?></span>
                        </div>
                        <div class="flex items-center justify-between">
                            <span class="text-zinc-400">Dishes in Stock</span>
                            <span class="font-bold text-blue-400"><?php echo e($metrics['availableItems']); ?> / <?php echo e($metrics['totalMenuItems']); ?></span>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <!-- Right Side (1/3 width) -->
        <div class="space-y-6">
            <!-- Brand Summary Card -->
            <div class="glass-card p-5 rounded-2xl border border-white/5 space-y-4 relative overflow-hidden">
                <div class="flex items-center justify-between">
                    <h3 class="text-sm font-bold text-white flex items-center gap-2">
                        <i data-lucide="store" class="h-4.5 w-4.5 text-purple-400"></i> Brand Profile
                    </h3>
                    <a href="<?php echo e(route('profile.index')); ?>" class="text-[10px] text-purple-400 hover:text-purple-300 font-bold uppercase tracking-wider flex items-center gap-0.5">
                        Configure <i data-lucide="arrow-up-right" class="h-3 w-3"></i>
                    </a>
                </div>

                <div class="space-y-3 text-xs">
                    <p class="text-[11px] text-zinc-400 leading-relaxed border-b border-white/5 pb-2.5">
                        <?php echo e($restaurant->description ?? 'Authentic Indian Cafe, Snacks & Smart Kitchen Ecosystem'); ?>

                    </p>
                    <div class="grid grid-cols-2 gap-3 pt-1">
                        <div class="space-y-1">
                            <span class="text-[9px] font-bold text-zinc-500 uppercase tracking-wider block">Business Hours</span>
                            <span class="text-zinc-200 font-semibold flex items-center gap-1">
                                <i data-lucide="clock" class="h-3.5 w-3.5 text-zinc-500"></i> <?php echo e($restaurant->opening_time ?? "08:00"); ?> - <?php echo e($restaurant->closing_time ?? "23:00"); ?>

                            </span>
                        </div>
                        <div class="space-y-1">
                            <span class="text-[9px] font-bold text-zinc-500 uppercase tracking-wider block">Localization</span>
                            <span class="text-zinc-200 font-semibold flex items-center gap-1 flex-wrap">
                                <i data-lucide="globe" class="h-3.5 w-3.5 text-zinc-500"></i> <?php echo e($restaurant->currency ?? "INR"); ?> (<?php echo e($restaurant->timezone ?? "Asia/Kolkata"); ?>)
                            </span>
                        </div>
                    </div>

                    <div class="space-y-2 border-t border-white/5 pt-3 text-[11px]">
                        <?php if($restaurant->phone): ?>
                        <div class="flex items-center gap-2 text-zinc-300">
                            <i data-lucide="phone" class="h-3.5 w-3.5 text-purple-500 shrink-0"></i>
                            <span><?php echo e($restaurant->phone); ?></span>
                        </div>
                        <?php endif; ?>
                        <?php if($restaurant->email): ?>
                        <div class="flex items-center gap-2 text-zinc-300">
                            <i data-lucide="mail" class="h-3.5 w-3.5 text-purple-500 shrink-0"></i>
                            <span class="truncate"><?php echo e($restaurant->email); ?></span>
                        </div>
                        <?php endif; ?>
                        <?php if($restaurant->address): ?>
                        <div class="flex items-center gap-2 text-zinc-300">
                            <i data-lucide="map-pin" class="h-3.5 w-3.5 text-purple-500 shrink-0"></i>
                            <span class="truncate"><?php echo e($restaurant->address); ?></span>
                        </div>
                        <?php endif; ?>
                    </div>
                </div>
            </div>

            <!-- Quick Management Shortcuts -->
            <div class="glass-card p-5 rounded-2xl border border-white/5 space-y-4">
                <div>
                    <h3 class="text-sm font-bold text-white">Quick Management</h3>
                    <p class="text-[10px] text-zinc-500">Shortcut actions for restaurant control.</p>
                </div>

                <div class="grid grid-cols-2 gap-2">
                    <a href="<?php echo e(route('branches.index')); ?>" class="flex flex-col items-center gap-1.5 p-3 rounded-xl border border-white/5 bg-white/5 hover:bg-purple-600/10 hover:border-purple-500/20 text-zinc-300 hover:text-white transition-all cursor-pointer">
                        <i data-lucide="map-pin" class="h-4.5 w-4.5 text-purple-400"></i>
                        <span class="text-[10px] font-bold text-center">Add Outlet</span>
                    </a>
                    <a href="<?php echo e(route('categories.index')); ?>" class="flex flex-col items-center gap-1.5 p-3 rounded-xl border border-white/5 bg-white/5 hover:bg-purple-600/10 hover:border-purple-500/20 text-zinc-300 hover:text-white transition-all cursor-pointer">
                        <i data-lucide="tag" class="h-4.5 w-4.5 text-blue-400"></i>
                        <span class="text-[10px] font-bold text-center">Add Category</span>
                    </a>
                    <a href="<?php echo e(route('menu.index')); ?>" class="flex flex-col items-center gap-1.5 p-3 rounded-xl border border-white/5 bg-white/5 hover:bg-purple-600/10 hover:border-purple-500/20 text-zinc-300 hover:text-white transition-all cursor-pointer">
                        <i data-lucide="utensils" class="h-4.5 w-4.5 text-emerald-400"></i>
                        <span class="text-[10px] font-bold text-center">Add Dish</span>
                    </a>
                    <a href="<?php echo e(route('profile.index')); ?>" class="flex flex-col items-center gap-1.5 p-3 rounded-xl border border-white/5 bg-white/5 hover:bg-purple-600/10 hover:border-purple-500/20 text-zinc-300 hover:text-white transition-all cursor-pointer">
                        <i data-lucide="store" class="h-4.5 w-4.5 text-amber-400"></i>
                        <span class="text-[10px] font-bold text-center">Brand Profile</span>
                    </a>
                </div>
            </div>

            <!-- Audit Logs / Recent Activities -->
            <div class="glass-card p-5 rounded-2xl border border-white/5 flex flex-col justify-between min-h-[300px]">
                <div class="space-y-4">
                    <div>
                        <h3 class="text-sm font-bold text-white">Recent Activities</h3>
                        <p class="text-[10px] text-zinc-500">Audit logs of configuration actions.</p>
                    </div>

                    <div class="space-y-3 max-h-[280px] overflow-y-auto pr-1">
                        <?php $__empty_1 = true; $__currentLoopData = $recentLogs; $__env->addLoop($__currentLoopData); foreach($__currentLoopData as $log): $__env->incrementLoopIndices(); $loop = $__env->getLastLoop(); $__empty_1 = false; ?>
                        <div class="flex gap-3 text-left items-start p-2 rounded-xl border border-white/5 bg-zinc-900/40">
                            <div class="h-8 w-8 rounded-lg border border-purple-500/20 bg-purple-500/10 text-purple-400 flex items-center justify-center shrink-0">
                                <i data-lucide="activity" class="h-4 w-4"></i>
                            </div>
                            <div class="flex-grow space-y-0.5 truncate">
                                <div class="text-xs font-bold text-zinc-200 truncate"><?php echo e($log->details || $log->action); ?></div>
                                <div class="flex items-center gap-1.5 text-[9px] text-zinc-500">
                                    <span class="inline-flex px-1.5 py-0.5 rounded text-[8px] font-bold uppercase bg-purple-500/10 text-purple-400 border border-purple-500/20">
                                        Activity
                                    </span>
                                    <span><?php echo e($log->user->name ?? 'Admin'); ?></span>
                                    <span>&bull;</span>
                                    <span><?php echo e($log->created_at ? $log->created_at->format('M d, H:i') : 'Just now'); ?></span>
                                </div>
                            </div>
                        </div>
                        <?php endforeach; $__env->popLoop(); $loop = $__env->getLastLoop(); if ($__empty_1): ?>
                        <div class="p-8 text-center text-xs text-zinc-600 italic">No activity recorded yet. System actions generate live audit logs.</div>
                        <?php endif; ?>
                    </div>
                </div>
            </div>
        </div>
    </div>
</div>
<?php $__env->stopSection(); ?>

<?php $__env->startPush('scripts'); ?>
<script>
    // Time Greeting
    const hr = new Date().getHours();
    const greetingElem = document.getElementById('greetingTime');
    if (greetingElem) {
        if (hr < 12) greetingElem.textContent = "Good Morning, welcome to";
        else if (hr < 17) greetingElem.textContent = "Good Afternoon, welcome to";
        else greetingElem.textContent = "Good Evening, welcome to";
    }

    // Live Clock
    function updateClock() {
        const now = new Date();
        const str = now.toLocaleTimeString();
        const clockElem = document.getElementById('liveClockDisplay');
        if (clockElem) clockElem.textContent = str;
    }
    setInterval(updateClock, 1000);
    updateClock();

    // Category Pie Chart
    const pieCtx = document.getElementById('categoryPieChart').getContext('2d');
    const catData = <?php echo json_encode($categoryData, 15, 512) ?>;
    new Chart(pieCtx, {
        type: 'doughnut',
        data: {
            labels: catData.map(c => c.name),
            datasets: [{
                data: catData.map(c => c.value),
                backgroundColor: ["#a855f7", "#3b82f6", "#10b981", "#f59e0b", "#ec4899", "#6366f1"],
                borderWidth: 0
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    position: 'right',
                    labels: { color: '#a1a1aa', font: { size: 10 } }
                }
            },
            cutout: '70%'
        }
    });
</script>
<?php $__env->stopPush(); ?>

<?php echo $__env->make('layouts.app', \Illuminate\Support\Arr::except(get_defined_vars(), ['__data', '__path']))->render(); ?><?php /**PATH F:\SanDiskSecureAccess Vault\projects\restromind-laravel\resources\views/dashboard/index.blade.php ENDPATH**/ ?>