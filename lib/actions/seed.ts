"use server";

import { prisma } from "@/lib/prisma";
import { getActiveRestaurant } from "@/lib/restaurant";
import { revalidatePath } from "next/cache";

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

    for (const b of branchesData) {
      await prisma.branch.create({
        data: {
          ...b,
          restaurantId,
        },
      });
    }

    // 2. Create Categories
    const categoriesData = [
      { name: "Pizza", description: "Oven-fired pizzas with artisanal crusts", imageUrl: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=400&auto=format&fit=crop&q=60" },
      { name: "Burger", description: "Smoked gourmet burgers with house sauces", imageUrl: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400&auto=format&fit=crop&q=60" },
      { name: "Sandwich", description: "Toasted paninis and classic clubs", imageUrl: "https://images.unsplash.com/photo-1528735602780-2552fd46c7af?w=400&auto=format&fit=crop&q=60" },
      { name: "Fries", description: "Crisp hand-cut potato wedges and fries", imageUrl: "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=400&auto=format&fit=crop&q=60" },
      { name: "Coffee", description: "Specialty beans brewed to perfection", imageUrl: "https://images.unsplash.com/photo-1541167760496-1628856ab772?w=400&auto=format&fit=crop&q=60" },
      { name: "Tea", description: "Herbal infusions and traditional milk teas", imageUrl: "https://images.unsplash.com/photo-1576092768241-dec231879fc3?w=400&auto=format&fit=crop&q=60" },
      { name: "Mocktails", description: "Refreshing coolers and fresh juices", imageUrl: "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?w=400&auto=format&fit=crop&q=60" },
      { name: "Dessert", description: "Cakes, lava melts, and sweet treats", imageUrl: "https://images.unsplash.com/photo-1551024601-bec78aea704b?w=400&auto=format&fit=crop&q=60" },
      { name: "Chinese", description: "Authentic Schezwan stirs and hakka woks", imageUrl: "https://images.unsplash.com/photo-1585032226651-759b368d7246?w=400&auto=format&fit=crop&q=60" },
      { name: "South Indian", description: "Crispy crepes and steamed rice cakes", imageUrl: "https://images.unsplash.com/photo-1668236543090-82eba5ee5976?w=400&auto=format&fit=crop&q=60" },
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
    const menuItemsData = [
      // Pizza
      { name: "Truffle Mushroom Pizza", description: "White sauce, cremini mushrooms, truffle glaze, fresh mozzarella", price: 18.99, isVeg: true, isFeatured: true, spicyLevel: "LOW", categoryName: "Pizza" },
      { name: "Margherita Basil Pizza", description: "San Marzano tomatoes, fresh mozzarella, sweet basil, olive oil", price: 14.99, isVeg: true, isFeatured: false, spicyLevel: "LOW", categoryName: "Pizza" },
      // Burger
      { name: "Double Cheese Smash Burger", description: "Double premium beef patties, cheddar, pickles, secret burger glaze", price: 12.49, isVeg: false, isFeatured: true, spicyLevel: "MEDIUM", categoryName: "Burger" },
      { name: "Avocado Veggie Burger", description: "Crispy plant patty, smashed avocado, brioche bun, organic tomatoes", price: 10.99, isVeg: true, isFeatured: false, spicyLevel: "LOW", categoryName: "Burger" },
      // Sandwich
      { name: "Pesto Caprese Panini", description: "Fresh pesto, buffalo mozzarella, vine-ripened tomatoes, pressed sourdough", price: 8.99, isVeg: true, isFeatured: false, spicyLevel: "LOW", categoryName: "Sandwich" },
      { name: "Spicy Club Sandwich", description: "Grilled chicken breast, crispy bacon, iceberg lettuce, hot chili aioli", price: 9.49, isVeg: false, isFeatured: false, spicyLevel: "MEDIUM", categoryName: "Sandwich" },
      // Fries
      { name: "Truffle Parmesan Fries", description: "Thin cut russet potatoes, truffle oil, grated parmesan cheese, parsley", price: 5.99, isVeg: true, isFeatured: false, spicyLevel: "LOW", categoryName: "Fries" },
      { name: "Sweet Potato Wedges", description: "Hand-cut sweet potatoes served with a tangy sweet-chili sour cream", price: 4.99, isVeg: true, isFeatured: false, spicyLevel: "LOW", categoryName: "Fries" },
      // Coffee
      { name: "Cold Brew Affogato", description: "Slow-dripped cold brew coffee poured over a scoop of vanilla bean gelato", price: 6.50, isVeg: true, isFeatured: true, spicyLevel: "LOW", categoryName: "Coffee" },
      { name: "Vanilla Oat Milk Latte", description: "Rich double espresso, steamed barista oat milk, Madagascar vanilla syrup", price: 4.99, isVeg: true, isFeatured: false, spicyLevel: "LOW", categoryName: "Coffee" },
      // Tea
      { name: "Masala Chai Latte", description: "Spiced black tea leaves brewed with ginger, cardamom, and hot milk", price: 3.99, isVeg: true, isFeatured: false, spicyLevel: "LOW", categoryName: "Tea" },
      { name: "Matcha Green Tea", description: "Ceremonial Uji matcha whisked with steamed milk", price: 4.50, isVeg: true, isFeatured: false, spicyLevel: "LOW", categoryName: "Tea" },
      // Mocktails
      { name: "Blueberry Mint Mojito", description: "Fresh muddled blueberries, mint leaves, lime juice, club soda", price: 7.99, isVeg: true, isFeatured: false, spicyLevel: "LOW", categoryName: "Mocktails" },
      { name: "Passionfruit Fizz", description: "Sweet passionfruit puree, sparkling water, lime, and fresh mint", price: 7.99, isVeg: true, isFeatured: false, spicyLevel: "LOW", categoryName: "Mocktails" },
      // Dessert
      { name: "Warm Molten Lava Cake", description: "Decadent chocolate cake with a molten fudge core, served with vanilla scoop", price: 8.50, isVeg: true, isFeatured: true, spicyLevel: "LOW", categoryName: "Dessert" },
      { name: "New York Blueberry Cheesecake", description: "Classic dense cheesecake with graham cracker crust and blueberry compote", price: 8.99, isVeg: true, isFeatured: false, spicyLevel: "LOW", categoryName: "Dessert" },
      // Chinese
      { name: "Schezwan Chili Paneer", description: "Fried paneer cubes tossed with bell peppers, onions, and sharp Schezwan glaze", price: 11.99, isVeg: true, isFeatured: false, spicyLevel: "HIGH", categoryName: "Chinese" },
      { name: "Veg Hakka Noodles", description: "Wok-tossed lo mein noodles with shredded carrots, cabbage, and light soy sauce", price: 10.99, isVeg: true, isFeatured: false, spicyLevel: "MEDIUM", categoryName: "Chinese" },
      // South Indian
      { name: "Crispy Masala Dosa", description: "Fermented crepe filled with potato mash, served with coconut chutney & sambar", price: 9.99, isVeg: true, isFeatured: false, spicyLevel: "MEDIUM", categoryName: "South Indian" },
      { name: "Idli Sambar Combo", description: "Steamed fluffy lentil rice cakes served with hot vegetable stew (sambar)", price: 7.99, isVeg: true, isFeatured: false, spicyLevel: "LOW", categoryName: "South Indian" },
    ];

    for (const item of menuItemsData) {
      const categoryId = categoryMap[item.categoryName];
      if (!categoryId) continue;

      // Auto-assign library mock images
      const images: Record<string, string> = {
        "Truffle Mushroom Pizza": "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=400&auto=format&fit=crop&q=60",
        "Margherita Basil Pizza": "https://images.unsplash.com/photo-1604382354936-07c5d9983bd3?w=400&auto=format&fit=crop&q=60",
        "Double Cheese Smash Burger": "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400&auto=format&fit=crop&q=60",
        "Avocado Veggie Burger": "https://images.unsplash.com/photo-1550547660-d9450f859349?w=400&auto=format&fit=crop&q=60",
        "Pesto Caprese Panini": "https://images.unsplash.com/photo-1528735602780-2552fd46c7af?w=400&auto=format&fit=crop&q=60",
        "Spicy Club Sandwich": "https://images.unsplash.com/photo-1554502078-ef0fc409efce?w=400&auto=format&fit=crop&q=60",
        "Truffle Parmesan Fries": "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=400&auto=format&fit=crop&q=60",
        "Sweet Potato Wedges": "https://images.unsplash.com/photo-1585109649139-366815a0d713?w=400&auto=format&fit=crop&q=60",
        "Cold Brew Affogato": "https://images.unsplash.com/photo-1541167760496-1628856ab772?w=400&auto=format&fit=crop&q=60",
        "Vanilla Oat Milk Latte": "https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=400&auto=format&fit=crop&q=60",
        "Masala Chai Latte": "https://images.unsplash.com/photo-1576092768241-dec231879fc3?w=400&auto=format&fit=crop&q=60",
        "Matcha Green Tea": "https://images.unsplash.com/photo-1536256263959-770b48d82b0a?w=400&auto=format&fit=crop&q=60",
        "Blueberry Mint Mojito": "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?w=400&auto=format&fit=crop&q=60",
        "Passionfruit Fizz": "https://images.unsplash.com/photo-1536935338788-846bb9981813?w=400&auto=format&fit=crop&q=60",
        "Warm Molten Lava Cake": "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=400&auto=format&fit=crop&q=60",
        "New York Blueberry Cheesecake": "https://images.unsplash.com/photo-1524351199679-46cddf530c04?w=400&auto=format&fit=crop&q=60",
        "Schezwan Chili Paneer": "https://images.unsplash.com/photo-1585032226651-759b368d7246?w=400&auto=format&fit=crop&q=60",
        "Veg Hakka Noodles": "https://images.unsplash.com/photo-1618412631525-45a80509a25b?w=400&auto=format&fit=crop&q=60",
        "Crispy Masala Dosa": "https://images.unsplash.com/photo-1668236543090-82eba5ee5976?w=400&auto=format&fit=crop&q=60",
        "Idli Sambar Combo": "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=400&auto=format&fit=crop&q=60",
      };

      await prisma.menuItem.create({
        data: {
          name: item.name,
          description: item.description,
          price: item.price,
          isVeg: item.isVeg,
          isFeatured: item.isFeatured,
          spicyLevel: item.spicyLevel,
          imageUrl: images[item.name] || "https://images.unsplash.com/photo-1498837167922-ddd27525d352?w=400&auto=format&fit=crop&q=60",
          categoryId,
          restaurantId,
          isAvailable: true,
          prepTime: Math.floor(Math.random() * 15) + 10,
        },
      });
    }

    // 4. Create Audit Logs
    const auditLogsData = [
      { action: "ESTABLISH_RESTAURANT", details: "Initialized brand RestroMind Cafe and localization settings." },
      { action: "CREATE_BRANCH", details: "Established Main Branch, City Branch, and Express Branch locations." },
      { action: "CREATE_CATEGORY", details: "Configured 10 menu categories including Pizza, Burgers, Mocktails." },
      { action: "CREATE_MENU_ITEMS", details: "Seeded 20 realistic culinary recipes with automated stock allocations." },
      { action: "LOAD_DEMO_DATA", details: "Pre-populated RestroMind AI with comprehensive presentation sample content." },
    ];

    for (const log of auditLogsData) {
      await prisma.auditLog.create({
        data: {
          userId: ownerId,
          action: log.action,
          details: log.details,
        },
      });
    }

    revalidatePath("/dashboard");
    revalidatePath("/dashboard/branches");
    revalidatePath("/dashboard/categories");
    revalidatePath("/dashboard/menu");
    revalidatePath("/dashboard/profile");

    return { success: true, message: "RestroMind Cafe successfully seeded with demo content!" };
  } catch (error: any) {
    console.error("Demo seeding error:", error);
    return { error: error?.message || "Failed to load demo data." };
  }
}
