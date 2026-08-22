@extends('layouts.customer')

@section('title', 'My Profile - RestroMind AI Customer Portal')

@section('content')
<div class="space-y-6">
    <!-- Header -->
    <div>
        <h1 class="text-2xl font-bold flex items-center gap-2">
            <i data-lucide="user" class="h-6 w-6 text-cyan-400"></i> Customer Profile Settings
        </h1>
        <p class="text-sm text-zinc-400">Manage your contact details, delivery address, and security password.</p>
    </div>

    @if(session('success'))
    <div class="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs px-4 py-3 rounded-xl flex items-center gap-2">
        <i data-lucide="check-circle" class="w-4 h-4 shrink-0"></i> {{ session('success') }}
    </div>
    @endif

    <!-- Profile Form Card -->
    <div class="glass-card p-6 rounded-2xl border border-white/5 space-y-6 max-w-2xl">
        <div class="flex items-center gap-4 border-b border-white/5 pb-4">
            <div class="h-14 w-14 rounded-2xl purple-blue-gradient flex items-center justify-center text-white text-xl font-bold">
                {{ strtoupper(substr($user->name, 0, 1)) }}
            </div>
            <div>
                <h2 class="text-base font-bold text-white">{{ $user->name }}</h2>
                <span class="text-xs text-purple-400 font-bold uppercase tracking-wider">Registered Customer Account</span>
            </div>
        </div>

        <form method="POST" action="{{ route('customer.profile.update') }}" class="space-y-4 text-xs">
            @csrf

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                    <label class="block text-zinc-300 font-semibold mb-1">Full Name *</label>
                    <input type="text" name="name" value="{{ old('name', $user->name) }}" required class="w-full bg-zinc-900 border border-white/10 rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-purple-500">
                </div>

                <div>
                    <label class="block text-zinc-300 font-semibold mb-1">Mobile Number</label>
                    <input type="text" name="phone" value="{{ old('phone', $user->phone) }}" placeholder="+91 98765 43210" class="w-full bg-zinc-900 border border-white/10 rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-purple-500">
                </div>
            </div>

            <div>
                <label class="block text-zinc-300 font-semibold mb-1">Email Address (Read-Only)</label>
                <input type="email" value="{{ $user->email }}" disabled class="w-full bg-zinc-950/60 border border-white/5 rounded-xl px-3.5 py-2.5 text-zinc-500 cursor-not-allowed">
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 border-t border-white/5 pt-4">
                <div>
                    <label class="block text-zinc-300 font-semibold mb-1">New Password (Optional)</label>
                    <input type="password" name="password" placeholder="••••••••" class="w-full bg-zinc-900 border border-white/10 rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-purple-500">
                </div>

                <div>
                    <label class="block text-zinc-300 font-semibold mb-1">Confirm New Password</label>
                    <input type="password" name="password_confirmation" placeholder="••••••••" class="w-full bg-zinc-900 border border-white/10 rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-purple-500">
                </div>
            </div>

            <div class="pt-2 flex justify-end">
                <button type="submit" class="purple-blue-gradient text-white text-xs font-bold px-6 py-2.5 rounded-xl shadow-lg shadow-purple-500/10">
                    Save Profile Changes
                </button>
            </div>
        </form>
    </div>
</div>
@endsection
