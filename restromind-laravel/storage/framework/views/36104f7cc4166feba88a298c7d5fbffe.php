<?php $__env->startSection('title', 'Customer Dashboard - RestroMind AI'); ?>

<?php $__env->startSection('content'); ?>
<div class="space-y-6">
    <!-- Welcome Header Banner -->
    <div class="glass-card p-6 rounded-2xl border border-white/5 relative overflow-hidden flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div class="space-y-1 z-10">
            <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-purple-500/10 text-purple-300 border border-purple-500/20 mb-2">
                <i data-lucide="sparkles" class="w-3.5 h-3.5 text-purple-400"></i> Welcome Back
            </span>
            <h1 class="text-2xl font-extrabold text-white tracking-tight">
                Hello, <?php echo e(explode(' ', auth()->user()->name)[0]); ?>! 👋
            </h1>
            <p class="text-xs text-zinc-400">
                Order your favorite dishes from <span class="text-purple-300 font-semibold"><?php echo e($restaurant->name ?? 'RestroMind Cafe'); ?></span> in Indian Rupees (₹).
            </p>
        </div>
        <div class="flex items-center gap-3 z-10">
            <a href="<?php echo e(route('customer.menu')); ?>" class="purple-blue-gradient text-white text-xs font-bold px-5 py-2.5 rounded-xl shadow-lg shadow-purple-500/10 flex items-center gap-2">
                <i data-lucide="utensils" class="w-4 h-4"></i> Explore Full Menu
            </a>
            <a href="<?php echo e(route('customer.cart')); ?>" class="glass-card text-white text-xs font-bold px-4 py-2.5 rounded-xl border border-white/10 flex items-center gap-2 hover:bg-white/5">
                <i data-lucide="shopping-cart" class="w-4 h-4 text-teal-400"></i> View Cart
            </a>
        </div>
    </div>

    <!-- 4 Quick Stats Cards Grid -->
    <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
        <div class="glass-card p-4 rounded-2xl border border-white/5 space-y-2">
            <div class="flex items-center justify-between">
                <span class="text-xs text-zinc-400 font-medium">Recent Orders</span>
                <div class="h-8 w-8 rounded-xl bg-blue-500/10 text-blue-400 flex items-center justify-center">
                    <i data-lucide="package" class="w-4 h-4"></i>
                </div>
            </div>
            <div class="text-2xl font-extrabold text-white"><?php echo e($recentOrders->count()); ?></div>
        </div>

        <div class="glass-card p-4 rounded-2xl border border-white/5 space-y-2">
            <div class="flex items-center justify-between">
                <span class="text-xs text-zinc-400 font-medium">Saved Favorites</span>
                <div class="h-8 w-8 rounded-xl bg-rose-500/10 text-rose-400 flex items-center justify-center">
                    <i data-lucide="heart" class="w-4 h-4"></i>
                </div>
            </div>
            <div class="text-2xl font-extrabold text-white"><?php echo e($favoritesCount); ?></div>
        </div>

        <div class="glass-card p-4 rounded-2xl border border-white/5 space-y-2">
            <div class="flex items-center justify-between">
                <span class="text-xs text-zinc-400 font-medium">Active Offers</span>
                <div class="h-8 w-8 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center">
                    <i data-lucide="gift" class="w-4 h-4"></i>
                </div>
            </div>
            <div class="text-2xl font-extrabold text-white"><?php echo e(count($offers)); ?></div>
        </div>

        <div class="glass-card p-4 rounded-2xl border border-white/5 space-y-2">
            <div class="flex items-center justify-between">
                <span class="text-xs text-zinc-400 font-medium">Notifications</span>
                <div class="h-8 w-8 rounded-xl bg-indigo-500/10 text-indigo-400 flex items-center justify-center">
                    <i data-lucide="bell" class="w-4 h-4"></i>
                </div>
            </div>
            <div class="text-2xl font-extrabold text-white"><?php echo e($unreadNotifications); ?></div>
        </div>
    </div>

    <!-- Active Offers Carousel Banner -->
    <div class="space-y-3">
        <h2 class="text-sm font-bold text-white flex items-center gap-2">
            <i data-lucide="gift" class="w-4 h-4 text-amber-400"></i> Special Cafe Offers & Discounts
        </h2>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <?php $__currentLoopData = $offers; $__env->addLoop($__currentLoopData); foreach($__currentLoopData as $offer): $__env->incrementLoopIndices(); $loop = $__env->getLastLoop(); ?>
            <div class="glass-card p-4 rounded-2xl border border-amber-500/20 bg-gradient-to-r from-amber-500/5 to-purple-500/5 flex items-center justify-between">
                <div class="space-y-1">
                    <span class="text-[9px] font-bold uppercase tracking-wider text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded-md">
                        Use Code: <?php echo e($offer['code']); ?>

                    </span>
                    <h3 class="text-sm font-bold text-white"><?php echo e($offer['title']); ?></h3>
                    <p class="text-[11px] text-zinc-400"><?php echo e($offer['desc']); ?></p>
                </div>
                <div class="text-right shrink-0">
                    <span class="text-lg font-black text-amber-400"><?php echo e($offer['discount']); ?></span>
                </div>
            </div>
            <?php endforeach; $__env->popLoop(); $loop = $__env->getLastLoop(); ?>
        </div>
    </div>

    <!-- Featured Menu Items -->
    <div class="space-y-3">
        <div class="flex items-center justify-between">
            <h2 class="text-sm font-bold text-white flex items-center gap-2">
                <i data-lucide="star" class="w-4 h-4 text-amber-400"></i> Featured Cafe Dishes
            </h2>
            <a href="<?php echo e(route('customer.menu')); ?>" class="text-xs text-purple-400 hover:text-purple-300 font-medium">View All →</a>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            <?php $__currentLoopData = $featuredItems; $__env->addLoop($__currentLoopData); foreach($__currentLoopData as $item): $__env->incrementLoopIndices(); $loop = $__env->getLastLoop(); ?>
            <div class="glass-card rounded-2xl border border-white/5 p-4 space-y-3 flex flex-col justify-between">
                <div class="space-y-2">
                    <div class="h-32 rounded-xl bg-zinc-900 border border-white/5 overflow-hidden relative">
                        <?php if($item->image_url): ?>
                        <img src="<?php echo e($item->image_url); ?>" alt="<?php echo e($item->name); ?>" class="object-cover w-full h-full">
                        <?php else: ?>
                        <div class="w-full h-full flex items-center justify-center text-zinc-600"><i data-lucide="utensils" class="w-8 h-8"></i></div>
                        <?php endif; ?>
                        <span class="absolute top-2 right-2 text-[9px] font-bold uppercase px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                            <?php echo e($item->is_veg ? 'Veg' : 'Non-Veg'); ?>

                        </span>
                    </div>
                    <div>
                        <span class="text-[9px] font-bold text-purple-400 uppercase tracking-wider"><?php echo e($item->category->name ?? 'General'); ?></span>
                        <h3 class="text-xs font-bold text-white leading-tight mt-0.5 line-clamp-1"><?php echo e($item->name); ?></h3>
                        <p class="text-[11px] text-zinc-400 line-clamp-2 mt-1"><?php echo e($item->description); ?></p>
                    </div>
                </div>
                <div class="flex items-center justify-between pt-2 border-t border-white/5">
                    <span class="text-sm font-extrabold text-emerald-400">₹<?php echo e(number_format($item->price, 2)); ?></span>
                    <a href="<?php echo e(route('customer.menu')); ?>" class="purple-blue-gradient text-white text-[10px] font-bold px-3 py-1.5 rounded-lg flex items-center gap-1">
                        + Add Dish
                    </a>
                </div>
            </div>
            <?php endforeach; $__env->popLoop(); $loop = $__env->getLastLoop(); ?>
        </div>
    </div>

    <!-- Recent Orders Track -->
    <div class="space-y-3">
        <h2 class="text-sm font-bold text-white flex items-center gap-2">
            <i data-lucide="package" class="w-4 h-4 text-blue-400"></i> My Recent Orders
        </h2>
        <div class="glass-card rounded-2xl border border-white/5 overflow-hidden">
            <div class="overflow-x-auto">
                <table class="w-full text-left text-xs">
                    <thead class="bg-zinc-900/50 text-zinc-400 uppercase text-[9px] tracking-wider border-b border-white/5">
                        <tr>
                            <th class="p-3.5">Order Number</th>
                            <th class="p-3.5">Date</th>
                            <th class="p-3.5">Items</th>
                            <th class="p-3.5">Total Amount</th>
                            <th class="p-3.5">Payment Method</th>
                            <th class="p-3.5 text-right">Status</th>
                        </tr>
                    </thead>
                    <tbody class="divide-y divide-white/5 text-zinc-300">
                        <?php $__empty_1 = true; $__currentLoopData = $recentOrders; $__env->addLoop($__currentLoopData); foreach($__currentLoopData as $order): $__env->incrementLoopIndices(); $loop = $__env->getLastLoop(); $__empty_1 = false; ?>
                        <tr class="hover:bg-white/[0.02]">
                            <td class="p-3.5 font-bold text-white"><?php echo e($order->order_number); ?></td>
                            <td class="p-3.5 text-zinc-400"><?php echo e($order->created_at->format('M d, H:i')); ?></td>
                            <td class="p-3.5 font-medium"><?php echo e($order->items->count()); ?> items</td>
                            <td class="p-3.5 font-bold text-emerald-400">₹<?php echo e(number_format($order->total_amount, 2)); ?></td>
                            <td class="p-3.5"><span class="px-2 py-0.5 rounded-full text-[9px] font-bold bg-zinc-800 text-zinc-300"><?php echo e($order->payment_method); ?></span></td>
                            <td class="p-3.5 text-right">
                                <span class="px-2.5 py-1 rounded-full text-[9px] font-extrabold uppercase border <?php echo e($order->status === 'COMPLETED' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : ($order->status === 'PREPARING' ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' : 'bg-blue-500/10 text-blue-400 border-blue-500/20')); ?>">
                                    <?php echo e($order->status); ?>

                                </span>
                            </td>
                        </tr>
                        <?php endforeach; $__env->popLoop(); $loop = $__env->getLastLoop(); if ($__empty_1): ?>
                        <tr>
                            <td colspan="6" class="p-8 text-center text-zinc-500 italic">No orders placed yet. Explore our menu to place your first order!</td>
                        </tr>
                        <?php endif; ?>
                    </tbody>
                </table>
            </div>
        </div>
    </div>
</div>
<?php $__env->stopSection(); ?>

<?php echo $__env->make('layouts.customer', \Illuminate\Support\Arr::except(get_defined_vars(), ['__data', '__path']))->render(); ?><?php /**PATH F:\SanDiskSecureAccess Vault\projects\restromind-laravel\resources\views/customer/dashboard.blade.php ENDPATH**/ ?>