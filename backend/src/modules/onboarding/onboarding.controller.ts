import { Router } from "express";
import { google } from "googleapis";
import { env } from "../../config/env.js";
import { requireAuth, type AuthenticatedRequest } from "../../middleware/auth.js";
import { gmailConsentUrl, markGmailConnected, markSmsEnabled, onboardingStatus } from "./onboarding.service.js";

export const onboardingRouter = Router();

onboardingRouter.get("/status", requireAuth, async (req, res, next) => {
  try {
    res.json(await onboardingStatus((req as AuthenticatedRequest).userId));
  } catch (error) {
    next(error);
  }
});

onboardingRouter.post("/gmail/connect", requireAuth, async (req, res, next) => {
  try {
    const userId = (req as AuthenticatedRequest).userId;
    if (!env.GOOGLE_CLIENT_ID) return res.json({ url: "mock://gmail-readonly-consent", state: userId });
    res.json({ url: gmailConsentUrl(userId), state: userId });
  } catch (error) {
    next(error);
  }
});

onboardingRouter.get("/gmail/callback", async (req, res, next) => {
  try {
    const code = String(req.query.code ?? "");
    const userId = String(req.query.state ?? "");
    const oauth2 = new google.auth.OAuth2(env.GOOGLE_CLIENT_ID, env.GOOGLE_CLIENT_SECRET, env.GOOGLE_REDIRECT_URI);
    const { tokens } = await oauth2.getToken(code);
    await markGmailConnected(userId, tokens);
    res.send("Gmail connected. You can return to Moneo AI.");
  } catch (error) {
    next(error);
  }
});

onboardingRouter.post("/sms/complete", requireAuth, async (req, res, next) => {
  try {
    res.json(await markSmsEnabled((req as AuthenticatedRequest).userId));
  } catch (error) {
    next(error);
  }
});
