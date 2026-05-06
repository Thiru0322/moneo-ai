import { google } from "googleapis";
import { env } from "../../config/env.js";
import { encrypt } from "../../lib/crypto.js";
import { prisma } from "../../lib/prisma.js";

export async function onboardingStatus(userId: string) {
  const user = await prisma.user.findUniqueOrThrow({ where: { id: userId } });
  return {
    gmailConnected: user.gmailConnected,
    smsEnabled: user.smsEnabled,
    onboardingCompleted: user.onboardingCompleted,
    requiredPermissions: {
      google: ["https://www.googleapis.com/auth/gmail.readonly"],
      android: ["READ_SMS", "POST_NOTIFICATIONS"],
      ios: ["POST_NOTIFICATIONS"]
    }
  };
}

export function gmailConsentUrl(state: string) {
  const oauth2 = new google.auth.OAuth2(env.GOOGLE_CLIENT_ID, env.GOOGLE_CLIENT_SECRET, env.GOOGLE_REDIRECT_URI);
  return oauth2.generateAuthUrl({
    access_type: "offline",
    prompt: "consent",
    scope: ["https://www.googleapis.com/auth/gmail.readonly"],
    state
  });
}

export async function markGmailConnected(userId: string, tokens: unknown) {
  await prisma.user.update({
    where: { id: userId },
    data: { gmailConnected: true, encryptedGoogleToken: encrypt(JSON.stringify(tokens)) }
  });
  await prisma.analyticsEvent.create({ data: { userId, name: "gmail_connected" } });
  return onboardingStatus(userId);
}

export async function markSmsEnabled(userId: string) {
  await prisma.user.update({ where: { id: userId }, data: { smsEnabled: true, onboardingCompleted: true } });
  await prisma.analyticsEvent.create({ data: { userId, name: "onboarding_completed", metadata: { smsEnabled: true } } });
  return onboardingStatus(userId);
}
