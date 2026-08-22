"use server";

import { prisma } from "@/lib/prisma";
import { getActiveRestaurant } from "@/lib/restaurant";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createAuditLog } from "@/lib/validations/actions/audit";
import { ReservationStatus } from "@prisma/client";

const reservationSchema = z.object({
  customerName: z.string().min(2, "Customer Name must be at least 2 characters"),
  customerMobile: z.string().min(6, "Mobile number must be valid"),
  customerEmail: z.string().email("Invalid email").optional().nullable().or(z.literal("")),
  persons: z.number().min(1, "At least 1 person required"),
  date: z.string().min(1, "Date is required"),
  time: z.string().min(1, "Time is required"),
  tableId: z.string().optional().nullable().or(z.literal("")),
  notes: z.string().optional().nullable(),
  status: z.nativeEnum(ReservationStatus).default(ReservationStatus.PENDING),
});

export async function getReservations(
  query: string = "",
  statusFilter: string = "all",
  page: number = 1,
  limit: number = 10,
  sortBy: string = "createdAt-desc",
  passedRestaurant?: any
) {
  try {
    const restaurant = passedRestaurant || (await getActiveRestaurant());
    if (!restaurant) return { reservations: [], total: 0, pendingCount: 0 };

    const skip = (page - 1) * limit;
    const where: any = { restaurantId: restaurant.id };

    if (query) {
      where.OR = [
        { customerName: { contains: query, mode: "insensitive" } },
        { customerMobile: { contains: query, mode: "insensitive" } },
        { customerEmail: { contains: query, mode: "insensitive" } },
      ];
    }

    if (statusFilter !== "all") {
      where.status = statusFilter;
    }

    let orderBy: any = { createdAt: "desc" };
    if (sortBy === "date-asc") orderBy = { date: "asc" };
    else if (sortBy === "persons-desc") orderBy = { persons: "desc" };

    const [reservations, total, pendingCount] = await Promise.all([
      prisma.reservation.findMany({
        where,
        include: {
          table: { select: { id: true, tableNumber: true, name: true, capacity: true } },
          customer: { select: { id: true, name: true, loyaltyPoints: true } },
        },
        orderBy,
        skip,
        take: limit,
      }),
      prisma.reservation.count({ where }),
      prisma.reservation.count({
        where: {
          restaurantId: restaurant.id,
          status: ReservationStatus.PENDING,
        },
      }),
    ]);

    return { reservations, total, pendingCount };
  } catch (error) {
    console.error("Failed to fetch reservations:", error);
    return { reservations: [], total: 0, pendingCount: 0 };
  }
}

export async function createReservation(formData: unknown) {
  try {
    const restaurant = await getActiveRestaurant();
    if (!restaurant) return { error: "No active restaurant found." };

    const result = reservationSchema.safeParse(formData);
    if (!result.success) {
      return { error: result.error.errors[0].message };
    }

    const data = result.data;

    // Check if customer exists or create link
    let customer = await prisma.customer.findFirst({
      where: {
        restaurantId: restaurant.id,
        mobile: data.customerMobile,
      },
    });

    if (!customer) {
      customer = await prisma.customer.create({
        data: {
          name: data.customerName,
          mobile: data.customerMobile,
          email: data.customerEmail || null,
          restaurantId: restaurant.id,
        },
      });
    }

    const reservation = await prisma.reservation.create({
      data: {
        customerName: data.customerName,
        customerMobile: data.customerMobile,
        customerEmail: data.customerEmail || null,
        persons: data.persons,
        date: data.date,
        time: data.time,
        tableId: data.tableId || null,
        customerId: customer.id,
        notes: data.notes || null,
        status: data.status,
        restaurantId: restaurant.id,
      },
    });

    // Update table status if assigned
    if (data.tableId && data.status === ReservationStatus.CONFIRMED) {
      await prisma.table.update({
        where: { id: data.tableId },
        data: { status: "RESERVED" },
      });
    }

    await createAuditLog(
      "CREATE_RESERVATION",
      `Booked reservation for "${reservation.customerName}" (${reservation.persons} persons on ${reservation.date} at ${reservation.time})`
    );

    revalidatePath("/dashboard/reservations");
    revalidatePath("/dashboard/tables");
    revalidatePath("/dashboard");
    return { success: true, message: "Reservation booked successfully." };
  } catch (error: any) {
    console.error("Create reservation error:", error);
    return { error: error?.message || "Failed to create reservation." };
  }
}

export async function updateReservationStatus(id: string, status: ReservationStatus) {
  try {
    const restaurant = await getActiveRestaurant();
    if (!restaurant) return { error: "Unauthorized." };

    const reservation = await prisma.reservation.update({
      where: { id },
      data: { status },
    });

    if (reservation.tableId) {
      if (status === ReservationStatus.CONFIRMED) {
        await prisma.table.update({
          where: { id: reservation.tableId },
          data: { status: "RESERVED" },
        });
      } else if (status === ReservationStatus.CANCELLED || status === ReservationStatus.COMPLETED) {
        await prisma.table.update({
          where: { id: reservation.tableId },
          data: { status: "AVAILABLE" },
        });
      }
    }

    await createAuditLog(
      "UPDATE_RESERVATION_STATUS",
      `Reservation for "${reservation.customerName}" status set to ${status}`
    );

    revalidatePath("/dashboard/reservations");
    revalidatePath("/dashboard/tables");
    revalidatePath("/dashboard");
    return { success: true, message: `Reservation status changed to ${status}.` };
  } catch (error: any) {
    console.error("Update reservation status error:", error);
    return { error: error?.message || "Failed to update reservation status." };
  }
}

export async function deleteReservation(id: string) {
  try {
    const restaurant = await getActiveRestaurant();
    if (!restaurant) return { error: "Unauthorized." };

    const reservation = await prisma.reservation.delete({
      where: { id },
      select: { customerName: true },
    });

    await createAuditLog(
      "DELETE_RESERVATION",
      `Deleted reservation for "${reservation.customerName}"`
    );

    revalidatePath("/dashboard/reservations");
    revalidatePath("/dashboard");
    return { success: true, message: "Reservation deleted." };
  } catch (error: any) {
    console.error("Delete reservation error:", error);
    return { error: error?.message || "Failed to delete reservation." };
  }
}
