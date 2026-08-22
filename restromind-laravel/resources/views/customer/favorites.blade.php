@extends('layouts.customer')

@section('title', 'My Favorites - RestroMind AI Customer Portal')

@section('content')
<div class="space-y-6">
    <!-- Header -->
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
            <h1 class="text-2xl font-bold flex items-center gap-2">
                <i data-lucide="heart" class="h-6 w-6 text-rose-400"></i> Saved Favorite Dishes
            </h1>
            <p class="text-sm text-zinc-400">Quickly re-order your saved culinary favorites in Indian Rupees (₹).</p>
        </div>
        <a href="{{ route('customer.cart') }}" class="purple-blue-gradient text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow-lg flex items-center gap-2 self-start sm:self-auto">
            <i data-lucide="shopping-cart" class="w-4 h-4"></i> View Cart
        </a>
    </div>

    <!-- Favorites Grid -->
    <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        @forelse($favorites as $fav)
        @if($fav->menuItem)
        <div class="glass-card rounded-2xl border border-white/5 p-4 flex flex-col justify-between space-y-3 group hover:border-rose-500/30 transition-all">
            <div class="space-y-3">
                <div class="h-36 rounded-xl bg-zinc-900 border border-white/5 overflow-hidden relative">
                    @if($fav->menuItem->image_url)
                    <img src="{{ $fav->menuItem->image_url }}" alt="{{ $fav->menuItem->name }}" class="object-cover w-full h-full group-hover:scale-105 transition-transform duration-300">
                    @else
                    <div class="w-full h-full flex items-center justify-center text-zinc-700"><i data-lucide="utensils" class="w-8 h-8"></i></div>
                    @endif

                    <span class="absolute top-2 left-2 text-[9px] font-extrabold uppercase px-2 py-0.5 rounded-full {{ $fav->menuItem->is_veg ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'bg-rose-500/20 text-rose-400 border border-rose-500/30' }}">
                        {{ $fav->menuItem->is_veg ? 'Veg' : 'Non-Veg' }}
                    </span>
                </div>

                <div>
                    <span class="text-[9px] font-bold text-purple-400 uppercase tracking-wider">{{ $fav->menuItem->category->name ?? 'General' }}</span>
                    <h3 class="text-xs font-bold text-white leading-tight mt-0.5">{{ $fav->menuItem->name }}</h3>
                    <p class="text-[11px] text-zinc-400 line-clamp-2 mt-1">{{ $fav->menuItem->description }}</p>
                </div>
            </div>

            <div class="flex items-center justify-between pt-2 border-t border-white/5">
                <span class="text-sm font-black text-emerald-400">₹{{ number_format($fav->menuItem->price, 2) }}</span>
                <a href="{{ route('customer.menu') }}" class="purple-blue-gradient hover:opacity-95 text-white text-[11px] font-bold px-3.5 py-1.5 rounded-lg shadow-md flex items-center gap-1.5">
                    <i data-lucide="plus" class="w-3.5 h-3.5"></i> Add to Cart
                </a>
            </div>
        </div>
        @endif
        @empty
        <div class="col-span-full glass-card p-12 rounded-2xl border border-white/5 text-center space-y-4">
            <div class="h-12 w-12 rounded-2xl bg-white/5 flex items-center justify-center border border-white/10 mx-auto text-rose-400">
                <i data-lucide="heart" class="w-6 h-6"></i>
            </div>
            <div>
                <h3 class="text-sm font-bold text-white">No Favorite Dishes Saved Yet</h3>
                <p class="text-xs text-zinc-500 mt-1 max-w-xs mx-auto">Click the heart icon on any dish in the menu to save your favorites.</p>
            </div>
            <a href="{{ route('customer.menu') }}" class="purple-blue-gradient text-white text-xs font-bold px-5 py-2.5 rounded-xl inline-flex items-center gap-2">
                <i data-lucide="utensils" class="w-4 h-4"></i> Browse Cafe Menu
            </a>
        </div>
        @endforelse
    </div>
</div>
@endsection
