<?php $__env->startSection('title', 'Branch Index - RestroMind AI'); ?>

<?php $__env->startSection('content'); ?>
<div class="space-y-6">
    <!-- Header -->
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
            <h1 class="text-2xl font-bold flex items-center gap-2">
                <i data-lucide="building-2" class="w-6 h-6 text-purple-400"></i> Branch Index
            </h1>
            <p class="text-xs text-zinc-400 mt-1">Establish, configure, and assign management controls for physical outlets.</p>
        </div>
        <button onclick="document.getElementById('createModal').classList.remove('hidden')" class="purple-blue-gradient hover:opacity-95 text-white text-xs font-semibold px-5 py-2.5 rounded-xl shadow-lg shadow-purple-500/10 flex items-center gap-2 self-start sm:self-auto">
            <i data-lucide="plus" class="w-4 h-4"></i> Establish Branch
        </button>
    </div>

    <?php if(session('success')): ?>
    <div class="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs px-4 py-3 rounded-xl flex items-center gap-2">
        <i data-lucide="check-circle" class="w-4 h-4 shrink-0"></i> <?php echo e(session('success')); ?>

    </div>
    <?php endif; ?>

    <!-- Filters Bar -->
    <form method="GET" action="<?php echo e(route('branches.index')); ?>" class="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div class="relative">
            <i data-lucide="search" class="w-4 h-4 text-zinc-500 absolute left-3.5 top-3"></i>
            <input type="text" name="search" value="<?php echo e(request('search')); ?>" placeholder="Search branch name, city, address..." class="w-full bg-zinc-900 border border-white/10 rounded-xl pl-10 pr-4 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-purple-500">
        </div>
        <div>
            <select name="status" onchange="this.form.submit()" class="w-full bg-zinc-900 border border-white/10 rounded-xl px-4 py-2 text-xs text-zinc-300 focus:outline-none focus:border-purple-500">
                <option value="all" <?php echo e(request('status') == 'all' ? 'selected' : ''); ?>>All Statuses</option>
                <option value="true" <?php echo e(request('status') == 'true' ? 'selected' : ''); ?>>Active Outlets</option>
                <option value="false" <?php echo e(request('status') == 'false' ? 'selected' : ''); ?>>Inactive Outlets</option>
            </select>
        </div>
        <div>
            <select name="sort" onchange="this.form.submit()" class="w-full bg-zinc-900 border border-white/10 rounded-xl px-4 py-2 text-xs text-zinc-300 focus:outline-none focus:border-purple-500">
                <option value="newest" <?php echo e(request('sort') == 'newest' ? 'selected' : ''); ?>>Sort: Newest First</option>
                <option value="name-asc" <?php echo e(request('sort') == 'name-asc' ? 'selected' : ''); ?>>Sort: Name (A-Z)</option>
                <option value="name-desc" <?php echo e(request('sort') == 'name-desc' ? 'selected' : ''); ?>>Sort: Name (Z-A)</option>
                <option value="city-asc" <?php echo e(request('sort') == 'city-asc' ? 'selected' : ''); ?>>Sort: City (A-Z)</option>
            </select>
        </div>
    </form>

    <!-- Table Container -->
    <div class="glass-card rounded-2xl border border-white/5 overflow-hidden shadow-2xl">
        <div class="overflow-x-auto">
            <table class="w-full text-left border-collapse">
                <thead>
                    <tr class="border-b border-white/5 bg-white/5 text-[10px] text-zinc-400 font-bold uppercase tracking-wider">
                        <th class="px-6 py-4">Branch Outlet</th>
                        <th class="px-6 py-4">Address / Area</th>
                        <th class="px-6 py-4">Authorized Manager</th>
                        <th class="px-6 py-4 text-center">Status</th>
                        <th class="px-6 py-4 text-right">Actions</th>
                    </tr>
                </thead>
                <tbody class="divide-y divide-white/5 text-xs text-zinc-300">
                    <?php $__empty_1 = true; $__currentLoopData = $branches; $__env->addLoop($__currentLoopData); foreach($__currentLoopData as $branch): $__env->incrementLoopIndices(); $loop = $__env->getLastLoop(); $__empty_1 = false; ?>
                    <tr class="hover:bg-white/5 transition-colors">
                        <td class="px-6 py-4">
                            <div class="font-bold text-white"><?php echo e($branch->name); ?></div>
                            <?php if($branch->phone): ?>
                            <div class="text-[10px] text-zinc-500 flex items-center gap-1 mt-1 font-mono">
                                <i data-lucide="phone" class="w-3 h-3 text-zinc-500"></i> <?php echo e($branch->phone); ?>

                            </div>
                            <?php endif; ?>
                        </td>
                        <td class="px-6 py-4">
                            <div class="flex items-center gap-1.5 text-zinc-400">
                                <i data-lucide="map-pin" class="w-3.5 h-3.5 text-purple-400 shrink-0"></i>
                                <span><?php echo e($branch->address ? $branch->address . ($branch->city ? ', '.$branch->city : '') : 'Address unassigned'); ?></span>
                            </div>
                        </td>
                        <td class="px-6 py-4">
                            <?php if($branch->manager): ?>
                            <div class="flex items-center gap-2">
                                <div class="w-7 h-7 rounded-full bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400 text-xs font-bold">
                                    <i data-lucide="shield" class="w-3.5 h-3.5"></i>
                                </div>
                                <div>
                                    <div class="font-semibold text-zinc-200"><?php echo e($branch->manager->name); ?></div>
                                    <div class="text-[9px] text-zinc-500 font-mono"><?php echo e($branch->manager->email); ?></div>
                                </div>
                            </div>
                            <?php else: ?>
                            <span class="inline-flex items-center text-[10px] bg-zinc-900 border border-white/5 text-zinc-500 px-2.5 py-0.5 rounded-full font-medium">Unassigned</span>
                            <?php endif; ?>
                        </td>
                        <td class="px-6 py-4 text-center">
                            <form method="POST" action="<?php echo e(route('branches.toggle', $branch->id)); ?>" class="inline">
                                <?php echo csrf_field(); ?>
                                <button type="submit" class="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full border <?php echo e($branch->is_active ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' : 'bg-zinc-800 border-white/10 text-zinc-500'); ?>">
                                    <?php echo e($branch->is_active ? 'Active' : 'Inactive'); ?>

                                </button>
                            </form>
                        </td>
                        <td class="px-6 py-4 text-right">
                            <div class="flex items-center justify-end gap-2">
                                <button onclick="openEditModal(<?php echo e(json_encode($branch)); ?>)" class="p-1.5 text-zinc-400 hover:text-white hover:bg-white/5 rounded-lg">
                                    <i data-lucide="edit-2" class="w-4 h-4"></i>
                                </button>
                                <form method="POST" action="<?php echo e(route('branches.destroy', $branch->id)); ?>" onsubmit="return confirm('Delete this branch outlet?');" class="inline">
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
                        <td colspan="5" class="p-12 text-center text-zinc-500 text-xs">No branch outlets found. Create your first physical location above.</td>
                    </tr>
                    <?php endif; ?>
                </tbody>
            </table>
        </div>
        <div class="px-6 py-4 border-t border-white/5 bg-white/5 text-xs text-zinc-500">
            <?php echo e($branches->links()); ?>

        </div>
    </div>
</div>

<!-- Establish Branch Modal -->
<div id="createModal" class="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm hidden">
    <div class="bg-zinc-900 border border-white/10 rounded-2xl w-full max-w-md p-6 space-y-4 shadow-2xl">
        <div class="flex items-center justify-between border-b border-white/5 pb-3">
            <h3 class="text-sm font-bold text-white flex items-center gap-2"><i data-lucide="building-2" class="w-4 h-4 text-purple-400"></i> Establish New Branch</h3>
            <button onclick="document.getElementById('createModal').classList.add('hidden')" class="text-zinc-500 hover:text-white">&times;</button>
        </div>
        <form method="POST" action="<?php echo e(route('branches.store')); ?>" class="space-y-4 text-xs">
            <?php echo csrf_field(); ?>
            <div>
                <label class="block text-zinc-400 mb-1">Branch Name *</label>
                <input type="text" name="name" required placeholder="Downtown Flagship" class="w-full bg-zinc-950 border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-purple-500">
            </div>
            <div class="grid grid-cols-2 gap-3">
                <div>
                    <label class="block text-zinc-400 mb-1">Contact Phone</label>
                    <input type="text" name="phone" placeholder="+1 (555) 234-5601" class="w-full bg-zinc-950 border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-purple-500">
                </div>
                <div>
                    <label class="block text-zinc-400 mb-1">City</label>
                    <input type="text" name="city" placeholder="Springfield" class="w-full bg-zinc-950 border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-purple-500">
                </div>
            </div>
            <div>
                <label class="block text-zinc-400 mb-1">Address</label>
                <input type="text" name="address" placeholder="101 Main Street" class="w-full bg-zinc-950 border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-purple-500">
            </div>
            <div>
                <label class="block text-zinc-400 mb-1">Assign Manager</label>
                <select name="manager_id" class="w-full bg-zinc-950 border border-white/10 rounded-xl px-3 py-2 text-zinc-300 focus:outline-none focus:border-purple-500">
                    <option value="">Unassigned</option>
                    <?php $__currentLoopData = $managers; $__env->addLoop($__currentLoopData); foreach($__currentLoopData as $manager): $__env->incrementLoopIndices(); $loop = $__env->getLastLoop(); ?>
                    <option value="<?php echo e($manager->id); ?>"><?php echo e($manager->name); ?> (<?php echo e($manager->email); ?>)</option>
                    <?php endforeach; $__env->popLoop(); $loop = $__env->getLastLoop(); ?>
                </select>
            </div>
            <div class="flex items-center gap-2">
                <input type="checkbox" name="is_active" id="create_is_active" value="1" checked class="accent-purple-500">
                <label for="create_is_active" class="text-zinc-300 font-semibold">Active Outlet Status</label>
            </div>
            <div class="flex items-center justify-end gap-2 pt-3 border-t border-white/5">
                <button type="button" onclick="document.getElementById('createModal').classList.add('hidden')" class="px-4 py-2 rounded-xl bg-zinc-800 text-zinc-400 hover:text-white">Cancel</button>
                <button type="submit" class="px-5 py-2 rounded-xl purple-blue-gradient text-white font-semibold">Create Branch</button>
            </div>
        </form>
    </div>
</div>

<!-- Edit Branch Modal -->
<div id="editModal" class="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm hidden">
    <div class="bg-zinc-900 border border-white/10 rounded-2xl w-full max-w-md p-6 space-y-4 shadow-2xl">
        <div class="flex items-center justify-between border-b border-white/5 pb-3">
            <h3 class="text-sm font-bold text-white flex items-center gap-2"><i data-lucide="edit-2" class="w-4 h-4 text-purple-400"></i> Configure Branch</h3>
            <button onclick="document.getElementById('editModal').classList.add('hidden')" class="text-zinc-500 hover:text-white">&times;</button>
        </div>
        <form id="editForm" method="POST" action="" class="space-y-4 text-xs">
            <?php echo csrf_field(); ?>
            <?php echo method_field('PUT'); ?>
            <div>
                <label class="block text-zinc-400 mb-1">Branch Name *</label>
                <input type="text" id="edit_name" name="name" required class="w-full bg-zinc-950 border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-purple-500">
            </div>
            <div class="grid grid-cols-2 gap-3">
                <div>
                    <label class="block text-zinc-400 mb-1">Contact Phone</label>
                    <input type="text" id="edit_phone" name="phone" class="w-full bg-zinc-950 border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-purple-500">
                </div>
                <div>
                    <label class="block text-zinc-400 mb-1">City</label>
                    <input type="text" id="edit_city" name="city" class="w-full bg-zinc-950 border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-purple-500">
                </div>
            </div>
            <div>
                <label class="block text-zinc-400 mb-1">Address</label>
                <input type="text" id="edit_address" name="address" class="w-full bg-zinc-950 border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-purple-500">
            </div>
            <div>
                <label class="block text-zinc-400 mb-1">Assign Manager</label>
                <select id="edit_manager_id" name="manager_id" class="w-full bg-zinc-950 border border-white/10 rounded-xl px-3 py-2 text-zinc-300 focus:outline-none focus:border-purple-500">
                    <option value="">Unassigned</option>
                    <?php $__currentLoopData = $managers; $__env->addLoop($__currentLoopData); foreach($__currentLoopData as $manager): $__env->incrementLoopIndices(); $loop = $__env->getLastLoop(); ?>
                    <option value="<?php echo e($manager->id); ?>"><?php echo e($manager->name); ?> (<?php echo e($manager->email); ?>)</option>
                    <?php endforeach; $__env->popLoop(); $loop = $__env->getLastLoop(); ?>
                </select>
            </div>
            <div class="flex items-center gap-2">
                <input type="checkbox" id="edit_is_active" name="is_active" value="1" class="accent-purple-500">
                <label for="edit_is_active" class="text-zinc-300 font-semibold">Active Outlet Status</label>
            </div>
            <div class="flex items-center justify-end gap-2 pt-3 border-t border-white/5">
                <button type="button" onclick="document.getElementById('editModal').classList.add('hidden')" class="px-4 py-2 rounded-xl bg-zinc-800 text-zinc-400 hover:text-white">Cancel</button>
                <button type="submit" class="px-5 py-2 rounded-xl purple-blue-gradient text-white font-semibold">Save Changes</button>
            </div>
        </form>
    </div>
</div>

<script>
    function openEditModal(branch) {
        document.getElementById('editForm').action = '/dashboard/branches/' + branch.id;
        document.getElementById('edit_name').value = branch.name || '';
        document.getElementById('edit_phone').value = branch.phone || '';
        document.getElementById('edit_city').value = branch.city || '';
        document.getElementById('edit_address').value = branch.address || '';
        document.getElementById('edit_manager_id').value = branch.manager_id || '';
        document.getElementById('edit_is_active').checked = !!branch.is_active;
        document.getElementById('editModal').classList.remove('hidden');
    }
</script>
<?php $__env->stopSection(); ?>

<?php echo $__env->make('layouts.app', \Illuminate\Support\Arr::except(get_defined_vars(), ['__data', '__path']))->render(); ?><?php /**PATH F:\SanDiskSecureAccess Vault\projects\restromind-laravel\resources\views/branches/index.blade.php ENDPATH**/ ?>