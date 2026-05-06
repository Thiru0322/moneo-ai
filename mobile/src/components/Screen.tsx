import { LinearGradient } from "expo-linear-gradient";
import type { PropsWithChildren } from "react";
import { ScrollView, View } from "react-native";

export function Screen({ children, scroll = true }: PropsWithChildren<{ scroll?: boolean }>) {
  const content = <View className="flex-1 px-5 pt-14 pb-8">{children}</View>;
  return (
    <LinearGradient colors={["#070A12", "#111827", "#0B3B36"]} className="flex-1">
      {scroll ? <ScrollView className="flex-1">{content}</ScrollView> : content}
    </LinearGradient>
  );
}
