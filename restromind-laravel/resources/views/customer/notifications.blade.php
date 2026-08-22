@extends('layouts.customer')

@section('title', 'Notifications - RestroMind AI Customer Portal')

@section('content')
<div class="space-y-6">
    <!-- Header -->
    <div>
        <h1 class="text-2xl font-bold flex items-center gap-2">
            <i data-lucide="bell" class="h-6 w-6 text-indigo-400"></i> Order Notifications & Alerts
        </h1>
        <p class="text-sm text-zinc-400">Stay updated on your live order progress and cafe promotions.</p>
    </div>

    <!-- Notifications List -->
    <div class="space-y-3">
        @forelse($notifications as $n)
        <div class="glass-card p-4 rounded-2xl border border-white/5 flex items-start gap-3">
            <div class="h-9 w-9 rounded-xl bg-purple-500/10 text-purple-400 flex items-center justify-center shrink-0 border border-purple-500/20">
                <i data-lucide="info" class="w-4 h-4"></i>
            </div>
            <div class="space-y-1">
                <h3 class="text-xs font-bold text-white">{{ $n->title }}</h3>
                <p class="text-xs text-zinc-400 leading-relaxed">{{ $n->message }}</p>
                <span class="text-[9px] text-zinc-500 font-medium block pt-1">{{ $n->created_at->diffForHumans() }}</span>
            </div>
        </div>
        @empty
        <div class="glass-card p-12 rounded-2xl border border-white/5 text-center space-y-3">
            <div class="h-10 w-10 rounded-xl bg-white/5 flex items-center justify-center border border-white/10 mx-auto text-zinc-500">
                <i data-lucide="bell-off" class="w-5 h-5"></i>
            </div>
            <div>
                <h3 class="text-xs font-bold text-white">No New Notifications</h3>
                <p class="text-[11px] text-zinc-500 mt-1">Status updates for your cafe orders will appear here.</p>
            </div>
        </div>
        @endforelse
    </div>
</div>
@endsection
