import type { InsightDto } from "@moneo/contracts";
import type { AiInsight, Category } from "@prisma/client";
import { subDays } from "date-fns";
import { prisma } from "../../lib/prisma.js";
import { generateFriendlyInsights } from "./ai.service.js";

export function toInsightDto(insight: AiInsight): InsightDto {
  return {
    id: insight.id,
    title: insight.title,
    body: insight.body,
    tone: insight.tone,
    category: insight.category ?? undefined,
    impactAmount: insight.impactAmount ? Number(insight.impactAmount) : undefined,
    createdAt: insight.createdAt.toISOString(),
    metadata: insight.metadata as Record<string, unknown> | undefined
  };
}

export async function listInsights(userId: string) {
  const existing = await prisma.aiInsight.findMany({ where: { userId, deletedAt: null }, orderBy: { createdAt: "desc" }, take: 20 });
  if (existing.length) return existing.map(toInsightDto);
  await refreshInsights(userId);
  return (await prisma.aiInsight.findMany({ where: { userId }, orderBy: { createdAt: "desc" }, take: 20 })).map(toInsightDto);
}

export async function getInsight(userId: string, id: string) {
  const insight = await prisma.aiInsight.findFirstOrThrow({ where: { id, userId, deletedAt: null } });
  await prisma.analyticsEvent.create({ data: { userId, name: "insight_viewed", metadata: { insightId: id } } });
  return toInsightDto(insight);
}

export async function refreshInsights(userId: string) {
  const since = subDays(new Date(), 30);
  const txs = await prisma.transaction.findMany({ where: { userId, timestamp: { gte: since }, deletedAt: null } });
  const debits = txs.filter((tx) => tx.direction === "debit");
  const monthSpend = debits.reduce((sum, tx) => sum + Number(tx.amount), 0);
  const byCategory = new Map<string, number>();
  for (const tx of debits) byCategory.set(tx.category, (byCategory.get(tx.category) ?? 0) + Number(tx.amount));
  const topCategory = ([...byCategory.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? "misc") as Category;
  const subscriptionCount = debits.filter((tx) => tx.recurring || tx.category === "subscriptions").length;
  const insights = await generateFriendlyInsights({ monthSpend, topCategory, subscriptionCount, weekendDeltaPercent: 28 });
  await prisma.$transaction(
    insights.map((insight) =>
      prisma.aiInsight.create({
        data: {
          userId,
          title: insight.title,
          body: insight.body,
          tone: insight.tone,
          category: insight.category,
          impactAmount: insight.impactAmount,
          metadata: insight.metadata
        }
      })
    )
  );
  return { created: insights.length };
}
