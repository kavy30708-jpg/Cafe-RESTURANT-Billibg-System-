"use server";

import { prisma } from "@/lib/prisma";

export async function processAutomaticStockDeduction(orderId: string) {
  try {
    if (!orderId) return { success: false, reason: "No order ID provided." };

    // 1. Fetch order details with items
    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: {
        items: true,
      },
    });

    if (!order) return { success: false, reason: "Order not found." };

    // 2. Idempotency Check: verify if stock transactions already exist for this order
    const existingTxCount = await prisma.stockTransaction.count({
      where: { orderId: order.id },
    });

    if (existingTxCount > 0) {
      return { success: true, alreadyProcessed: true };
    }

    let deductedCount = 0;

    // 3. For each order item, find recipe and deduct stock
    for (const orderItem of order.items) {
      const recipe = await prisma.recipe.findFirst({
        where: {
          restaurantId: order.restaurantId,
          branchId: order.branchId,
          menuItemId: orderItem.menuItemId,
        },
        include: {
          ingredients: {
            include: { stockItem: true },
          },
        },
      });

      if (!recipe || !recipe.ingredients || recipe.ingredients.length === 0) {
        continue;
      }

      for (const ing of recipe.ingredients) {
        const totalDeduction = ing.quantity * orderItem.quantity;
        if (totalDeduction <= 0) continue;

        const stockItem = ing.stockItem;
        if (!stockItem) continue;

        const qtyBefore = stockItem.currentQuantity;
        const qtyAfter = Math.max(0, qtyBefore - totalDeduction);

        // Update Stock Item quantity
        await prisma.stockItem.update({
          where: { id: stockItem.id },
          data: { currentQuantity: qtyAfter },
        });

        // Record Stock Transaction
        await prisma.stockTransaction.create({
          data: {
            restaurantId: order.restaurantId,
            branchId: order.branchId,
            stockItemId: stockItem.id,
            orderId: order.id,
            type: "STOCK_OUT",
            reason: "KITCHEN_USAGE",
            quantity: totalDeduction,
            quantityBefore: qtyBefore,
            quantityAfter: qtyAfter,
            purchasePrice: stockItem.purchasePrice,
            notes: `Auto stock deduction for Order #${order.orderNumber} (${orderItem.name} x${orderItem.quantity})`,
            userName: "System (Auto Usage)",
          },
        });

        deductedCount++;
      }
    }

    return { success: true, deductedCount };
  } catch (error) {
    console.error("Error in processAutomaticStockDeduction:", error);
    return { success: false, error: String(error) };
  }
}
