<?php $__env->startSection('title', 'Menu Categories - RestroMind AI'); ?>

<?php $__env->startSection('content'); ?>
<div class="space-y-6">
    <!-- Header -->
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
            <h1 class="text-2xl font-bold flex items-center gap-2">
                <i data-lucide="tag" class="h-6 w-6 text-purple-400"></i> Menu Categories
            </h1>
            <p class="text-sm text-zinc-400">Classify menu assets (e.g. Starters, Main, Cocktails) for fast ordering.</p>
        </div>
        <button onclick="document.getElementById('createModal').classList.remove('hidden')" class="purple-blue-gradient hover:opacity-95 text-white text-xs font-semibold px-5 py-2.5 rounded-xl shadow-lg shadow-purple-500/10 flex items-center gap-1.5 self-start sm:self-auto">
            <i data-lucide="plus" class="h-4.5 w-4.5"></i> Add Category
        </button>
    </div>

    <?php if(session('success')): ?>
    <div class="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs px-4 py-3 rounded-xl flex items-center gap-2">
        <i data-lucide="check-circle" class="w-4 h-4 shrink-0"></i> <?php echo e(session('success')); ?>

    </div>
    <?php endif; ?>

    <!-- Filters Bar -->
    <form method="GET" action="<?php echo e(route('categories.index')); ?>" class="grid grid-cols-1 sm:grid-cols-3 gap-4 w-full">
        <div class="flex items-center relative glass-card rounded-xl border border-white/5 bg-zinc-900/50">
            <i data-lucide="search" class="absolute left-3.5 h-4 w-4 text-zinc-500"></i>
            <input type="text" name="search" value="<?php echo e(request('search')); ?>" placeholder="Search categories..." class="pl-10 bg-transparent border-none text-white focus:outline-none placeholder-zinc-600 w-full text-xs h-10">
        </div>
        <div>
            <select name="status" onchange="this.form.submit()" class="w-full bg-zinc-900 border border-white/10 rounded-xl px-4 py-2.5 text-xs text-zinc-300 focus:outline-none focus:border-purple-500">
                <option value="all" <?php echo e(request('status') == 'all' ? 'selected' : ''); ?>>All Statuses</option>
                <option value="true" <?php echo e(request('status') == 'true' ? 'selected' : ''); ?>>Active Categories</option>
                <option value="false" <?php echo e(request('status') == 'false' ? 'selected' : ''); ?>>Inactive Categories</option>
            </select>
        </div>
        <div>
            <select name="sort" onchange="this.form.submit()" class="w-full bg-zinc-900 border border-white/10 rounded-xl px-4 py-2.5 text-xs text-zinc-300 focus:outline-none focus:border-purple-500">
                <option value="newest" <?php echo e(request('sort') == 'newest' ? 'selected' : ''); ?>>Sort: Newest</option>
                <option value="name-asc" <?php echo e(request('sort') == 'name-asc' ? 'selected' : ''); ?>>Sort: Name (A-Z)</option>
                <option value="name-desc" <?php echo e(request('sort') == 'name-desc' ? 'selected' : ''); ?>>Sort: Name (Z-A)</option>
            </select>
        </div>
    </form>

    <!-- Category Card Grid -->
    <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        <?php $__empty_1 = true; $__currentLoopData = $categories; $__env->addLoop($__currentLoopData); foreach($__currentLoopData as $category): $__env->incrementLoopIndices(); $loop = $__env->getLastLoop(); $__empty_1 = false; ?>
        <div class="glass-card border border-white/5 rounded-2xl overflow-hidden flex flex-col h-full relative group">
            <!-- Photo Header -->
            <div class="h-36 w-full bg-zinc-950 border-b border-white/5 relative overflow-hidden">
                <?php if($category->image_url): ?>
                <img src="<?php echo e($category->image_url); ?>" alt="<?php echo e($category->name); ?>" class="object-cover h-full w-full group-hover:scale-105 transition-transform duration-300">
                <?php else: ?>
                <div class="h-full w-full flex items-center justify-center text-zinc-700">
                    <i data-lucide="tag" class="h-10 w-10"></i>
                </div>
                <?php endif; ?>

                <span class="absolute top-3 right-3 text-[9px] px-2 py-0.5 rounded-full font-bold border tracking-wider uppercase <?php echo e($category->is_active ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 'bg-zinc-500/10 text-zinc-400 border-zinc-500/20'); ?>">
                    <?php echo e($category->is_active ? 'Active' : 'Inactive'); ?>

                </span>
            </div>

            <!-- Details Body -->
            <div class="p-5 flex-grow flex flex-col justify-between space-y-4">
                <div class="space-y-1">
                    <h3 class="text-sm font-bold text-zinc-100 group-hover:text-white transition-colors"><?php echo e($category->name); ?></h3>
                    <p class="text-[11px] text-zinc-400 line-clamp-2 leading-relaxed">
                        <?php echo e($category->description ?? 'No description provided.'); ?>

                    </p>
                </div>

                <!-- Actions Footer -->
                <div class="flex items-center justify-between pt-3 border-t border-white/5">
                    <form method="POST" action="<?php echo e(route('categories.toggle', $category->id)); ?>" class="inline">
                        <?php echo csrf_field(); ?>
                        <button type="submit" class="text-[10px] font-bold uppercase tracking-wider text-purple-400 hover:text-purple-300">
                            Toggle Status
                        </button>
                    </form>
                    <div class="flex items-center gap-1.5 opacity-80 group-hover:opacity-100 transition-opacity">
                        <button onclick="openEditModal(<?php echo e(json_encode($category)); ?>)" class="p-1.5 text-zinc-400 hover:text-white hover:bg-white/5 rounded-lg">
                            <i data-lucide="edit-2" class="h-3.5 w-3.5"></i>
                        </button>
                        <form method="POST" action="<?php echo e(route('categories.destroy', $category->id)); ?>" onsubmit="return confirm('Delete this category?');" class="inline">
                            <?php echo csrf_field(); ?>
                            <?php echo method_field('DELETE'); ?>
                            <button type="submit" class="p-1.5 text-zinc-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg">
                                <i data-lucide="trash-2" class="h-3.5 w-3.5"></i>
                            </button>
                        </form>
                    </div>
                </div>
            </div>
        </div>
        <?php endforeach; $__env->popLoop(); $loop = $__env->getLastLoop(); if ($__empty_1): ?>
        <div class="col-span-full glass-card rounded-2xl border border-white/5 p-16 text-center space-y-4 flex flex-col items-center">
            <div class="h-12 w-12 rounded-xl bg-white/5 flex items-center justify-center border border-white/10 text-zinc-500">
                <i data-lucide="tag" class="h-6 w-6"></i>
            </div>
            <div>
                <h3 class="text-sm font-bold text-white">No active divisions found</h3>
                <p class="text-xs text-zinc-500 mt-1 max-w-xs mx-auto">
                    Food items require category classification. Set up folders like Pizza, Desserts, or Mocktails first.
                </p>
            </div>
            <button onclick="document.getElementById('createModal').classList.remove('hidden')" class="purple-blue-gradient text-white text-xs font-semibold px-4 py-2 rounded-xl">
                Establish First Category
            </button>
        </div>
        <?php endif; ?>
    </div>

    <?php if($categories->hasPages()): ?>
    <div class="glass-card rounded-2xl border border-white/5 px-6 py-4 flex items-center justify-between bg-zinc-950/20">
        <?php echo e($categories->links()); ?>

    </div>
    <?php endif; ?>
</div>

<!-- Create Category Modal -->
<div id="createModal" class="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm hidden">
    <div class="bg-zinc-900 border border-white/10 rounded-2xl w-full max-w-md p-6 space-y-4 shadow-2xl">
        <div class="flex items-center justify-between border-b border-white/5 pb-3">
            <h3 class="text-sm font-bold text-white flex items-center gap-2"><i data-lucide="tag" class="w-4 h-4 text-purple-400"></i> Add Menu Category</h3>
            <button onclick="document.getElementById('createModal').classList.add('hidden')" class="text-zinc-500 hover:text-white">&times;</button>
        </div>
        <form method="POST" action="<?php echo e(route('categories.store')); ?>" class="space-y-4 text-xs">
            <?php echo csrf_field(); ?>
            <div>
                <label class="block text-zinc-400 mb-1">Category Name *</label>
                <input type="text" name="name" required placeholder="e.g. Gourmet Pizza" class="w-full bg-zinc-950 border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-purple-500">
            </div>
            <div>
                <label class="block text-zinc-400 mb-1">Description</label>
                <textarea name="description" rows="2" placeholder="Traditional oven pizzas with hand-tossed crusts" class="w-full bg-zinc-950 border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-purple-500"></textarea>
            </div>
            <div>
                <label class="block text-zinc-400 mb-1">Category Image URL</label>
                <input type="url" name="image_url" placeholder="https://..." class="w-full bg-zinc-950 border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-purple-500">
            </div>
            <div class="flex items-center gap-2">
                <input type="checkbox" name="is_active" id="create_cat_active" value="1" checked class="accent-purple-500">
                <label for="create_cat_active" class="text-zinc-300 font-semibold">Active Category Status</label>
            </div>
            <div class="flex items-center justify-end gap-2 pt-3 border-t border-white/5">
                <button type="button" onclick="document.getElementById('createModal').classList.add('hidden')" class="px-4 py-2 rounded-xl bg-zinc-800 text-zinc-400 hover:text-white">Cancel</button>
                <button type="submit" class="px-5 py-2 rounded-xl purple-blue-gradient text-white font-semibold">Create Category</button>
            </div>
        </form>
    </div>
</div>

<!-- Edit Category Modal -->
<div id="editModal" class="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm hidden">
    <div class="bg-zinc-900 border border-white/10 rounded-2xl w-full max-w-md p-6 space-y-4 shadow-2xl">
        <div class="flex items-center justify-between border-b border-white/5 pb-3">
            <h3 class="text-sm font-bold text-white flex items-center gap-2"><i data-lucide="edit-2" class="w-4 h-4 text-purple-400"></i> Configure Category</h3>
            <button onclick="document.getElementById('editModal').classList.add('hidden')" class="text-zinc-500 hover:text-white">&times;</button>
        </div>
        <form id="editForm" method="POST" action="" class="space-y-4 text-xs">
            <?php echo csrf_field(); ?>
            <?php echo method_field('PUT'); ?>
            <div>
                <label class="block text-zinc-400 mb-1">Category Name *</label>
                <input type="text" id="edit_name" name="name" required class="w-full bg-zinc-950 border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-purple-500">
            </div>
            <div>
                <label class="block text-zinc-400 mb-1">Description</label>
                <textarea id="edit_description" name="description" rows="2" class="w-full bg-zinc-950 border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-purple-500"></textarea>
            </div>
            <div>
                <label class="block text-zinc-400 mb-1">Category Image URL</label>
                <input type="url" id="edit_image_url" name="image_url" class="w-full bg-zinc-950 border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-purple-500">
            </div>
            <div class="flex items-center gap-2">
                <input type="checkbox" id="edit_is_active" name="is_active" value="1" class="accent-purple-500">
                <label for="edit_is_active" class="text-zinc-300 font-semibold">Active Category Status</label>
            </div>
            <div class="flex items-center justify-end gap-2 pt-3 border-t border-white/5">
                <button type="button" onclick="document.getElementById('editModal').classList.add('hidden')" class="px-4 py-2 rounded-xl bg-zinc-800 text-zinc-400 hover:text-white">Cancel</button>
                <button type="submit" class="px-5 py-2 rounded-xl purple-blue-gradient text-white font-semibold">Save Changes</button>
            </div>
        </form>
    </div>
</div>

<script>
    function openEditModal(category) {
        document.getElementById('editForm').action = '/dashboard/categories/' + category.id;
        document.getElementById('edit_name').value = category.name || '';
        document.getElementById('edit_description').value = category.description || '';
        document.getElementById('edit_image_url').value = category.image_url || '';
        document.getElementById('edit_is_active').checked = !!category.is_active;
        document.getElementById('editModal').classList.remove('hidden');
    }
</script>
<?php $__env->stopSection(); ?>

<?php echo $__env->make('layouts.app', \Illuminate\Support\Arr::except(get_defined_vars(), ['__data', '__path']))->render(); ?><?php /**PATH F:\SanDiskSecureAccess Vault\projects\restromind-laravel\resources\views/categories/index.blade.php ENDPATH**/ ?>