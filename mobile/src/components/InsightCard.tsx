import { ChevronRight } from "lucide-react-native";
import { Pressable, Text, View } from "react-native";
import Animated, { FadeInUp } from "react-native-reanimated";
import type { InsightDto } from "@moneo/contracts";
import { colors } from "../theme/colors";
import { GlassCard } from "./GlassCard";

export function InsightCard({ insight, onPress, index = 0 }: { insight: InsightDto; onPress?: () => void; index?: number }) {
  return (
    <Animated.View entering={FadeInUp.delay(index * 70).springify()}>
      <Pressable onPress={onPress}>
        <GlassCard className="mb-4">
          <View className="flex-row items-start justify-between gap-3">
            <View className="flex-1">
              <Text className="mb-2 text-xs uppercase tracking-widest text-mint">{insight.tone}</Text>
              <Text className="text-xl font-bold text-white">{insight.title}</Text>
              <Text className="mt-2 text-base leading-6 text-slate-300">{insight.body}</Text>
            </View>
            <ChevronRight color={colors.muted} size={20} />
          </View>
        </GlassCard>
      </Pressable>
    </Animated.View>
  );
}
