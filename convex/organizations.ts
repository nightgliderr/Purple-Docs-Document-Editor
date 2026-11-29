
import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";



export const declineOrganizationInvite = mutation({
  args: {
    inviteId: v.id("organizationInvites"),
  },
  handler: async (ctx, { inviteId }) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Unauthorized");

    const user = await ctx.db.get(userId);
    if (!user?.email) {
      throw new Error("Signed-in user must have an email address");
    }

    const invite = await ctx.db.get(inviteId);
    if (!invite) {
      throw new Error("Invitation not found");
    }

    if (invite.status !== "pending") {
      throw new Error(`Invitation is already ${invite.status}`);
    }

    if (invite.email.trim().toLowerCase() !== user.email.trim().toLowerCase()) {
      throw new Error("This invitation is for a different email address");
    }

    await ctx.db.patch(invite._id, {
      status: "declined",
    });
  },
});

export const acceptOrganizationInvite = mutation({
  args: {
    inviteId: v.id("organizationInvites"),
  },
  handler: async (ctx, { inviteId }) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Unauthorized");

    const user = await ctx.db.get(userId);
    if (!user?.email) {
      throw new Error("Signed-in user must have an email address");
    }

    const invite = await ctx.db.get(inviteId);
    if (!invite) {
      throw new Error("Invitation not found");
    }

    if (invite.status !== "pending") {
      throw new Error(`Invitation is already ${invite.status}`);
    }

    if (invite.email.trim().toLowerCase() !== user.email.trim().toLowerCase()) {
      throw new Error("This invitation is for a different email address");
    }

    const existingMembership = await ctx.db
      .query("organizationMembers")
      .withIndex("by_user_and_org", (q) =>
        q.eq("userId", userId).eq("organizationId", invite.organizationId)
      )
      .unique();

    if (!existingMembership) {
      await ctx.db.insert("organizationMembers", {
        userId,
        organizationId: invite.organizationId,
        role: "member",
      });
    }

    await ctx.db.patch(invite._id, {
      status: "accepted",
    });

    return invite.organizationId;
  },
});

export const getMyPendingInvites = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return [];

    const user = await ctx.db.get(userId);
    const normalizedEmail = user?.email?.trim().toLowerCase();
    if (!normalizedEmail) return [];

    const allInvites = await ctx.db.query("organizationInvites").collect();
    const pendingForUser = allInvites.filter(
      (inv) =>
        inv.status === "pending" &&
        inv.email.trim().toLowerCase() === normalizedEmail
    );

    return Promise.all(
      pendingForUser.map(async (inv) => {
        const [org, inviter ] = await Promise.all([
            ctx.db.get(inv.organizationId),
            ctx.db.get(inv.invitedBy),
        ])
        return {
          ...inv,
          organizationName: org?.name ?? "Organization",
          invitedByEmail: inviter?.email ?? null
        };
      })
    );
  },
});

export const inviteMembers = mutation({
  args: {
    organizationId: v.id("organizations"),
    emails: v.array(v.string()),
  },
  handler: async (ctx, { organizationId, emails }) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Unauthorized");

    const membership = await ctx.db
      .query("organizationMembers")
      .withIndex("by_user_and_org", (q) =>
        q.eq("userId", userId).eq("organizationId", organizationId)
      )
      .unique();

    if (!membership || membership.role === "member") {
      throw new Error("Only owners can invite members");
    }

    for (const rawEmail of emails) {
      const email = rawEmail.trim().toLowerCase();
      if (!email) continue;

      await ctx.db.insert("organizationInvites", {
        organizationId,
        email,
        invitedBy: userId,
        status: "pending",
      });
    }
  },
});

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