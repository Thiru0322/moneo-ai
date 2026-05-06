import cors from "cors";
import express from "express";
import helmet from "helmet";
import pinoHttp from "pino-http";
import { ZodError } from "zod";
import { logger } from "./lib/logger.js";
import { authRouter } from "./modules/auth/auth.controller.js";
import { onboardingRouter } from "./modules/onboarding/onboarding.controller.js";
import { transactionsRouter } from "./modules/transactions/transactions.controller.js";
import { dashboardRouter } from "./modules/dashboard/dashboard.controller.js";
import { insightsRouter } from "./modules/insights/insights.controller.js";
import { scoreRouter } from "./modules/score/score.controller.js";
import { notificationsRouter } from "./modules/notifications/notifications.controller.js";
import { chatRouter } from "./modules/chat/chat.controller.js";
import { weeklyRouter } from "./modules/weekly/weekly.controller.js";
import { analyticsRouter } from "./modules/analytics/analytics.controller.js";

export const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json({ limit: "1mb" }));
app.use(pinoHttp({ logger }));

app.get("/health", (_req, res) => res.json({ ok: true, service: "moneo-ai-backend" }));
app.use("/api/auth", authRouter);
app.use("/api/onboarding", onboardingRouter);
app.use("/api/transactions", transactionsRouter);
app.use("/api/dashboard", dashboardRouter);
app.use("/api/insights", insightsRouter);
app.use("/api/score", scoreRouter);
app.use("/api/notifications", notificationsRouter);
app.use("/api/chat", chatRouter);
app.use("/api/weekly-summary", weeklyRouter);
app.use("/api/analytics", analyticsRouter);

app.use((error: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  if (error instanceof ZodError) return res.status(400).json({ message: "Invalid request", issues: error.flatten() });
  logger.error(error);
  return res.status(500).json({ message: "Something went sideways. We are on it." });
});
