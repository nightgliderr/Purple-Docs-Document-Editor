import { convexAuth } from "@convex-dev/auth/server";
import { Password } from "@convex-dev/auth/providers/Password";
import { DataModel } from "./_generated/dataModel";

const CustomPassword = Password<DataModel>({
  profile(params) {
    const rawName = typeof params.name === "string" ? params.name.trim() : "";
    return {
      email: params.email as string,
      ...(rawName ? { name: rawName } : {}),
    };
  },
});

export const { auth, signIn, signOut, store, isAuthenticated } = convexAuth({
  providers: [CustomPassword],
  callbacks: {
    async createOrUpdateUser(ctx, args) {
      if (args.existingUserId !== null) {
        return args.existingUserId;
      }
      const name = 
      typeof args.profile.name === "string" && args.profile.name.trim() ? args.profile.name.trim() : undefined;

      return await ctx.db.insert("users", {
        email: args.profile.email!,
        name,
      });
    },
  },
});