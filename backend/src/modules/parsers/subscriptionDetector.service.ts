import { addDays, differenceInDays } from "date-fns";
import { prisma } from "../../lib/prisma.js";

export async function detectRecurringPayments(userId: string) {
  const txs = await prisma.transaction.findMany({
    where: { userId, direction: "debit", deletedAt: null },
    orderBy: { timestamp: "asc" }
  });
  const byMerchant = new Map<string, typeof txs>();
  for (const tx of txs) byMerchant.set(tx.merchant.toLowerCase(), [...(byMerchant.get(tx.merchant.toLowerCase()) ?? []), tx]);

  let detected = 0;
  for (const [merchantKey, merchantTxs] of byMerchant) {
    if (merchantTxs.length < 2) continue;
    const gaps = merchantTxs.slice(1).map((tx, index) => differenceInDays(tx.timestamp, merchantTxs[index].timestamp));
    const recurringGap = gaps.find((gap) => gap >= 25 && gap <= 35) ?? (merchantTxs[0].category === "subscriptions" ? 30 : null);
    if (!recurringGap) continue;

    const latest = merchantTxs[merchantTxs.length - 1];
    await prisma.subscription.upsert({
      where: { userId_merchant: { userId, merchant: latest.merchant } },
      update: { amount: latest.amount, cadenceDays: recurringGap, nextRenewalAt: addDays(latest.timestamp, recurringGap), active: true },
      create: {
        userId,
        merchant: latest.merchant,
        amount: latest.amount,
        category: "subscriptions",
        cadenceDays: recurringGap,
        nextRenewalAt: addDays(latest.timestamp, recurringGap),
        confidence: merchantKey.includes("netflix") || merchantKey.includes("spotify") ? 0.94 : 0.78
      }
    });
    await prisma.transaction.updateMany({ where: { userId, merchant: latest.merchant }, data: { recurring: true } });
    detected += 1;
  }
  return { detected };
}
