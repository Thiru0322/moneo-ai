import type { ChatRequest, ChatResponse, DashboardFeedResponse, FinancialScoreDto, InsightDto, NotificationDto, TransactionDto, WeeklySummaryDto } from "@moneo/contracts";
import { useSessionStore } from "../store/sessionStore";

const API_URL = process.env.EXPO_PUBLIC_API_URL ?? "http://localhost:4000/api";

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = useSessionStore.getState().token;
  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      "content-type": "application/json",
      ...(token ? { authorization: `Bearer ${token}` } : { "x-dev-user-id": "dev-google-user" }),
      ...options.headers
    }
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json() as Promise<T>;
}

export const api = {
  createDevSession: () =>
    request<{ token: string; user: any }>("/auth/session", {
      method: "POST",
      body: JSON.stringify({ devUser: { email: "kavya@moneo.dev", name: "Kavya Rao" } })
    }),
  dashboard: () => request<DashboardFeedResponse>("/dashboard/feed"),
  transactions: () => request<TransactionDto[]>("/transactions"),
  score: () => request<FinancialScoreDto>("/score"),
  insights: () => request<InsightDto[]>("/insights"),
  insight: (id: string) => request<InsightDto>(`/insights/${id}`),
  weekly: () => request<WeeklySummaryDto>("/weekly-summary"),
  notifications: () => request<NotificationDto[]>("/notifications"),
  chat: (body: ChatRequest) => request<ChatResponse>("/chat", { method: "POST", body: JSON.stringify(body) }),
  smsComplete: () => request("/onboarding/sms/complete", { method: "POST", body: "{}" }),
  gmailConnect: () => request<{ url: string }>("/onboarding/gmail/connect", { method: "POST", body: "{}" }),
  track: (name: string, metadata?: Record<string, unknown>) =>
    request("/analytics/events", { method: "POST", body: JSON.stringify({ name, metadata }) })
};
