<!DOCTYPE html>
<html lang="en" class="dark">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="csrf-token" content="<?php echo e(csrf_token()); ?>">
    <title><?php echo $__env->yieldContent('title', 'RestroMind AI - Next-Gen Restaurant Operations SaaS'); ?></title>

    <!-- Tailwind CSS CDN -->
    <script src="https://cdn.tailwindcss.com"></script>
    <script>
        tailwind.config = {
            darkMode: 'class',
            theme: {
                extend: {
                    colors: {
                        zinc: {
                            950: '#09090b',
                            900: '#18181b',
                            800: '#27272a',
                        }
                    }
                }
            }
        }
    </script>

    <!-- Chart.js & Alpine.js -->
    <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
    <script defer src="https://cdn.jsdelivr.net/npm/alpinejs@3.x.x/dist/cdn.min.js"></script>
    <!-- Lucide Icons -->
    <script src="https://unpkg.com/lucide@latest"></script>

    <style>
        .purple-blue-gradient {
            background: linear-gradient(135deg, #8b5cf6 0%, #3b82f6 100%);
        }
        .purple-blue-text {
            background: linear-gradient(135deg, #8b5cf6 0%, #3b82f6 100%);
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
        }
        .glass-card {
            background: rgba(24, 24, 27, 0.7);
            backdrop-filter: blur(12px);
        }
    </style>
</head>
<body class="bg-zinc-950 text-white font-sans antialiased min-h-screen">
    <div x-data="{ mobileMenuOpen: false }" class="min-h-screen bg-zinc-950 text-white flex flex-col md:flex-row">
        <!-- Mobile Top Header Bar -->
        <header class="md:hidden flex items-center justify-between px-6 py-4 bg-zinc-950/80 border-b border-white/5 backdrop-blur-lg sticky top-0 z-40">
            <div class="flex items-center gap-2">
                <?php if(isset($restaurant->logo_url) && $restaurant->logo_url): ?>
                <img src="<?php echo e($restaurant->logo_url); ?>" alt="Logo" class="h-8 w-8 rounded-lg object-cover border border-white/10">
                <?php else: ?>
                <div class="h-8 w-8 rounded-lg purple-blue-gradient flex items-center justify-center">
                    <i data-lucide="utensils" class="h-4.5 w-4.5 text-white"></i>
                </div>
                <?php endif; ?>
                <div class="flex flex-col">
                    <span class="font-bold text-xs tracking-tight text-white leading-none"><?php echo e($restaurant->name ?? 'RestroMind Bistro'); ?></span>
                    <span class="text-[9px] text-zinc-500 font-medium">RestroMind AI</span>
                </div>
            </div>
            <button type="button" @click="mobileMenuOpen = !mobileMenuOpen" class="p-1.5 rounded-lg border border-white/10 hover:bg-white/5 text-zinc-400 hover:text-white">
                <i data-lucide="menu" class="w-5 h-5"></i>
            </button>
        </header>

        <!-- Mobile Drawer Backdrop -->
        <div x-show="mobileMenuOpen" x-transition.opacity @click="mobileMenuOpen = false" class="md:hidden fixed inset-0 bg-black/80 backdrop-blur-sm z-40"></div>

        <!-- Mobile Drawer Sidebar -->
        <div x-show="mobileMenuOpen" x-transition:enter="transition transform ease-out duration-200" x-transition:enter-start="-translate-x-full" x-transition:enter-end="translate-x-0" x-transition:leave="transition transform ease-in duration-150" x-transition:leave-start="translate-x-0" x-transition:leave-end="-translate-x-full" class="md:hidden fixed top-0 bottom-0 left-0 w-72 bg-zinc-950 border-r border-white/5 p-6 z-50 flex flex-col justify-between">
            <div class="space-y-6">
                <div class="flex items-center gap-2.5 border-b border-white/5 pb-4">
                    <?php if(isset($restaurant->logo_url) && $restaurant->logo_url): ?>
                    <img src="<?php echo e($restaurant->logo_url); ?>" alt="Logo" class="h-9 w-9 rounded-lg object-cover border border-white/10">
                    <?php else: ?>
                    <div class="h-9 w-9 rounded-lg purple-blue-gradient flex items-center justify-center">
                        <i data-lucide="utensils" class="h-5 w-5 text-white"></i>
                    </div>
                    <?php endif; ?>
                    <div>
                        <h2 class="font-bold text-sm text-white leading-tight"><?php echo e($restaurant->name ?? 'RestroMind Bistro'); ?></h2>
                        <span class="text-[10px] text-purple-400 font-bold tracking-wide uppercase">Workspace</span>
                    </div>
                </div>

                <nav class="flex flex-col gap-1.5 text-xs font-semibold">
                    <a href="<?php echo e(route('dashboard')); ?>" class="flex items-center gap-3 px-4 py-3 rounded-xl transition-all <?php echo e(request()->routeIs('dashboard') ? 'text-white bg-purple-500/10 border border-purple-500/20 shadow-md' : 'text-zinc-400 hover:text-white hover:bg-white/5 border border-transparent'); ?>">
                        <i data-lucide="layout-dashboard" class="h-4.5 w-4.5 text-purple-400"></i> Dashboard
                    </a>
                    <a href="<?php echo e(route('search.index')); ?>" class="flex items-center gap-3 px-4 py-3 rounded-xl transition-all <?php echo e(request()->routeIs('search.*') ? 'text-white bg-purple-500/10 border border-purple-500/20 shadow-md' : 'text-zinc-400 hover:text-white hover:bg-white/5 border border-transparent'); ?>">
                        <i data-lucide="search" class="h-4.5 w-4.5 text-cyan-400"></i> Global Finder
                    </a>
                    <a href="<?php echo e(route('profile.index')); ?>" class="flex items-center gap-3 px-4 py-3 rounded-xl transition-all <?php echo e(request()->routeIs('profile.*') ? 'text-white bg-purple-500/10 border border-purple-500/20 shadow-md' : 'text-zinc-400 hover:text-white hover:bg-white/5 border border-transparent'); ?>">
                        <i data-lucide="store" class="h-4.5 w-4.5 text-blue-400"></i> Restaurant Profile
                    </a>
                    <a href="<?php echo e(route('branches.index')); ?>" class="flex items-center gap-3 px-4 py-3 rounded-xl transition-all <?php echo e(request()->routeIs('branches.*') ? 'text-white bg-purple-500/10 border border-purple-500/20 shadow-md' : 'text-zinc-400 hover:text-white hover:bg-white/5 border border-transparent'); ?>">
                        <i data-lucide="map-pin" class="h-4.5 w-4.5 text-purple-400"></i> Branch Management
                    </a>
                    <a href="<?php echo e(route('categories.index')); ?>" class="flex items-center gap-3 px-4 py-3 rounded-xl transition-all <?php echo e(request()->routeIs('categories.*') ? 'text-white bg-purple-500/10 border border-purple-500/20 shadow-md' : 'text-zinc-400 hover:text-white hover:bg-white/5 border border-transparent'); ?>">
                        <i data-lucide="tag" class="h-4.5 w-4.5 text-indigo-400"></i> Menu Categories
                    </a>
                    <a href="<?php echo e(route('menu.index')); ?>" class="flex items-center gap-3 px-4 py-3 rounded-xl transition-all <?php echo e(request()->routeIs('menu.*') ? 'text-white bg-purple-500/10 border border-purple-500/20 shadow-md' : 'text-zinc-400 hover:text-white hover:bg-white/5 border border-transparent'); ?>">
                        <i data-lucide="utensils" class="h-4.5 w-4.5 text-emerald-400"></i> Menu Items
                    </a>
                    <a href="<?php echo e(route('billing.index')); ?>" class="flex items-center gap-3 px-4 py-3 rounded-xl transition-all <?php echo e(request()->routeIs('billing.*') ? 'text-white bg-purple-500/10 border border-purple-500/20 shadow-md' : 'text-zinc-400 hover:text-white hover:bg-white/5 border border-transparent'); ?>">
                        <i data-lucide="receipt" class="h-4.5 w-4.5 text-teal-400"></i> POS Billing Terminal
                    </a>
                    <a href="<?php echo e(route('ai.assistant')); ?>" class="flex items-center gap-3 px-4 py-3 rounded-xl transition-all <?php echo e(request()->routeIs('ai.*') ? 'text-white bg-purple-500/10 border border-purple-500/20 shadow-md' : 'text-zinc-400 hover:text-white hover:bg-white/5 border border-transparent'); ?>">
                        <i data-lucide="sparkles" class="h-4.5 w-4.5 text-amber-400"></i> AI Intelligence Suite
                    </a>
                </nav>
            </div>

            <div class="border-t border-white/5 pt-4 space-y-4">
                <div class="flex items-center gap-2.5 px-3 py-1">
                    <div class="h-8 w-8 rounded-full bg-zinc-800 flex items-center justify-center border border-white/10">
                        <i data-lucide="user" class="h-4 w-4 text-zinc-400"></i>
                    </div>
                    <div class="flex flex-col truncate">
                        <span class="text-xs font-semibold text-white truncate"><?php echo e(auth()->user()->name ?? 'Alexander Wright'); ?></span>
                        <span class="text-[9px] text-zinc-500 truncate"><?php echo e(auth()->user()->email ?? 'owner@restromind.cafe'); ?></span>
                    </div>
                </div>
                <form method="POST" action="<?php echo e(route('logout')); ?>">
                    <?php echo csrf_field(); ?>
                    <button type="submit" class="w-full text-zinc-400 hover:text-red-400 flex items-center gap-2 px-3 py-2 hover:bg-red-500/10 rounded-xl text-xs font-semibold transition-colors">
                        <i data-lucide="log-out" class="h-4.5 w-4.5"></i> Sign Out
                    </button>
                </form>
            </div>
        </div>

        <!-- Desktop Left Sidebar -->
        <aside class="hidden md:flex flex-col justify-between w-64 bg-zinc-950 border-r border-white/5 p-6 fixed h-screen overflow-y-auto z-30">
            <div class="space-y-6">
                <!-- Logo and Brand Header -->
                <div class="flex items-center gap-3 pb-5 border-b border-white/5">
                    <?php if(isset($restaurant->logo_url) && $restaurant->logo_url): ?>
                    <img src="<?php echo e($restaurant->logo_url); ?>" alt="Logo" class="h-9 w-9 rounded-xl object-cover border border-white/10 shadow-lg shadow-purple-500/5">
                    <?php else: ?>
                    <div class="h-9 w-9 rounded-xl purple-blue-gradient flex items-center justify-center shadow-lg shadow-purple-500/10">
                        <i data-lucide="utensils" class="h-5 w-5 text-white"></i>
                    </div>
                    <?php endif; ?>
                    <div class="flex flex-col truncate">
                        <h1 class="text-sm font-bold tracking-tight text-white leading-tight truncate">
                            <?php echo e($restaurant->name ?? 'RestroMind Bistro'); ?>

                        </h1>
                        <p class="text-[9px] text-zinc-500 font-semibold tracking-wide uppercase mt-0.5">RestroMind AI</p>
                    </div>
                </div>

                <!-- Nav Links -->
                <nav class="flex flex-col gap-1.5 text-xs font-semibold">
                    <a href="<?php echo e(route('dashboard')); ?>" class="relative flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 <?php echo e(request()->routeIs('dashboard') ? 'text-white bg-purple-500/10 border border-purple-500/20 shadow-md' : 'text-zinc-400 hover:text-white hover:bg-white/5 border border-transparent'); ?>">
                        <?php if(request()->routeIs('dashboard')): ?>
                        <div class="absolute left-0 w-1 h-6 bg-purple-500 rounded-r-md"></div>
                        <?php endif; ?>
                        <i data-lucide="layout-dashboard" class="h-4.5 w-4.5 text-purple-400"></i>
                        <span class="flex-grow">Dashboard</span>
                        <i data-lucide="chevron-right" class="h-4 w-4 opacity-50 text-purple-400"></i>
                    </a>

                    <a href="<?php echo e(route('search.index')); ?>" class="relative flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 <?php echo e(request()->routeIs('search.*') ? 'text-white bg-purple-500/10 border border-purple-500/20 shadow-md' : 'text-zinc-400 hover:text-white hover:bg-white/5 border border-transparent'); ?>">
                        <?php if(request()->routeIs('search.*')): ?>
                        <div class="absolute left-0 w-1 h-6 bg-purple-500 rounded-r-md"></div>
                        <?php endif; ?>
                        <i data-lucide="search" class="h-4.5 w-4.5 text-cyan-400"></i>
                        <span class="flex-grow">Global Finder</span>
                        <i data-lucide="chevron-right" class="h-4 w-4 opacity-50 text-cyan-400"></i>
                    </a>

                    <a href="<?php echo e(route('profile.index')); ?>" class="relative flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 <?php echo e(request()->routeIs('profile.*') ? 'text-white bg-purple-500/10 border border-purple-500/20 shadow-md' : 'text-zinc-400 hover:text-white hover:bg-white/5 border border-transparent'); ?>">
                        <?php if(request()->routeIs('profile.*')): ?>
                        <div class="absolute left-0 w-1 h-6 bg-purple-500 rounded-r-md"></div>
                        <?php endif; ?>
                        <i data-lucide="store" class="h-4.5 w-4.5 text-blue-400"></i>
                        <span class="flex-grow">Restaurant Profile</span>
                        <i data-lucide="chevron-right" class="h-4 w-4 opacity-50 text-blue-400"></i>
                    </a>

                    <a href="<?php echo e(route('branches.index')); ?>" class="relative flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 <?php echo e(request()->routeIs('branches.*') ? 'text-white bg-purple-500/10 border border-purple-500/20 shadow-md' : 'text-zinc-400 hover:text-white hover:bg-white/5 border border-transparent'); ?>">
                        <?php if(request()->routeIs('branches.*')): ?>
                        <div class="absolute left-0 w-1 h-6 bg-purple-500 rounded-r-md"></div>
                        <?php endif; ?>
                        <i data-lucide="map-pin" class="h-4.5 w-4.5 text-purple-400"></i>
                        <span class="flex-grow">Branch Management</span>
                        <i data-lucide="chevron-right" class="h-4 w-4 opacity-50 text-purple-400"></i>
                    </a>

                    <a href="<?php echo e(route('categories.index')); ?>" class="relative flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 <?php echo e(request()->routeIs('categories.*') ? 'text-white bg-purple-500/10 border border-purple-500/20 shadow-md' : 'text-zinc-400 hover:text-white hover:bg-white/5 border border-transparent'); ?>">
                        <?php if(request()->routeIs('categories.*')): ?>
                        <div class="absolute left-0 w-1 h-6 bg-purple-500 rounded-r-md"></div>
                        <?php endif; ?>
                        <i data-lucide="tag" class="h-4.5 w-4.5 text-indigo-400"></i>
                        <span class="flex-grow">Menu Categories</span>
                        <i data-lucide="chevron-right" class="h-4 w-4 opacity-50 text-indigo-400"></i>
                    </a>

                    <a href="<?php echo e(route('menu.index')); ?>" class="relative flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 <?php echo e(request()->routeIs('menu.*') ? 'text-white bg-purple-500/10 border border-purple-500/20 shadow-md' : 'text-zinc-400 hover:text-white hover:bg-white/5 border border-transparent'); ?>">
                        <?php if(request()->routeIs('menu.*')): ?>
                        <div class="absolute left-0 w-1 h-6 bg-purple-500 rounded-r-md"></div>
                        <?php endif; ?>
                        <i data-lucide="utensils" class="h-4.5 w-4.5 text-emerald-400"></i>
                        <span class="flex-grow">Menu Items</span>
                        <i data-lucide="chevron-right" class="h-4 w-4 opacity-50 text-emerald-400"></i>
                    </a>

                    <a href="<?php echo e(route('customer.qr.index')); ?>" class="relative flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 <?php echo e(request()->routeIs('customer.qr.*') ? 'text-white bg-purple-500/10 border border-purple-500/20 shadow-md' : 'text-zinc-400 hover:text-white hover:bg-white/5 border border-transparent'); ?>">
                        <?php if(request()->routeIs('customer.qr.*')): ?>
                        <div class="absolute left-0 w-1 h-6 bg-purple-500 rounded-r-md"></div>
                        <?php endif; ?>
                        <i data-lucide="qr-code" class="h-4.5 w-4.5 text-purple-400"></i>
                        <span class="flex-grow">Customer Table QR</span>
                        <i data-lucide="chevron-right" class="h-4 w-4 opacity-50 text-purple-400"></i>
                    </a>

                    <!-- Integrated Module 2 Links -->
                    <a href="<?php echo e(route('billing.index')); ?>" class="relative flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 <?php echo e(request()->routeIs('billing.*') ? 'text-white bg-purple-500/10 border border-purple-500/20 shadow-md' : 'text-zinc-400 hover:text-white hover:bg-white/5 border border-transparent'); ?>">
                        <?php if(request()->routeIs('billing.*')): ?>
                        <div class="absolute left-0 w-1 h-6 bg-purple-500 rounded-r-md"></div>
                        <?php endif; ?>
                        <i data-lucide="receipt" class="h-4.5 w-4.5 text-teal-400"></i>
                        <span class="flex-grow">POS Billing Terminal</span>
                        <i data-lucide="chevron-right" class="h-4 w-4 opacity-50 text-teal-400"></i>
                    </a>

                    <a href="<?php echo e(route('ai.assistant')); ?>" class="relative flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 <?php echo e(request()->routeIs('ai.*') ? 'text-white bg-purple-500/10 border border-purple-500/20 shadow-md' : 'text-zinc-400 hover:text-white hover:bg-white/5 border border-transparent'); ?>">
                        <?php if(request()->routeIs('ai.*')): ?>
                        <div class="absolute left-0 w-1 h-6 bg-purple-500 rounded-r-md"></div>
                        <?php endif; ?>
                        <i data-lucide="sparkles" class="h-4.5 w-4.5 text-amber-400"></i>
                        <span class="flex-grow">AI Intelligence Suite</span>
                        <i data-lucide="chevron-right" class="h-4 w-4 opacity-50 text-amber-400"></i>
                    </a>
                </nav>
            </div>

            <!-- Footer User Profile & Sign Out -->
            <div class="border-t border-white/5 pt-4 space-y-4">
                <div class="flex items-center gap-2.5 px-3 py-1">
                    <div class="h-8 w-8 rounded-full bg-zinc-900 border border-white/10 flex items-center justify-center shrink-0">
                        <i data-lucide="user" class="h-4.5 w-4.5 text-zinc-400"></i>
                    </div>
                    <div class="flex flex-col truncate">
                        <span class="text-xs font-semibold text-zinc-200 truncate"><?php echo e(auth()->user()->name ?? 'Alexander Wright'); ?></span>
                        <span class="text-[9px] text-zinc-500 truncate"><?php echo e(auth()->user()->email ?? 'owner@restromind.cafe'); ?></span>
                    </div>
                </div>

                <form method="POST" action="<?php echo e(route('logout')); ?>">
                    <?php echo csrf_field(); ?>
                    <button type="submit" class="w-full text-zinc-400 hover:text-red-400 flex items-center gap-2 px-3 py-2 hover:bg-red-500/10 rounded-xl text-xs font-semibold transition-colors">
                        <i data-lucide="log-out" class="h-4.5 w-4.5"></i> Sign Out
                    </button>
                </form>
            </div>
        </aside>

        <!-- Main Content Wrapper -->
        <main class="flex-grow md:pl-64 p-6 md:p-8 overflow-y-auto w-full min-h-screen">
            <div class="max-w-6xl mx-auto h-full space-y-6">
                <?php echo $__env->yieldContent('content'); ?>
            </div>
        </main>
    </div>

    <script>
        lucide.createIcons();
    </script>
    <?php echo $__env->yieldPushContent('scripts'); ?>
</body>
</html>
<?php /**PATH F:\SanDiskSecureAccess Vault\projects\restromind-laravel\resources\views/layouts/app.blade.php ENDPATH**/ ?>