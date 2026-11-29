import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";
import { authTables } from "@convex-dev/auth/server";

export default defineSchema({
    ...authTables,

    organizations: defineTable({
      name: v.string(),
      slug: v.string(),
      ownerId: v.id("users"),
    }),

    organizationMembers: defineTable({
      userId: v.id("users"),
      organizationId: v.id("organizations"),
      role: v.union(v.literal("owner"), v.literal("member")),
    })
      .index("by_user_id", ["userId"])
      .index("by_organization_id", ["organizationId"])
      .index("by_user_and_org", ["userId", "organizationId"]),

    organizationInvites: defineTable({
      organizationId: v.id("organizations"),
      email: v.string(),
      invitedBy: v.id("users"),
      status: v.string(),
    }).index("by_org", ["organizationId"])
      .index("by_email", ["email"]),
 
    documents: defineTable({
        title: v.string(),
        initialContent: v.optional(v.string()),
        ownerId: v.string(),
        roomId: v.optional(v.string()),
        organizationId: v.optional(v.string()),
        lastEdited: v.optional(v.number())
    })
        .index("by_owner_id", ["ownerId"])
        .index("by_organization_id", ["organizationId"])
        .index("by_last_edited", ["lastEdited"])
        .searchIndex("search_title", {
            searchField: "title",
            filterFields: ["ownerId", "organizationId"]
        })
});