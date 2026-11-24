import { ConvexError, v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { paginationOptsValidator } from "convex/server";
import { getAuthUserId } from "@convex-dev/auth/server"; 

export const getByIds = query({
  args: { ids: v.array(v.id("documents"))},
  handler: async (ctx, {ids }) => {
    const documents = []

    for (const id of ids) {
      const document = await ctx.db.get(id)

      if(document){
        documents.push({id: document._id, name: document.title})
      } else {
        documents.push({id, name: "[Removed]"})
      }
    }
    return documents
  }
})

export const getById = query({
  args: { id: v.id("documents") },
  handler: async (ctx, { id }) => {
    const document = await ctx.db.get(id);

    if(!document) {
      throw new ConvexError("Document not found")
    }
    return document
  },
});

export const create = mutation({
  args: { title: v.optional(v.string()), initialContent: v.optional(v.string()) },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx)

    if(!userId) {
      throw new ConvexError("Unauthorized")
    }

    const user = await ctx.db.get(userId);
    if (!user) {
      throw new ConvexError("User not found");
    }
    const organizationId = undefined

    return await ctx.db.insert("documents", {
      title: args.title ?? "Untitled Document",
      ownerId: userId,
      organizationId,
      initialContent: args.initialContent,
      lastEdited: Date.now()
    })
  }
})

export const get = query({
  args: { paginationOpts: paginationOptsValidator, search: v.optional(v.string())},
  handler: async (ctx, {search, paginationOpts }) => {
    const userId = await getAuthUserId(ctx)
    if(!userId) {
      throw new ConvexError("Unauthorized")
    }

    const organizationId = undefined

    //searching organization
    if(search && organizationId) {
      return await ctx.db
        .query("documents")
        .withSearchIndex("search_title", (q) =>
          q.search("title", search).eq("organizationId", organizationId)
        ).paginate(paginationOpts)
    }
    //searching personal
    if(search) {
      return await ctx.db
        .query("documents")
        .withSearchIndex("search_title", (q) => 
          q.search("title", search).eq("ownerId", userId)).paginate(paginationOpts)
    }

    //organization docs
    if(organizationId) {
      return await ctx.db.query("documents").withIndex("by_organization_id", (q) => q.eq("organizationId", organizationId)).paginate(paginationOpts);
    }

    //personal docs
    return await ctx.db
      .query("documents")
      .withIndex("by_last_edited")
      .order("desc")
      .filter((q) => q.eq(q.field("ownerId"), userId))
      .paginate(paginationOpts);
  },
});

export const touchLastEdited = mutation({
  args: { id: v.id("documents") },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new ConvexError("Unauthorized");
    }

    const document = await ctx.db.get(args.id);
    if (!document) {
      throw new ConvexError("Document Not Found");
    }

    if (document.ownerId !== userId) {
      throw new ConvexError("Unauthorized");
    }

    return await ctx.db.patch(args.id, {
      lastEdited: Date.now(),
    });
  },
});

export const removeById = mutation({
  args: {id: v.id("documents")},
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx)

    if(!userId) {
      throw new ConvexError("Unauthorized")
    }

    const document = await ctx.db.get(args.id)
    if(!document) {
      throw new ConvexError("Document Not Found")
    }

    const ifOwner = document.ownerId === userId

    if(!ifOwner) {
     throw new ConvexError("Unauthorized")
    }
    return await ctx.db.delete(args.id)
  }
})

export const updateById = mutation({
  args: {id: v.id("documents"), title: v.string()},
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx)

    if(!userId) {
      throw new ConvexError("Unauthorized")
    }

    const document = await ctx.db.get(args.id)
    if(!document) {
      throw new ConvexError("Document Not Found")
    }

    const ifOwner = document.ownerId === userId

    if(!ifOwner) {
     throw new ConvexError("Unauthorized")
    }
    return await ctx.db.patch(args.id, {
      title: args.title, 
      lastEdited: Date.now()
    })
  }
})