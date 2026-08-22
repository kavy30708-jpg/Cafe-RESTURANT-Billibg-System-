<?php $__env->startSection('title', 'Shopping Cart - RestroMind AI Customer Portal'); ?>

<?php $__env->startSection('content'); ?>
<div x-data="customerCart()" class="space-y-6">
    <!-- Header -->
    <div class="glass-card p-6 rounded-2xl border border-white/5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
            <h1 class="text-2xl font-bold flex items-center gap-2">
                <i data-lucide="shopping-cart" class="h-6 w-6 text-teal-400"></i> My Cart Register
            </h1>
            <p class="text-sm text-zinc-400">Review selected dishes, apply discount promo codes, and complete your checkout in Indian Rupees (₹).</p>
        </div>
        <a href="<?php echo e(route('customer.menu')); ?>" class="glass-card text-white text-xs font-bold px-4 py-2.5 rounded-xl border border-white/10 flex items-center gap-2 hover:bg-white/5 self-start md:self-auto">
            <i data-lucide="arrow-left" class="w-4 h-4"></i> Add More Dishes
        </a>
    </div>

    <!-- Cart Layout Grid -->
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <!-- Left: Line Items List (8 cols) -->
        <div class="lg:col-span-8 space-y-3">
            <template x-if="cart.length === 0">
                <div class="glass-card p-12 rounded-2xl border border-white/5 text-center space-y-4">
                    <div class="h-12 w-12 rounded-2xl bg-white/5 flex items-center justify-center border border-white/10 mx-auto text-zinc-500">
                        <i data-lucide="shopping-bag" class="w-6 h-6"></i>
                    </div>
                    <div>
                        <h3 class="text-sm font-bold text-white">Your Cart is Currently Empty</h3>
                        <p class="text-xs text-zinc-500 mt-1 max-w-xs mx-auto">Discover authentic Indian cafe snacks, tea, and pizzas on our menu.</p>
                    </div>
                    <a href="<?php echo e(route('customer.menu')); ?>" class="purple-blue-gradient text-white text-xs font-bold px-5 py-2.5 rounded-xl inline-flex items-center gap-2">
                        <i data-lucide="utensils" class="w-4 h-4"></i> Browse Cafe Menu
                    </a>
                </div>
            </template>

            <template x-for="(item, index) in cart" :key="index">
                <div class="glass-card p-4 rounded-2xl border border-white/5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div class="flex items-center gap-3">
                        <div class="h-14 w-14 rounded-xl bg-zinc-900 border border-white/5 overflow-hidden shrink-0">
                            <template x-if="item.image_url">
                                <img :src="item.image_url" :alt="item.name" class="w-full h-full object-cover">
                            </template>
                            <template x-if="!item.image_url">
                                <div class="w-full h-full flex items-center justify-center text-zinc-600"><i data-lucide="utensils" class="w-5 h-5"></i></div>
                            </template>
                        </div>
                        <div>
                            <h3 class="text-xs font-bold text-white" x-text="item.name"></h3>
                            <span class="text-xs font-semibold text-emerald-400" x-text="'₹' + item.price.toFixed(2)"></span>
                        </div>
                    </div>

                    <div class="flex items-center justify-between sm:justify-end gap-4 border-t sm:border-t-0 border-white/5 pt-3 sm:pt-0">
                        <div class="flex items-center gap-2">
                            <button @click="updateQty(index, -1)" class="h-7 w-7 rounded-lg bg-zinc-900 border border-white/10 text-white font-bold hover:bg-white/5 flex items-center justify-center">-</button>
                            <span class="font-bold text-xs text-white px-2" x-text="item.quantity"></span>
                            <button @click="updateQty(index, 1)" class="h-7 w-7 rounded-lg bg-zinc-900 border border-white/10 text-white font-bold hover:bg-white/5 flex items-center justify-center">+</button>
                        </div>

                        <span class="font-black text-xs text-white min-w-[70px] text-right" x-text="'₹' + (item.price * item.quantity).toFixed(2)"></span>

                        <button @click="removeItem(index)" class="p-1.5 text-zinc-500 hover:text-red-400 rounded-lg hover:bg-red-500/10 transition-colors">
                            <i data-lucide="trash-2" class="w-4 h-4"></i>
                        </button>
                    </div>
                </div>
            </template>
        </div>

        <!-- Right: Checkout Summary (4 cols) -->
        <div class="lg:col-span-4 glass-card p-5 rounded-2xl border border-white/5 space-y-4 flex flex-col justify-between">
            <div class="space-y-4">
                <h3 class="text-sm font-bold text-white border-b border-white/5 pb-3 flex items-center gap-2">
                    <i data-lucide="receipt" class="w-4 h-4 text-purple-400"></i> Order Summary
                </h3>

                <!-- Payment Method -->
                <div>
                    <label class="block text-xs font-bold text-zinc-300 mb-1.5">Payment Method</label>
                    <select x-model="paymentMethod" class="w-full bg-zinc-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-purple-500 font-semibold">
                        <option value="UPI">UPI (Google Pay / PhonePe)</option>
                        <option value="CASH">Cash on Delivery / Pickup</option>
                        <option value="CARD">Credit / Debit Card</option>
                    </select>
                </div>

                <!-- Promo Code -->
                <div>
                    <label class="block text-xs font-bold text-zinc-300 mb-1.5">Promo / Offer Code</label>
                    <div class="flex gap-2">
                        <input type="text" x-model="promoCode" placeholder="Enter WELCOME10 or CHAI50" class="w-full bg-zinc-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none uppercase placeholder-zinc-600">
                        <button @click="applyPromo()" class="px-3 py-2 bg-purple-500/20 text-purple-300 border border-purple-500/30 rounded-xl text-xs font-bold hover:bg-purple-500/30">Apply</button>
                    </div>
                </div>

                <!-- Totals -->
                <div class="border-t border-white/5 pt-3 space-y-2 text-xs">
                    <div class="flex justify-between text-zinc-400">
                        <span>Subtotal</span>
                        <span class="font-bold text-white" x-text="'₹' + subtotal().toFixed(2)"></span>
                    </div>
                    <div class="flex justify-between text-zinc-400">
                        <span>GST (5%)</span>
                        <span class="font-bold text-white" x-text="'+₹' + gst().toFixed(2)"></span>
                    </div>
                    <div class="flex justify-between text-zinc-400" x-show="discount > 0">
                        <span>Discount Coupon</span>
                        <span class="font-bold text-emerald-400" x-text="'-₹' + discount.toFixed(2)"></span>
                    </div>
                    <div class="flex justify-between text-base font-extrabold text-white border-t border-white/10 pt-3">
                        <span>Grand Total</span>
                        <span class="text-emerald-400" x-text="'₹' + grandTotal().toFixed(2)"></span>
                    </div>
                </div>
            </div>

            <button @click="submitCheckout()" :disabled="cart.length === 0 || loading" class="w-full purple-blue-gradient hover:opacity-95 text-white font-bold text-xs py-3 rounded-xl shadow-lg shadow-purple-500/20 flex items-center justify-center gap-2 disabled:opacity-50 mt-4">
                <span x-show="!loading">Confirm Order & Pay</span>
                <span x-show="loading" class="flex items-center gap-2"><i data-lucide="loader" class="w-4 h-4 animate-spin"></i> Processing Order...</span>
            </button>
        </div>
    </div>
</div>
<?php $__env->stopSection(); ?>

<?php $__env->startPush('scripts'); ?>
<script>
    function customerCart() {
        return {
            cart: JSON.parse(localStorage.getItem('restromind_customer_cart') || '[]'),
            paymentMethod: 'UPI',
            promoCode: '',
            discount: 0,
            loading: false,

            updateQty(index, delta) {
                this.cart[index].quantity += delta;
                if (this.cart[index].quantity <= 0) {
                    this.cart.splice(index, 1);
                }
                this.save();
            },

            removeItem(index) {
                this.cart.splice(index, 1);
                this.save();
            },

            save() {
                localStorage.setItem('restromind_customer_cart', JSON.stringify(this.cart));
            },

            subtotal() {
                return this.cart.reduce((sum, i) => sum + (i.price * i.quantity), 0);
            },

            gst() {
                return this.subtotal() * 0.05;
            },

            grandTotal() {
                return Math.max(0, this.subtotal() + this.gst() - this.discount);
            },

            applyPromo() {
                let code = this.promoCode.trim().toUpperCase();
                if (code === 'WELCOME10') {
                    this.discount = this.subtotal() * 0.10;
                    alert('🎉 Applied 10% WELCOME10 discount!');
                } else if (code === 'CHAI50') {
                    this.discount = 50;
                    alert('🎉 Applied ₹50 CHAI50 discount!');
                } else {
                    alert('Invalid promo code.');
                }
            },

            async submitCheckout() {
                if (this.cart.length === 0) return;
                this.loading = true;
                try {
                    let response = await fetch("<?php echo e(route('customer.checkout')); ?>", {
                        method: "POST",
                        headers: {
                            "Content-Type": "application/json",
                            "X-CSRF-TOKEN": document.querySelector('meta[name="csrf-token"]').content
                        },
                        body: JSON.stringify({
                            payment_method: this.paymentMethod,
                            discount: this.discount,
                            items: this.cart.map(i => ({ menu_item_id: i.id, quantity: i.quantity }))
                        })
                    });
                    let data = await response.json();
                    if (data.success) {
                        alert("🎉 " + data.message);
                        this.cart = [];
                        this.save();
                        window.location.href = "<?php echo e(route('customer.orders')); ?>";
                    } else {
                        alert(data.error || 'Failed to place order.');
                    }
                } catch(e) {
                    alert('Error submitting order.');
                } finally {
                    this.loading = false;
                }
            }
        }
    }
</script>
<?php $__env->stopPush(); ?>

<?php echo $__env->make('layouts.customer', \Illuminate\Support\Arr::except(get_defined_vars(), ['__data', '__path']))->render(); ?><?php /**PATH F:\SanDiskSecureAccess Vault\projects\restromind-laravel\resources\views/customer/cart.blade.php ENDPATH**/ ?>