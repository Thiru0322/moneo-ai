import { useQuery } from "@tanstack/react-query";
import { TrendingDown, TrendingUp } from "lucide-react-native";
import { Text, View } from "react-native";
import { GlassCard } from "../../components/GlassCard";
import { ScoreRing } from "../../components/ScoreRing";
import { Screen } from "../../components/Screen";
import { api } from "../../services/api";
import { colors } from "../../theme/colors";

export function FinancialScoreScreen() {
  const { data } = useQuery({ queryKey: ["score"], queryFn: api.score });
  return (
    <Screen>
      <Text className="text-4xl font-black text-white">Financial health</Text>
      <Text className="mt-3 text-lg leading-7 text-slate-300">{data?.explanation}</Text>
      <View className="mt-8 items-center">
        <ScoreRing score={data?.score ?? 72} />
        <View className="mt-4 flex-row items-center gap-2">
          {data?.trend === "down" ? <TrendingDown color={colors.coral} /> : <TrendingUp color={colors.mint} />}
          <Text className="font-bold text-white">{data?.trend ?? "flat"} trend</Text>
        </View>
      </View>

      <View className="mt-8 gap-4">
        {data?.factors.map((factor) => (
          <GlassCard key={factor.label}>
            <View className="flex-row items-center justify-between">
              <Text className="text-lg font-bold text-white">{factor.label}</Text>
              <Text className="text-lg font-black text-mint">{factor.value}</Text>
            </View>
            <Text className="mt-2 leading-6 text-slate-300">{factor.note}</Text>
          </GlassCard>
        ))}
      </View>
    </Screen>
  );
}
