export const categories = [
  "food",
  "travel",
  "shopping",
  "bills",
  "subscriptions",
  "salary",
  "entertainment",
  "health",
  "transport",
  "misc"
] as const;

export type Category = (typeof categories)[number];
export type TransactionSource = "gmail" | "sms" | "manual_seed";
export type InsightTone = "celebration" | "warning" | "nudge" | "summary";

export interface UserProfile {
  id: string;
  email: string;
  name: string;
  photoUrl?: string | null;
  onboardingCompleted: boolean;
  gmailConnected: boolean;
  smsEnabled: boolean;
}

export interface TransactionDto {
  id: string;
  amount: number;
  merchant: string;
  category: Category;
  source: TransactionSource;
  timestamp: string;
  recurring: boolean;
  confidence: number;
  direction: "credit" | "debit";
}

export interface InsightDto {
  id: string;
  title: string;
  body: string;
  tone: InsightTone;
  category?: Category;
  impactAmount?: number;
  createdAt: string;
  metadata?: Record<string, unknown>;
}

export interface DashboardFeedResponse {
  user: UserProfile;
  greeting: string;
  monthSpend: number;
  monthIncome: number;
  feed: InsightDto[];
  recentTransactions: TransactionDto[];
  score: FinancialScoreDto;
}

export interface FinancialScoreDto {
  score: number;
  trend: "up" | "down" | "flat";
  explanation: string;
  factors: Array<{ label: string; value: number; note: string }>;
  generatedAt: string;
}

export interface WeeklySummaryDto {
  weekStart: string;
  weekEnd: string;
  biggestCategory: Category;
  spendChangePercent: number;
  wins: string[];
  risks: string[];
  observations: string[];
}

export interface NotificationDto {
  id: string;
  title: string;
  body: string;
  read: boolean;
  createdAt: string;
}

export interface ChatMessageDto {
  id: string;
  role: "user" | "assistant";
  content: string;
  createdAt: string;
}

export interface ChatRequest {
  message: string;
}

export interface ChatResponse {
  answer: ChatMessageDto;
  contextUsed: string[];
}
