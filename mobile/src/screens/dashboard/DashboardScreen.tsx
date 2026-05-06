import { useQuery } from "@tanstack/react-query";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useNavigation } from "@react-navigation/native";
import { Text, View } from "react-native";
import { VictoryBar, VictoryChart, VictoryTheme } from "victory-native";
import { Screen } from "../../components/Screen";
import { GlassCard } from "../../components/GlassCard";
import { InsightCard } from "../../components/InsightCard";
import { ScoreRing } from "../../components/ScoreRing";
import { SkeletonFeed } from "../../components/Skeleton";
import { api } from "../../services/api";
import type { RootStackParamList } from "../../navigation/types";

export function DashboardScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { data, isLoading } = useQuery({ queryKey: ["dashboard"], queryFn: api.dashboard });

  return (
    <Screen>
      <Text className="text-3xl font-black text-white">{data?.greeting ?? "Hey, your money has a few stories today."}</Text>
      <View className="mt-6 flex-row gap-4">
        <GlassCard className="flex-1">
          <Text className="text-sm text-slate-400">Spent this month</Text>
          <Text className="mt-2 text-2xl font-black text-white">Rs {Math.round(data?.monthSpend ?? 0)}</Text>
        </GlassCard>
        <GlassCard className="items-center">
          <ScoreRing score={data?.score.score ?? 72} />
        </GlassCard>
      </View>

      <GlassCard className="mt-4">
        <Text className="text-lg font-bold text-white">Spending pulse</Text>
        <VictoryChart height={180} padding={{ left: 36, right: 12, top: 20, bottom: 30 }} theme={VictoryTheme.material}>
          <VictoryBar
            style={{ data: { fill: "#82F7C5", width: 18 } }}
            data={(data?.recentTransactions ?? []).slice(0, 5).map((tx, index) => ({ x: index + 1, y: tx.direction === "debit" ? tx.amount : 0 }))}
          />
        </VictoryChart>
      </GlassCard>

      <Text className="mb-4 mt-8 text-2xl font-black text-white">AI feed</Text>
      {isLoading ? <SkeletonFeed /> : data?.feed.map((insight, index) => <InsightCard key={insight.id} insight={insight} index={index} onPress={() => navigation.navigate("InsightDetails", { id: insight.id })} />)}
    </Screen>
  );
}
