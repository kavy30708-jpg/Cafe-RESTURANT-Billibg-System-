<?php

namespace App\Http\Controllers;

use App\Models\User;
use App\Models\Restaurant;
use Illuminate\Http\Request;

class RestaurantProfileController extends Controller
{
    public function index(Request $request)
    {
        $user = $request->user() ?? User::first();
        $restaurant = $user ? $user->restaurant : Restaurant::first();

        return view('profile.index', compact('restaurant'));
    }

    public function update(Request $request)
    {
        $user = $request->user() ?? User::first();
        $restaurant = $user ? $user->restaurant : Restaurant::first();

        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'description' => 'nullable|string|max:1000',
            'logo_url' => 'nullable|url|max:500',
            'email' => 'required|email|max:255',
            'phone' => 'nullable|string|max:50',
            'address' => 'nullable|string|max:500',
            'city' => 'nullable|string|max:255',
            'state' => 'nullable|string|max:255',
            'gst_number' => 'nullable|string|max:100',
            'currency' => 'required|string|max:10',
            'timezone' => 'required|string|max:100',
            'opening_time' => 'nullable|string|max:10',
            'closing_time' => 'nullable|string|max:10',
        ]);

        $restaurant->update($validated);

        return redirect()->route('profile.index')->with('success', 'Restaurant profile updated successfully.');
    }
}
