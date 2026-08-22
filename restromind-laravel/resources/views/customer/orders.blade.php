@extends('layouts.customer')

@section('title', 'My Orders - RestroMind AI Customer Portal')

@section('content')
<div class="space-y-6">
    <!-- Header -->
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
            <h1 class="text-2xl font-bold flex items-center gap-2">
                <i data-lucide="package" class="h-6 w-6 text-blue-400"></i> My Orders History
            </h1>
            <p class="text-sm text-zinc-400">Track your active cafe orders and view past receipts in Indian Rupees (₹).</p>
        </div>
        <a href="{{ route('customer.menu') }}" class="purple-blue-gradient text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow-lg flex items-center gap-2 self-start sm:self-auto">
            <i data-lucide="plus" class="w-4 h-4"></i> Place New Order
        </a>
    </div>

    <!-- Orders Cards List -->
    <div class="space-y-4">
        @forelse($orders as $order)
        <div class="glass-card rounded-2xl border border-white/5 p-5 space-y-4">
            <!-- Header Row -->
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-white/5 pb-3">
                <div class="space-y-1">
                    <div class="flex items-center gap-2">
                        <span class="font-extrabold text-sm text-white">{{ $order->order_number }}</span>
                        <span class="px-2 py-0.5 rounded-full text-[9px] font-bold bg-zinc-800 text-zinc-300">{{ $order->payment_method }}</span>
                    </div>
                    <span class="text-xs text-zinc-400">{{ $order->created_at->format('M d, Y • H:i A') }}</span>
                </div>

                <div class="flex items-center gap-3">
                    <span class="text-base font-extrabold text-emerald-400">₹{{ number_format($order->total_amount, 2) }}</span>
                    <span class="px-3 py-1 rounded-full text-[9px] font-extrabold uppercase border {{ $order->status === 'COMPLETED' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : ($order->status === 'PREPARING' ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' : 'bg-blue-500/10 text-blue-400 border-blue-500/20') }}">
                        {{ $order->status }}
                    </span>
                </div>
            </div>

            <!-- Order Status Timeline Bar -->
            <div class="space-y-1">
                <span class="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Order Progress</span>
                <div class="grid grid-cols-4 gap-1 text-[9px] font-bold text-center text-zinc-400">
                    <div class="py-1 rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">1. Placed</div>
                    <div class="py-1 rounded {{ in_array($order->status, ['PREPARING', 'READY', 'COMPLETED']) ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'bg-zinc-900 border border-white/5' }}">2. Preparing</div>
                    <div class="py-1 rounded {{ in_array($order->status, ['READY', 'COMPLETED']) ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'bg-zinc-900 border border-white/5' }}">3. Ready</div>
                    <div class="py-1 rounded {{ $order->status === 'COMPLETED' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'bg-zinc-900 border border-white/5' }}">4. Completed</div>
                </div>
            </div>

            <!-- Line Items Table -->
            <div class="bg-zinc-900/40 rounded-xl p-3 border border-white/5 space-y-2 text-xs">
                <div class="font-bold text-[10px] text-zinc-400 uppercase tracking-wider border-b border-white/5 pb-1">Items Ordered</div>
                @foreach($order->items as $item)
                <div class="flex items-center justify-between text-zinc-300">
                    <span>{{ $item->item_name }} <span class="text-zinc-500 font-bold">x{{ $item->quantity }}</span></span>
                    <span class="font-bold text-white">₹{{ number_format($item->subtotal ?? ($item->unit_price * $item->quantity), 2) }}</span>
                </div>
                @endforeach
            </div>
        </div>
        @empty
        <div class="glass-card p-12 rounded-2xl border border-white/5 text-center space-y-4">
            <div class="h-12 w-12 rounded-2xl bg-white/5 flex items-center justify-center border border-white/10 mx-auto text-zinc-500">
                <i data-lucide="package" class="w-6 h-6"></i>
            </div>
            <div>
                <h3 class="text-sm font-bold text-white">No Past Orders Found</h3>
                <p class="text-xs text-zinc-500 mt-1 max-w-xs mx-auto">Your completed and active cafe orders will be tracked here.</p>
            </div>
            <a href="{{ route('customer.menu') }}" class="purple-blue-gradient text-white text-xs font-bold px-5 py-2.5 rounded-xl inline-flex items-center gap-2">
                <i data-lucide="utensils" class="w-4 h-4"></i> Browse Cafe Menu
            </a>
        </div>
        @endforelse
    </div>

    @if($orders->hasPages())
    <div class="glass-card rounded-2xl border border-white/5 px-6 py-4 flex items-center justify-between bg-zinc-950/20">
        {{ $orders->links() }}
    </div>
    @endif
</div>
@endsection
