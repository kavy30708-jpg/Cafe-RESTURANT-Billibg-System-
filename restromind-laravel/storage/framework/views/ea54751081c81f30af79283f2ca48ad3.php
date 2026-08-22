<!DOCTYPE html>
<html lang="en" class="dark">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="csrf-token" content="<?php echo e(csrf_token()); ?>">
    <title><?php echo $__env->yieldContent('title', 'RestroMind AI - Customer Portal'); ?></title>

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

    <!-- Alpine.js & Lucide Icons -->
    <script defer src="https://cdn.jsdelivr.net/npm/alpinejs@3.x.x/dist/cdn.min.js"></script>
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
                <div class="h-8 w-8 rounded-lg purple-blue-gradient flex items-center justify-center">
                    <i data-lucide="utensils" class="h-4.5 w-4.5 text-white"></i>
                </div>
                <div class="flex flex-col">
                    <span class="font-bold text-xs tracking-tight text-white leading-none"><?php echo e($restaurant->name ?? 'RestroMind Cafe'); ?></span>
                    <span class="text-[9px] text-purple-400 font-medium">Customer Portal</span>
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
                    <div class="h-9 w-9 rounded-lg purple-blue-gradient flex items-center justify-center">
                        <i data-lucide="utensils" class="h-5 w-5 text-white"></i>
                    </div>
                    <div>
                        <h2 class="font-bold text-sm text-white leading-tight"><?php echo e($restaurant->name ?? 'RestroMind Cafe'); ?></h2>
                        <span class="text-[10px] text-purple-400 font-bold tracking-wide uppercase">Guest Portal</span>
                    </div>
                </div>

                <nav class="flex flex-col gap-1.5 text-xs font-semibold">
                    <a href="<?php echo e(route('customer.dashboard')); ?>" class="flex items-center gap-3 px-4 py-3 rounded-xl transition-all <?php echo e(request()->routeIs('customer.dashboard') ? 'text-white bg-purple-500/10 border border-purple-500/20 shadow-md' : 'text-zinc-400 hover:text-white hover:bg-white/5 border border-transparent'); ?>">
                        <i data-lucide="home" class="h-4.5 w-4.5 text-purple-400"></i> Dashboard
                    </a>
                    <a href="<?php echo e(route('customer.menu')); ?>" class="flex items-center gap-3 px-4 py-3 rounded-xl transition-all <?php echo e(request()->routeIs('customer.menu') ? 'text-white bg-purple-500/10 border border-purple-500/20 shadow-md' : 'text-zinc-400 hover:text-white hover:bg-white/5 border border-transparent'); ?>">
                        <i data-lucide="utensils" class="h-4.5 w-4.5 text-emerald-400"></i> Menu
                    </a>
                    <a href="<?php echo e(route('customer.cart')); ?>" class="flex items-center gap-3 px-4 py-3 rounded-xl transition-all <?php echo e(request()->routeIs('customer.cart') ? 'text-white bg-purple-500/10 border border-purple-500/20 shadow-md' : 'text-zinc-400 hover:text-white hover:bg-white/5 border border-transparent'); ?>">
                        <i data-lucide="shopping-cart" class="h-4.5 w-4.5 text-teal-400"></i> Cart
                    </a>
                    <a href="<?php echo e(route('customer.orders')); ?>" class="flex items-center gap-3 px-4 py-3 rounded-xl transition-all <?php echo e(request()->routeIs('customer.orders') ? 'text-white bg-purple-500/10 border border-purple-500/20 shadow-md' : 'text-zinc-400 hover:text-white hover:bg-white/5 border border-transparent'); ?>">
                        <i data-lucide="package" class="h-4.5 w-4.5 text-blue-400"></i> My Orders
                    </a>
                    <a href="<?php echo e(route('customer.favorites')); ?>" class="flex items-center gap-3 px-4 py-3 rounded-xl transition-all <?php echo e(request()->routeIs('customer.favorites') ? 'text-white bg-purple-500/10 border border-purple-500/20 shadow-md' : 'text-zinc-400 hover:text-white hover:bg-white/5 border border-transparent'); ?>">
                        <i data-lucide="heart" class="h-4.5 w-4.5 text-rose-400"></i> Favorites
                    </a>
                    <a href="<?php echo e(route('customer.offers')); ?>" class="flex items-center gap-3 px-4 py-3 rounded-xl transition-all <?php echo e(request()->routeIs('customer.offers') ? 'text-white bg-purple-500/10 border border-purple-500/20 shadow-md' : 'text-zinc-400 hover:text-white hover:bg-white/5 border border-transparent'); ?>">
                        <i data-lucide="gift" class="h-4.5 w-4.5 text-amber-400"></i> Offers
                    </a>
                    <a href="<?php echo e(route('customer.notifications')); ?>" class="flex items-center gap-3 px-4 py-3 rounded-xl transition-all <?php echo e(request()->routeIs('customer.notifications') ? 'text-white bg-purple-500/10 border border-purple-500/20 shadow-md' : 'text-zinc-400 hover:text-white hover:bg-white/5 border border-transparent'); ?>">
                        <i data-lucide="bell" class="h-4.5 w-4.5 text-indigo-400"></i> Notifications
                    </a>
                    <a href="<?php echo e(route('customer.profile')); ?>" class="flex items-center gap-3 px-4 py-3 rounded-xl transition-all <?php echo e(request()->routeIs('customer.profile') ? 'text-white bg-purple-500/10 border border-purple-500/20 shadow-md' : 'text-zinc-400 hover:text-white hover:bg-white/5 border border-transparent'); ?>">
                        <i data-lucide="user" class="h-4.5 w-4.5 text-cyan-400"></i> Profile
                    </a>
                </nav>
            </div>

            <div class="border-t border-white/5 pt-4 space-y-4">
                <form method="POST" action="<?php echo e(route('logout')); ?>">
                    <?php echo csrf_field(); ?>
                    <button type="submit" class="w-full text-zinc-400 hover:text-red-400 flex items-center gap-2 px-3 py-2 hover:bg-red-500/10 rounded-xl text-xs font-semibold transition-colors">
                        <i data-lucide="log-out" class="h-4.5 w-4.5"></i> Logout
                    </button>
                </form>
            </div>
        </div>

        <!-- Desktop Left Sidebar -->
        <aside class="hidden md:flex flex-col justify-between w-64 bg-zinc-950 border-r border-white/5 p-6 fixed h-screen overflow-y-auto z-30">
            <div class="space-y-6">
                <!-- Logo and Brand Header -->
                <div class="flex items-center gap-3 pb-5 border-b border-white/5">
                    <div class="h-9 w-9 rounded-xl purple-blue-gradient flex items-center justify-center shadow-lg shadow-purple-500/10">
                        <i data-lucide="utensils" class="h-5 w-5 text-white"></i>
                    </div>
                    <div class="flex flex-col truncate">
                        <h1 class="text-sm font-bold tracking-tight text-white leading-tight truncate">
                            <?php echo e($restaurant->name ?? 'RestroMind Cafe'); ?>

                        </h1>
                        <p class="text-[9px] text-purple-400 font-semibold tracking-wide uppercase mt-0.5">Customer Workspace</p>
                    </div>
                </div>

                <!-- Nav Links -->
                <nav class="flex flex-col gap-1.5 text-xs font-semibold">
                    <a href="<?php echo e(route('customer.dashboard')); ?>" class="relative flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 <?php echo e(request()->routeIs('customer.dashboard') ? 'text-white bg-purple-500/10 border border-purple-500/20 shadow-md' : 'text-zinc-400 hover:text-white hover:bg-white/5 border border-transparent'); ?>">
                        <?php if(request()->routeIs('customer.dashboard')): ?>
                        <div class="absolute left-0 w-1 h-6 bg-purple-500 rounded-r-md"></div>
                        <?php endif; ?>
                        <i data-lucide="home" class="h-4.5 w-4.5 text-purple-400"></i>
                        <span class="flex-grow">Dashboard</span>
                    </a>

                    <a href="<?php echo e(route('customer.menu')); ?>" class="relative flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 <?php echo e(request()->routeIs('customer.menu') ? 'text-white bg-purple-500/10 border border-purple-500/20 shadow-md' : 'text-zinc-400 hover:text-white hover:bg-white/5 border border-transparent'); ?>">
                        <?php if(request()->routeIs('customer.menu')): ?>
                        <div class="absolute left-0 w-1 h-6 bg-purple-500 rounded-r-md"></div>
                        <?php endif; ?>
                        <i data-lucide="utensils" class="h-4.5 w-4.5 text-emerald-400"></i>
                        <span class="flex-grow">Menu</span>
                    </a>

                    <a href="<?php echo e(route('customer.cart')); ?>" class="relative flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 <?php echo e(request()->routeIs('customer.cart') ? 'text-white bg-purple-500/10 border border-purple-500/20 shadow-md' : 'text-zinc-400 hover:text-white hover:bg-white/5 border border-transparent'); ?>">
                        <?php if(request()->routeIs('customer.cart')): ?>
                        <div class="absolute left-0 w-1 h-6 bg-purple-500 rounded-r-md"></div>
                        <?php endif; ?>
                        <i data-lucide="shopping-cart" class="h-4.5 w-4.5 text-teal-400"></i>
                        <span class="flex-grow">Cart</span>
                    </a>

                    <a href="<?php echo e(route('customer.orders')); ?>" class="relative flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 <?php echo e(request()->routeIs('customer.orders') ? 'text-white bg-purple-500/10 border border-purple-500/20 shadow-md' : 'text-zinc-400 hover:text-white hover:bg-white/5 border border-transparent'); ?>">
                        <?php if(request()->routeIs('customer.orders')): ?>
                        <div class="absolute left-0 w-1 h-6 bg-purple-500 rounded-r-md"></div>
                        <?php endif; ?>
                        <i data-lucide="package" class="h-4.5 w-4.5 text-blue-400"></i>
                        <span class="flex-grow">My Orders</span>
                    </a>

                    <a href="<?php echo e(route('customer.favorites')); ?>" class="relative flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 <?php echo e(request()->routeIs('customer.favorites') ? 'text-white bg-purple-500/10 border border-purple-500/20 shadow-md' : 'text-zinc-400 hover:text-white hover:bg-white/5 border border-transparent'); ?>">
                        <?php if(request()->routeIs('customer.favorites')): ?>
                        <div class="absolute left-0 w-1 h-6 bg-purple-500 rounded-r-md"></div>
                        <?php endif; ?>
                        <i data-lucide="heart" class="h-4.5 w-4.5 text-rose-400"></i>
                        <span class="flex-grow">Favorites</span>
                    </a>

                    <a href="<?php echo e(route('customer.offers')); ?>" class="relative flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 <?php echo e(request()->routeIs('customer.offers') ? 'text-white bg-purple-500/10 border border-purple-500/20 shadow-md' : 'text-zinc-400 hover:text-white hover:bg-white/5 border border-transparent'); ?>">
                        <?php if(request()->routeIs('customer.offers')): ?>
                        <div class="absolute left-0 w-1 h-6 bg-purple-500 rounded-r-md"></div>
                        <?php endif; ?>
                        <i data-lucide="gift" class="h-4.5 w-4.5 text-amber-400"></i>
                        <span class="flex-grow">Offers</span>
                    </a>

                    <a href="<?php echo e(route('customer.notifications')); ?>" class="relative flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 <?php echo e(request()->routeIs('customer.notifications') ? 'text-white bg-purple-500/10 border border-purple-500/20 shadow-md' : 'text-zinc-400 hover:text-white hover:bg-white/5 border border-transparent'); ?>">
                        <?php if(request()->routeIs('customer.notifications')): ?>
                        <div class="absolute left-0 w-1 h-6 bg-purple-500 rounded-r-md"></div>
                        <?php endif; ?>
                        <i data-lucide="bell" class="h-4.5 w-4.5 text-indigo-400"></i>
                        <span class="flex-grow">Notifications</span>
                    </a>

                    <a href="<?php echo e(route('customer.profile')); ?>" class="relative flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 <?php echo e(request()->routeIs('customer.profile') ? 'text-white bg-purple-500/10 border border-purple-500/20 shadow-md' : 'text-zinc-400 hover:text-white hover:bg-white/5 border border-transparent'); ?>">
                        <?php if(request()->routeIs('customer.profile')): ?>
                        <div class="absolute left-0 w-1 h-6 bg-purple-500 rounded-r-md"></div>
                        <?php endif; ?>
                        <i data-lucide="user" class="h-4.5 w-4.5 text-cyan-400"></i>
                        <span class="flex-grow">Profile</span>
                    </a>
                </nav>
            </div>

            <!-- Footer User Profile & Logout -->
            <div class="border-t border-white/5 pt-4 space-y-4">
                <div class="flex items-center gap-2.5 px-3 py-1">
                    <div class="h-8 w-8 rounded-full bg-purple-500/20 border border-purple-500/30 flex items-center justify-center shrink-0">
                        <i data-lucide="user" class="h-4.5 w-4.5 text-purple-400"></i>
                    </div>
                    <div class="flex flex-col truncate">
                        <span class="text-xs font-semibold text-zinc-200 truncate"><?php echo e(auth()->user()->name ?? 'Customer'); ?></span>
                        <span class="text-[9px] text-zinc-500 truncate"><?php echo e(auth()->user()->email ?? 'customer@restromind.cafe'); ?></span>
                    </div>
                </div>

                <form method="POST" action="<?php echo e(route('logout')); ?>">
                    <?php echo csrf_field(); ?>
                    <button type="submit" class="w-full text-zinc-400 hover:text-red-400 flex items-center gap-2 px-3 py-2 hover:bg-red-500/10 rounded-xl text-xs font-semibold transition-colors">
                        <i data-lucide="log-out" class="h-4.5 w-4.5"></i> Logout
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
<?php /**PATH F:\SanDiskSecureAccess Vault\projects\restromind-laravel\resources\views/layouts/customer.blade.php ENDPATH**/ ?>