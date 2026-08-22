"use server";

import { prisma } from "@/lib/prisma";
import { getActiveRestaurant } from "@/lib/restaurant";
import { revalidatePath } from "next/cache";
import { InventoryStatus, OrderStatus, PaymentStatus, PaymentMethod, TableStatus, ReservationStatus, EmployeeRole } from "@prisma/client";

export async function seedDemoData() {
  try {
    const restaurant = await getActiveRestaurant();
    if (!restaurant) return { error: "No active restaurant found." };

    const restaurantId = restaurant.id;
    const ownerId = restaurant.ownerId;

    // Check if data already exists to prevent duplicate seeding
    const existingCategories = await prisma.category.count({ where: { restaurantId } });
    if (existingCategories > 0) {
      return { error: "Demo data has already been loaded for this restaurant." };
    }

    // Update restaurant profile name to "RestroMind Cafe"
    await prisma.restaurant.update({
      where: { id: restaurantId },
      data: {
        name: "RestroMind Cafe",
        ownerName: restaurant.ownerName || "Alexander Wright",
        phone: restaurant.phone || "+1 (555) 234-5678",
        email: restaurant.email || "alexander@restromind.cafe",
        gstNumber: restaurant.gstNumber || "27AAAAA1111A1Z1",
        address: restaurant.address || "100 Grand Boulevard, Suite A, New York, NY",
        openingTime: "08:00",
        closingTime: "23:00",
        currency: "USD",
        timezone: "America/New_York",
      },
    });

    // 1. Create Branches
    const branchesData = [
      { name: "Main Branch", city: "New York", state: "NY", address: "100 Grand Boulevard", phone: "+1 (555) 234-5678", isActive: true },
      { name: "City Branch", city: "Boston", state: "MA", address: "42 Copley Square", phone: "+1 (617) 555-8901", isActive: true },
      { name: "Express Branch", city: "Brooklyn", state: "NY", address: "12 Flatbush Ave", phone: "+1 (718) 555-3456", isActive: true },
    ];

    const branchIds: string[] = [];
    for (const b of branchesData) {
      const branch = await prisma.branch.create({
        data: {
          ...b,
          restaurantId,
        },
      });
      branchIds.push(branch.id);
    }

    // 2. Create Categories
    const categoriesData = [
      { name: "Pizza", description: "Oven-fired pizzas with artisanal crusts", imageUrl: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=400&auto=format&fit=crop&q=60" },
      { name: "Burger", description: "Smoked gourmet burgers with house sauces", imageUrl: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400&auto=format&fit=crop&q=60" },
      { name: "Sandwich", description: "Toasted paninis and classic clubs", imageUrl: "https://images.unsplash.com/photo-1528735602780-2552fd46c7af?w=400&auto=format&fit=crop&q=60" },
      { name: "Fries", description: "Crisp hand-cut potato wedges and fries", imageUrl: "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=400&auto=format&fit=crop&q=60" },
      { name: "Coffee", description: "Specialty beans brewed to perfection", imageUrl: "https://images.unsplash.com/photo-1541167760496-1628856ab772?w=400&auto=format&fit=crop&q=60" },
    ];

    const categoryMap: Record<string, string> = {};

    for (const c of categoriesData) {
      const created = await prisma.category.create({
        data: {
          ...c,
          restaurantId,
          isActive: true,
        },
      });
      categoryMap[c.name] = created.id;
    }

    // 3. Create Menu Items
    const createdMenuItems: { id: string; name: string; price: number }[] = [];
    const menuItemsData = [
      { name: "Truffle Mushroom Pizza", description: "White sauce, cremini mushrooms, truffle glaze", price: 18.99, isVeg: true, isFeatured: true, categoryName: "Pizza" },
      { name: "Margherita Basil Pizza", description: "San Marzano tomatoes, fresh mozzarella, basil", price: 14.99, isVeg: true, isFeatured: false, categoryName: "Pizza" },
      { name: "Double Cheese Smash Burger", description: "Double premium beef patties, cheddar, pickles", price: 12.49, isVeg: false, isFeatured: true, categoryName: "Burger" },
      { name: "Pesto Caprese Panini", description: "Fresh pesto, buffalo mozzarella, vine tomatoes", price: 8.99, isVeg: true, isFeatured: false, categoryName: "Sandwich" },
      { name: "Cold Brew Affogato", description: "Slow-dripped cold brew poured over gelato", price: 6.50, isVeg: true, isFeatured: true, categoryName: "Coffee" },
    ];

    for (const item of menuItemsData) {
      const categoryId = categoryMap[item.categoryName];
      if (!categoryId) continue;

      const created = await prisma.menuItem.create({
        data: {
          name: item.name,
          description: item.description,
          price: item.price,
          isVeg: item.isVeg,
          isFeatured: item.isFeatured,
          imageUrl: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=400&auto=format&fit=crop&q=60",
          categoryId,
          restaurantId,
          isAvailable: true,
        },
      });
      createdMenuItems.push({ id: created.id, name: created.name, price: created.price });
    }

    // 4. Create Suppliers (Module 2)
    const s1 = await prisma.supplier.create({
      data: {
        name: "Arthur Pendelton",
        company: "Fresh Organic Farms",
        mobile: "+1 (555) 901-2345",
        email: "arthur@organicfarms.com",
        gstNumber: "29BBBBB2222B2Z2",
        city: "New York",
        status: "ACTIVE",
        restaurantId,
      },
    });

    const s2 = await prisma.supplier.create({
      data: {
        name: "Maria Garcia",
        company: "Dairy Craft Imports",
        mobile: "+1 (555) 432-1098",
        email: "orders@dairycraft.com",
        gstNumber: "33CCCCC3333C3Z3",
        city: "Boston",
        status: "ACTIVE",
        restaurantId,
      },
    });

    // 5. Create Inventory Items (Module 2)
    const inventoryData = [
      { name: "Organic Mozzarella Cheese", category: "Dairy", quantity: 45, unit: "kg", purchasePrice: 8.5, sellingPrice: 12.0, minStock: 10, currentStock: 45, status: InventoryStatus.IN_STOCK, supplierId: s2.id },
      { name: "Artisanal Wheat Flour", category: "Baking", quantity: 100, unit: "kg", purchasePrice: 2.1, sellingPrice: 4.0, minStock: 25, currentStock: 100, status: InventoryStatus.IN_STOCK, supplierId: s1.id },
      { name: "Truffle Oil Extra Virgin", category: "Oil & Spices", quantity: 4, unit: "Liters", purchasePrice: 45.0, sellingPrice: 65.0, minStock: 5, currentStock: 4, status: InventoryStatus.LOW_STOCK, supplierId: s1.id },
      { name: "Espresso Beans Roasted", category: "Beverages", quantity: 0, unit: "kg", purchasePrice: 14.0, sellingPrice: 22.0, minStock: 8, currentStock: 0, status: InventoryStatus.OUT_OF_STOCK, supplierId: s2.id },
    ];

    for (const inv of inventoryData) {
      await prisma.inventoryItem.create({
        data: {
          ...inv,
          restaurantId,
        },
      });
    }

    // 6. Create Customers (Module 2)
    const c1 = await prisma.customer.create({
      data: {
        name: "Sarah Connor",
        mobile: "+1 (555) 888-1122",
        email: "sarah.c@gmail.com",
        address: "742 Evergreen Terrace",
        totalOrders: 12,
        totalSpending: 284.50,
        loyaltyPoints: 28,
        restaurantId,
      },
    });

    const c2 = await prisma.customer.create({
      data: {
        name: "John Wick",
        mobile: "+1 (555) 999-3344",
        email: "continental@wick.io",
        address: "1 Wall Street",
        totalOrders: 8,
        totalSpending: 412.00,
        loyaltyPoints: 41,
        restaurantId,
      },
    });

    // 7. Create Tables (Module 2)
    const table1 = await prisma.table.create({
      data: {
        tableNumber: "T-01",
        name: "Window Booth 1",
        capacity: 4,
        status: TableStatus.OCCUPIED,
        branchId: branchIds[0],
        qrCode: "https://restromind.ai/dinein?table=T-01",
        restaurantId,
      },
    });

    const table2 = await prisma.table.create({
      data: {
        tableNumber: "T-02",
        name: "Center Table 2",
        capacity: 2,
        status: TableStatus.AVAILABLE,
        branchId: branchIds[0],
        qrCode: "https://restromind.ai/dinein?table=T-02",
        restaurantId,
      },
    });

    // 8. Create Orders & Invoices (Module 2)
    const order1 = await prisma.order.create({
      data: {
        orderNumber: "ORD-#1001",
        orderType: "DINE_IN",
        status: OrderStatus.PREPARING,
        paymentStatus: PaymentStatus.PAID,
        paymentMethod: PaymentMethod.CARD,
        subtotal: 31.48,
        tax: 1.57,
        gstAmount: 1.57,
        discount: 0,
        totalAmount: 34.62,
        customerId: c1.id,
        tableId: table1.id,
        branchId: branchIds[0],
        restaurantId,
        items: {
          create: [
            { itemName: "Truffle Mushroom Pizza", quantity: 1, unitPrice: 18.99 },
            { itemName: "Double Cheese Smash Burger", quantity: 1, unitPrice: 12.49 },
          ],
        },
      },
    });

    const order2 = await prisma.order.create({
      data: {
        orderNumber: "ORD-#1002",
        orderType: "TAKEAWAY",
        status: OrderStatus.PENDING,
        paymentStatus: PaymentStatus.PENDING,
        paymentMethod: PaymentMethod.UPI,
        subtotal: 14.99,
        tax: 0.75,
        gstAmount: 0.75,
        discount: 2.00,
        totalAmount: 14.49,
        customerId: c2.id,
        branchId: branchIds[0],
        restaurantId,
        items: {
          create: [
            { itemName: "Margherita Basil Pizza", quantity: 1, unitPrice: 14.99 },
          ],
        },
      },
    });

    // 9. Create Reservations (Module 2)
    await prisma.reservation.create({
      data: {
        customerName: "Diana Prince",
        customerMobile: "+1 (555) 777-6655",
        customerEmail: "diana@amazon.org",
        persons: 4,
        date: new Date().toISOString().split("T")[0],
        time: "19:30",
        status: ReservationStatus.CONFIRMED,
        tableId: table1.id,
        customerId: c2.id,
        restaurantId,
      },
    });

    // 10. Create Employees (Module 2)
    const emp1 = await prisma.employee.create({
      data: {
        fullName: "Chef Gordon Ramsay",
        email: "gordon@restromind.cafe",
        phone: "+1 (555) 111-9988",
        role: EmployeeRole.CHEF,
        salary: 4500,
        status: true,
        performanceScore: 4.9,
        branchId: branchIds[0],
        restaurantId,
      },
    });

    await prisma.employee.create({
      data: {
        fullName: "Emma Watson",
        email: "emma@restromind.cafe",
        phone: "+1 (555) 222-3344",
        role: EmployeeRole.CASHIER,
        salary: 2800,
        status: true,
        performanceScore: 4.8,
        branchId: branchIds[0],
        restaurantId,
      },
    });

    // Mark attendance
    await prisma.attendanceRecord.create({
      data: {
        employeeId: emp1.id,
        date: new Date().toISOString().split("T")[0],
        clockIn: "08:15 AM",
        status: "PRESENT",
      },
    });

    // Audit Log
    await prisma.auditLog.create({
      data: {
        userId: ownerId,
        action: "LOAD_DEMO_DATA",
        details: "Loaded full presentation demo dataset including inventory, suppliers, orders, tables, reservations, and staff.",
      },
    });

    revalidatePath("/dashboard");
    return { success: true, message: "RestroMind Cafe seeded with full Module 1 & Module 2 demo data!" };
  } catch (error: any) {
    console.error("Demo seeding error:", error);
    return { error: error?.message || "Failed to load demo data." };
  }
}
