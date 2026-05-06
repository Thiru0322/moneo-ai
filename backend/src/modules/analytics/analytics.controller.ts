import { Router } from "express";
import { z } from "zod";
import { requireAuth, type AuthenticatedRequest } from "../../middleware/auth.js";
import { prisma } from "../../lib/prisma.js";

const eventSchema = z.object({
  name: z.enum(["onboarding_started", "gmail_connect_clicked", "permission_viewed", "notification_opened", "weekly_summary_viewed", "screen_viewed"]),
  metadata: z.record(z.unknown()).optional()
});

export const analyticsRouter = Router();
analyticsRouter.use(requireAuth);

analyticsRouter.post("/events", async (req, res, next) => {
  try {
    const event = eventSchema.parse(req.body);
    await prisma.analyticsEvent.create({ data: { userId: (req as AuthenticatedRequest).userId, ...event } });
    res.status(202).json({ ok: true });
  } catch (error) {
    next(error);
  }
});
