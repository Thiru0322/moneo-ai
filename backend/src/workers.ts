import { subDays } from "date-fns";
import { createWorker } from "./lib/redis.js";
import { prisma } from "./lib/prisma.js";
import { refreshInsights } from "./modules/insights/insights.service.js";
import { createSmartAlert } from "./modules/notifications/notifications.service.js";
import { detectRecurringPayments } from "./modules/parsers/subscriptionDetector.service.js";

export function startWorkers() {
  createWorker("insights", async (job) => {
    const userId = String(job.data.userId);
    await detectRecurringPayments(userId);
    return refreshInsights(userId);
  });

  createWorker("notifications", async (job) => {
    const userId = String(job.data.userId);
    const recentDebits = await prisma.transaction.findMany({
      where: { userId, direction: "debit", timestamp: { gte: subDays(new Date(), 7) }, deletedAt: null }
    });
    const spend = recentDebits.reduce((sum, tx) => sum + Number(tx.amount), 0);
    if (spend > 12000) {
      await createSmartAlert(userId, {
        type: "spending_spike",
        title: "Spending spike spotted",
        body: "This week is moving faster than your salary expected. Want a quick breakdown?",
        metadata: { spend }
      });
    }
    return { checked: true };
  });
}
