/**
 * Maps raw Supabase authentication error messages to clean, user-friendly language.
 * Helps prevent leaking technical DB details and improves registration/login UX.
 */
export function mapAuthError(message: string): string {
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
