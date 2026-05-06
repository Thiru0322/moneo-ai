import { Prisma } from "@prisma/client";
import { prisma } from "../../lib/prisma.js";

export function listTransactions(userId: string, take = 50) {
  return prisma.transaction.findMany({
    where: { userId, deletedAt: null },
    orderBy: { timestamp: "desc" },
    take
  });
}

export function createTransactions(userId: string, transactions: Array<Omit<Prisma.TransactionUncheckedCreateInput, "userId">>) {
  return prisma.$transaction(
    transactions.map((transaction) => prisma.transaction.create({ data: { ...transaction, userId } }))
  );
}
