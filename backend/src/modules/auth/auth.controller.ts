import { Router } from "express";
import { createSession } from "./auth.service.js";

export const authRouter = Router();

authRouter.post("/session", async (req, res, next) => {
  try {
    res.json(await createSession(req.body));
  } catch (error) {
    next(error);
  }
});
