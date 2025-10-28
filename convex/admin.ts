import { mutation, action } from "./_generated/server";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";
import { api } from "./_generated/api";

export const importLeadsFromCSV = action({
  args: {
    csvData: v.string(),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("Not authenticated");
    }

    // Check if user is admin
    const adminProfile = await ctx.runQuery(api.users.getUserProfile);
    if (!adminProfile?.isAdmin) {
      throw new Error("Admin access required");
    }

    // Parse CSV data
    const lines = args.csvData.split('\n').filter(line => line.trim());
    if (lines.length < 2) {
      throw new Error("CSV must have at least a header and one data row");
    }

    const headers = lines[0].split(',').map(h => h.trim().toLowerCase());
    const dataLines = lines.slice(1);

    // Map headers to expected fields
    const fieldMapping: Record<string, string> = {
      'customer name': 'customerName',
      'name': 'customerName',
      'designation': 'designation',
      'title': 'designation',
      'phone': 'phoneNumber',
      'phone number': 'phoneNumber',
      'email': 'email',
      'email address': 'email',
      'country': 'country',
      'industry': 'industry',
      'keywords': 'keywords',
    };

    const mappedHeaders = headers.map(header => {
      const mapped = fieldMapping[header];
      if (!mapped) {
        console.warn(`Unknown header: ${header}`);
      }
      return mapped || header;
    });

    const leads = [];
    for (const line of dataLines) {
      const values = line.split(',').map(v => v.trim().replace(/^"|"$/g, ''));
      
      if (values.length !== headers.length) {
        console.warn(`Skipping malformed line: ${line}`);
        continue;
      }

      const lead: any = {
        createdAt: Date.now(),
      };

      for (let i = 0; i < mappedHeaders.length; i++) {
        const field = mappedHeaders[i];
        const value = values[i];

        if (field === 'keywords') {
          lead[field] = value ? value.split(';').map(k => k.trim()) : [];
        } else if (['customerName', 'designation', 'phoneNumber', 'email', 'country', 'industry'].includes(field)) {
          lead[field] = value || '';
        }
      }

      // Validate required fields
      if (lead.customerName && lead.email && lead.country && lead.industry) {
        leads.push(lead);
      } else {
        console.warn(`Skipping incomplete lead: ${JSON.stringify(lead)}`);
      }
    }

    // Insert leads in batches
    const batchSize = 100;
    let imported = 0;
    
    for (let i = 0; i < leads.length; i += batchSize) {
      const batch = leads.slice(i, i + batchSize);
      for (const lead of batch) {
        try {
          await ctx.runMutation(api.admin.insertLead, lead);
          imported++;
        } catch (error) {
          console.error(`Failed to insert lead: ${error}`);
        }
      }
    }

    return {
      success: true,
      imported,
      total: leads.length,
    };
  },
});

export const insertLead = mutation({
  args: {
    customerName: v.string(),
    designation: v.string(),
    phoneNumber: v.string(),
    email: v.string(),
    country: v.string(),
    industry: v.string(),
    keywords: v.array(v.string()),
    createdAt: v.number(),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("leads", args);
  },
});

export const makeUserAdmin = mutation({
  args: {
    targetUserId: v.id("users"),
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
      await ctx.db.insert("userProfiles", {
        userId: args.targetUserId,
        credits: 999999, // Unlimited credits for admin
        isAdmin: true,
        preferences: { savedFilters: [] },
      });
    } else {
      await ctx.db.patch(targetProfile._id, {
        isAdmin: true,
        credits: 999999,
      });
    }

    return { success: true };
  },
});
