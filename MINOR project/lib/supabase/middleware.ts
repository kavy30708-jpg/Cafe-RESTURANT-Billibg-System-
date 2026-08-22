import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  });

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseAnonKey || supabaseUrl.includes("YOUR_") || supabaseAnonKey.includes("YOUR_") || supabaseAnonKey.includes("PASTE_YOUR")) {
    console.warn("Supabase credentials missing or placeholders used inside middleware.");
    return supabaseResponse;
  }

  const supabase = createServerClient(
    supabaseUrl,
    supabaseAnonKey,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(
          cookiesToSet: {
            name: string;
            value: string;
            options?: any;
          }[]
        ) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          );
          supabaseResponse = NextResponse.next({
            request,
          });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  try {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    const isAuthPage = request.nextUrl.pathname.startsWith("/auth");
    const isDashboardPage = request.nextUrl.pathname.startsWith("/dashboard");
    const isCustomerDashboard = request.nextUrl.pathname.startsWith("/customer/dashboard");

    const customerSessionCookie = request.cookies.get("restomind_customer_session")?.value;

    // If customer session exists (guest or customer role) without owner staff auth, block /dashboard access
    if (isDashboardPage) {
      if (customerSessionCookie && !user) {
        const url = request.nextUrl.clone();
        url.pathname = "/customer/dashboard";
        return NextResponse.redirect(url);
      }

      if (!user) {
        const url = request.nextUrl.clone();
        const redirectUrl = request.nextUrl.pathname + request.nextUrl.search;
        url.pathname = "/auth/login";
        url.searchParams.set("next", redirectUrl);
        return NextResponse.redirect(url);
      }
    }

    if (user && isAuthPage && !request.nextUrl.pathname.startsWith("/auth/callback")) {
      const url = request.nextUrl.clone();
      url.pathname = "/dashboard";
      return NextResponse.redirect(url);
    }
  } catch (error) {
    console.error("Supabase auth error in middleware:", error);
  }

  return supabaseResponse;
}
