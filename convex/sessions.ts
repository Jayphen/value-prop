import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

export const createSession = mutation({
  args: {},
  handler: async (ctx) => {
    const sessionId = await ctx.db.insert("sessions", {
      answers: {},
      currentQuestion: 0,
      status: "in_progress",
      createdAt: Date.now(),
    });

    // Add welcome message
    await ctx.db.insert("messages", {
      sessionId,
      role: "assistant",
      content:
        "Hi! I'm here to help you craft a compelling value proposition. I'll ask you a few questions to understand your business better. Let's start:\n\nWho is your target audience?",
      timestamp: Date.now(),
    });

    return sessionId;
  },
});

export const getSession = query({
  args: { sessionId: v.id("sessions") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.sessionId);
  },
});

export const getMessages = query({
  args: { sessionId: v.id("sessions") },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("messages")
      .withIndex("by_session", (q) => q.eq("sessionId", args.sessionId))
      .order("asc")
      .collect();
  },
});

export const addMessage = mutation({
  args: {
    sessionId: v.id("sessions"),
    content: v.string(),
  },
  handler: async (ctx, args) => {
    // Add user message
    await ctx.db.insert("messages", {
      sessionId: args.sessionId,
      role: "user",
      content: args.content,
      timestamp: Date.now(),
    });

    const session = await ctx.db.get(args.sessionId);
    if (!session) throw new Error("Session not found");

    const questions = [
      { key: "targetAudience", next: "What specific problem does your product or service solve?" },
      { key: "problemSolving", next: "What makes your solution unique compared to alternatives?" },
      { key: "uniqueValue", next: "Who are your main competitors and how do you differ?" },
      { key: "competitors", next: "What's your business model? (e.g., SaaS, marketplace, etc.)" },
      { key: "businessModel", next: null },
    ];

    const currentQ = questions[session.currentQuestion];

    // Update answers
    const updatedAnswers = {
      ...session.answers,
      [currentQ.key]: args.content,
    };

    const nextQuestion = session.currentQuestion + 1;
    const isComplete = nextQuestion >= questions.length;

    // Update session
    await ctx.db.patch(args.sessionId, {
      answers: updatedAnswers,
      currentQuestion: nextQuestion,
      status: isComplete ? "generating" : "in_progress",
    });

    // Add next question or completion message
    if (currentQ.next) {
      await ctx.db.insert("messages", {
        sessionId: args.sessionId,
        role: "assistant",
        content: currentQ.next,
        timestamp: Date.now(),
      });
    } else {
      await ctx.db.insert("messages", {
        sessionId: args.sessionId,
        role: "assistant",
        content: "Great! Let me generate a value proposition based on your answers...",
        timestamp: Date.now(),
      });
    }

    return { isComplete };
  },
});

export const updateValueProposition = mutation({
  args: {
    sessionId: v.id("sessions"),
    valueProposition: v.string(),
    nextSteps: v.array(v.string()),
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.sessionId, {
      valueProposition: args.valueProposition,
      nextSteps: args.nextSteps,
      status: "completed",
    });

    // Add result message
    await ctx.db.insert("messages", {
      sessionId: args.sessionId,
      role: "assistant",
      content: `**Your Value Proposition:**\n\n${args.valueProposition}\n\n**Recommended Next Steps:**\n\n${args.nextSteps.map((step, i) => `${i + 1}. ${step}`).join("\n")}`,
      timestamp: Date.now(),
    });
  },
});
