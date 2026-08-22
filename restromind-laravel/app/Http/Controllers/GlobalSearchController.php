<?php

namespace App\Http\Controllers;

use App\Models\Branch;
use App\Models\Category;
use App\Models\MenuItem;
use App\Models\Customer;
use App\Models\Order;
use App\Models\InventoryItem;
use App\Models\User;
use App\Models\Restaurant;
use Illuminate\Http\Request;

class GlobalSearchController extends Controller
{
    public function index(Request $request)
    {
        $user = $request->user() ?? User::first();
        $restaurant = $user ? $user->restaurant : Restaurant::first();

        $queryStr = trim($request->get('query', ''));

        $results = [
            'branches' => collect(),
            'categories' => collect(),
            'menuItems' => collect(),
            'customers' => collect(),
            'orders' => collect(),
            'inventory' => collect(),
        ];

        if ($queryStr !== '') {
            $results['branches'] = Branch::where('restaurant_id', $restaurant->id)
                ->where(function ($q) use ($queryStr) {
                    $q->where('name', 'like', "%{$queryStr}%")
                      ->orWhere('city', 'like', "%{$queryStr}%")
                      ->orWhere('address', 'like', "%{$queryStr}%");
                })->take(5)->get();

            $results['categories'] = Category::where('restaurant_id', $restaurant->id)
                ->where(function ($q) use ($queryStr) {
                    $q->where('name', 'like', "%{$queryStr}%")
                      ->orWhere('description', 'like', "%{$queryStr}%");
                })->take(5)->get();

            $results['menuItems'] = MenuItem::where('restaurant_id', $restaurant->id)
                ->where(function ($q) use ($queryStr) {
                    $q->where('name', 'like', "%{$queryStr}%")
                      ->orWhere('description', 'like', "%{$queryStr}%");
                })->with('category')->take(5)->get();

            $results['customers'] = Customer::where('restaurant_id', $restaurant->id)
                ->where(function ($q) use ($queryStr) {
                    $q->where('name', 'like', "%{$queryStr}%")
                      ->orWhere('phone', 'like', "%{$queryStr}%")
                      ->orWhere('email', 'like', "%{$queryStr}%");
                })->take(5)->get();

            $results['orders'] = Order::where('restaurant_id', $restaurant->id)
                ->where(function ($q) use ($queryStr) {
                    $q->where('order_number', 'like', "%{$queryStr}%")
                      ->orWhere('status', 'like', "%{$queryStr}%");
                })->take(5)->get();

            $results['inventory'] = InventoryItem::where('restaurant_id', $restaurant->id)
                ->where(function ($q) use ($queryStr) {
                    $q->where('name', 'like', "%{$queryStr}%")
                      ->orWhere('category', 'like', "%{$queryStr}%");
                })->take(5)->get();
        }

        return view('search.index', compact('restaurant', 'queryStr', 'results'));
    }
}
