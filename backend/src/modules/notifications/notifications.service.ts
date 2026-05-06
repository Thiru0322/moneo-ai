import { prisma } from "../../lib/prisma.js";

export async function listNotifications(userId: string) {
  const notifications = await prisma.notification.findMany({ where: { userId }, orderBy: { createdAt: "desc" }, take: 30 });
  return notifications.map((notification) => ({
    id: notification.id,
    title: notification.title,
    body: notification.body,
    read: notification.read,
    createdAt: notification.createdAt.toISOString()
  }));
}

export async function markNotificationRead(userId: string, id: string) {
  await prisma.notification.updateMany({ where: { id, userId }, data: { read: true } });
  return { ok: true };
}

export async function createSmartAlert(userId: string, input: { type: string; title: string; body: string; metadata?: Record<string, unknown> }) {
  await prisma.notification.create({ data: { userId, ...input } });
}
