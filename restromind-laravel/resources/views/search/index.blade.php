@extends('layouts.app')

@section('title', 'Global Finder - RestroMind AI')

@section('content')
<div class="space-y-6">
    <!-- Title Header -->
    <div>
        <h1 class="text-2xl font-bold flex items-center gap-2">
            <i data-lucide="search" class="h-6 w-6 text-purple-400"></i> Global Finder
        </h1>
        <p class="text-sm text-zinc-400">Search across dishes, categories, and physical outlets simultaneously.</p>
    </div>

    <!-- Unified Search Form -->
    <form method="GET" action="{{ route('search.index') }}" class="flex items-center relative glass-card rounded-2xl border border-white/5 bg-zinc-900/50 p-1 w-full max-w-2xl mx-auto shadow-2xl">
        <i data-lucide="search" class="absolute left-4.5 h-5 w-5 text-zinc-500"></i>
        <input type="text" name="query" value="{{ $queryStr }}" placeholder="Type dish name, category description, branch city..." class="pl-12 bg-transparent border-none text-white focus:outline-none placeholder-zinc-500 w-full text-sm h-12">
        <button type="submit" class="purple-blue-gradient text-white text-xs font-semibold px-5 py-2.5 rounded-xl shadow-lg shadow-purple-500/10 mr-1 shrink-0">
            Search
        </button>
    </form>

    @if($queryStr === '')
    <!-- Empty Initial View -->
    <div class="glass-card rounded-2xl border border-white/5 p-16 text-center space-y-4 flex flex-col items-center max-w-2xl mx-auto mt-6 bg-zinc-950/20">
        <div class="h-12 w-12 rounded-xl bg-white/5 flex items-center justify-center border border-white/10 text-zinc-500 shadow-inner">
            <i data-lucide="sparkles" class="h-6 w-6 text-purple-400"></i>
        </div>
        <div>
            <h3 class="text-sm font-bold text-white">Ready to search</h3>
            <p class="text-xs text-zinc-500 mt-1 max-w-xs mx-auto">
                Start typing above to search the entire restaurant database instantly.
            </p>
        </div>
    </div>
    @else
    <div class="space-y-6">
        <!-- Results Sections -->
        <div class="space-y-8">
            <!-- Dishes Section -->
            @if($results['menuItems']->count() > 0)
            <div class="space-y-3">
                <h3 class="text-xs font-bold text-zinc-500 uppercase tracking-wider flex items-center gap-1.5">
                    <i data-lucide="utensils" class="h-4 w-4 text-blue-400"></i> Menu Items ({{ $results['menuItems']->count() }})
                </h3>
                <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                    @foreach($results['menuItems'] as $item)
                    <a href="{{ route('menu.index') }}" class="glass-card p-4 rounded-xl border border-white/5 flex gap-4 hover:border-purple-500/25 transition-all group cursor-pointer h-full">
                        @if($item->image_url)
                        <img src="{{ $item->image_url }}" alt="{{ $item->name }}" class="h-16 w-16 object-cover rounded-lg shrink-0 border border-white/10">
                        @endif
                        <div class="flex-grow min-w-0 flex flex-col justify-between">
                            <div>
                                <div class="flex items-center justify-between gap-2">
                                    <span class="text-[9px] uppercase font-bold text-blue-400">{{ $item->category->name ?? 'General' }}</span>
                                    <span class="text-[9px] px-1.5 py-0.2 rounded-full border {{ $item->is_available ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 'bg-red-500/10 text-red-400 border-red-500/20' }}">
                                        {{ $item->is_available ? 'In Stock' : 'Out of Stock' }}
                                    </span>
                                </div>
                                <h4 class="text-sm font-bold text-zinc-100 group-hover:text-white truncate mt-0.5">{{ $item->name }}</h4>
                                <p class="text-[11px] text-zinc-400 line-clamp-1 mt-0.5">{{ $item->description }}</p>
                            </div>
                            <div class="text-xs font-extrabold text-white mt-2">₹{{ number_format($item->price, 2) }}</div>
                        </div>
                    </a>
                    @endforeach
                </div>
            </div>
            @endif

            <!-- Categories Section -->
            @if($results['categories']->count() > 0)
            <div class="space-y-3">
                <h3 class="text-xs font-bold text-zinc-500 uppercase tracking-wider flex items-center gap-1.5">
                    <i data-lucide="tag" class="h-4 w-4 text-indigo-400"></i> Categories ({{ $results['categories']->count() }})
                </h3>
                <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
                    @foreach($results['categories'] as $cat)
                    <a href="{{ route('categories.index') }}" class="glass-card p-4 rounded-xl border border-white/5 flex gap-3 hover:border-purple-500/25 transition-all group cursor-pointer h-full items-center">
                        @if($cat->image_url)
                        <img src="{{ $cat->image_url }}" alt="{{ $cat->name }}" class="h-10 w-10 object-cover rounded-lg shrink-0 border border-white/10">
                        @endif
                        <div class="min-w-0">
                            <h4 class="text-sm font-bold text-zinc-100 group-hover:text-white truncate">{{ $cat->name }}</h4>
                            <p class="text-[10px] text-zinc-500 line-clamp-1 mt-0.5">{{ $cat->description ?? 'No description' }}</p>
                        </div>
                    </a>
                    @endforeach
                </div>
            </div>
            @endif

            <!-- Branches Section -->
            @if($results['branches']->count() > 0)
            <div class="space-y-3">
                <h3 class="text-xs font-bold text-zinc-500 uppercase tracking-wider flex items-center gap-1.5">
                    <i data-lucide="building-2" class="h-4 w-4 text-purple-400"></i> Branches ({{ $results['branches']->count() }})
                </h3>
                <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                    @foreach($results['branches'] as $b)
                    <a href="{{ route('branches.index') }}" class="glass-card p-4 rounded-xl border border-white/5 flex flex-col justify-between hover:border-purple-500/25 transition-all group cursor-pointer h-full gap-2">
                        <div class="flex items-start justify-between gap-2">
                            <div>
                                <h4 class="text-sm font-bold text-zinc-100 group-hover:text-white truncate">{{ $b->name }}</h4>
                                <span class="text-[10px] text-zinc-400 flex items-center gap-1 mt-0.5">
                                    <i data-lucide="map-pin" class="h-3 w-3 text-purple-500 shrink-0"></i> {{ $b->address ?? ($b->city ?? 'No Address') }}
                                </span>
                            </div>
                            <span class="text-[9px] px-1.5 py-0.2 rounded-full border uppercase font-bold tracking-wider {{ $b->is_active ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 'bg-zinc-500/10 text-zinc-400 border-zinc-500/20' }}">
                                {{ $b->is_active ? 'Active' : 'Inactive' }}
                            </span>
                        </div>
                        @if($b->phone)
                        <div class="text-[9px] text-zinc-500 font-mono mt-1 flex items-center gap-1">
                            <i data-lucide="phone" class="h-3.5 w-3.5"></i> {{ $b->phone }}
                        </div>
                        @endif
                    </a>
                    @endforeach
                </div>
            </div>
            @endif

            @if($results['menuItems']->isEmpty() && $results['categories']->isEmpty() && $results['branches']->isEmpty())
            <div class="glass-card rounded-2xl border border-white/5 p-16 text-center space-y-4 flex flex-col items-center max-w-2xl mx-auto mt-6 bg-zinc-950/20">
                <div class="h-12 w-12 rounded-xl bg-white/5 flex items-center justify-center border border-white/10 text-zinc-500">
                    <i data-lucide="alert-circle" class="h-6 w-6 text-zinc-600"></i>
                </div>
                <div>
                    <h3 class="text-sm font-bold text-white">No matches found</h3>
                    <p class="text-xs text-zinc-500 mt-1 max-w-xs mx-auto">
                        We couldn't find anything matching &quot;{{ $queryStr }}&quot;. Try adjusting your keywords.
                    </p>
                </div>
            </div>
            @endif
        </div>
    </div>
    @endif
</div>
@endsection
