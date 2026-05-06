import type { WeeklySummaryDto } from "@moneo/contracts";
import { endOfWeek, startOfWeek, subWeeks } from "date-fns";
import { prisma } from "../../lib/prisma.js";

export async function getWeeklySummary(userId: string): Promise<WeeklySummaryDto> {
  const now = new Date();
  const weekStart = startOfWeek(now, { weekStartsOn: 1 });
  const weekEnd = endOfWeek(now, { weekStartsOn: 1 });
  const previousStart = startOfWeek(subWeeks(now, 1), { weekStartsOn: 1 });
  const previousEnd = endOfWeek(subWeeks(now, 1), { weekStartsOn: 1 });

  const [current, previous] = await Promise.all([
    prisma.transaction.findMany({ where: { userId, direction: "debit", timestamp: { gte: weekStart, lte: weekEnd }, deletedAt: null } }),
    prisma.transaction.findMany({ where: { userId, direction: "debit", timestamp: { gte: previousStart, lte: previousEnd }, deletedAt: null } })
  ]);
  const currentSpend = current.reduce((sum, tx) => sum + Number(tx.amount), 0);
  const previousSpend = previous.reduce((sum, tx) => sum + Number(tx.amount), 0);
  const byCategory = new Map<string, number>();
  for (const tx of current) byCategory.set(tx.category, (byCategory.get(tx.category) ?? 0) + Number(tx.amount));
  const biggestCategory = ([...byCategory.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? "misc") as WeeklySummaryDto["biggestCategory"];
  const spendChangePercent = previousSpend ? Math.round(((currentSpend - previousSpend) / previousSpend) * 100) : 0;

  return {
    weekStart: weekStart.toISOString(),
    weekEnd: weekEnd.toISOString(),
    biggestCategory,
    spendChangePercent,
    wins: ["You kept transport spends boring in the best way.", "No mystery subscription spikes this week."],
    risks: spendChangePercent > 20 ? ["Weekend spending is trying to become a personality trait."] : ["No major red flags. Tiny flex."],
    observations: [
      `${biggestCategory} took the biggest slice this week.`,
      spendChangePercent >= 0 ? `Spend is up ${spendChangePercent}% from last week.` : `Spend is down ${Math.abs(spendChangePercent)}% from last week.`
    ]
  };
}
