<?php

namespace App\Http\Controllers;

use App\Models\User;
use App\Models\Restaurant;
use App\Models\Category;
use App\Models\MenuItem;
use App\Models\Order;
use App\Models\Favorite;
use App\Models\CustomerNotification;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class CustomerController extends Controller
{
    protected function getRestaurant()
    {
        $user = Auth::user();
        return $user && $user->restaurant ? $user->restaurant : Restaurant::first();
    }

    public function dashboard()
    {
        $user = Auth::user();
        $restaurant = $this->getRestaurant();

        $featuredItems = MenuItem::where('restaurant_id', $restaurant->id)
            ->where('is_available', true)
            ->where('is_featured', true)
            ->with('category')
            ->take(6)
            ->get();

        $recentOrders = Order::where(function ($q) use ($user) {
                $q->where('customer_id', $user->id)
                  ->orWhere('user_id', $user->id);
            })
            ->with('items')
            ->latest()
            ->take(5)
            ->get();

        $favoritesCount = Favorite::where('user_id', $user->id)->count();
        $unreadNotifications = CustomerNotification::where('user_id', $user->id)
            ->where('is_read', false)
            ->count();

        $offers = [
            ['code' => 'WELCOME10', 'discount' => '10% OFF', 'title' => 'First Order Discount', 'desc' => 'Get 10% off on your first cafe order!'],
            ['code' => 'CHAI50', 'discount' => 'Flat ₹50 OFF', 'title' => 'Chai & Snacks Combo', 'desc' => 'Valid on all Indian street food combos over ₹250.'],
        ];

        return view('customer.dashboard', compact('user', 'restaurant', 'featuredItems', 'recentOrders', 'favoritesCount', 'unreadNotifications', 'offers'));
    }

    public function menu(Request $request)
    {
        $user = Auth::user();
        $restaurant = $this->getRestaurant();

        $categories = Category::where('restaurant_id', $restaurant->id)
            ->where('is_active', true)
            ->get();

        $query = MenuItem::where('restaurant_id', $restaurant->id)
            ->where('is_available', true)
            ->with('category');

        if ($request->filled('category')) {
            $query->where('category_id', $request->category);
        }

        if ($request->filled('search')) {
            $search = strtolower($request->search);
            $query->whereRaw('LOWER(name) LIKE ?', ["%{$search}%"]);
        }

        $menuItems = $query->get();
        $userFavoriteIds = Favorite::where('user_id', $user->id)->pluck('menu_item_id')->toArray();

        return view('customer.menu', compact('restaurant', 'categories', 'menuItems', 'userFavoriteIds'));
    }

    public function cart()
    {
        $user = Auth::user();
        $restaurant = $this->getRestaurant();

        return view('customer.cart', compact('restaurant', 'user'));
    }

    public function checkout(Request $request)
    {
        $request->validate([
            'payment_method' => 'required|in:CASH,UPI,CARD',
            'items' => 'required|array|min:1',
            'items.*.menu_item_id' => 'required|exists:menu_items,id',
            'items.*.quantity' => 'required|integer|min:1',
        ]);

        $user = Auth::user();
        $restaurant = $this->getRestaurant();
        $orderNumber = 'ORD-CUST-' . strtoupper(uniqid());

        $subtotal = 0;
        $orderItemsPayload = [];

        foreach ($request->items as $itemData) {
            $menuItem = MenuItem::findOrFail($itemData['menu_item_id']);
            $itemSubtotal = $menuItem->price * $itemData['quantity'];
            $subtotal += $itemSubtotal;

            $orderItemsPayload[] = [
                'menu_item_id' => $menuItem->id,
                'item_name' => $menuItem->name,
                'quantity' => $itemData['quantity'],
                'unit_price' => $menuItem->price,
                'subtotal' => $itemSubtotal,
            ];
        }

        $gstAmount = ($subtotal * 0.05);
        $discount = floatval($request->input('discount', 0));
        $grandTotal = max(0, $subtotal + $gstAmount - $discount);

        $rawBranchId = session('qr_branch_id');
        $rawTableId = session('qr_table_id');

        $sessionBranchId = \App\Models\Branch::find($rawBranchId)?->id 
            ?? \App\Models\Branch::where('restaurant_id', $restaurant->id)->first()?->id;

        $sessionTableId = \App\Models\Table::find($rawTableId)?->id 
            ?? \App\Models\Table::where('restaurant_id', $restaurant->id)->first()?->id;

        $order = Order::create([
            'restaurant_id' => $restaurant->id,
            'branch_id' => $sessionBranchId,
            'table_id' => $sessionTableId,
            'customer_id' => $user->id,
            'user_id' => $user->id,
            'order_number' => $orderNumber,
            'order_type' => 'DINE_IN',
            'status' => 'PENDING',
            'payment_status' => 'PAID',
            'payment_method' => $request->payment_method,
            'subtotal' => $subtotal,
            'gst_amount' => $gstAmount,
            'discount' => $discount,
            'total_amount' => $grandTotal,
        ]);

        foreach ($orderItemsPayload as $item) {
            $order->items()->create($item);
        }

        CustomerNotification::create([
            'user_id' => $user->id,
            'title' => 'Order Placed #' . $order->order_number,
            'message' => 'Your order of ₹' . number_format($grandTotal, 2) . ' has been received and sent to the kitchen.',
            'type' => 'success',
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Order #' . $order->order_number . ' placed successfully!',
            'order' => $order->load('items'),
        ]);
    }

    public function orders()
    {
        $user = Auth::user();
        $restaurant = $this->getRestaurant();

        $orders = Order::where(function ($q) use ($user) {
                $q->where('customer_id', $user->id)
                  ->orWhere('user_id', $user->id);
            })
            ->with('items')
            ->latest()
            ->paginate(10);

        return view('customer.orders', compact('restaurant', 'orders'));
    }

    public function favorites()
    {
        $user = Auth::user();
        $restaurant = $this->getRestaurant();

        $favorites = Favorite::where('user_id', $user->id)
            ->with(['menuItem.category'])
            ->get();

        return view('customer.favorites', compact('restaurant', 'favorites'));
    }

    public function toggleFavorite(Request $request)
    {
        $request->validate([
            'menu_item_id' => 'required|exists:menu_items,id',
        ]);

        $user = Auth::user();
        $existing = Favorite::where('user_id', $user->id)
            ->where('menu_item_id', $request->menu_item_id)
            ->first();

        if ($existing) {
            $existing->delete();
            return response()->json(['success' => true, 'is_favorite' => false, 'message' => 'Removed from favorites.']);
        } else {
            Favorite::create([
                'user_id' => $user->id,
                'menu_item_id' => $request->menu_item_id,
            ]);
            return response()->json(['success' => true, 'is_favorite' => true, 'message' => 'Added to favorites!']);
        }
    }

    public function offers()
    {
        $user = Auth::user();
        $restaurant = $this->getRestaurant();

        $offers = [
            ['code' => 'WELCOME10', 'discount' => '10% OFF', 'title' => 'First Order Discount', 'desc' => 'Get 10% off on your first cafe order!'],
            ['code' => 'CHAI50', 'discount' => 'Flat ₹50 OFF', 'title' => 'Chai & Snacks Combo', 'desc' => 'Valid on all Indian street food combos over ₹250.'],
            ['code' => 'PIZZA20', 'discount' => '20% OFF', 'title' => 'Artisanal Pizza Feast', 'desc' => 'Enjoy 20% off on all Gourmet & Tandoori Paneer Pizzas.'],
        ];

        return view('customer.offers', compact('restaurant', 'offers'));
    }

    public function profile()
    {
        $user = Auth::user();
        $restaurant = $this->getRestaurant();

        return view('customer.profile', compact('restaurant', 'user'));
    }

    public function updateProfile(Request $request)
    {
        $user = Auth::user();

        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'phone' => 'nullable|string|max:50',
            'password' => 'nullable|string|min:6|confirmed',
        ]);

        $user->name = $validated['name'];
        $user->phone = $validated['phone'] ?? $user->phone;

        if (!empty($validated['password'])) {
            $user->password = Hash::make($validated['password']);
        }

        $user->save();

        return back()->with('success', 'Profile information updated successfully!');
    }

    public function notifications()
    {
        $user = Auth::user();
        $restaurant = $this->getRestaurant();

        $notifications = CustomerNotification::where('user_id', $user->id)
            ->latest()
            ->get();

        CustomerNotification::where('user_id', $user->id)->update(['is_read' => true]);

        return view('customer.notifications', compact('restaurant', 'notifications'));
    }
}
