import { convexAuth } from "@convex-dev/auth/server";
import { Password } from "@convex-dev/auth/providers/Password";
import { ResendOTP } from "./ResendOTP";
import { internal } from "./_generated/api";

export const { auth, signIn, signOut, store, isAuthenticated } = convexAuth({
  providers: [
    Password({
      verify: ResendOTP,
    }),
  ],
  callbacks: {
    async createOrUpdateUser(ctx, args) {
      if (args.existingUserId !== null) {
        return args.existingUserId;
      }
      const name = typeof args.profile.name === "string" ? args.profile.name : undefined;
      await ctx.scheduler.runAfter(0, internal.emails.sendWelcomeEmail, {
        email: args.profile.email!,
        name,
      });

      return await ctx.db.insert("users", {
        email: args.profile.email!,
        name,
      });
    },
  },
});