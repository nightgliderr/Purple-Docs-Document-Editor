import { convexAuth } from "@convex-dev/auth/server";
import { Password } from "@convex-dev/auth/providers/Password";

export const { auth, signIn, signOut, store, isAuthenticated } = convexAuth({
  providers: [Password],
  callbacks: {
    async createOrUpdateUser(ctx, args) {
      if (args.existingUserId !== null) {
        return args.existingUserId;
      }
      const name = typeof args.profile.name === "string" ? args.profile.name : undefined;

      return await ctx.db.insert("users", {
        email: args.profile.email!,
        name,
      });
    },
  },
});