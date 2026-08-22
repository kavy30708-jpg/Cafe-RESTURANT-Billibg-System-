<!DOCTYPE html>
<html lang="en" class="dark">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="csrf-token" content="<?php echo e(csrf_token()); ?>">
    <title>Register - RestroMind AI</title>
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
    <script defer src="https://cdn.jsdelivr.net/npm/alpinejs@3.x.x/dist/cdn.min.js"></script>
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
<body class="bg-zinc-950 text-white font-sans antialiased min-h-screen flex items-center justify-center p-4 relative overflow-hidden my-8">
    <!-- Background glow accents -->
    <div class="absolute top-10 left-10 w-96 h-96 bg-purple-600/20 rounded-full blur-3xl pointer-events-none"></div>
    <div class="absolute bottom-10 right-10 w-96 h-96 bg-blue-600/20 rounded-full blur-3xl pointer-events-none"></div>

    <div x-data="{ selectedRole: 'RESTAURANT_OWNER' }" class="w-full max-w-xl relative z-10 space-y-6">
        <!-- Brand Header -->
        <div class="flex flex-col items-center mb-6 text-center">
            <div class="h-12 w-12 rounded-2xl purple-blue-gradient flex items-center justify-center mb-3 shadow-xl shadow-purple-500/20">
                <i data-lucide="utensils" class="h-6 w-6 text-white"></i>
            </div>
            <h1 class="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
                RestroMind <span class="purple-blue-text font-extrabold">AI</span>
            </h1>
            <p class="text-xs text-zinc-400 mt-1">Create your restaurant management account</p>
        </div>

        <?php if($errors->any()): ?>
        <div class="bg-red-500/10 border border-red-500/20 text-red-400 text-xs px-4 py-3 rounded-xl space-y-1">
            <?php $__currentLoopData = $errors->all(); $__env->addLoop($__currentLoopData); foreach($__currentLoopData as $error): $__env->incrementLoopIndices(); $loop = $__env->getLastLoop(); ?>
            <div class="flex items-center gap-2">
                <i data-lucide="alert-circle" class="w-4 h-4 shrink-0"></i> <?php echo e($error); ?>

            </div>
            <?php endforeach; $__env->popLoop(); $loop = $__env->getLastLoop(); ?>
        </div>
        <?php endif; ?>

        <!-- Form Card Container -->
        <div class="glass-card rounded-2xl border border-white/10 p-6 shadow-2xl space-y-5">
            <div class="text-center space-y-1">
                <h2 class="text-xl font-bold text-white">Register New Workspace</h2>
                <p class="text-xs text-zinc-400">Select your role and enter your details to get started</p>
            </div>

            <form method="POST" action="<?php echo e(route('register')); ?>" class="space-y-4 text-xs">
                <?php echo csrf_field(); ?>
                <input type="hidden" name="role" :value="selectedRole">

                <!-- 4 Original Module 1 Role Cards -->
                <div>
                    <label class="block text-zinc-300 font-semibold mb-1.5">Account Role</label>
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                        <div @click="selectedRole = 'RESTAURANT_OWNER'" :class="selectedRole === 'RESTAURANT_OWNER' ? 'border-purple-500 bg-purple-500/10 text-white shadow-lg shadow-purple-500/10' : 'border-white/10 bg-white/5 text-zinc-400 hover:bg-white/10 hover:text-zinc-200'" class="cursor-pointer p-3 rounded-xl border transition-all duration-200">
                            <div class="font-semibold text-xs flex items-center gap-1.5">
                                <i data-lucide="shield-check" class="h-3.5 w-3.5" :class="selectedRole === 'RESTAURANT_OWNER' ? 'text-purple-400' : ''"></i> Restaurant Owner
                            </div>
                            <div class="text-[10px] text-zinc-400 mt-0.5">Full control over organization & analytics</div>
                        </div>

                        <div @click="selectedRole = 'BRANCH_MANAGER'" :class="selectedRole === 'BRANCH_MANAGER' ? 'border-purple-500 bg-purple-500/10 text-white shadow-lg shadow-purple-500/10' : 'border-white/10 bg-white/5 text-zinc-400 hover:bg-white/10 hover:text-zinc-200'" class="cursor-pointer p-3 rounded-xl border transition-all duration-200">
                            <div class="font-semibold text-xs flex items-center gap-1.5">
                                <i data-lucide="shield-check" class="h-3.5 w-3.5" :class="selectedRole === 'BRANCH_MANAGER' ? 'text-purple-400' : ''"></i> Branch Manager
                            </div>
                            <div class="text-[10px] text-zinc-400 mt-0.5">Manage specific location staff & sales</div>
                        </div>

                        <div @click="selectedRole = 'POS_OPERATOR'" :class="selectedRole === 'POS_OPERATOR' ? 'border-purple-500 bg-purple-500/10 text-white shadow-lg shadow-purple-500/10' : 'border-white/10 bg-white/5 text-zinc-400 hover:bg-white/10 hover:text-zinc-200'" class="cursor-pointer p-3 rounded-xl border transition-all duration-200">
                            <div class="font-semibold text-xs flex items-center gap-1.5">
                                <i data-lucide="shield-check" class="h-3.5 w-3.5" :class="selectedRole === 'POS_OPERATOR' ? 'text-purple-400' : ''"></i> POS Operator
                            </div>
                            <div class="text-[10px] text-zinc-400 mt-0.5">Billing & quick counter operations</div>
                        </div>

                        <div @click="selectedRole = 'KITCHEN_STAFF'" :class="selectedRole === 'KITCHEN_STAFF' ? 'border-purple-500 bg-purple-500/10 text-white shadow-lg shadow-purple-500/10' : 'border-white/10 bg-white/5 text-zinc-400 hover:bg-white/10 hover:text-zinc-200'" class="cursor-pointer p-3 rounded-xl border transition-all duration-200">
                            <div class="font-semibold text-xs flex items-center gap-1.5">
                                <i data-lucide="shield-check" class="h-3.5 w-3.5" :class="selectedRole === 'KITCHEN_STAFF' ? 'text-purple-400' : ''"></i> Kitchen Staff
                            </div>
                            <div class="text-[10px] text-zinc-400 mt-0.5">KDS order display & preparation tracking</div>
                        </div>
                    </div>
                </div>

                <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label class="block text-zinc-300 font-semibold mb-1">Full Name *</label>
                        <div class="relative">
                            <i data-lucide="user" class="w-4 h-4 text-zinc-400 absolute left-3.5 top-3"></i>
                            <input type="text" name="name" value="<?php echo e(old('name')); ?>" required placeholder="Rahul Sharma" class="w-full bg-zinc-900 border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-white placeholder-zinc-500 focus:outline-none focus:border-purple-500">
                        </div>
                    </div>

                    <div>
                        <label class="block text-zinc-300 font-semibold mb-1">Phone Number</label>
                        <div class="relative">
                            <i data-lucide="phone" class="w-4 h-4 text-zinc-400 absolute left-3.5 top-3"></i>
                            <input type="text" name="phone" value="<?php echo e(old('phone')); ?>" placeholder="+91 98765 43210" class="w-full bg-zinc-900 border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-white placeholder-zinc-500 focus:outline-none focus:border-purple-500">
                        </div>
                    </div>
                </div>

                <div>
                    <label class="block text-zinc-300 font-semibold mb-1">Work Email Address *</label>
                    <div class="relative">
                        <i data-lucide="mail" class="w-4 h-4 text-zinc-400 absolute left-3.5 top-3"></i>
                        <input type="email" name="email" value="<?php echo e(old('email')); ?>" required placeholder="rahul@royalspice.in" class="w-full bg-zinc-900 border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-white placeholder-zinc-500 focus:outline-none focus:border-purple-500">
                    </div>
                </div>

                <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label class="block text-zinc-300 font-semibold mb-1">Password *</label>
                        <div class="relative">
                            <i data-lucide="lock" class="w-4 h-4 text-zinc-400 absolute left-3.5 top-3"></i>
                            <input type="password" name="password" required placeholder="••••••••" class="w-full bg-zinc-900 border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-white placeholder-zinc-500 focus:outline-none focus:border-purple-500">
                        </div>
                    </div>

                    <div>
                        <label class="block text-zinc-300 font-semibold mb-1">Confirm Password *</label>
                        <div class="relative">
                            <i data-lucide="lock" class="w-4 h-4 text-zinc-400 absolute left-3.5 top-3"></i>
                            <input type="password" name="password_confirmation" required placeholder="••••••••" class="w-full bg-zinc-900 border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-white placeholder-zinc-500 focus:outline-none focus:border-purple-500">
                        </div>
                    </div>
                </div>

                <button type="submit" class="w-full purple-blue-gradient hover:opacity-95 text-white font-semibold py-3 rounded-xl shadow-lg shadow-purple-500/20 text-xs flex items-center justify-center gap-2 mt-4">
                    Create Account <i data-lucide="arrow-right" class="w-4 h-4"></i>
                </button>
            </form>

            <div class="mt-6 text-center text-xs text-zinc-400 border-t border-white/5 pt-4">
                Already have an account? 
                <a href="<?php echo e(route('login')); ?>" class="text-purple-400 hover:text-purple-300 font-medium transition-colors">Sign in</a>
            </div>
        </div>
    </div>
    <script>lucide.createIcons();</script>
</body>
</html>
<?php /**PATH F:\SanDiskSecureAccess Vault\projects\restromind-laravel\resources\views/auth/register.blade.php ENDPATH**/ ?>