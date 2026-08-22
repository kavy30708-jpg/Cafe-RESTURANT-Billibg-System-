<?php

namespace App\Http\Controllers;

use App\Models\Order;
use App\Models\Invoice;
use App\Models\Customer;
use App\Models\Table;
use App\Models\MenuItem;
use Illuminate\Http\Request;

class BillingController extends Controller
{
    public function index(Request $request)
    {
        $user = $request->user() ?? \App\Models\User::first();
        $restaurant = $user ? $user->restaurant : \App\Models\Restaurant::first();

        $customers = Customer::where('restaurant_id', $restaurant->id)->get();
        $tables = Table::where('restaurant_id', $restaurant->id)->get();
        $menuItems = MenuItem::where('restaurant_id', $restaurant->id)
            ->where('is_available', true)
            ->with('category')
            ->get();

        return view('billing.index', compact('restaurant', 'customers', 'tables', 'menuItems'));
    }

    public function generateBill(Request $request)
    {
        $request->validate([
            'order_type' => 'required|in:DINE_IN,TAKEAWAY,DELIVERY',
            'payment_method' => 'required|in:CASH,UPI,CARD',
            'items' => 'required|array|min:1',
            'items.*.menu_item_id' => 'required|exists:menu_items,id',
            'items.*.quantity' => 'required|integer|min:1',
        ]);

        $restaurant = $request->user()->restaurant;
        $orderNumber = 'ORD-' . strtoupper(uniqid());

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

        $gstAmount = ($subtotal * 0.05); // 5% GST
        $discount = floatval($request->input('discount', 0));
        $grandTotal = max(0, $subtotal + $gstAmount - $discount);

        $order = Order::create([
            'restaurant_id' => $restaurant->id,
            'customer_id' => $request->input('customer_id'),
            'table_id' => $request->input('table_id'),
            'order_number' => $orderNumber,
            'order_type' => $request->order_type,
            'status' => 'COMPLETED',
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

        $invoice = Invoice::create([
            'restaurant_id' => $restaurant->id,
            'order_id' => $order->id,
            'invoice_number' => 'INV-' . strtoupper(uniqid()),
            'subtotal' => $subtotal,
            'gst_amount' => $gstAmount,
            'tax_amount' => $gstAmount,
            'discount_amount' => $discount,
            'grand_total' => $grandTotal,
            'payment_method' => $request->payment_method,
            'payment_status' => 'PAID',
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Invoice ' . $invoice->invoice_number . ' generated successfully!',
            'order' => $order->load(['items', 'customer', 'table']),
            'invoice' => $invoice,
        ]);
    }
}
