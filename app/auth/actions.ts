"use server";

import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/prisma";
import { loginSchema, registerSchema, forgotPasswordSchema } from "@/lib/validations/auth";
import { redirect } from "next/navigation";
import { Role } from "@prisma/client";

function mapAuthError(message: string): string {
  const msg = message.toLowerCase();
  if (msg.includes("invalid login credentials")) {
    return "The email or password you entered is incorrect. Please check your credentials and try again.";
  }
  if (msg.includes("email not confirmed")) {
    return "Your email address has not been verified yet. Please check your inbox for the confirmation link.";
  }
  if (msg.includes("user already registered") || msg.includes("already exists")) {
    return "An account with this email address has already been registered.";
  }
  if (msg.includes("rate limit")) {
    return "Too many requests. Please wait a moment before trying again.";
  }
  return message;
}

export async function loginAction(formData: unknown) {
  const result = loginSchema.safeParse(formData);

  if (!result.success) {
    return { error: result.error.errors[0].message };
  }

  const { email, password } = result.data;
  const supabase = await createClient();

  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    return { error: mapAuthError(error.message) };
  }

  if (!data.user) {
    return { error: "Authentication failed. User not found." };
  }

  let dbUser;
  try {
    dbUser = await prisma.user.findUnique({
      where: { supabaseId: data.user.id },
    });

    if (!dbUser) {
      dbUser = await prisma.user.create({
        data: {
          supabaseId: data.user.id,
          email: data.user.email || email,
          fullName: (data.user.user_metadata?.full_name as string) || "Restaurant User",
          role: Role.RESTAURANT_OWNER,
        },
      });
    }
  } catch (dbError) {
    console.error("Database user retrieval/sync failure during login:", dbError);
    dbUser = {
      id: "temp-session-id",
      email: data.user.email || email,
      fullName: (data.user.user_metadata?.full_name as string) || "Restaurant User",
      role: Role.RESTAURANT_OWNER,
      avatarUrl: null,
    };
  }

  return {
    success: true,
    user: {
      id: dbUser.id,
      email: dbUser.email,
      fullName: dbUser.fullName,
      role: dbUser.role,
      avatarUrl: dbUser.avatarUrl,
    },
  };
}

export async function registerAction(formData: unknown) {
  const result = registerSchema.safeParse(formData);

  if (!result.success) {
    return { error: result.error.errors[0].message };
  }

  const { email, password, fullName, phone, role } = result.data;
  const supabase = await createClient();

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        full_name: fullName,
        phone,
        role,
      },
    },
  });

  if (error) {
    return { error: mapAuthError(error.message) };
  }

  if (!data.user) {
    return { error: "Registration failed. Please try again." };
  }

  // Sync user creation with Prisma ORM
  try {
    const dbRole = (role as Role) || Role.RESTAURANT_OWNER;
    await prisma.user.create({
      data: {
        supabaseId: data.user.id,
        email,
        fullName,
        phone,
        role: dbRole,
      },
    });
  } catch (err: unknown) {
    console.error("Prisma user creation error:", err);
    // User exists or Prisma sync error - Supabase user was created
  }

  return {
    success: true,
    message: "Registration successful! You can now log in.",
  };
}

export async function forgotPasswordAction(formData: unknown) {
  const result = forgotPasswordSchema.safeParse(formData);

  if (!result.success) {
    return { error: result.error.errors[0].message };
  }

  const { email } = result.data;
  const supabase = await createClient();

  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/auth/callback?next=/auth/reset-password`,
  });

  if (error) {
    return { error: mapAuthError(error.message) };
  }

  return {
    success: true,
    message: "Password reset link sent to your email.",
  };
}

export async function logoutAction() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/auth/login");
}
