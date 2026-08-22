@extends('layouts.customer')

@section('title', 'Offers & Coupons - RestroMind AI Customer Portal')

@section('content')
<div class="space-y-6">
    <!-- Header -->
    <div>
        <h1 class="text-2xl font-bold flex items-center gap-2">
            <i data-lucide="gift" class="h-6 w-6 text-amber-400"></i> Cafe Offers & Promo Codes
        </h1>
        <p class="text-sm text-zinc-400">Unlock special discounts and combo offers on your favorite Indian meals and drinks.</p>
    </div>

    <!-- Offers Grid -->
    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        @foreach($offers as $offer)
        <div class="glass-card p-6 rounded-2xl border border-amber-500/20 bg-gradient-to-br from-amber-500/5 to-purple-500/5 flex flex-col justify-between space-y-4">
            <div class="space-y-2">
                <div class="flex items-center justify-between">
                    <span class="text-xs font-black uppercase tracking-wider text-amber-400 bg-amber-500/10 px-3 py-1 rounded-lg border border-amber-500/20">
                        Code: {{ $offer['code'] }}
                    </span>
                    <span class="text-xl font-black text-amber-400">{{ $offer['discount'] }}</span>
                </div>
                <h3 class="text-base font-bold text-white">{{ $offer['title'] }}</h3>
                <p class="text-xs text-zinc-400">{{ $offer['desc'] }}</p>
            </div>

            <div class="flex items-center justify-between border-t border-white/5 pt-4">
                <span class="text-[10px] text-zinc-500 font-bold uppercase">Valid on Dine-In & Online Checkout</span>
                <a href="{{ route('customer.cart') }}" class="purple-blue-gradient text-white text-xs font-bold px-4 py-2 rounded-xl flex items-center gap-1.5">
                    Apply Code <i data-lucide="arrow-right" class="w-3.5 h-3.5"></i>
                </a>
            </div>
        </div>
        @endforeach
    </div>
</div>
@endsection
