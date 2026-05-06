import { Router } from "express";
import { requireAuth, type AuthenticatedRequest } from "../../middleware/auth.js";
import { getLatestScore } from "./score.service.js";

export const scoreRouter = Router();
scoreRouter.use(requireAuth);

scoreRouter.get("/", async (req, res, next) => {
  try {
    res.json(await getLatestScore((req as AuthenticatedRequest).userId));
  } catch (error) {
    next(error);
  }
});
