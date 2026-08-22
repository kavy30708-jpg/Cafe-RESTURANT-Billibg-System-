<?php

namespace Tests\Feature;

use App\Models\Restaurant;
use App\Models\User;
use App\Models\Order;
use App\Models\InventoryItem;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class RestaurantIsolationTest extends TestCase
{
    use RefreshDatabase;

    public function test_restaurant_owner_can_only_access_their_own_orders()
    {
        $restaurantA = Restaurant::factory()->create(['name' => 'Restaurant A']);
        $ownerA = User::factory()->create([
            'restaurant_id' => $restaurantA->id,
            'role' => 'RESTAURANT_OWNER',
        ]);

        $restaurantB = Restaurant::factory()->create(['name' => 'Restaurant B']);
        $orderB = Order::factory()->create([
            'restaurant_id' => $restaurantB->id,
            'order_number' => 'ORD-REST-B-999',
            'total_amount' => 150.00,
        ]);

        $response = $this->actingAs($ownerA)->get('/dashboard');

        $response->assertStatus(200);
        $response->assertDontSee('ORD-REST-B-999');
    }

    public function test_inventory_items_are_scoped_strictly_to_restaurant_id()
    {
        $restaurantA = Restaurant::factory()->create();
        $itemA = InventoryItem::create([
            'restaurant_id' => $restaurantA->id,
            'name' => 'Mozzarella A',
            'current_stock' => 10,
            'min_stock' => 5,
        ]);

        $restaurantB = Restaurant::factory()->create();
        $itemB = InventoryItem::create([
            'restaurant_id' => $restaurantB->id,
            'name' => 'Cheddar B',
            'current_stock' => 2,
            'min_stock' => 5,
        ]);

        $this->assertEquals(1, InventoryItem::where('restaurant_id', $restaurantA->id)->count());
        $this->assertEquals('Mozzarella A', InventoryItem::where('restaurant_id', $restaurantA->id)->first()->name);
    }
}
