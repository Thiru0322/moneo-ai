import { Router } from "express";
import { requireAuth, type AuthenticatedRequest } from "../../middleware/auth.js";
import { getInsight, listInsights, refreshInsights } from "./insights.service.js";

export const insightsRouter = Router();
insightsRouter.use(requireAuth);

insightsRouter.get("/", async (req, res, next) => {
  try {
    res.json(await listInsights((req as AuthenticatedRequest).userId));
  } catch (error) {
    next(error);
  }
});

insightsRouter.post("/refresh", async (req, res, next) => {
  try {
    res.json(await refreshInsights((req as AuthenticatedRequest).userId));
  } catch (error) {
    next(error);
  }
});

insightsRouter.get("/:id", async (req, res, next) => {
  try {
    res.json(await getInsight((req as AuthenticatedRequest).userId, req.params.id));
  } catch (error) {
    next(error);
  }
});
