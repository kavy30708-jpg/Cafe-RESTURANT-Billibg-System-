<?php $__env->startSection('title', 'Restaurant Profile - RestroMind AI'); ?>

<?php $__env->startSection('content'); ?>
<form method="POST" action="<?php echo e(route('profile.update')); ?>" class="space-y-6">
    <?php echo csrf_field(); ?>
    <?php echo method_field('PUT'); ?>

    <!-- Title Block -->
    <div class="flex items-center justify-between">
        <div>
            <h1 class="text-2xl font-bold flex items-center gap-2">
                <i data-lucide="store" class="h-6 w-6 text-purple-400"></i> Restaurant Profile
            </h1>
            <p class="text-sm text-zinc-400">Configure brand credentials, operation schedules, and formats.</p>
        </div>
        <button type="submit" class="purple-blue-gradient hover:opacity-95 text-white font-semibold flex items-center gap-2 px-5 py-2.5 rounded-xl shadow-lg shadow-purple-500/10 text-xs">
            <i data-lucide="save" class="h-4 w-4"></i> Save Configuration
        </button>
    </div>

    <?php if(session('success')): ?>
    <div class="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs px-4 py-3 rounded-xl flex items-center gap-2">
        <i data-lucide="check-circle" class="w-4 h-4 shrink-0"></i> <?php echo e(session('success')); ?>

    </div>
    <?php endif; ?>

    <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <!-- Left Side: Brand Panel -->
        <div class="space-y-6 lg:col-span-1">
            <div class="glass-card p-6 rounded-2xl border border-white/5 flex flex-col items-center text-center relative overflow-hidden">
                <h3 class="text-sm font-bold text-white mb-4 flex items-center gap-2">
                    <i data-lucide="sparkles" class="h-4.5 w-4.5 text-purple-400"></i> Brand Identity
                </h3>

                <!-- Logo Box -->
                <div class="relative h-28 w-28 rounded-2xl bg-zinc-950 border border-white/5 flex items-center justify-center overflow-hidden mb-4 shadow-2xl">
                    <?php if($restaurant->logo_url): ?>
                    <img src="<?php echo e($restaurant->logo_url); ?>" alt="Logo" class="object-cover h-full w-full">
                    <?php else: ?>
                    <i data-lucide="store" class="h-10 w-10 text-zinc-700"></i>
                    <?php endif; ?>
                </div>

                <div class="w-full space-y-2">
                    <label class="block text-left text-[11px] text-zinc-400 font-semibold">Logo Image URL</label>
                    <input type="url" name="logo_url" value="<?php echo e(old('logo_url', $restaurant->logo_url)); ?>" placeholder="https://..." class="w-full bg-zinc-900 border border-white/10 rounded-lg px-3 py-2 text-xs text-white placeholder-zinc-600 focus:outline-none focus:border-purple-500">
                </div>
                <p class="text-[9px] text-zinc-500 mt-2 font-medium">Dimensions: Square (1:1), PNG/JPG formats</p>
            </div>
        </div>

        <!-- Right Side: Inputs Column -->
        <div class="space-y-6 lg:col-span-2">
            <div class="glass-card p-6 rounded-2xl border border-white/5 space-y-6 relative overflow-hidden">
                <h3 class="text-sm font-bold text-white border-b border-white/5 pb-3">Corporate Credentials</h3>

                <div class="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                    <div class="space-y-1.5">
                        <label class="text-zinc-300 font-semibold flex items-center gap-1.5">
                            <i data-lucide="store" class="h-4 w-4 text-purple-400"></i> Restaurant Name
                        </label>
                        <input type="text" name="name" value="<?php echo e(old('name', $restaurant->name)); ?>" required class="w-full bg-zinc-900 border border-white/10 text-white rounded-lg h-10 px-3 focus:outline-none focus:border-purple-500">
                    </div>

                    <div class="space-y-1.5">
                        <label class="text-zinc-300 font-semibold flex items-center gap-1.5">
                            <i data-lucide="user" class="h-4 w-4 text-purple-400"></i> Executive Owner
                        </label>
                        <input type="text" name="owner_name" value="<?php echo e(old('owner_name', $restaurant->owner_name ?? auth()->user()->name)); ?>" class="w-full bg-zinc-900 border border-white/10 text-white rounded-lg h-10 px-3 focus:outline-none focus:border-purple-500">
                    </div>
                </div>

                <div class="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                    <div class="space-y-1.5">
                        <label class="text-zinc-300 font-semibold flex items-center gap-1.5">
                            <i data-lucide="phone" class="h-4 w-4 text-blue-400"></i> Phone Contact
                        </label>
                        <input type="text" name="phone" value="<?php echo e(old('phone', $restaurant->phone)); ?>" placeholder="+91 98765 43210" class="w-full bg-zinc-900 border border-white/10 text-white rounded-lg h-10 px-3 focus:outline-none focus:border-purple-500">
                    </div>

                    <div class="space-y-1.5">
                        <label class="text-zinc-300 font-semibold flex items-center gap-1.5">
                            <i data-lucide="mail" class="h-4 w-4 text-blue-400"></i> Corporate Email
                        </label>
                        <input type="email" name="email" value="<?php echo e(old('email', $restaurant->email)); ?>" required class="w-full bg-zinc-900 border border-white/10 text-white rounded-lg h-10 px-3 focus:outline-none focus:border-purple-500">
                    </div>
                </div>

                <div class="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                    <div class="space-y-1.5">
                        <label class="text-zinc-300 font-semibold flex items-center gap-1.5">
                            <i data-lucide="file-text" class="h-4 w-4 text-blue-400"></i> GSTIN / Tax Code
                        </label>
                        <input type="text" name="gst_number" value="<?php echo e(old('gst_number', $restaurant->gst_number)); ?>" placeholder="24AAAAA0000A1Z5" class="w-full bg-zinc-900 border border-white/10 text-white rounded-lg h-10 px-3 font-mono focus:outline-none focus:border-purple-500">
                    </div>

                    <div class="space-y-1.5">
                        <label class="text-zinc-300 font-semibold flex items-center gap-1.5">
                            <i data-lucide="map-pin" class="h-4 w-4 text-blue-400"></i> Address Location
                        </label>
                        <input type="text" name="address" value="<?php echo e(old('address', $restaurant->address)); ?>" placeholder="Bodakdev, Ahmedabad" class="w-full bg-zinc-900 border border-white/10 text-white rounded-lg h-10 px-3 focus:outline-none focus:border-purple-500">
                    </div>
                </div>

                <h3 class="text-sm font-bold text-white border-b border-white/5 pt-4 pb-3">Operational Localization</h3>

                <div class="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                    <div class="space-y-1.5">
                        <label class="text-zinc-300 font-semibold flex items-center gap-1.5">
                            <i data-lucide="clock" class="h-4 w-4 text-purple-400"></i> Opening Hours
                        </label>
                        <input type="text" name="opening_time" value="<?php echo e(old('opening_time', $restaurant->opening_time ?? '08:00')); ?>" class="w-full bg-zinc-900 border border-white/10 text-white rounded-lg h-10 px-3 font-mono focus:outline-none focus:border-purple-500">
                    </div>

                    <div class="space-y-1.5">
                        <label class="text-zinc-300 font-semibold flex items-center gap-1.5">
                            <i data-lucide="clock" class="h-4 w-4 text-purple-400"></i> Closing Hours
                        </label>
                        <input type="text" name="closing_time" value="<?php echo e(old('closing_time', $restaurant->closing_time ?? '23:00')); ?>" class="w-full bg-zinc-900 border border-white/10 text-white rounded-lg h-10 px-3 font-mono focus:outline-none focus:border-purple-500">
                    </div>
                </div>

                <div class="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                    <div class="space-y-1.5">
                        <label class="text-zinc-300 font-semibold flex items-center gap-1.5">
                            <i data-lucide="indian-rupee" class="h-4 w-4 text-purple-400"></i> Base Currency
                        </label>
                        <select name="currency" class="w-full bg-zinc-900 border border-white/10 text-white rounded-lg h-10 px-3 focus:outline-none focus:border-purple-500">
                            <option value="INR" selected>INR (₹) - Indian Rupee</option>
                            <option value="USD">USD ($) - US Dollar</option>
                            <option value="EUR">EUR (€) - Euro</option>
                        </select>
                    </div>

                    <div class="space-y-1.5">
                        <label class="text-zinc-300 font-semibold flex items-center gap-1.5">
                            <i data-lucide="globe" class="h-4 w-4 text-purple-400"></i> Zone Timezone
                        </label>
                        <select name="timezone" class="w-full bg-zinc-900 border border-white/10 text-white rounded-lg h-10 px-3 focus:outline-none focus:border-purple-500">
                            <option value="Asia/Kolkata" selected>Asia/Kolkata (IST)</option>
                            <option value="UTC">UTC (Coordinated Universal Time)</option>
                        </select>
                    </div>
                </div>
            </div>
        </div>
    </div>
</form>
<?php $__env->stopSection(); ?>

<?php echo $__env->make('layouts.app', \Illuminate\Support\Arr::except(get_defined_vars(), ['__data', '__path']))->render(); ?><?php /**PATH F:\SanDiskSecureAccess Vault\projects\restromind-laravel\resources\views/profile/index.blade.php ENDPATH**/ ?>