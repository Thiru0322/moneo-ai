import { Router } from "express";
import { requireAuth, type AuthenticatedRequest } from "../../middleware/auth.js";
import { listNotifications, markNotificationRead } from "./notifications.service.js";

export const notificationsRouter = Router();
notificationsRouter.use(requireAuth);

notificationsRouter.get("/", async (req, res, next) => {
  try {
    res.json(await listNotifications((req as AuthenticatedRequest).userId));
  } catch (error) {
    next(error);
  }
});

notificationsRouter.patch("/:id/read", async (req, res, next) => {
  try {
    res.json(await markNotificationRead((req as AuthenticatedRequest).userId, req.params.id));
  } catch (error) {
    next(error);
  }
});
