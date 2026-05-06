import { Router } from "express";
import { requireAuth, type AuthenticatedRequest } from "../../middleware/auth.js";
import { answerChat } from "./chat.service.js";

export const chatRouter = Router();
chatRouter.use(requireAuth);

chatRouter.post("/", async (req, res, next) => {
  try {
    res.json(await answerChat((req as AuthenticatedRequest).userId, req.body));
  } catch (error) {
    next(error);
  }
});
