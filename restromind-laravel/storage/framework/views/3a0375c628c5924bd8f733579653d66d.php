<?php $__env->startSection('title', 'Menu Index - RestroMind AI'); ?>

<?php $__env->startSection('content'); ?>
<div class="space-y-6">
    <!-- Header -->
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
            <h1 class="text-2xl font-bold flex items-center gap-2">
                <i data-lucide="pizza" class="w-6 h-6 text-purple-400"></i> Culinary Menu Index
            </h1>
            <p class="text-xs text-zinc-400 mt-1">Manage food & beverage items, pricing, dietary flags, and availability status.</p>
        </div>
        <button onclick="document.getElementById('createModal').classList.remove('hidden')" class="purple-blue-gradient hover:opacity-95 text-white text-xs font-semibold px-5 py-2.5 rounded-xl shadow-lg shadow-purple-500/10 flex items-center gap-2 self-start sm:self-auto">
            <i data-lucide="plus" class="w-4 h-4"></i> Add Dish / Beverage
        </button>
    </div>

    <?php if(session('success')): ?>
    <div class="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs px-4 py-3 rounded-xl flex items-center gap-2">
        <i data-lucide="check-circle" class="w-4 h-4 shrink-0"></i> <?php echo e(session('success')); ?>

    </div>
    <?php endif; ?>

    <!-- Filters Bar -->
    <form method="GET" action="<?php echo e(route('menu.index')); ?>" class="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div class="relative">
            <i data-lucide="search" class="w-4 h-4 text-zinc-500 absolute left-3.5 top-3"></i>
            <input type="text" name="search" value="<?php echo e(request('search')); ?>" placeholder="Search dish name or ingredient..." class="w-full bg-zinc-900 border border-white/10 rounded-xl pl-10 pr-4 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-purple-500">
        </div>
        <div>
            <select name="category_id" onchange="this.form.submit()" class="w-full bg-zinc-900 border border-white/10 rounded-xl px-4 py-2 text-xs text-zinc-300 focus:outline-none focus:border-purple-500">
                <option value="">All Categories</option>
                <?php $__currentLoopData = $categories; $__env->addLoop($__currentLoopData); foreach($__currentLoopData as $cat): $__env->incrementLoopIndices(); $loop = $__env->getLastLoop(); ?>
                <option value="<?php echo e($cat->id); ?>" <?php echo e(request('category_id') == $cat->id ? 'selected' : ''); ?>><?php echo e($cat->name); ?></option>
                <?php endforeach; $__env->popLoop(); $loop = $__env->getLastLoop(); ?>
            </select>
        </div>
        <div>
            <select name="veg_filter" onchange="this.form.submit()" class="w-full bg-zinc-900 border border-white/10 rounded-xl px-4 py-2 text-xs text-zinc-300 focus:outline-none focus:border-purple-500">
                <option value="">All Dietary Types</option>
                <option value="veg" <?php echo e(request('veg_filter') == 'veg' ? 'selected' : ''); ?>>Vegetarian Only</option>
                <option value="non_veg" <?php echo e(request('veg_filter') == 'non_veg' ? 'selected' : ''); ?>>Non-Vegetarian</option>
            </select>
        </div>
        <div>
            <select name="availability" onchange="this.form.submit()" class="w-full bg-zinc-900 border border-white/10 rounded-xl px-4 py-2 text-xs text-zinc-300 focus:outline-none focus:border-purple-500">
                <option value="all" <?php echo e(request('availability') == 'all' ? 'selected' : ''); ?>>All Availability</option>
                <option value="true" <?php echo e(request('availability') == 'true' ? 'selected' : ''); ?>>In Stock Only</option>
                <option value="false" <?php echo e(request('availability') == 'false' ? 'selected' : ''); ?>>Out of Stock</option>
            </select>
        </div>
    </form>

    <!-- Menu Table Container -->
    <div class="glass-card rounded-2xl border border-white/5 overflow-hidden shadow-2xl">
        <div class="overflow-x-auto">
            <table class="w-full text-left border-collapse">
                <thead>
                    <tr class="border-b border-white/5 bg-white/5 text-[10px] text-zinc-400 font-bold uppercase tracking-wider">
                        <th class="px-6 py-4">Dish / Beverage</th>
                        <th class="px-6 py-4">Category</th>
                        <th class="px-6 py-4 text-right">Price</th>
                        <th class="px-6 py-4 text-center">Dietary / Flags</th>
                        <th class="px-6 py-4 text-center">Prep Time</th>
                        <th class="px-6 py-4 text-center">Availability</th>
                        <th class="px-6 py-4 text-right">Actions</th>
                    </tr>
                </thead>
                <tbody class="divide-y divide-white/5 text-xs text-zinc-300">
                    <?php $__empty_1 = true; $__currentLoopData = $menuItems; $__env->addLoop($__currentLoopData); foreach($__currentLoopData as $item): $__env->incrementLoopIndices(); $loop = $__env->getLastLoop(); $__empty_1 = false; ?>
                    <tr class="hover:bg-white/5 transition-colors">
                        <td class="px-6 py-4">
                            <div class="flex items-center gap-3">
                                <?php if($item->image_url): ?>
                                <img src="<?php echo e($item->image_url); ?>" alt="<?php echo e($item->name); ?>" class="w-10 h-10 rounded-xl object-cover border border-white/10">
                                <?php else: ?>
                                <div class="w-10 h-10 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400 font-bold">
                                    <i data-lucide="utensils" class="w-5 h-5"></i>
                                </div>
                                <?php endif; ?>
                                <div>
                                    <div class="font-bold text-white flex items-center gap-2">
                                        <?php echo e($item->name); ?>

                                        <?php if($item->is_featured): ?>
                                        <span class="text-[9px] bg-amber-500/10 border border-amber-500/20 text-amber-400 px-1.5 py-0.5 rounded font-semibold">Featured</span>
                                        <?php endif; ?>
                                    </div>
                                    <?php if($item->description): ?>
                                    <div class="text-[10px] text-zinc-500 truncate max-w-xs mt-0.5"><?php echo e($item->description); ?></div>
                                    <?php endif; ?>
                                </div>
                            </div>
                        </td>
                        <td class="px-6 py-4">
                            <span class="inline-flex items-center gap-1 text-[10px] font-bold bg-zinc-900 border border-white/10 text-zinc-300 px-2.5 py-1 rounded-full">
                                <?php echo e($item->category->name ?? 'Uncategorized'); ?>

                            </span>
                        </td>
                        <td class="px-6 py-4 text-right font-mono font-bold text-emerald-400 text-sm">
                            ₹<?php echo e(number_format($item->price, 2)); ?>

                        </td>
                        <td class="px-6 py-4 text-center">
                            <div class="flex items-center justify-center gap-1.5">
                                <span class="text-[9px] font-bold px-2 py-0.5 rounded-full border <?php echo e($item->is_veg ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' : 'bg-red-500/10 border-red-500/20 text-red-400'); ?>">
                                    <?php echo e($item->is_veg ? 'VEG' : 'NON-VEG'); ?>

                                </span>
                                <?php if($item->spicy_level !== 'NONE'): ?>
                                <span class="text-[9px] font-bold bg-amber-500/10 border border-amber-500/20 text-amber-400 px-1.5 py-0.5 rounded-full">
                                    🔥 <?php echo e($item->spicy_level); ?>

                                </span>
                                <?php endif; ?>
                            </div>
                        </td>
                        <td class="px-6 py-4 text-center font-mono text-[10px] text-zinc-400">
                            <?php echo e($item->preparation_time); ?> mins
                        </td>
                        <td class="px-6 py-4 text-center">
                            <form method="POST" action="<?php echo e(route('menu.toggle', $item->id)); ?>" class="inline">
                                <?php echo csrf_field(); ?>
                                <button type="submit" class="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full border <?php echo e($item->is_available ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' : 'bg-red-500/10 border-red-500/20 text-red-400'); ?>">
                                    <?php echo e($item->is_available ? 'Available' : 'Out of Stock'); ?>

                                </button>
                            </form>
                        </td>
                        <td class="px-6 py-4 text-right">
                            <div class="flex items-center justify-end gap-2">
                                <button onclick="openEditModal(<?php echo e(json_encode($item)); ?>)" class="p-1.5 text-zinc-400 hover:text-white hover:bg-white/5 rounded-lg">
                                    <i data-lucide="edit-2" class="w-4 h-4"></i>
                                </button>
                                <form method="POST" action="<?php echo e(route('menu.destroy', $item->id)); ?>" onsubmit="return confirm('Delete this menu item?');" class="inline">
                                    <?php echo csrf_field(); ?>
                                    <?php echo method_field('DELETE'); ?>
                                    <button type="submit" class="p-1.5 text-zinc-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg">
                                        <i data-lucide="trash-2" class="w-4 h-4"></i>
                                    </button>
                                </form>
                            </div>
                        </td>
                    </tr>
                    <?php endforeach; $__env->popLoop(); $loop = $__env->getLastLoop(); if ($__empty_1): ?>
                    <tr>
                        <td colspan="7" class="p-12 text-center text-zinc-500 text-xs">No menu items found. Add your first culinary creation above.</td>
                    </tr>
                    <?php endif; ?>
                </tbody>
            </table>
        </div>
        <div class="px-6 py-4 border-t border-white/5 bg-white/5 text-xs text-zinc-500">
            <?php echo e($menuItems->links()); ?>

        </div>
    </div>
</div>

<!-- Create Menu Item Modal -->
<div id="createModal" class="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm hidden">
    <div class="bg-zinc-900 border border-white/10 rounded-2xl w-full max-w-lg p-6 space-y-4 shadow-2xl max-h-[90vh] overflow-y-auto">
        <div class="flex items-center justify-between border-b border-white/5 pb-3">
            <h3 class="text-sm font-bold text-white flex items-center gap-2"><i data-lucide="pizza" class="w-4 h-4 text-purple-400"></i> Add Culinary Item</h3>
            <button onclick="document.getElementById('createModal').classList.add('hidden')" class="text-zinc-500 hover:text-white">&times;</button>
        </div>
        <form method="POST" action="<?php echo e(route('menu.store')); ?>" class="space-y-4 text-xs">
            <?php echo csrf_field(); ?>
            <div class="grid grid-cols-2 gap-3">
                <div>
                    <label class="block text-zinc-400 mb-1">Item Name *</label>
                    <input type="text" name="name" required placeholder="Truffle Mushroom Pizza" class="w-full bg-zinc-950 border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-purple-500">
                </div>
                <div>
                    <label class="block text-zinc-400 mb-1">Category *</label>
                    <select name="category_id" required class="w-full bg-zinc-950 border border-white/10 rounded-xl px-3 py-2 text-zinc-300 focus:outline-none focus:border-purple-500">
                        <?php $__currentLoopData = $categories; $__env->addLoop($__currentLoopData); foreach($__currentLoopData as $cat): $__env->incrementLoopIndices(); $loop = $__env->getLastLoop(); ?>
                        <option value="<?php echo e($cat->id); ?>"><?php echo e($cat->name); ?></option>
                        <?php endforeach; $__env->popLoop(); $loop = $__env->getLastLoop(); ?>
                    </select>
                </div>
            </div>
            <div>
                <label class="block text-zinc-400 mb-1">Description</label>
                <textarea name="description" rows="2" placeholder="Ingredients, preparation details, flavor profile..." class="w-full bg-zinc-950 border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-purple-500"></textarea>
            </div>
            <div class="grid grid-cols-3 gap-3">
                <div>
                    <label class="block text-zinc-400 mb-1">Price (₹) *</label>
                    <input type="number" step="0.01" name="price" required placeholder="18.50" class="w-full bg-zinc-950 border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-purple-500">
                </div>
                <div>
                    <label class="block text-zinc-400 mb-1">Prep Time (mins)</label>
                    <input type="number" name="preparation_time" value="15" class="w-full bg-zinc-950 border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-purple-500">
                </div>
                <div>
                    <label class="block text-zinc-400 mb-1">Spicy Level</label>
                    <select name="spicy_level" class="w-full bg-zinc-950 border border-white/10 rounded-xl px-3 py-2 text-zinc-300 focus:outline-none focus:border-purple-500">
                        <option value="NONE">None</option>
                        <option value="MILD">Mild</option>
                        <option value="MEDIUM">Medium</option>
                        <option value="HOT">Hot</option>
                        <option value="EXTRA_HOT">Extra Hot</option>
                    </select>
                </div>
            </div>
            <div>
                <label class="block text-zinc-400 mb-1">Image URL</label>
                <input type="url" name="image_url" placeholder="https://..." class="w-full bg-zinc-950 border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-purple-500">
            </div>
            <div class="flex items-center gap-6 pt-2">
                <label class="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" name="is_veg" value="1" checked class="accent-emerald-500">
                    <span class="text-zinc-300 font-semibold">Vegetarian</span>
                </label>
                <label class="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" name="is_available" value="1" checked class="accent-purple-500">
                    <span class="text-zinc-300 font-semibold">Available</span>
                </label>
                <label class="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" name="is_featured" value="1" class="accent-amber-500">
                    <span class="text-zinc-300 font-semibold">Featured Dish</span>
                </label>
            </div>
            <div class="flex items-center justify-end gap-2 pt-3 border-t border-white/5">
                <button type="button" onclick="document.getElementById('createModal').classList.add('hidden')" class="px-4 py-2 rounded-xl bg-zinc-800 text-zinc-400 hover:text-white">Cancel</button>
                <button type="submit" class="px-5 py-2 rounded-xl purple-blue-gradient text-white font-semibold">Add Dish</button>
            </div>
        </form>
    </div>
</div>

<!-- Edit Menu Item Modal -->
<div id="editModal" class="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm hidden">
    <div class="bg-zinc-900 border border-white/10 rounded-2xl w-full max-w-lg p-6 space-y-4 shadow-2xl max-h-[90vh] overflow-y-auto">
        <div class="flex items-center justify-between border-b border-white/5 pb-3">
            <h3 class="text-sm font-bold text-white flex items-center gap-2"><i data-lucide="edit-2" class="w-4 h-4 text-purple-400"></i> Configure Dish</h3>
            <button onclick="document.getElementById('editModal').classList.add('hidden')" class="text-zinc-500 hover:text-white">&times;</button>
        </div>
        <form id="editForm" method="POST" action="" class="space-y-4 text-xs">
            <?php echo csrf_field(); ?>
            <?php echo method_field('PUT'); ?>
            <div class="grid grid-cols-2 gap-3">
                <div>
                    <label class="block text-zinc-400 mb-1">Item Name *</label>
                    <input type="text" id="edit_name" name="name" required class="w-full bg-zinc-950 border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-purple-500">
                </div>
                <div>
                    <label class="block text-zinc-400 mb-1">Category *</label>
                    <select id="edit_category_id" name="category_id" required class="w-full bg-zinc-950 border border-white/10 rounded-xl px-3 py-2 text-zinc-300 focus:outline-none focus:border-purple-500">
                        <?php $__currentLoopData = $categories; $__env->addLoop($__currentLoopData); foreach($__currentLoopData as $cat): $__env->incrementLoopIndices(); $loop = $__env->getLastLoop(); ?>
                        <option value="<?php echo e($cat->id); ?>"><?php echo e($cat->name); ?></option>
                        <?php endforeach; $__env->popLoop(); $loop = $__env->getLastLoop(); ?>
                    </select>
                </div>
            </div>
            <div>
                <label class="block text-zinc-400 mb-1">Description</label>
                <textarea id="edit_description" name="description" rows="2" class="w-full bg-zinc-950 border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-purple-500"></textarea>
            </div>
            <div class="grid grid-cols-3 gap-3">
                <div>
                    <label class="block text-zinc-400 mb-1">Price ($) *</label>
                    <input type="number" step="0.01" id="edit_price" name="price" required class="w-full bg-zinc-950 border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-purple-500">
                </div>
                <div>
                    <label class="block text-zinc-400 mb-1">Prep Time (mins)</label>
                    <input type="number" id="edit_preparation_time" name="preparation_time" class="w-full bg-zinc-950 border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-purple-500">
                </div>
                <div>
                    <label class="block text-zinc-400 mb-1">Spicy Level</label>
                    <select id="edit_spicy_level" name="spicy_level" class="w-full bg-zinc-950 border border-white/10 rounded-xl px-3 py-2 text-zinc-300 focus:outline-none focus:border-purple-500">
                        <option value="NONE">None</option>
                        <option value="MILD">Mild</option>
                        <option value="MEDIUM">Medium</option>
                        <option value="SPICY">Spicy</option>
                        <option value="EXTRA_SPICY">Extra Spicy</option>
                    </select>
                </div>
            </div>
            <div>
                <label class="block text-zinc-400 mb-1">Image URL</label>
                <input type="url" id="edit_image_url" name="image_url" class="w-full bg-zinc-950 border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-purple-500">
            </div>
            <div class="flex items-center gap-6 pt-2">
                <label class="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" id="edit_is_veg" name="is_veg" value="1" class="accent-emerald-500">
                    <span class="text-zinc-300 font-semibold">Vegetarian</span>
                </label>
                <label class="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" id="edit_is_available" name="is_available" value="1" class="accent-purple-500">
                    <span class="text-zinc-300 font-semibold">Available</span>
                </label>
                <label class="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" id="edit_is_featured" name="is_featured" value="1" class="accent-amber-500">
                    <span class="text-zinc-300 font-semibold">Featured Dish</span>
                </label>
            </div>
            <div class="flex items-center justify-end gap-2 pt-3 border-t border-white/5">
                <button type="button" onclick="document.getElementById('editModal').classList.add('hidden')" class="px-4 py-2 rounded-xl bg-zinc-800 text-zinc-400 hover:text-white">Cancel</button>
                <button type="submit" class="px-5 py-2 rounded-xl purple-blue-gradient text-white font-semibold">Save Changes</button>
            </div>
        </form>
    </div>
</div>

<script>
    function openEditModal(item) {
        document.getElementById('editForm').action = '/dashboard/menu/' + item.id;
        document.getElementById('edit_name').value = item.name || '';
        document.getElementById('edit_category_id').value = item.category_id || '';
        document.getElementById('edit_description').value = item.description || '';
        document.getElementById('edit_price').value = item.price || 0;
        document.getElementById('edit_preparation_time').value = item.preparation_time || 15;
        document.getElementById('edit_spicy_level').value = item.spicy_level || 'NONE';
        document.getElementById('edit_image_url').value = item.image_url || '';
        document.getElementById('edit_is_veg').checked = !!item.is_veg;
        document.getElementById('edit_is_available').checked = !!item.is_available;
        document.getElementById('edit_is_featured').checked = !!item.is_featured;
        document.getElementById('editModal').classList.remove('hidden');
    }
</script>
<?php $__env->stopSection(); ?>

<?php echo $__env->make('layouts.app', \Illuminate\Support\Arr::except(get_defined_vars(), ['__data', '__path']))->render(); ?><?php /**PATH F:\SanDiskSecureAccess Vault\projects\restromind-laravel\resources\views/menu/index.blade.php ENDPATH**/ ?>