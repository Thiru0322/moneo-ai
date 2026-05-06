import { PrismaClient } from "@prisma/client";
import { subDays } from "date-fns";

const prisma = new PrismaClient();

async function main() {
  const user = await prisma.user.upsert({
    where: { firebaseUid: "dev-google-user" },
    update: {},
    create: {
      firebaseUid: "dev-google-user",
      email: "kavya@moneo.dev",
      name: "Kavya Rao",
      gmailConnected: true,
      smsEnabled: true,
      onboardingCompleted: true
    }
  });

  await prisma.transaction.deleteMany({ where: { userId: user.id } });
  const txs = [
    ["salary", "Acme Payroll", 82000, "credit", 2],
    ["food", "Swiggy", 740, "debit", 1],
    ["food", "Zomato", 620, "debit", 3],
    ["transport", "Uber", 380, "debit", 4],
    ["subscriptions", "Spotify", 119, "debit", 5],
    ["subscriptions", "Netflix", 649, "debit", 6],
    ["shopping", "Myntra", 2399, "debit", 8],
    ["travel", "Indigo", 5899, "debit", 12],
    ["bills", "Airtel WiFi", 999, "debit", 14],
    ["health", "Apollo Pharmacy", 460, "debit", 16],
    ["entertainment", "PVR", 840, "debit", 20]
  ] as const;

  for (const [category, merchant, amount, direction, daysAgo] of txs) {
    await prisma.transaction.create({
      data: {
        userId: user.id,
        amount,
        merchant,
        category,
        direction,
        source: "manual_seed",
        timestamp: subDays(new Date(), daysAgo),
        recurring: category === "subscriptions",
        confidence: 0.95
      }
    });
  }

  await prisma.subscription.upsert({
    where: { userId_merchant: { userId: user.id, merchant: "Netflix" } },
    update: {},
    create: { userId: user.id, merchant: "Netflix", amount: 649, cadenceDays: 30, nextRenewalAt: subDays(new Date(), -8), confidence: 0.93 }
  });

  await prisma.notification.createMany({
    data: [
      { userId: user.id, title: "Netflix renews soon", body: "Rs 649 is lining up for next week. Still worth it?", type: "subscription_renewal" },
      { userId: user.id, title: "Salary landed", body: "Payday glow detected. Want me to protect some of it from weekend plans?", type: "salary_received" }
    ]
  });
}

main().finally(async () => prisma.$disconnect());
