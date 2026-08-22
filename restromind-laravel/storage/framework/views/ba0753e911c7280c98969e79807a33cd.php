<!DOCTYPE html>
<html lang="en" class="dark">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="csrf-token" content="<?php echo e(csrf_token()); ?>">
    <title>Sign In - RestroMind AI</title>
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
            background: rgba(24, 24, 27, 0.75);
            backdrop-filter: blur(16px);
        }
    </style>
</head>
<body class="bg-zinc-950 text-white font-sans antialiased min-h-screen flex items-center justify-center p-4 relative overflow-hidden">
    <!-- Background glow accents -->
    <div class="absolute top-1/4 left-1/4 w-96 h-96 bg-purple-600/20 rounded-full blur-3xl pointer-events-none"></div>
    <div class="absolute bottom-1/4 right-1/4 w-96 h-96 bg-blue-600/20 rounded-full blur-3xl pointer-events-none"></div>

    <div class="w-full max-w-md relative z-10 space-y-6">
        <!-- Brand Header -->
        <div class="flex flex-col items-center mb-6 text-center">
            <div class="h-14 w-14 rounded-2xl purple-blue-gradient flex items-center justify-center mb-4 shadow-xl shadow-purple-500/20">
                <i data-lucide="utensils" class="h-7 w-7 text-white"></i>
            </div>
            <h1 class="text-3xl font-bold tracking-tight text-white flex items-center gap-2">
                RestroMind <span class="purple-blue-text font-extrabold">AI</span>
            </h1>
            <p class="text-sm text-zinc-400 mt-1">
                Next-Gen Restaurant Operations & Management SaaS
            </p>
        </div>

        <?php if(session('success')): ?>
        <div class="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs px-4 py-3 rounded-xl flex items-center gap-2">
            <i data-lucide="check-circle" class="w-4 h-4 shrink-0"></i> <?php echo e(session('success')); ?>

        </div>
        <?php endif; ?>

        <?php if($errors->any()): ?>
        <div class="bg-red-500/10 border border-red-500/20 text-red-400 text-xs px-4 py-3 rounded-xl space-y-1">
            <?php $__currentLoopData = $errors->all(); $__env->addLoop($__currentLoopData); foreach($__currentLoopData as $error): $__env->incrementLoopIndices(); $loop = $__env->getLastLoop(); ?>
            <div class="flex items-center gap-2">
                <i data-lucide="alert-circle" class="w-4 h-4 shrink-0"></i> <?php echo e($error); ?>

            </div>
            <?php endforeach; $__env->popLoop(); $loop = $__env->getLastLoop(); ?>
        </div>
        <?php endif; ?>

        <!-- Card Container -->
        <div class="glass-card rounded-2xl border border-white/10 p-6 shadow-2xl space-y-5">
            <div class="text-center space-y-1">
                <h2 class="text-xl font-bold text-white">Sign In to Your Workspace</h2>
                <p class="text-xs text-zinc-400">Enter your credentials to access your restaurant dashboard</p>
            </div>

            <form method="POST" action="<?php echo e(route('login')); ?>" class="space-y-4 text-xs">
                <?php echo csrf_field(); ?>
                <div>
                    <label class="block text-zinc-300 font-semibold mb-1">Work Email</label>
                    <div class="relative">
                        <i data-lucide="mail" class="w-4 h-4 text-zinc-400 absolute left-3.5 top-3"></i>
                        <input type="email" name="email" value="<?php echo e(old('email')); ?>" required placeholder="kavy30708@gmail.com" class="w-full bg-zinc-900 border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-white placeholder-zinc-500 focus:outline-none focus:border-purple-500">
                    </div>
                </div>

                <div>
                    <div class="flex items-center justify-between mb-1">
                        <label class="block text-zinc-300 font-semibold">Password</label>
                        <a href="#" class="text-xs text-purple-400 hover:text-purple-300 transition-colors">Forgot password?</a>
                    </div>
                    <div class="relative">
                        <i data-lucide="lock" class="w-4 h-4 text-zinc-400 absolute left-3.5 top-3"></i>
                        <input type="password" name="password" required placeholder="••••••••" class="w-full bg-zinc-900 border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-white placeholder-zinc-500 focus:outline-none focus:border-purple-500">
                    </div>
                </div>

                <div class="flex items-center justify-between">
                    <label class="flex items-center gap-2 cursor-pointer">
                        <input type="checkbox" name="remember" class="accent-purple-500 rounded">
                        <span class="text-zinc-400">Remember me</span>
                    </label>
                </div>

                <button type="submit" class="w-full purple-blue-gradient hover:opacity-95 text-white font-semibold py-3 rounded-xl shadow-lg shadow-purple-500/20 text-xs flex items-center justify-center gap-2 mt-2">
                    Sign In <i data-lucide="arrow-right" class="w-4 h-4"></i>
                </button>
            </form>

            <div class="mt-6 text-center text-xs text-zinc-400 border-t border-white/5 pt-4">
                Don't have a restaurant account? 
                <a href="<?php echo e(route('register')); ?>" class="text-purple-400 hover:text-purple-300 font-medium transition-colors">Register your restaurant</a>
            </div>
        </div>

        <!-- Dynamic Badge -->
        <div class="mt-6 flex items-center justify-center gap-2 text-xs text-zinc-500 glass-card py-2.5 px-4 rounded-xl border border-white/5">
            <i data-lucide="sparkles" class="h-4 w-4 text-purple-400"></i>
            <span>RestroMind AI Multi-Tenant & Role Security Active</span>
        </div>
    </div>
    <script>lucide.createIcons();</script>
</body>
</html>
<?php /**PATH F:\SanDiskSecureAccess Vault\projects\restromind-laravel\resources\views/auth/login.blade.php ENDPATH**/ ?>