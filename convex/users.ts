import { query, mutation } from "./_generated/server";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";

export const createUserProfile = mutation({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("Not authenticated");
    }

    const existing = await ctx.db
      .query("userProfiles")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .unique();

    if (existing) {
      return existing;
    }

    const profileId = await ctx.db.insert("userProfiles", {
      userId,
      credits: 10, // Default credits for new users
      isAdmin: false,
      preferences: {
        savedFilters: [],
      },
    });

    return await ctx.db.get(profileId);
  },
});

export const getUserProfile = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      return null;
    }

    let profile = await ctx.db
      .query("userProfiles")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .unique();

    if (!profile) {
      // Return null for queries - profile creation should be done in a mutation
      return null;
    }

    return profile;
  },
});

export const updateUserCredits = mutation({
  args: {
    targetUserId: v.id("users"),
    credits: v.number(),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("Not authenticated");
    }

    const adminProfile = await ctx.db
      .query("userProfiles")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .unique();

    if (!adminProfile?.isAdmin) {
      throw new Error("Admin access required");
    }

    let targetProfile = await ctx.db
      .query("userProfiles")
      .withIndex("by_user", (q) => q.eq("userId", args.targetUserId))
      .unique();

    if (!targetProfile) {
      targetProfile = await ctx.db.get(
        await ctx.db.insert("userProfiles", {
          userId: args.targetUserId,
          credits: args.credits,
          isAdmin: false,
          preferences: { savedFilters: [] },
        })
      );
    } else {
      await ctx.db.patch(targetProfile._id, {
        credits: args.credits,
      });
    }

    // Record transaction
    await ctx.db.insert("creditTransactions", {
      userId: args.targetUserId,
      amount: args.credits - (targetProfile?.credits || 0),
      type: "admin_grant",
      createdAt: Date.now(),
    });

    return { success: true };
  },
});

export const saveFilterPreference = mutation({
  args: {
    name: v.string(),
    keywords: v.array(v.string()),
    industries: v.array(v.string()),
    countries: v.array(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("Not authenticated");
    }

    const profile = await ctx.db
      .query("userProfiles")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .unique();

    if (!profile) {
      throw new Error("User profile not found");
    }

    const newFilter = {
      name: args.name,
      keywords: args.keywords,
      industries: args.industries,
      countries: args.countries,
    };

    const currentFilters = profile.preferences?.savedFilters || [];
    const updatedFilters = [...currentFilters, newFilter];

    await ctx.db.patch(profile._id, {
      preferences: {
        savedFilters: updatedFilters,
      },
    });

    return { success: true };
  },
});

export const getAllUsers = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("Not authenticated");
    }

    const adminProfile = await ctx.db
      .query("userProfiles")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .unique();

    if (!adminProfile?.isAdmin) {
      throw new Error("Admin access required");
    }

    const users = await ctx.db.query("users").collect();
    const profiles = await ctx.db.query("userProfiles").collect();

    return users.map(user => {
      const profile = profiles.find(p => p.userId === user._id);
      return {
        ...user,
        credits: profile?.credits || 0,
        isAdmin: profile?.isAdmin || false,
      };
    });
  },
});
