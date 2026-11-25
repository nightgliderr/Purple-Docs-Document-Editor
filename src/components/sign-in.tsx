"use client";

import { useAuthActions } from "@convex-dev/auth/react";
import { useState } from "react";
 
export function SignIn() {
  const { signIn } = useAuthActions();
  const [step, setStep] = useState<"signIn" | "signUp" | { email: string }>(
    "signIn"
  );
  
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
                {step === "signIn" ? "Sign in to your document workspace" : "Get started with your documents"}
              </p>
            </div>

            <form
              onSubmit={(event) => {
                event.preventDefault();
                const formData = new FormData(event.currentTarget);
                void signIn("password", formData).then(() =>
                  setStep({ email: formData.get("email") as string })
                );
              }}
              className="mt-8 space-y-4"
            >
              {/* Name Input */}
              {step === "signUp" && (
                <div>
                  <label className="block text-sm font-medium text-gray-700">Name (Optional)</label>
                  <input
                    name="name"
                    type="text"
                    placeholder="John Doe"
                    className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-900 shadow-sm hover:border-purple-500 focus:border-purple-500 focus:outline-none focus:ring-1 focus:ring-purple-500 sm:text-sm transition-colors"
                  />
                </div>
              )}
              {/* Email Input */}
              <div>
                <label className="block text-sm font-medium text-gray-700">Email</label>
                <input
                  name="email"
                  type="email"
                  required
                  placeholder="name@example.com"
                  className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-900 shadow-sm hover:border-purple-500 focus:border-purple-500 focus:outline-none focus:ring-1 focus:ring-purple-500 sm:text-sm transition-colors"
                />
              </div>
              {/* Password Input */}
              <div>
                <label className="block text-sm font-medium text-gray-700">Password</label>
                <input
                  name="password"
                  type="password"
                  required
                  placeholder="••••••••"
                  className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-900 shadow-sm hover:border-purple-500 focus:border-purple-500 focus:outline-none focus:ring-1 focus:ring-purple-500 sm:text-sm transition-colors"
                />
              </div>

              <input name="flow" value={step} type="hidden" />

              <button
                type="submit"
                className="w-full rounded-lg bg-purple-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-purple-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-600 transition-colors"
              >
                {step === "signIn" ? "Sign in" : "Sign up"}
              </button>

              <div className="text-center pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setStep(step === "signIn" ? "signUp" : "signIn");
                  }}
                  className="text-sm text-purple-600 hover:text-purple-500 font-medium transition-colors"
                >
                  {step === "signIn" ? "Don't have an account?  Sign up" : "Already have an account?  Sign in"}
                </button>
              </div>
            </form>
          </>
        ) : (
          <>{/* Verification Code */}
            <div className="text-center">
              <h2 className="text-2xl font-bold tracking-tight text-gray-900">
                Check your email
              </h2>
              <p className="mt-2 text-sm text-gray-600">
                We sent a verification code to <span className="font-semibold text-gray-900">{step.email}</span>
              </p>
            </div>

            <form
              onSubmit={(event) => {
                event.preventDefault();
                const formData = new FormData(event.currentTarget);
                void signIn("password", formData);
              }}
              className="mt-8 space-y-4"
            >
              <div>
                <label className="block text-sm font-medium text-gray-700">Verification Code</label>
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

              <button
                type="submit"
                className="w-full rounded-lg bg-purple-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-purple-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-600 transition-colors"
              >
                Continue
              </button>

              <div className="text-center pt-2">
                <button
                  type="button"
                  onClick={() => setStep("signIn")}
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