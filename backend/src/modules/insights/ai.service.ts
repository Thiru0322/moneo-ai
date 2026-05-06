import OpenAI from "openai";
import type { Category, InsightDto } from "@moneo/contracts";
import { env } from "../../config/env.js";

const openai = env.OPENAI_API_KEY ? new OpenAI({ apiKey: env.OPENAI_API_KEY }) : null;

export async function generateFriendlyInsights(context: {
  monthSpend: number;
  topCategory: Category;
  subscriptionCount: number;
  weekendDeltaPercent: number;
}): Promise<Array<Omit<InsightDto, "id" | "createdAt">>> {
  if (!openai) return mockInsights(context);

  const completion = await openai.chat.completions.create({
    model: env.OPENAI_MODEL,
    response_format: { type: "json_object" },
    messages: [
      {
        role: "system",
        content:
          "You are Moneo AI, a smart financially aware friend for young salaried users in India. Be concise, witty, non-judgmental, and practical. Never sound like a bank or accountant. Return JSON: { insights: [{ title, body, tone, category, impactAmount }] }."
      },
      { role: "user", content: JSON.stringify(context) }
    ]
  });

  const parsed = JSON.parse(completion.choices[0]?.message.content ?? '{"insights":[]}') as { insights: Array<Omit<InsightDto, "id" | "createdAt">> };
  return parsed.insights.slice(0, 6);
}

function mockInsights(context: { monthSpend: number; topCategory: Category; subscriptionCount: number; weekendDeltaPercent: number }) {
  return [
    {
      title: "Weekend spend went main character",
      body: `You spent ${Math.abs(context.weekendDeltaPercent)}% more this weekend. Fun is valid, surprise card bill is less iconic.`,
      tone: "nudge",
      category: context.topCategory,
      impactAmount: Math.round(context.monthSpend * 0.12)
    },
    {
      title: `${context.subscriptionCount} subscriptions are quietly vibing`,
      body: "A quick cancellation sweep could free up cash without changing your actual lifestyle.",
      tone: "warning",
      category: "subscriptions"
    },
    {
      title: "Food delivery is flirting with the budget",
      body: "You are entering your Swiggy villain arc again. Maybe make it a 2-order week?",
      tone: "nudge",
      category: "food"
    }
  ] satisfies Array<Omit<InsightDto, "id" | "createdAt">>;
}
