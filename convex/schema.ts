import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  sessions: defineTable({
    answers: v.object({
      targetAudience: v.optional(v.string()),
      problemSolving: v.optional(v.string()),
      uniqueValue: v.optional(v.string()),
      competitors: v.optional(v.string()),
      businessModel: v.optional(v.string()),
    }),
    currentQuestion: v.number(),
    status: v.union(
      v.literal("in_progress"),
      v.literal("generating"),
      v.literal("completed")
    ),
    valueProposition: v.optional(v.string()),
    nextSteps: v.optional(v.array(v.string())),
    createdAt: v.number(),
  }),

  messages: defineTable({
    sessionId: v.id("sessions"),
    role: v.union(v.literal("assistant"), v.literal("user")),
    content: v.string(),
    timestamp: v.number(),
  }).index("by_session", ["sessionId"]),
});
