"use server";

import { prisma } from "@/lib/prisma";
import { getActiveRestaurant } from "@/lib/restaurant";
import { revalidatePath } from "next/cache";
import { z } from "zod";

import { createAuditLog } from "@/lib/validations/actions/audit";

const branchSchema = z.object({
  name: z.string().min(2, "Branch Name must be at least 2 characters"),
  address: z.string().optional().nullable(),
  phone: z.string().optional().nullable(),
  city: z.string().optional().nullable(),
  state: z.string().optional().nullable(),
  zipCode: z.string().optional().nullable(),
  country: z.string().optional().nullable(),
  managerId: z.string().optional().nullable().or(z.literal("")),
});

export async function getBranches(
  query: string = "",
  isActive: string = "all",
  page: number = 1,
  limit: number = 5,
  sortBy: string = "createdAt-desc",
  passedRestaurant?: any
) {
  try {
    const restaurant = passedRestaurant || await getActiveRestaurant();
    if (!restaurant) return { branches: [], total: 0 };

    const skip = (page - 1) * limit;

    const where: any = {
      restaurantId: restaurant.id,
    };

    if (query) {
      where.OR = [
        { name: { contains: query, mode: "insensitive" } },
        { address: { contains: query, mode: "insensitive" } },
        { phone: { contains: query, mode: "insensitive" } },
        { city: { contains: query, mode: "insensitive" } },
      ];
    }

    if (isActive !== "all") {
      where.isActive = isActive === "true";
    }

    let orderBy: any = { createdAt: "desc" };
    if (sortBy === "name-asc") {
      orderBy = { name: "asc" };
    } else if (sortBy === "name-desc") {
      orderBy = { name: "desc" };
    } else if (sortBy === "city-asc") {
      orderBy = { city: "asc" };
    }

    const [branches, total] = await Promise.all([
      prisma.branch.findMany({
        where,
        select: {
          id: true,
          name: true,
          address: true,
          phone: true,
          city: true,
          state: true,
          zipCode: true,
          country: true,
          isActive: true,
          managers: {
            select: {
              id: true,
              fullName: true,
              email: true,
            },
          },
        },
        orderBy,
        skip,
        take: limit,
      }),
      prisma.branch.count({ where }),
    ]);

    return { branches, total };
  } catch (error) {
    console.error("Failed to get branches:", error);
    return { branches: [], total: 0 };
  }
}

export async function getBranchManagers(passedRestaurant?: any) {
  try {
    const restaurant = passedRestaurant || await getActiveRestaurant();
    if (!restaurant) return [];

    // Return users that are associated with this restaurant workspace (owner or managers of branches)
    return await prisma.user.findMany({
      where: {
        OR: [
          { id: restaurant.ownerId },
          { managedBranch: { restaurantId: restaurant.id } },
        ],
      },
      select: {
        id: true,
        fullName: true,
        email: true,
        role: true,
      },
      orderBy: { fullName: "asc" },
    });
  } catch (error) {
    console.error("Failed to get branch managers:", error);
    return [];
  }
}

export async function createBranch(formData: unknown) {
  try {
    const restaurant = await getActiveRestaurant();
    if (!restaurant) return { error: "No active restaurant found." };

    const result = branchSchema.safeParse(formData);
    if (!result.success) {
      return { error: result.error.errors[0].message };
    }

    const data = result.data;

    // Create the branch
    const branch = await prisma.branch.create({
      data: {
        name: data.name,
        address: data.address || null,
        phone: data.phone || null,
        city: data.city || null,
        state: data.state || null,
        zipCode: data.zipCode || null,
        country: data.country || null,
        restaurantId: restaurant.id,
      },
    });

    // If manager is selected, associate it
    if (data.managerId) {
      await prisma.branch.update({
        where: { id: branch.id },
        data: {
          managers: {
            connect: { id: data.managerId },
          },
        },
      });
      
      // Update manager's role if needed
      await prisma.user.update({
        where: { id: data.managerId },
        data: { managedBranchId: branch.id },
      });
    }

    await createAuditLog(
      "CREATE_BRANCH",
      `Created branch "${branch.name}" in restaurant "${restaurant.name}"`
    );

    revalidatePath("/dashboard/branches");
    return { success: true, message: "Branch created successfully." };
  } catch (error: any) {
    console.error("Create branch error:", error);
    return { error: error?.message || "Failed to create branch." };
  }
}

export async function updateBranch(id: string, formData: unknown) {
  try {
    const restaurant = await getActiveRestaurant();
    if (!restaurant) return { error: "No active restaurant found." };

    // Fetch existing branch belonging strictly to this restaurant workspace
    const existingBranch = await prisma.branch.findFirst({
      where: { id, restaurantId: restaurant.id },
      include: { managers: true },
    });

    if (!existingBranch) return { error: "Branch not found or access denied." };

    const result = branchSchema.safeParse(formData);
    if (!result.success) {
      return { error: result.error.errors[0].message };
    }

    const data = result.data;

    // Update branch details
    await prisma.branch.update({
      where: { id },
      data: {
        name: data.name,
        address: data.address || null,
        phone: data.phone || null,
        city: data.city || null,
        state: data.state || null,
        zipCode: data.zipCode || null,
        country: data.country || null,
      },
    });

    // Handle managers relation update
    const currentManagerId = existingBranch.managers[0]?.id;
    if (currentManagerId !== data.managerId) {
      // Disconnect current manager
      if (currentManagerId) {
        await prisma.branch.update({
          where: { id },
          data: {
            managers: {
              disconnect: { id: currentManagerId },
            },
          },
        });
        await prisma.user.update({
          where: { id: currentManagerId },
          data: { managedBranchId: null },
        });
      }

      // Connect new manager
      if (data.managerId) {
        await prisma.branch.update({
          where: { id },
          data: {
            managers: {
              connect: { id: data.managerId },
            },
          },
        });
        await prisma.user.update({
          where: { id: data.managerId },
          data: { managedBranchId: id },
        });
      }
    }

    await createAuditLog(
      "UPDATE_BRANCH",
      `Updated branch details for "${data.name}"`
    );

    revalidatePath("/dashboard/branches");
    return { success: true, message: "Branch updated successfully." };
  } catch (error: any) {
    console.error("Update branch error:", error);
    return { error: error?.message || "Failed to update branch." };
  }
}

export async function toggleBranchStatus(id: string, isActive: boolean) {
  try {
    const restaurant = await getActiveRestaurant();
    if (!restaurant) return { error: "Unauthorized." };

    const existingBranch = await prisma.branch.findFirst({
      where: { id, restaurantId: restaurant.id },
    });

    if (!existingBranch) return { error: "Branch not found or access denied." };

    const branch = await prisma.branch.update({
      where: { id },
      data: { isActive },
    });

    await createAuditLog(
      "TOGGLE_BRANCH_STATUS",
      `Changed branch "${branch.name}" status to ${isActive ? "Active" : "Inactive"}`
    );

    revalidatePath("/dashboard/branches");
    return { success: true, message: `Branch status updated successfully.` };
  } catch (error: any) {
    console.error("Toggle branch status error:", error);
    return { error: error?.message || "Failed to toggle branch status." };
  }
}

export async function deleteBranch(id: string) {
  try {
    const restaurant = await getActiveRestaurant();
    if (!restaurant) return { error: "Unauthorized." };

    // Fetch details strictly belonging to this restaurant
    const branch = await prisma.branch.findFirst({
      where: { id, restaurantId: restaurant.id },
      select: { name: true },
    });

    if (!branch) return { error: "Branch not found or access denied." };

    // Clear user associations first
    await prisma.user.updateMany({
      where: { managedBranchId: id },
      data: { managedBranchId: null },
    });

    await prisma.branch.delete({
      where: { id },
    });

    await createAuditLog(
      "DELETE_BRANCH",
      `Deleted branch "${branch.name}"`
    );

    revalidatePath("/dashboard/branches");
    return { success: true, message: "Branch deleted successfully." };
  } catch (error: any) {
    console.error("Delete branch error:", error);
    return { error: error?.message || "Failed to delete branch." };
  }
}
