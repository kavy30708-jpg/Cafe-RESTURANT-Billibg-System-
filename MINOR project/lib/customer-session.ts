import { cookies } from "next/headers";

export interface CustomerTableSession {
  restaurantId: string;
  branchId: string;
  tableId: string;
  tableNumber: string;
}

export interface CustomerAuthSession {
  customerId: string;
  customerName: string;
  customerPhone?: string;
  isGuest: boolean;
  email?: string;
}

const TABLE_COOKIE_NAME = "restomind_table_session";
const AUTH_COOKIE_NAME = "restomind_customer_session";

/**
 * Reads the customer's table session from HTTP cookies.
 */
export async function getCustomerTableSession(): Promise<CustomerTableSession | null> {
  try {
    const cookieStore = await cookies();
    const val = cookieStore.get(TABLE_COOKIE_NAME)?.value;
    if (!val) return null;
    return JSON.parse(val) as CustomerTableSession;
  } catch (err) {
    return null;
  }
}

/**
 * Stores verified table metadata into HTTP cookies for the customer session.
 */
export async function setCustomerTableSession(session: CustomerTableSession): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(TABLE_COOKIE_NAME, JSON.stringify(session), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24, // 24 hours
    sameSite: "lax",
  });
}

/**
 * Reads the customer's auth session from HTTP cookies.
 */
export async function getCustomerAuthSession(): Promise<CustomerAuthSession | null> {
  try {
    const cookieStore = await cookies();
    const val = cookieStore.get(AUTH_COOKIE_NAME)?.value;
    if (!val) return null;
    return JSON.parse(val) as CustomerAuthSession;
  } catch (err) {
    return null;
  }
}

/**
 * Sets customer auth session into HTTP cookies.
 */
export async function setCustomerAuthSession(session: CustomerAuthSession): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(AUTH_COOKIE_NAME, JSON.stringify(session), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7, // 7 days
    sameSite: "lax",
  });
}

/**
 * Clears customer authentication session cookie while leaving table session intact if needed.
 */
export async function clearCustomerAuthSession(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(AUTH_COOKIE_NAME);
}

/**
 * Creates an automatic guest customer session.
 */
export async function createGuestCustomerSession(): Promise<CustomerAuthSession> {
  const guestId = `guest-${crypto.randomUUID()}`;
  const guestSession: CustomerAuthSession = {
    customerId: guestId,
    customerName: "Guest Customer",
    isGuest: true,
  };
  await setCustomerAuthSession(guestSession);
  return guestSession;
}
