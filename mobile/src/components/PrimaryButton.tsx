import type { ReactNode } from "react";
import { Pressable, Text } from "react-native";

export function PrimaryButton({ label, icon, onPress }: { label: string; icon?: ReactNode; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} className="flex-row items-center justify-center gap-2 rounded-2xl bg-mint px-5 py-4 active:opacity-80">
      {icon}
      <Text className="text-base font-bold text-ink">{label}</Text>
    </Pressable>
  );
}
