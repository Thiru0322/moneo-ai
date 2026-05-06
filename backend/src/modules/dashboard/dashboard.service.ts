import type { DashboardFeedResponse } from "@moneo/contracts";
import { startOfMonth } from "date-fns";
import { prisma } from "../../lib/prisma.js";
import { getLatestScore } from "../score/score.service.js";
import { listInsights } from "../insights/insights.service.js";
import { toTransactionDto } from "../transactions/transactions.service.js";

export async function getDashboard(userId: string): Promise<DashboardFeedResponse> {
  const [user, score, insights, recentTransactions, monthly] = await Promise.all([
    prisma.user.findUniqueOrThrow({ where: { id: userId } }),
    getLatestScore(userId),
    listInsights(userId),
    prisma.transaction.findMany({ where: { userId, deletedAt: null }, orderBy: { timestamp: "desc" }, take: 8 }),
    prisma.transaction.findMany({ where: { userId, deletedAt: null, timestamp: { gte: startOfMonth(new Date()) } } })
  ]);

  const monthSpend = monthly.filter((tx) => tx.direction === "debit").reduce((sum, tx) => sum + Number(tx.amount), 0);
  const monthIncome = monthly.filter((tx) => tx.direction === "credit").reduce((sum, tx) => sum + Number(tx.amount), 0);

  return {
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      photoUrl: user.photoUrl,
      onboardingCompleted: user.onboardingCompleted,
      gmailConnected: user.gmailConnected,
      smsEnabled: user.smsEnabled
    },
    greeting: `Hey ${user.name.split(" ")[0]}, your money has a few stories today.`,
    monthSpend,
    monthIncome,
    feed: insights.slice(0, 6),
    recentTransactions: recentTransactions.map(toTransactionDto),
    score
  };
}
