"use server";

import { prisma } from "@/lib/prisma";
import { getActiveRestaurant } from "@/lib/restaurant";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createAuditLog } from "@/lib/validations/actions/audit";
import { EmployeeRole } from "@prisma/client";

const employeeSchema = z.object({
  fullName: z.string().min(2, "Employee Name must be at least 2 characters"),
  email: z.string().email("Invalid email").optional().nullable().or(z.literal("")),
  phone: z.string().min(6, "Phone number must be valid"),
  role: z.nativeEnum(EmployeeRole).default(EmployeeRole.STAFF),
  salary: z.number().min(0, "Salary must be non-negative"),
  status: z.boolean().default(true),
  hireDate: z.string().optional().nullable(),
  performanceScore: z.number().min(1).max(5).default(5.0),
  branchId: z.string().optional().nullable().or(z.literal("")),
});

export async function getEmployees(
  query: string = "",
  roleFilter: string = "all",
  branchFilter: string = "all",
  page: number = 1,
  limit: number = 10,
  sortBy: string = "fullName-asc",
  passedRestaurant?: any
) {
  try {
    const restaurant = passedRestaurant || (await getActiveRestaurant());
    if (!restaurant) return { employees: [], total: 0 };

    const skip = (page - 1) * limit;
    const where: any = { restaurantId: restaurant.id };

    if (query) {
      where.OR = [
        { fullName: { contains: query, mode: "insensitive" } },
        { phone: { contains: query, mode: "insensitive" } },
        { email: { contains: query, mode: "insensitive" } },
      ];
    }

    if (roleFilter !== "all") {
      where.role = roleFilter;
    }

    if (branchFilter !== "all") {
      where.branchId = branchFilter;
    }

    let orderBy: any = { fullName: "asc" };
    if (sortBy === "salary-desc") orderBy = { salary: "desc" };
    else if (sortBy === "rating-desc") orderBy = { performanceScore: "desc" };
    else if (sortBy === "createdAt-desc") orderBy = { createdAt: "desc" };

    const [employees, total] = await Promise.all([
      prisma.employee.findMany({
        where,
        include: {
          branch: { select: { id: true, name: true } },
          attendances: { take: 5, orderBy: { createdAt: "desc" } },
          leaves: { take: 5, orderBy: { createdAt: "desc" } },
        },
        orderBy,
        skip,
        take: limit,
      }),
      prisma.employee.count({ where }),
    ]);

    return { employees, total };
  } catch (error) {
    console.error("Failed to fetch employees:", error);
    return { employees: [], total: 0 };
  }
}

export async function createEmployee(formData: unknown) {
  try {
    const restaurant = await getActiveRestaurant();
    if (!restaurant) return { error: "No active restaurant found." };

    const result = employeeSchema.safeParse(formData);
    if (!result.success) {
      return { error: result.error.errors[0].message };
    }

    const data = result.data;
    const employee = await prisma.employee.create({
      data: {
        fullName: data.fullName,
        email: data.email || null,
        phone: data.phone,
        role: data.role,
        salary: data.salary,
        status: data.status,
        hireDate: data.hireDate || new Date().toISOString().split("T")[0],
        performanceScore: data.performanceScore,
        branchId: data.branchId || null,
        restaurantId: restaurant.id,
      },
    });

    await createAuditLog(
      "CREATE_EMPLOYEE",
      `Hired employee "${employee.fullName}" as ${employee.role}`
    );

    revalidatePath("/dashboard/employees");
    return { success: true, message: "Employee registered successfully." };
  } catch (error: any) {
    console.error("Create employee error:", error);
    return { error: error?.message || "Failed to add employee." };
  }
}

export async function updateEmployee(id: string, formData: unknown) {
  try {
    const restaurant = await getActiveRestaurant();
    if (!restaurant) return { error: "No active restaurant found." };

    const result = employeeSchema.safeParse(formData);
    if (!result.success) {
      return { error: result.error.errors[0].message };
    }

    const data = result.data;
    const employee = await prisma.employee.update({
      where: { id },
      data: {
        fullName: data.fullName,
        email: data.email || null,
        phone: data.phone,
        role: data.role,
        salary: data.salary,
        status: data.status,
        hireDate: data.hireDate || null,
        performanceScore: data.performanceScore,
        branchId: data.branchId || null,
      },
    });

    await createAuditLog(
      "UPDATE_EMPLOYEE",
      `Updated employee profile for "${employee.fullName}"`
    );

    revalidatePath("/dashboard/employees");
    return { success: true, message: "Employee updated successfully." };
  } catch (error: any) {
    console.error("Update employee error:", error);
    return { error: error?.message || "Failed to update employee." };
  }
}

export async function markAttendance(employeeId: string, status: string = "PRESENT") {
  try {
    const today = new Date().toISOString().split("T")[0];
    const now = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

    const existing = await prisma.attendanceRecord.findFirst({
      where: { employeeId, date: today },
    });

    if (existing) {
      await prisma.attendanceRecord.update({
        where: { id: existing.id },
        data: { clockOut: now, status },
      });
    } else {
      await prisma.attendanceRecord.create({
        data: {
          employeeId,
          date: today,
          clockIn: now,
          status,
        },
      });
    }

    revalidatePath("/dashboard/employees");
    return { success: true, message: "Attendance marked successfully." };
  } catch (error: any) {
    console.error("Mark attendance error:", error);
    return { error: error?.message || "Failed to mark attendance." };
  }
}

export async function submitLeaveRequest(employeeId: string, startDate: string, endDate: string, reason: string) {
  try {
    await prisma.leaveRecord.create({
      data: {
        employeeId,
        startDate,
        endDate,
        reason,
        status: "PENDING",
      },
    });

    revalidatePath("/dashboard/employees");
    return { success: true, message: "Leave request submitted." };
  } catch (error: any) {
    console.error("Submit leave error:", error);
    return { error: error?.message || "Failed to submit leave." };
  }
}

export async function updateLeaveStatus(leaveId: string, status: "APPROVED" | "REJECTED") {
  try {
    await prisma.leaveRecord.update({
      where: { id: leaveId },
      data: { status },
    });

    revalidatePath("/dashboard/employees");
    return { success: true, message: `Leave request ${status.toLowerCase()}.` };
  } catch (error: any) {
    console.error("Update leave error:", error);
    return { error: error?.message || "Failed to update leave status." };
  }
}

export async function deleteEmployee(id: string) {
  try {
    const restaurant = await getActiveRestaurant();
    if (!restaurant) return { error: "Unauthorized." };

    const employee = await prisma.employee.delete({
      where: { id },
      select: { fullName: true },
    });

    await createAuditLog(
      "DELETE_EMPLOYEE",
      `Terminated record for "${employee.fullName}"`
    );

    revalidatePath("/dashboard/employees");
    return { success: true, message: "Employee deleted." };
  } catch (error: any) {
    console.error("Delete employee error:", error);
    return { error: error?.message || "Failed to delete employee." };
  }
}
