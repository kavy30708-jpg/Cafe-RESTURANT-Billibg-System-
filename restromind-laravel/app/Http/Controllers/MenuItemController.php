<?php

namespace App\Http\Controllers;

use App\Models\MenuItem;
use App\Models\Category;
use App\Models\User;
use App\Models\Restaurant;
use Illuminate\Http\Request;

class MenuItemController extends Controller
{
    public function index(Request $request)
    {
        $user = $request->user() ?? User::first();
        $restaurant = $user ? $user->restaurant : Restaurant::first();

        $query = MenuItem::where('restaurant_id', $restaurant->id)->with('category');

        if ($request->filled('category_id')) {
            $query->where('category_id', $request->category_id);
        }

        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                  ->orWhere('description', 'like', "%{$search}%");
            });
        }

        if ($request->filled('veg_filter')) {
            if ($request->veg_filter === 'veg') {
                $query->where('is_veg', true);
            } elseif ($request->veg_filter === 'non_veg') {
                $query->where('is_veg', false);
            }
        }

        if ($request->filled('availability') && $request->availability !== 'all') {
            $query->where('is_available', $request->availability === 'true' || $request->availability === '1');
        }

        $menuItems = $query->orderBy('created_at', 'desc')->paginate(10)->withQueryString();
        $categories = Category::where('restaurant_id', $restaurant->id)->get();

        return view('menu.index', compact('restaurant', 'menuItems', 'categories'));
    }

    public function store(Request $request)
    {
        $user = $request->user() ?? User::first();
        $restaurant = $user ? $user->restaurant : Restaurant::first();

        $validated = $request->validate([
            'category_id' => 'required|exists:categories,id',
            'name' => 'required|string|max:255',
            'description' => 'nullable|string|max:1000',
            'price' => 'required|numeric|min:0',
            'image_url' => 'nullable|url|max:500',
            'is_veg' => 'nullable|boolean',
            'is_available' => 'nullable|boolean',
            'is_featured' => 'nullable|boolean',
            'spicy_level' => 'nullable|string|in:NONE,MILD,MEDIUM,HOT,EXTRA_HOT',
            'preparation_time' => 'nullable|integer|min:1',
        ]);

        $validated['restaurant_id'] = $restaurant->id;
        $validated['is_veg'] = $request->has('is_veg');
        $validated['is_available'] = $request->has('is_available');
        $validated['is_featured'] = $request->has('is_featured');
        $validated['spicy_level'] = $validated['spicy_level'] ?? 'NONE';
        $validated['preparation_time'] = $validated['preparation_time'] ?? 15;

        MenuItem::create($validated);

        return redirect()->route('menu.index')->with('success', 'Menu item created successfully.');
    }

    public function update(Request $request, MenuItem $menuItem)
    {
        $validated = $request->validate([
            'category_id' => 'required|exists:categories,id',
            'name' => 'required|string|max:255',
            'description' => 'nullable|string|max:1000',
            'price' => 'required|numeric|min:0',
            'image_url' => 'nullable|url|max:500',
            'is_veg' => 'nullable|boolean',
            'is_available' => 'nullable|boolean',
            'is_featured' => 'nullable|boolean',
            'spicy_level' => 'nullable|string|in:NONE,MILD,MEDIUM,HOT,EXTRA_HOT',
            'preparation_time' => 'nullable|integer|min:1',
        ]);

        $validated['is_veg'] = $request->has('is_veg');
        $validated['is_available'] = $request->has('is_available');
        $validated['is_featured'] = $request->has('is_featured');

        $menuItem->update($validated);

        return redirect()->route('menu.index')->with('success', 'Menu item updated successfully.');
    }

    public function toggleAvailability(MenuItem $menuItem)
    {
        $menuItem->is_available = !$menuItem->is_available;
        $menuItem->save();

        return redirect()->route('menu.index')->with('success', 'Menu item availability updated.');
    }

    public function destroy(MenuItem $menuItem)
    {
        $menuItem->delete();
        return redirect()->route('menu.index')->with('success', 'Menu item deleted successfully.');
    }
}
