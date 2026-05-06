import { Router } from "express";
import { requireAuth, type AuthenticatedRequest } from "../../middleware/auth.js";
import { getWeeklySummary } from "./weekly.service.js";

export const weeklyRouter = Router();
weeklyRouter.use(requireAuth);

weeklyRouter.get("/", async (req, res, next) => {
  try {
    res.json(await getWeeklySummary((req as AuthenticatedRequest).userId));
  } catch (error) {
    next(error);
  }
});
