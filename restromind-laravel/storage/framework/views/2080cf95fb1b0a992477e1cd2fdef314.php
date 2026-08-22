<?php $__env->startSection('title', 'Culinary Menu - RestroMind AI Customer Portal'); ?>

<?php $__env->startSection('content'); ?>
<div x-data="customerMenu()" class="space-y-6">
    <!-- Header -->
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
            <h1 class="text-2xl font-bold flex items-center gap-2">
                <i data-lucide="utensils" class="h-6 w-6 text-purple-400"></i> Culinary Menu
            </h1>
            <p class="text-sm text-zinc-400">Browse dishes, filter categories, save favorites, and add to your register cart in Indian Rupees (₹).</p>
        </div>
        <a href="<?php echo e(route('customer.cart')); ?>" class="purple-blue-gradient text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow-lg shadow-purple-500/10 flex items-center gap-2 self-start sm:self-auto">
            <i data-lucide="shopping-cart" class="w-4 h-4 text-white"></i> Cart (<span x-text="cartCount()"></span>)
        </a>
    </div>

    <!-- Search & Filter Bar -->
    <div class="grid grid-cols-1 md:grid-cols-12 gap-3">
        <div class="md:col-span-8 relative">
            <i data-lucide="search" class="w-4 h-4 text-zinc-500 absolute left-3.5 top-3.5"></i>
            <input type="text" x-model="search" placeholder="Search dishes (e.g. Masala Chai, Paneer Tikka, Burger)..." class="w-full bg-zinc-900 border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-purple-500">
        </div>
        <div class="md:col-span-4">
            <select x-model="selectedCategory" class="w-full bg-zinc-900 border border-white/10 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-purple-500 font-medium">
                <option value="">All Categories</option>
                <?php $__currentLoopData = $categories; $__env->addLoop($__currentLoopData); foreach($__currentLoopData as $cat): $__env->incrementLoopIndices(); $loop = $__env->getLastLoop(); ?>
                <option value="<?php echo e($cat->id); ?>"><?php echo e($cat->name); ?></option>
                <?php endforeach; $__env->popLoop(); $loop = $__env->getLastLoop(); ?>
            </select>
        </div>
    </div>

    <!-- Category Pills Navigation -->
    <div class="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        <button @click="selectedCategory = ''" :class="selectedCategory === '' ? 'purple-blue-gradient text-white shadow-lg shadow-purple-500/20' : 'bg-zinc-900/60 border border-white/5 text-zinc-400 hover:text-white'" class="px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all">
            All Items
        </button>
        <?php $__currentLoopData = $categories; $__env->addLoop($__currentLoopData); foreach($__currentLoopData as $cat): $__env->incrementLoopIndices(); $loop = $__env->getLastLoop(); ?>
        <button @click="selectedCategory = '<?php echo e($cat->id); ?>'" :class="selectedCategory === '<?php echo e($cat->id); ?>' ? 'purple-blue-gradient text-white shadow-lg shadow-purple-500/20' : 'bg-zinc-900/60 border border-white/5 text-zinc-400 hover:text-white'" class="px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all">
            <?php echo e($cat->name); ?>

        </button>
        <?php endforeach; $__env->popLoop(); $loop = $__env->getLastLoop(); ?>
    </div>

    <!-- Dishes Card Grid -->
    <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        <?php $__currentLoopData = $menuItems; $__env->addLoop($__currentLoopData); foreach($__currentLoopData as $item): $__env->incrementLoopIndices(); $loop = $__env->getLastLoop(); ?>
        <div x-show="matchesFilter('<?php echo e($item->category_id); ?>', '<?php echo e(addslashes(strtolower($item->name))); ?>')" class="glass-card rounded-2xl border border-white/5 p-4 flex flex-col justify-between space-y-3 group hover:border-purple-500/30 transition-all">
            <div class="space-y-3">
                <div class="h-36 rounded-xl bg-zinc-900 border border-white/5 overflow-hidden relative">
                    <?php if($item->image_url): ?>
                    <img src="<?php echo e($item->image_url); ?>" alt="<?php echo e($item->name); ?>" class="object-cover w-full h-full group-hover:scale-105 transition-transform duration-300">
                    <?php else: ?>
                    <div class="w-full h-full flex items-center justify-center text-zinc-700"><i data-lucide="utensils" class="w-8 h-8"></i></div>
                    <?php endif; ?>

                    <div class="absolute top-2 left-2 flex items-center gap-1">
                        <span class="text-[9px] font-extrabold uppercase px-2 py-0.5 rounded-full <?php echo e($item->is_veg ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'bg-rose-500/20 text-rose-400 border border-rose-500/30'); ?>">
                            <?php echo e($item->is_veg ? 'Veg' : 'Non-Veg'); ?>

                        </span>
                        <?php if($item->is_featured): ?>
                        <span class="text-[9px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30 flex items-center gap-1">
                            <i data-lucide="star" class="w-2.5 h-2.5"></i> Featured
                        </span>
                        <?php endif; ?>
                    </div>

                    <button @click="toggleFav(<?php echo e($item->id); ?>)" class="absolute top-2 right-2 p-1.5 rounded-full bg-black/60 text-white hover:text-rose-400 transition-colors">
                        <i data-lucide="heart" class="w-3.5 h-3.5" :class="isFavorite(<?php echo e($item->id); ?>) ? 'fill-rose-500 text-rose-500' : ''"></i>
                    </button>
                </div>

                <div>
                    <span class="text-[9px] font-bold text-purple-400 uppercase tracking-wider"><?php echo e($item->category->name ?? 'General'); ?></span>
                    <h3 class="text-xs font-bold text-white leading-tight mt-0.5"><?php echo e($item->name); ?></h3>
                    <p class="text-[11px] text-zinc-400 line-clamp-2 mt-1"><?php echo e($item->description); ?></p>
                </div>
            </div>

            <div class="flex items-center justify-between pt-2 border-t border-white/5">
                <span class="text-sm font-black text-emerald-400">₹<?php echo e(number_format($item->price, 2)); ?></span>
                <button @click="addToCart(<?php echo e(json_encode($item)); ?>)" class="purple-blue-gradient hover:opacity-95 text-white text-[11px] font-bold px-3.5 py-1.5 rounded-lg shadow-md shadow-purple-500/10 flex items-center gap-1.5">
                    <i data-lucide="plus" class="w-3.5 h-3.5"></i> Add to Cart
                </button>
            </div>
        </div>
        <?php endforeach; $__env->popLoop(); $loop = $__env->getLastLoop(); ?>
    </div>
</div>
<?php $__env->stopSection(); ?>

<?php $__env->startPush('scripts'); ?>
<script>
    function customerMenu() {
        return {
            search: '',
            selectedCategory: '',
            favorites: <?php echo json_encode($userFavoriteIds, 15, 512) ?>,
            cart: JSON.parse(localStorage.getItem('restromind_customer_cart') || '[]'),

            matchesFilter(catId, itemName) {
                let matchCat = !this.selectedCategory || this.selectedCategory == catId;
                let matchSearch = !this.search || itemName.includes(this.search.toLowerCase());
                return matchCat && matchSearch;
            },

            isFavorite(itemId) {
                return this.favorites.includes(itemId);
            },

            async toggleFav(itemId) {
                let res = await fetch("<?php echo e(route('customer.favorites.toggle')); ?>", {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        "X-CSRF-TOKEN": document.querySelector('meta[name="csrf-token"]').content
                    },
                    body: JSON.stringify({ menu_item_id: itemId })
                });
                let data = await res.json();
                if (data.success) {
                    if (data.is_favorite) {
                        this.favorites.push(itemId);
                    } else {
                        this.favorites = this.favorites.filter(id => id !== itemId);
                    }
                }
            },

            addToCart(item) {
                let existing = this.cart.find(i => i.id === item.id);
                if (existing) {
                    existing.quantity++;
                } else {
                    this.cart.push({ id: item.id, name: item.name, price: item.price, quantity: 1, image_url: item.image_url });
                }
                localStorage.setItem('restromind_customer_cart', JSON.stringify(this.cart));
                alert("🛒 Added " + item.name + " to your cart!");
            },

            cartCount() {
                return this.cart.reduce((sum, i) => sum + i.quantity, 0);
            }
        }
    }
</script>
<?php $__env->stopPush(); ?>

<?php echo $__env->make('layouts.customer', \Illuminate\Support\Arr::except(get_defined_vars(), ['__data', '__path']))->render(); ?><?php /**PATH F:\SanDiskSecureAccess Vault\projects\restromind-laravel\resources\views/customer/menu.blade.php ENDPATH**/ ?>