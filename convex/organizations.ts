
import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";

export const isMemberOfOrganization = query({
  args: {
    organizationId: v.string(),
  },
  handler: async (ctx, { organizationId }) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return false;

    const orgId = ctx.db.normalizeId("organizations", organizationId);
    if (!orgId) return false;

    const membership = await ctx.db
      .query("organizationMembers")
      .withIndex("by_user_and_org", (q) =>
        q.eq("userId", userId).eq("organizationId", orgId)
      )
      .unique();

    return Boolean(membership);
  },
});

export const getUserOrganizations = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return [];

    const memberships = await ctx.db
      .query("organizationMembers")
      .withIndex("by_user_id", (q) => q.eq("userId", userId))
      .collect();

    const orgs = await Promise.all(
      memberships.map(async (m) => {
        const org = await ctx.db.get(m.organizationId);
        return { ...org, role: m.role };
      })
    );

    return orgs.filter(Boolean);
  },
});

export const createOrganization = mutation({
  args: { 
    name: v.string(), 
    slug: v.string(),
    inviteEmails: v.optional(v.array(v.string())),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Unauthorized");

    const orgId = await ctx.db.insert("organizations", {
      name: args.name,
      slug: args.slug,
      ownerId: userId,
    });

    await ctx.db.insert("organizationMembers", {
      userId,
      organizationId: orgId,
      role: "owner",
    });

    if (args.inviteEmails && args.inviteEmails.length > 0) {
      for (const email of args.inviteEmails) {
        if (email.trim()) {
          await ctx.db.insert("organizationInvites", {
            organizationId: orgId,
            email: email.trim(),
            invitedBy: userId,
            status: "pending",
          });
        }
      }
    }

    return orgId;
  },
});