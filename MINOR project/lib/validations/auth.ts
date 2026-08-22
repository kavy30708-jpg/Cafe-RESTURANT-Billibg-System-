import { z } from "zod";

export const RoleEnum = z.enum([
  "SUPER_ADMIN",
  "RESTAURANT_OWNER",
  "BRANCH_MANAGER",
  "POS_OPERATOR",
  "KITCHEN_STAFF",
  "WAITER",
  "CUSTOMER",
]);

export const loginSchema = z.object({
  email: z.string().trim().min(1, "Email is required").email("Please enter a valid email address").max(100, "Email must be less than 100 characters"),
  password: z.string().min(6, "Password must be at least 6 characters").max(100, "Password must be less than 100 characters"),
});

export const registerSchema = z
  .object({
    fullName: z.string().trim().min(2, "Full name must be at least 2 characters").max(50, "Full name must be less than 50 characters"),
    email: z.string().trim().min(1, "Email is required").email("Please enter a valid email address").max(100, "Email must be less than 100 characters"),
    phone: z
      .string()
      .trim()
      .optional()
      .or(z.literal(""))
      .refine(
        (val) => !val || /^\+?[0-9\s\-()]{7,20}$/.test(val),
        { message: "Please enter a valid phone number" }
      ),
    role: RoleEnum.default("RESTAURANT_OWNER"),
    password: z.string().min(6, "Password must be at least 6 characters").max(100, "Password must be less than 100 characters"),
    confirmPassword: z.string().min(6, "Confirm password is required"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export const forgotPasswordSchema = z.object({
  email: z.string().trim().min(1, "Email is required").email("Please enter a valid email address").max(100, "Email must be less than 100 characters"),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;
