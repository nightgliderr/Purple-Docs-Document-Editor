"use client";

import { useAuthActions } from "@convex-dev/auth/react";
import { FormEvent, useState } from "react";

export function SignIn() {
  const { signIn } = useAuthActions();
  const [step, setStep] = useState<"signIn" | "signUp" | { email: string }>(
    "signIn"
  );
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function handleAuthSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;

    setSubmitting(true);
    setErrorMessage(null);

    const formData = new FormData(event.currentTarget);
    const email = String(formData.get("email") ?? "").trim();
    formData.set("email", email);

    try {
      await signIn("password", formData);
      setStep({ email });
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Could not complete sign in.";
      // When email verification is required, @convex-dev/auth throws after sending the OTP
      if (
        message.toLowerCase().includes("verification") ||
        message.toLowerCase().includes("invalidaccountid")
      ) {
        setStep({ email });
      } else {
        setErrorMessage(message);
      }
    } finally {
      setSubmitting(false);
    }
  }

  async function handleVerifySubmit(
    event: FormEvent<HTMLFormElement>,
    email: string
  ) {
    event.preventDefault();
    if (submitting) return;

    setSubmitting(true);
    setErrorMessage(null);

    const formData = new FormData(event.currentTarget);
    const code = String(formData.get("code") ?? "").trim();
    formData.set("code", code);
    formData.set("email", email);
    formData.set("flow", "email-verification");

    try {
      await signIn("password", formData);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Could not verify code.";
      setErrorMessage(message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F1F3F4] px-4">
      <div className="w-full max-w-md space-y-8 rounded-xl bg-white p-8 shadow-md border border-gray-100">
        {step === "signIn" || step === "signUp" ? (
          <>
            <div className="text-center">
              <h2 className="text-2xl font-bold tracking-tight text-gray-900">
                {step === "signIn" ? "Welcome back" : "Create an account"}
              </h2>
              <p className="mt-2 text-sm text-gray-600">
                {step === "signIn"
                  ? "Sign in to your document workspace"
                  : "Get started with your documents"}
              </p>
            </div>

            <form onSubmit={handleAuthSubmit} className="mt-8 space-y-4">
              {step === "signUp" && (
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Name (Optional)
                  </label>
                  <input
                    name="name"
                    type="text"
                    placeholder="John Doe"
                    className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-900 shadow-sm hover:border-purple-500 focus:border-purple-500 focus:outline-none focus:ring-1 focus:ring-purple-500 sm:text-sm transition-colors"
                  />
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Email
                </label>
                <input
                  name="email"
                  type="email"
                  required
                  placeholder="name@example.com"
                  className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-900 shadow-sm hover:border-purple-500 focus:border-purple-500 focus:outline-none focus:ring-1 focus:ring-purple-500 sm:text-sm transition-colors"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Password
                </label>
                <input
                  name="password"
                  type="password"
                  required
                  placeholder="••••••••"
                  className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-900 shadow-sm hover:border-purple-500 focus:border-purple-500 focus:outline-none focus:ring-1 focus:ring-purple-500 sm:text-sm transition-colors"
                />
              </div>

              <input name="flow" value={step} type="hidden" />

              {errorMessage && (
                <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600 border border-red-200">
                  {errorMessage}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-lg bg-purple-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-purple-500 disabled:opacity-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-600 transition-colors"
              >
                {submitting
                  ? step === "signIn"
                    ? "Signing in..."
                    : "Signing up..."
                  : step === "signIn"
                    ? "Sign in"
                    : "Sign up"}
              </button>

              <div className="text-center pt-2">
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => {
                    setErrorMessage(null);
                    setStep(step === "signIn" ? "signUp" : "signIn");
                  }}
                  className="text-sm text-purple-600 hover:text-purple-500 font-medium transition-colors"
                >
                  {step === "signIn"
                    ? "Don't have an account? Sign up"
                    : "Already have an account? Sign in"}
                </button>
              </div>
            </form>
          </>
        ) : (
          <>
            <div className="text-center">
              <h2 className="text-2xl font-bold tracking-tight text-gray-900">
                Check your email
              </h2>
              <p className="mt-2 text-sm text-gray-600">
                We sent a verification code to{" "}
                <span className="font-semibold text-gray-900">
                  {step.email}
                </span>
              </p>
            </div>

            <form
              onSubmit={(event) => handleVerifySubmit(event, step.email)}
              className="mt-8 space-y-4"
            >
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Verification Code
                </label>
                <input
                  name="code"
                  type="text"
                  required
                  placeholder="Enter code"
                  className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-900 shadow-sm hover:border-purple-500 focus:border-purple-500 focus:outline-none focus:ring-1 focus:ring-purple-500 sm:text-sm transition-colors"
                />
              </div>

              <input name="flow" type="hidden" value="email-verification" />
              <input name="email" value={step.email} type="hidden" />

              {errorMessage && (
                <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600 border border-red-200">
                  {errorMessage}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-lg bg-purple-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-purple-500 disabled:opacity-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-600 transition-colors"
              >
                {submitting ? "Verifying..." : "Continue"}
              </button>

              <div className="text-center pt-2">
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => {
                    setErrorMessage(null);
                    setStep("signIn");
                  }}
                  className="text-sm text-purple-600 hover:text-purple-500 font-medium transition-colors"
                >
                  Cancel
                </button>
              </div>
            </form>
          </>
        )}
      </div>
    </div>
  );
}