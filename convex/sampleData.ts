import { mutation } from "./_generated/server";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";

export const createSampleLeads = mutation({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("Not authenticated");
    }

    const sampleLeads = [
      {
        customerName: "John Smith",
        designation: "CEO",
        phoneNumber: "+1-555-0123",
        email: "john.smith@techcorp.com",
        country: "United States",
        industry: "Technology",
        keywords: ["software", "enterprise", "cloud"],
        createdAt: Date.now(),
      },
      {
        customerName: "Sarah Johnson",
        designation: "Marketing Director",
        phoneNumber: "+44-20-7946-0958",
        email: "sarah.j@marketingpro.co.uk",
        country: "United Kingdom",
        industry: "Marketing",
        keywords: ["digital marketing", "campaigns", "analytics"],
        createdAt: Date.now(),
      },
      {
        customerName: "Michael Chen",
        designation: "CTO",
        phoneNumber: "+1-555-0456",
        email: "m.chen@innovatetech.com",
        country: "United States",
        industry: "Technology",
        keywords: ["AI", "machine learning", "innovation"],
        createdAt: Date.now(),
      },
      {
        customerName: "Emma Wilson",
        designation: "Finance Manager",
        phoneNumber: "+61-2-9876-5432",
        email: "emma.wilson@financeplus.au",
        country: "Australia",
        industry: "Finance",
        keywords: ["accounting", "financial planning", "investment"],
        createdAt: Date.now(),
      },
      {
        customerName: "Carlos Rodriguez",
        designation: "Operations Manager",
        phoneNumber: "+34-91-123-4567",
        email: "carlos.r@manufacturing.es",
        country: "Spain",
        industry: "Manufacturing",
        keywords: ["production", "supply chain", "logistics"],
        createdAt: Date.now(),
      },
      {
        customerName: "Lisa Anderson",
        designation: "HR Director",
        phoneNumber: "+1-555-0789",
        email: "lisa.anderson@hrexcellence.com",
        country: "United States",
        industry: "Human Resources",
        keywords: ["recruitment", "talent management", "employee engagement"],
        createdAt: Date.now(),
      },
      {
        customerName: "David Kim",
        designation: "Product Manager",
        phoneNumber: "+82-2-1234-5678",
        email: "david.kim@productinnovation.kr",
        country: "South Korea",
        industry: "Technology",
        keywords: ["product development", "user experience", "agile"],
        createdAt: Date.now(),
      },
      {
        customerName: "Maria Garcia",
        designation: "Sales Director",
        phoneNumber: "+52-55-1234-5678",
        email: "maria.garcia@salesforce.mx",
        country: "Mexico",
        industry: "Sales",
        keywords: ["B2B sales", "customer relations", "revenue growth"],
        createdAt: Date.now(),
      },
    ];

    for (const lead of sampleLeads) {
      await ctx.db.insert("leads", lead);
    }

    return { success: true, count: sampleLeads.length };
  },
});

export const makeFirstUserAdmin = mutation({
  args: {},
  handler: async (ctx) => {
    const users = await ctx.db.query("users").collect();
    if (users.length === 0) {
      throw new Error("No users found");
    }

    const firstUser = users[0];
    
    let profile = await ctx.db
      .query("userProfiles")
      .withIndex("by_user", (q) => q.eq("userId", firstUser._id))
      .unique();

    if (!profile) {
      await ctx.db.insert("userProfiles", {
        userId: firstUser._id,
        credits: 999999,
        isAdmin: true,
        preferences: { savedFilters: [] },
      });
    } else {
      await ctx.db.patch(profile._id, {
        isAdmin: true,
        credits: 999999,
      });
    }

    return { success: true, userId: firstUser._id };
  },
});
