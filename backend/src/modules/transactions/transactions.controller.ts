import { Router } from "express";
import { requireAuth, type AuthenticatedRequest } from "../../middleware/auth.js";
import { getTransactions, importSms } from "./transactions.service.js";

export const transactionsRouter = Router();
transactionsRouter.use(requireAuth);

transactionsRouter.get("/", async (req, res, next) => {
  try {
    res.json(await getTransactions((req as AuthenticatedRequest).userId));
  } catch (error) {
    next(error);
  }
});

transactionsRouter.post("/sms/import", async (req, res, next) => {
  try {
    res.json(await importSms((req as AuthenticatedRequest).userId, req.body));
  } catch (error) {
    next(error);
  }
});
