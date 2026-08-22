@extends('layouts.app')

@section('title', 'RestroMind AI - POS Billing System')

@section('content')
<div x-data="posBilling()" class="space-y-6">
    <!-- Header -->
    <div class="glass-card p-6 rounded-2xl border border-white/5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
            <div class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-teal-500/10 text-teal-300 border border-teal-500/20 mb-2">
                <i data-lucide="receipt" class="w-3.5 h-3.5 text-teal-400"></i> Laravel POS Billing Engine
            </div>
            <h1 class="text-2xl font-extrabold text-white tracking-tight">Point-of-Sale Checkout Terminal</h1>
            <p class="text-xs text-zinc-400">Add dishes to register, compute 5% GST & discounts, accept Cash/Card/UPI, and print invoices in Indian Rupees (₹).</p>
        </div>
    </div>

    <!-- POS Layout -->
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <!-- Left: Dish Menu Register (7 cols) -->
        <div class="lg:col-span-7 space-y-4">
            <input type="text" x-model="search" placeholder="Search menu dishes..." class="w-full p-3 rounded-xl bg-zinc-900 border border-white/10 text-xs text-white placeholder-zinc-500 focus:border-purple-500">

            <div class="grid grid-cols-2 sm:grid-cols-3 gap-3 max-h-[500px] overflow-y-auto pr-1">
                @foreach($menuItems as $item)
                    <button @click="addToCart({{ json_encode($item) }})" x-show="!search || '{{ addslashes(strtolower($item->name)) }}'.includes(search.toLowerCase())" class="glass-card p-3 rounded-xl border border-white/5 hover:border-purple-500/30 text-left transition-all flex flex-col justify-between h-28">
                        <div>
                            <span class="text-[9px] text-zinc-500 font-bold uppercase">{{ $item->category->name ?? 'General' }}</span>
                            <div class="font-bold text-xs text-white leading-tight mt-0.5 line-clamp-2">{{ $item->name }}</div>
                        </div>
                        <div class="flex items-center justify-between border-t border-white/5 pt-2">
                            <span class="font-black text-emerald-400 text-xs">₹{{ number_format($item->price, 2) }}</span>
                            <span class="text-[10px] bg-purple-500/10 text-purple-300 px-2 py-0.5 rounded-full font-bold">+ Add</span>
                        </div>
                    </button>
                @endforeach
            </div>
        </div>

        <!-- Right: Checkout Cart & Invoice (5 cols) -->
        <div class="lg:col-span-5 glass-card p-5 rounded-2xl border border-white/5 space-y-4 flex flex-col justify-between">
            <div class="space-y-3">
                <div class="flex items-center justify-between border-b border-white/5 pb-3">
                    <h3 class="font-extrabold text-sm text-white flex items-center gap-2">
                        <i data-lucide="shopping-bag" class="w-4 h-4 text-purple-400"></i> Active Register Cart
                    </h3>
                    <span class="text-xs text-purple-400 font-bold" x-text="cart.length + ' Items'"></span>
                </div>

                <!-- Customer & Payment Selectors -->
                <div class="grid grid-cols-2 gap-2 text-xs">
                    <div>
                        <label class="text-[10px] text-zinc-400 font-bold block mb-1">Customer</label>
                        <select x-model="selectedCustomer" class="w-full p-2 rounded-xl bg-zinc-900 border border-white/10 text-white text-xs">
                            <option value="">Walk-in Guest</option>
                            @foreach($customers as $c)
                                <option value="{{ $c->id }}">{{ $c->name }}</option>
                            @endforeach
                        </select>
                    </div>
                    <div>
                        <label class="text-[10px] text-zinc-400 font-bold block mb-1">Payment Method</label>
                        <select x-model="paymentMethod" class="w-full p-2 rounded-xl bg-zinc-900 border border-white/10 text-white text-xs font-bold">
                            <option value="UPI">UPI</option>
                            <option value="CASH">CASH</option>
                            <option value="CARD">CARD</option>
                        </select>
                    </div>
                </div>

                <!-- Cart Line Items -->
                <div class="space-y-2 max-h-[180px] overflow-y-auto pr-1">
                    <template x-if="cart.length === 0">
                        <div class="p-6 text-center text-xs text-zinc-500 italic border border-dashed border-white/5 rounded-xl">
                            Cart is empty. Click dishes on the left to add items.
                        </div>
                    </template>
                    <template x-for="(item, index) in cart" :key="index">
                        <div class="flex items-center justify-between p-2 rounded-xl bg-zinc-900/60 border border-white/5 text-xs">
                            <span class="truncate font-bold text-white max-w-[120px]" x-text="item.name"></span>
                            <div class="flex items-center gap-2">
                                <button @click="updateQty(index, -1)" class="h-5 w-5 rounded bg-zinc-800 text-white font-bold text-xs">-</button>
                                <span class="font-bold text-white" x-text="item.quantity"></span>
                                <button @click="updateQty(index, 1)" class="h-5 w-5 rounded bg-zinc-800 text-white font-bold text-xs">+</button>
                                <span class="font-bold text-emerald-400 ml-1" x-text="'₹' + (item.price * item.quantity).toFixed(2)"></span>
                            </div>
                        </div>
                    </template>
                </div>

                <!-- Calculation Summary -->
                <div class="border-t border-white/5 pt-3 space-y-2 text-xs">
                    <div class="flex justify-between text-zinc-400">
                        <span>Subtotal:</span>
                        <span class="font-bold text-white" x-text="'₹' + subtotal().toFixed(2)"></span>
                    </div>
                    <div class="flex justify-between text-zinc-400">
                        <span>GST (5%):</span>
                        <span class="font-bold text-white" x-text="'+₹' + gst().toFixed(2)"></span>
                    </div>
                    <div class="flex justify-between text-zinc-400 items-center">
                        <span>Discount (₹):</span>
                        <input type="number" min="0" x-model.number="discount" class="w-20 p-1 rounded bg-zinc-900 border border-white/10 text-white text-right text-xs">
                    </div>
                    <div class="flex justify-between text-base font-extrabold text-white border-t border-white/10 pt-2">
                        <span>Grand Total:</span>
                        <span class="text-emerald-400" x-text="'₹' + grandTotal().toFixed(2)"></span>
                    </div>
                </div>
            </div>

            <button @click="checkout()" :disabled="cart.length === 0" class="w-full purple-blue-gradient text-white font-extrabold text-xs py-3 rounded-xl shadow-lg disabled:opacity-50">
                Generate Invoice & Print Bill
            </button>
        </div>
    </div>
</div>
@endsection

@push('scripts')
<script>
    function posBilling() {
        return {
            search: '',
            cart: [],
            selectedCustomer: '',
            paymentMethod: 'UPI',
            discount: 0,
            addToCart(item) {
                let existing = this.cart.find(c => c.id === item.id);
                if (existing) {
                    existing.quantity++;
                } else {
                    this.cart.push({ id: item.id, name: item.name, price: item.price, quantity: 1 });
                }
            },
            updateQty(index, delta) {
                this.cart[index].quantity += delta;
                if (this.cart[index].quantity <= 0) {
                    this.cart.splice(index, 1);
                }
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
            async checkout() {
                let response = await fetch("{{ route('billing.generate') }}", {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        "X-CSRF-TOKEN": document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || "{{ csrf_token() }}"
                    },
                    body: JSON.stringify({
                        order_type: "DINE_IN",
                        payment_method: this.paymentMethod,
                        customer_id: this.selectedCustomer || null,
                        discount: this.discount,
                        items: this.cart.map(i => ({ menu_item_id: i.id, quantity: i.quantity }))
                    })
                });
                let data = await response.json();
                if (data.success) {
                    alert("🎉 " + data.message + "\nGrand Total: ₹" + data.invoice.grand_total);
                    this.cart = [];
                }
            }
        }
    }
</script>
@endpush
