import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";
import { authTables } from "@convex-dev/auth/server";

const applicationTables = {
  leads: defineTable({
    customerName: v.string(),
    designation: v.string(),
    phoneNumber: v.string(),
    email: v.string(),
    country: v.string(),
    industry: v.string(),
    keywords: v.array(v.string()),
    createdAt: v.number(),
  })
    .index("by_country", ["country"])
    .index("by_industry", ["industry"])
    .searchIndex("search_leads", {
      searchField: "customerName",
      filterFields: ["country", "industry"],
    }),

  userProfiles: defineTable({
    userId: v.id("users"),
    credits: v.number(),
    isAdmin: v.boolean(),
    preferences: v.optional(v.object({
      savedFilters: v.array(v.object({
        name: v.string(),
        keywords: v.array(v.string()),
        industries: v.array(v.string()),
        countries: v.array(v.string()),
      })),
    })),
  }).index("by_user", ["userId"]),

  savedLeads: defineTable({
    userId: v.id("users"),
    leadId: v.id("leads"),
    savedAt: v.number(),
  }).index("by_user", ["userId"]),

  unlockedData: defineTable({
    userId: v.id("users"),
    leadId: v.id("leads"),
    unlockedEmail: v.boolean(),
    unlockedPhone: v.boolean(),
    unlockedAt: v.number(),
  }).index("by_user_lead", ["userId", "leadId"]),

  creditTransactions: defineTable({
    userId: v.id("users"),
    amount: v.number(),
    type: v.union(v.literal("unlock_email"), v.literal("unlock_phone"), v.literal("admin_grant")),
    leadId: v.optional(v.id("leads")),
    createdAt: v.number(),
  }).index("by_user", ["userId"]),
};

export default defineSchema({
  ...authTables,
  ...applicationTables,
});
