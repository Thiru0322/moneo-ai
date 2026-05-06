import type { FinancialScoreDto } from "@moneo/contracts";
import { subDays } from "date-fns";
import { prisma } from "../../lib/prisma.js";

export async function calculateFinancialScore(userId: string): Promise<FinancialScoreDto> {
  const since = subDays(new Date(), 45);
  const txs = await prisma.transaction.findMany({ where: { userId, deletedAt: null, timestamp: { gte: since } } });
  const debits = txs.filter((tx) => tx.direction === "debit");
  const credits = txs.filter((tx) => tx.direction === "credit");
  const spend = debits.reduce((sum, tx) => sum + Number(tx.amount), 0);
  const income = credits.reduce((sum, tx) => sum + Number(tx.amount), 0);
  const subscriptionSpend = debits.filter((tx) => tx.recurring || tx.category === "subscriptions").reduce((sum, tx) => sum + Number(tx.amount), 0);
  const avgDebit = spend / Math.max(debits.length, 1);
  const volatility = debits.reduce((sum, tx) => sum + Math.abs(Number(tx.amount) - avgDebit), 0) / Math.max(debits.length, 1);

  const savingsRatio = income ? Math.max(0, (income - spend) / income) : 0.15;
  const consistency = Math.max(0, 1 - volatility / Math.max(avgDebit * 3, 1));
  const subscriptionLoad = income ? Math.max(0, 1 - subscriptionSpend / Math.max(income * 0.12, 1)) : 0.7;
  const recurringPenalty = Math.max(0, 1 - debits.filter((tx) => tx.recurring).length / 10);

  const score = Math.round(
    100 * (savingsRatio * 0.36 + consistency * 0.24 + subscriptionLoad * 0.22 + recurringPenalty * 0.18)
  );

  const latest = await prisma.financialScore.findFirst({ where: { userId }, orderBy: { generatedAt: "desc" }, skip: 1 });
  const trend = latest ? (score > latest.score + 2 ? "up" : score < latest.score - 2 ? "down" : "flat") : "flat";
  const factors = [
    { label: "Savings rhythm", value: Math.round(savingsRatio * 100), note: savingsRatio > 0.2 ? "Money is staying with you after salary week." : "Salary is getting used up a bit too quickly." },
    { label: "Spending stability", value: Math.round(consistency * 100), note: consistency > 0.65 ? "Your expenses are fairly predictable." : "A few big swings are moving the score." },
    { label: "Subscription load", value: Math.round(subscriptionLoad * 100), note: subscriptionSpend > 0 ? `Recurring spends are around Rs ${Math.round(subscriptionSpend)}.` : "No heavy recurring spend detected." },
    { label: "Obligation pressure", value: Math.round(recurringPenalty * 100), note: "Fewer fixed deductions means more room to breathe." }
  ];

  const explanation = score >= 75
    ? "You are in a pretty healthy lane. Keep the autopilot steady."
    : score >= 55
      ? "You are doing okay, but a few spending spikes are asking for attention."
      : "Your money is leaving faster than it should. Tiny course correction time.";

  await prisma.financialScore.create({ data: { userId, score, trend, explanation, factors } });
  return { score, trend: trend as FinancialScoreDto["trend"], explanation, factors, generatedAt: new Date().toISOString() };
}

export async function getLatestScore(userId: string) {
  const score = await prisma.financialScore.findFirst({ where: { userId }, orderBy: { generatedAt: "desc" } });
  if (!score) return calculateFinancialScore(userId);
  return {
    score: score.score,
    trend: score.trend as FinancialScoreDto["trend"],
    explanation: score.explanation,
    factors: score.factors as FinancialScoreDto["factors"],
    generatedAt: score.generatedAt.toISOString()
  };
}
