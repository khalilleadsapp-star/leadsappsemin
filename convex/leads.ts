import { query, mutation } from "./_generated/server";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";
import { paginationOptsValidator } from "convex/server";

export const searchLeads = query({
  args: {
    paginationOpts: paginationOptsValidator,
    keywords: v.optional(v.array(v.string())),
    industries: v.optional(v.array(v.string())),
    countries: v.optional(v.array(v.string())),
    searchTerm: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("Not authenticated");
    }

    let results;

    if (args.searchTerm) {
      results = await ctx.db
        .query("leads")
        .withSearchIndex("search_leads", (q) => q.search("customerName", args.searchTerm!))
        .paginate(args.paginationOpts);
    } else {
      results = await ctx.db.query("leads").paginate(args.paginationOpts);
    }

    // Filter results based on criteria
    let filteredResults = results.page;

    if (args.industries && args.industries.length > 0) {
      filteredResults = filteredResults.filter(lead => 
        args.industries!.includes(lead.industry)
      );
    }

    if (args.countries && args.countries.length > 0) {
      filteredResults = filteredResults.filter(lead => 
        args.countries!.includes(lead.country)
      );
    }

    if (args.keywords && args.keywords.length > 0) {
      filteredResults = filteredResults.filter(lead => 
        args.keywords!.some(keyword => 
          lead.keywords.some(leadKeyword => 
            leadKeyword.toLowerCase().includes(keyword.toLowerCase())
          )
        )
      );
    }

    // Get unlocked data for this user
    const unlockedData = await Promise.all(
      filteredResults.map(async (lead) => {
        const unlocked = await ctx.db
          .query("unlockedData")
          .withIndex("by_user_lead", (q) => q.eq("userId", userId).eq("leadId", lead._id))
          .unique();
        return unlocked;
      })
    );

    // Get saved leads for this user
    const savedLeads = await Promise.all(
      filteredResults.map(async (lead) => {
        const saved = await ctx.db
          .query("savedLeads")
          .withIndex("by_user", (q) => q.eq("userId", userId))
          .filter((q) => q.eq(q.field("leadId"), lead._id))
          .first();
        return !!saved;
      })
    );

    const leadsWithStatus = filteredResults.map((lead, index) => ({
      ...lead,
      email: unlockedData[index]?.unlockedEmail ? lead.email : "***@***.***",
      phoneNumber: unlockedData[index]?.unlockedPhone ? lead.phoneNumber : "***-***-****",
      isEmailUnlocked: unlockedData[index]?.unlockedEmail || false,
      isPhoneUnlocked: unlockedData[index]?.unlockedPhone || false,
      isSaved: savedLeads[index],
    }));

    return {
      ...results,
      page: leadsWithStatus,
    };
  },
});

export const unlockEmail = mutation({
  args: { leadId: v.id("leads") },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("Not authenticated");
    }

    const userProfile = await ctx.db
      .query("userProfiles")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .unique();

    if (!userProfile || userProfile.credits < 2) {
      throw new Error("Insufficient credits");
    }

    // Check if already unlocked
    const existing = await ctx.db
      .query("unlockedData")
      .withIndex("by_user_lead", (q) => q.eq("userId", userId).eq("leadId", args.leadId))
      .unique();

    if (existing?.unlockedEmail) {
      throw new Error("Email already unlocked");
    }

    // Deduct credits
    await ctx.db.patch(userProfile._id, {
      credits: userProfile.credits - 2,
    });

    // Record transaction
    await ctx.db.insert("creditTransactions", {
      userId,
      amount: -2,
      type: "unlock_email",
      leadId: args.leadId,
      createdAt: Date.now(),
    });

    // Update or create unlocked data record
    if (existing) {
      await ctx.db.patch(existing._id, {
        unlockedEmail: true,
        unlockedAt: Date.now(),
      });
    } else {
      await ctx.db.insert("unlockedData", {
        userId,
        leadId: args.leadId,
        unlockedEmail: true,
        unlockedPhone: false,
        unlockedAt: Date.now(),
      });
    }

    return { success: true };
  },
});

export const unlockPhone = mutation({
  args: { leadId: v.id("leads") },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("Not authenticated");
    }

    const userProfile = await ctx.db
      .query("userProfiles")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .unique();

    if (!userProfile || userProfile.credits < 4) {
      throw new Error("Insufficient credits");
    }

    // Check if already unlocked
    const existing = await ctx.db
      .query("unlockedData")
      .withIndex("by_user_lead", (q) => q.eq("userId", userId).eq("leadId", args.leadId))
      .unique();

    if (existing?.unlockedPhone) {
      throw new Error("Phone already unlocked");
    }

    // Deduct credits
    await ctx.db.patch(userProfile._id, {
      credits: userProfile.credits - 4,
    });

    // Record transaction
    await ctx.db.insert("creditTransactions", {
      userId,
      amount: -4,
      type: "unlock_phone",
      leadId: args.leadId,
      createdAt: Date.now(),
    });

    // Update or create unlocked data record
    if (existing) {
      await ctx.db.patch(existing._id, {
        unlockedPhone: true,
        unlockedAt: Date.now(),
      });
    } else {
      await ctx.db.insert("unlockedData", {
        userId,
        leadId: args.leadId,
        unlockedEmail: false,
        unlockedPhone: true,
        unlockedAt: Date.now(),
      });
    }

    return { success: true };
  },
});

export const saveLead = mutation({
  args: { leadId: v.id("leads") },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("Not authenticated");
    }

    const existing = await ctx.db
      .query("savedLeads")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .filter((q) => q.eq(q.field("leadId"), args.leadId))
      .first();

    if (existing) {
      throw new Error("Lead already saved");
    }

    await ctx.db.insert("savedLeads", {
      userId,
      leadId: args.leadId,
      savedAt: Date.now(),
    });

    return { success: true };
  },
});

export const unsaveLead = mutation({
  args: { leadId: v.id("leads") },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("Not authenticated");
    }

    const existing = await ctx.db
      .query("savedLeads")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .filter((q) => q.eq(q.field("leadId"), args.leadId))
      .first();

    if (!existing) {
      throw new Error("Lead not saved");
    }

    await ctx.db.delete(existing._id);
    return { success: true };
  },
});

export const getSavedLeads = query({
  args: { paginationOpts: paginationOptsValidator },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("Not authenticated");
    }

    const savedLeads = await ctx.db
      .query("savedLeads")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .order("desc")
      .paginate(args.paginationOpts);

    const leadsWithDetails = await Promise.all(
      savedLeads.page.map(async (saved) => {
        const lead = await ctx.db.get(saved.leadId);
        if (!lead) return null;

        const unlocked = await ctx.db
          .query("unlockedData")
          .withIndex("by_user_lead", (q) => q.eq("userId", userId).eq("leadId", lead._id))
          .unique();

        return {
          ...lead,
          email: unlocked?.unlockedEmail ? lead.email : "***@***.***",
          phoneNumber: unlocked?.unlockedPhone ? lead.phoneNumber : "***-***-****",
          isEmailUnlocked: unlocked?.unlockedEmail || false,
          isPhoneUnlocked: unlocked?.unlockedPhone || false,
          isSaved: true,
          savedAt: saved.savedAt,
        };
      })
    );

    return {
      ...savedLeads,
      page: leadsWithDetails.filter((lead): lead is NonNullable<typeof lead> => lead !== null),
    };
  },
});

export const getIndustries = query({
  args: {},
  handler: async (ctx) => {
    const leads = await ctx.db.query("leads").collect();
    const industries = [...new Set(leads.map(lead => lead.industry))];
    return industries.sort();
  },
});

export const getCountries = query({
  args: {},
  handler: async (ctx) => {
    const leads = await ctx.db.query("leads").collect();
    const countries = [...new Set(leads.map(lead => lead.country))];
    return countries.sort();
  },
});
