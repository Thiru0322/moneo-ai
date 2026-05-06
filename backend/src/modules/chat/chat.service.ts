import OpenAI from "openai";
import { z } from "zod";
import { env } from "../../config/env.js";
import { prisma } from "../../lib/prisma.js";

const openai = env.OPENAI_API_KEY ? new OpenAI({ apiKey: env.OPENAI_API_KEY }) : null;
const chatSchema = z.object({ message: z.string().min(1).max(500) });

export async function answerChat(userId: string, input: unknown) {
  const { message } = chatSchema.parse(input);
  const transactions = await prisma.transaction.findMany({ where: { userId, deletedAt: null }, orderBy: { timestamp: "desc" }, take: 80 });
  const subscriptions = await prisma.subscription.findMany({ where: { userId, active: true, deletedAt: null } });
  const context = {
    transactions: transactions.map((tx) => ({ amount: Number(tx.amount), merchant: tx.merchant, category: tx.category, direction: tx.direction, timestamp: tx.timestamp })),
    subscriptions: subscriptions.map((sub) => ({ merchant: sub.merchant, amount: Number(sub.amount), nextRenewalAt: sub.nextRenewalAt }))
  };

  await prisma.chatHistory.create({ data: { userId, role: "user", content: message, context } });
  const content = openai ? await openAiAnswer(message, context) : mockAnswer(message, context);
  const answer = await prisma.chatHistory.create({ data: { userId, role: "assistant", content, context } });
  await prisma.analyticsEvent.create({ data: { userId, name: "ai_chat_sent" } });

  return {
    answer: { id: answer.id, role: "assistant", content: answer.content, createdAt: answer.createdAt.toISOString() },
    contextUsed: ["recent_transactions", "active_subscriptions"]
  };
}

async function openAiAnswer(message: string, context: unknown) {
  const completion = await openai!.chat.completions.create({
    model: env.OPENAI_MODEL,
    messages: [
      { role: "system", content: "You are Moneo AI. Answer as a friendly financial assistant for India. Keep it concise, practical, and non-judgmental. Do not provide regulated investment advice." },
      { role: "user", content: `Question: ${message}\nContext: ${JSON.stringify(context)}` }
    ]
  });
  return completion.choices[0]?.message.content ?? "I could not read that clearly. Try asking it one more time?";
}

function mockAnswer(message: string, context: { transactions: Array<{ amount: number; category: string; direction: string }>; subscriptions: unknown[] }) {
  const food = context.transactions.filter((tx) => tx.category === "food" && tx.direction === "debit").reduce((sum, tx) => sum + tx.amount, 0);
  if (/food|swiggy|zomato/i.test(message)) return `You spent about Rs ${Math.round(food)} on food recently. Tasty, but it is definitely showing up in the score.`;
  if (/subscription/i.test(message)) return `I found ${context.subscriptions.length} active subscriptions. Worth doing a 2-minute cancellation sweep.`;
  if (/score/i.test(message)) return "Your score is mainly reacting to spending volatility and recurring deductions. Fix the repeat leaks first; they are the least painful wins.";
  return "You can afford it if the EMI stays under 10-12% of your monthly take-home and does not collide with rent or existing subscriptions.";
}
