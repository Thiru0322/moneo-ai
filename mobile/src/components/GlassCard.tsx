import type { PropsWithChildren } from "react";
import { View } from "react-native";

export function GlassCard({ children, className = "" }: PropsWithChildren<{ className?: string }>) {
  return <View className={`rounded-3xl border border-white/10 bg-white/10 p-5 ${className}`}>{children}</View>;
}
