import { ConvexError } from "convex/values";

export type AuthFlow = "signIn" | "signUp";

export function getReadableAuthError(error: unknown, flow: AuthFlow): string {
  const rawMessage =
    error instanceof ConvexError
      ? typeof error.data === "string"
        ? error.data
        : error.message
      : error instanceof Error
        ? error.message
        : "";

  const normalized = rawMessage.toLowerCase();

  if (flow === "signIn") {
    if (
      normalized.includes("invalidaccountid") ||
      normalized.includes("invalidsecret") ||
      normalized.includes("invalid credentials") ||
      normalized.includes("could not verify") ||
      (normalized.includes("account") && normalized.includes("not found"))
    ) {
      return "No account found with that email and password.";
    }
    return "We couldn't sign you in right now. Please try again.";
  }

  if (
    normalized.includes("already exists") ||
    normalized.includes("accountexists") ||
    normalized.includes("duplicate")
  ) {
    return "An account with this email already exists.";
  }

  if (normalized.includes("password") && normalized.includes("short")) {
    return "Choose a slightly longer password and try again.";
  }

  return "We couldn't create your account right now. Please try again.";
}