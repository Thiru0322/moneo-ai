import { Router } from "express";
import { requireAuth, type AuthenticatedRequest } from "../../middleware/auth.js";
import { getDashboard } from "./dashboard.service.js";

export const dashboardRouter = Router();
dashboardRouter.use(requireAuth);

dashboardRouter.get("/feed", async (req, res, next) => {
  try {
    res.json(await getDashboard((req as AuthenticatedRequest).userId));
  } catch (error) {
    next(error);
  }
});
