import { useQuery } from "@tanstack/react-query";
import { Sparkles } from "lucide-react-native";
import { Text, View } from "react-native";
import { GlassCard } from "../../components/GlassCard";
import { Screen } from "../../components/Screen";
import { api } from "../../services/api";
import { colors } from "../../theme/colors";

export function WeeklySummaryScreen() {
  const { data } = useQuery({ queryKey: ["weekly"], queryFn: api.weekly });
  return (
    <Screen>
      <Text className="text-5xl font-black leading-tight text-white">Your week in money</Text>
      <Text className="mt-3 text-lg text-slate-300">Wrapped energy, but for your wallet.</Text>
      <GlassCard className="mt-8">
        <Sparkles color={colors.lemon} />
        <Text className="mt-5 text-sm uppercase tracking-widest text-slate-400">Biggest category</Text>
        <Text className="mt-2 text-4xl font-black capitalize text-white">{data?.biggestCategory}</Text>
        <Text className="mt-3 text-xl font-bold text-mint">{data?.spendChangePercent}% vs last week</Text>
      </GlassCard>

      <View className="mt-6 gap-4">
        <GlassCard>
          <Text className="text-xl font-black text-white">Wins</Text>
          {data?.wins.map((win) => <Text key={win} className="mt-3 text-base leading-6 text-slate-300">{win}</Text>)}
        </GlassCard>
        <GlassCard>
          <Text className="text-xl font-black text-white">Watch-outs</Text>
          {data?.risks.map((risk) => <Text key={risk} className="mt-3 text-base leading-6 text-slate-300">{risk}</Text>)}
        </GlassCard>
      </View>
    </Screen>
  );
}
