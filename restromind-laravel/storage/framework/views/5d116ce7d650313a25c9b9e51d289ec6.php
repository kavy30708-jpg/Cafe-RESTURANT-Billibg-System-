<?php $__env->startSection('title', 'Customer QR System - RestroMind AI'); ?>

<?php $__env->startSection('content'); ?>
<div class="space-y-6">
    <!-- Header -->
    <div class="glass-card p-6 rounded-2xl border border-white/5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
            <div class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-purple-500/10 text-purple-300 border border-purple-500/20 mb-2">
                <i data-lucide="qr-code" class="w-3.5 h-3.5 text-purple-400"></i> Customer Table QR Generator
            </div>
            <h1 class="text-2xl font-extrabold text-white tracking-tight">Dedicated Customer QR Portal</h1>
            <p class="text-sm text-zinc-400">Generate, print, and download table-bound QR codes for instant customer ordering.</p>
        </div>
    </div>

    <!-- QR System Layout Grid -->
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <!-- Left Controls & Table Selector (5 cols) -->
        <div class="lg:col-span-5 glass-card p-6 rounded-2xl border border-white/5 space-y-5">
            <h3 class="font-bold text-sm text-white flex items-center gap-2 border-b border-white/5 pb-3">
                <i data-lucide="sliders" class="w-4 h-4 text-purple-400"></i> Configure Table QR
            </h3>

            <form method="GET" action="<?php echo e(route('customer.qr.index')); ?>" class="space-y-4 text-xs">
                <div>
                    <label class="block text-zinc-300 font-semibold mb-1">Select Outlet / Branch</label>
                    <select name="branch_id" onchange="this.form.submit()" class="w-full bg-zinc-900 border border-white/10 rounded-xl px-3.5 py-2.5 text-white font-semibold focus:outline-none focus:border-purple-500">
                        <?php $__currentLoopData = $branches; $__env->addLoop($__currentLoopData); foreach($__currentLoopData as $b): $__env->incrementLoopIndices(); $loop = $__env->getLastLoop(); ?>
                        <option value="<?php echo e($b->id); ?>" <?php echo e($selectedBranchId == $b->id ? 'selected' : ''); ?>><?php echo e($b->name); ?> (<?php echo e($b->city); ?>)</option>
                        <?php endforeach; $__env->popLoop(); $loop = $__env->getLastLoop(); ?>
                    </select>
                </div>

                <div>
                    <label class="block text-zinc-300 font-semibold mb-1">Select Dining Table</label>
                    <select name="table_id" onchange="this.form.submit()" class="w-full bg-zinc-900 border border-white/10 rounded-xl px-3.5 py-2.5 text-white font-semibold focus:outline-none focus:border-purple-500">
                        <?php $__currentLoopData = $tables; $__env->addLoop($__currentLoopData); foreach($__currentLoopData as $t): $__env->incrementLoopIndices(); $loop = $__env->getLastLoop(); ?>
                        <option value="<?php echo e($t->id); ?>" <?php echo e($selectedTableId == $t->id ? 'selected' : ''); ?>><?php echo e($t->table_number); ?> — <?php echo e($t->name ?? 'Table'); ?> (Capacity: <?php echo e($t->capacity); ?>)</option>
                        <?php endforeach; $__env->popLoop(); $loop = $__env->getLastLoop(); ?>
                    </select>
                </div>

                <div class="pt-2">
                    <button type="submit" class="w-full purple-blue-gradient text-white text-xs font-bold py-2.5 rounded-xl shadow-lg shadow-purple-500/10 flex items-center justify-center gap-2">
                        <i data-lucide="refresh-cw" class="w-4 h-4"></i> Regenerate Customer QR
                    </button>
                </div>
            </form>

            <div class="border-t border-white/5 pt-4 space-y-2 text-xs">
                <span class="text-zinc-400 font-semibold block">Generated Secure Tokenized URL:</span>
                <div class="p-3 bg-zinc-950 border border-white/10 rounded-xl text-[10px] text-purple-300 font-mono break-all selection:bg-purple-500 selection:text-white">
                    <?php echo e($customerQrUrl); ?>

                </div>
            </div>
        </div>

        <!-- Right QR Code Display & Printing Stand (7 cols) -->
        <div class="lg:col-span-7 glass-card p-6 rounded-2xl border border-white/5 flex flex-col items-center justify-between text-center space-y-6">
            <!-- Stand Display Preview -->
            <div id="printArea" class="bg-zinc-950 p-8 rounded-3xl border-2 border-purple-500/30 max-w-sm w-full space-y-4 shadow-2xl relative overflow-hidden">
                <div class="absolute -top-12 -right-12 w-32 h-32 bg-purple-500/20 rounded-full blur-2xl pointer-events-none"></div>

                <div class="space-y-1">
                    <div class="h-10 w-10 rounded-xl purple-blue-gradient flex items-center justify-center mx-auto shadow-md">
                        <i data-lucide="utensils" class="w-5 h-5 text-white"></i>
                    </div>
                    <h2 class="text-base font-extrabold text-white tracking-tight"><?php echo e($restaurant->name ?? 'RestroMind Cafe'); ?></h2>
                    <p class="text-[10px] text-purple-400 font-bold tracking-widest uppercase">Scan • Order • Enjoy</p>
                </div>

                <div class="bg-black p-4 rounded-2xl border border-white/10 inline-block shadow-xl">
                    <img src="<?php echo e($qrImageUrl); ?>" alt="Customer Order QR Code" class="w-52 h-52 object-contain mx-auto rounded-lg">
                </div>

                <div class="bg-purple-500/10 border border-purple-500/20 rounded-xl py-2 px-4 inline-block">
                    <span class="text-xs font-extrabold text-purple-300">
                        📍 Table: <?php echo e($tables->where('id', $selectedTableId)->first()->table_number ?? 'Table 1'); ?>

                    </span>
                </div>

                <p class="text-[10px] text-zinc-500 leading-tight">
                    Scan with camera to view live menu, select items in ₹ INR, and order directly to kitchen.
                </p>
            </div>

            <!-- Print & Download Action Buttons -->
            <div class="flex flex-wrap items-center justify-center gap-3 w-full pt-4 border-t border-white/5">
                <button onclick="window.print()" class="purple-blue-gradient text-white text-xs font-bold px-5 py-2.5 rounded-xl shadow-lg flex items-center gap-2">
                    <i data-lucide="printer" class="w-4 h-4"></i> Print Table Stand
                </button>
                <a href="<?php echo e($qrImageUrl); ?>" download="Customer_QR_Table_<?php echo e($selectedTableId); ?>.png" target="_blank" class="glass-card border border-white/10 text-white text-xs font-bold px-5 py-2.5 rounded-xl hover:bg-white/5 flex items-center gap-2">
                    <i data-lucide="download" class="w-4 h-4 text-emerald-400"></i> Download PNG
                </a>
            </div>
        </div>
    </div>
</div>
<?php $__env->stopSection(); ?>

<?php echo $__env->make('layouts.app', \Illuminate\Support\Arr::except(get_defined_vars(), ['__data', '__path']))->render(); ?><?php /**PATH F:\SanDiskSecureAccess Vault\projects\restromind-laravel\resources\views/dashboard/customer_qr.blade.php ENDPATH**/ ?>