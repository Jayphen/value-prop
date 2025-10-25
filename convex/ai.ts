import { v } from "convex/values";
import { action } from "./_generated/server";
import { api } from "./_generated/api";

export const generateValueProposition = action({
  args: {
    sessionId: v.id("sessions"),
    answers: v.object({
      targetAudience: v.optional(v.string()),
      problemSolving: v.optional(v.string()),
      uniqueValue: v.optional(v.string()),
      competitors: v.optional(v.string()),
      businessModel: v.optional(v.string()),
    }),
  },
  handler: async (ctx, args) => {
    const apiKey = process.env.OPENROUTER_API_KEY || process.env.OPENAI_API_KEY || process.env.ANTHROPIC_API_KEY;

    if (!apiKey) {
      throw new Error("No AI API key configured. Please set OPENROUTER_API_KEY, OPENAI_API_KEY, or ANTHROPIC_API_KEY environment variable.");
    }

    const prompt = `Based on the following information about a business, create a compelling value proposition and suggest 3-5 concrete next steps:

Target Audience: ${args.answers.targetAudience}
Problem Solving: ${args.answers.problemSolving}
Unique Value: ${args.answers.uniqueValue}
Competitors: ${args.answers.competitors}
Business Model: ${args.answers.businessModel}

Please provide:
1. A clear, concise value proposition (2-3 sentences) that communicates the unique value to the target audience
2. A list of 3-5 actionable next steps to validate and refine this value proposition

Format your response as JSON with keys "valueProposition" and "nextSteps" (array of strings).`;

    let valueProposition: string;
    let nextSteps: string[];

    // Use OpenRouter if available (supports multiple models)
    if (process.env.OPENROUTER_API_KEY) {
      const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
          "HTTP-Referer": "https://value-prop-generator.com",
          "X-Title": "Value Proposition Generator",
        },
        body: JSON.stringify({
          model: "anthropic/claude-3.5-sonnet",
          messages: [
            {
              role: "system",
              content: "You are a business strategy expert helping entrepreneurs craft value propositions. Always respond with valid JSON.",
            },
            {
              role: "user",
              content: prompt,
            },
          ],
          response_format: { type: "json_object" },
          temperature: 0.7,
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`OpenRouter API error: ${response.statusText} - ${errorText}`);
      }

      const data = await response.json();
      const result = JSON.parse(data.choices[0].message.content);
      valueProposition = result.valueProposition;
      nextSteps = result.nextSteps;
    }
    // Use OpenAI if available
    else if (process.env.OPENAI_API_KEY) {
      const response = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
        },
        body: JSON.stringify({
          model: "gpt-4-turbo-preview",
          messages: [
            {
              role: "system",
              content: "You are a business strategy expert helping entrepreneurs craft value propositions.",
            },
            {
              role: "user",
              content: prompt,
            },
          ],
          response_format: { type: "json_object" },
          temperature: 0.7,
        }),
      });

      if (!response.ok) {
        throw new Error(`OpenAI API error: ${response.statusText}`);
      }

      const data = await response.json();
      const result = JSON.parse(data.choices[0].message.content);
      valueProposition = result.valueProposition;
      nextSteps = result.nextSteps;
    }
    // Use Anthropic if available
    else if (process.env.ANTHROPIC_API_KEY) {
      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": process.env.ANTHROPIC_API_KEY,
          "anthropic-version": "2023-06-01",
        },
        body: JSON.stringify({
          model: "claude-3-5-sonnet-20241022",
          max_tokens: 1024,
          messages: [
            {
              role: "user",
              content: prompt,
            },
          ],
        }),
      });

      if (!response.ok) {
        throw new Error(`Anthropic API error: ${response.statusText}`);
      }

      const data = await response.json();
      const result = JSON.parse(data.content[0].text);
      valueProposition = result.valueProposition;
      nextSteps = result.nextSteps;
    } else {
      throw new Error("No supported AI API key found");
    }

    // Save the results
    await ctx.runMutation(api.sessions.updateValueProposition, {
      sessionId: args.sessionId,
      valueProposition,
      nextSteps,
    });

    return { valueProposition, nextSteps };
  },
});
