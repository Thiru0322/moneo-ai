import { useQuery } from "@tanstack/react-query";
import { Text, View } from "react-native";
import { GlassCard } from "../../components/GlassCard";
import { Screen } from "../../components/Screen";
import { api } from "../../services/api";

export function TransactionsScreen() {
  const { data } = useQuery({ queryKey: ["transactions"], queryFn: api.transactions });
  return (
    <Screen>
      <Text className="text-4xl font-black text-white">Transactions</Text>
      <Text className="mt-3 text-lg text-slate-300">Normalized from Gmail and SMS signals.</Text>
      <View className="mt-8 gap-3">
        {data?.map((tx) => (
          <GlassCard key={tx.id} className="py-4">
            <View className="flex-row items-center justify-between gap-4">
              <View className="flex-1">
                <Text className="text-lg font-bold text-white">{tx.merchant}</Text>
                <Text className="mt-1 text-sm capitalize text-slate-400">{tx.category} · {tx.source}</Text>
              </View>
              <Text className={`text-lg font-black ${tx.direction === "credit" ? "text-mint" : "text-white"}`}>
                {tx.direction === "credit" ? "+" : "-"}Rs {Math.round(tx.amount)}
              </Text>
            </View>
          </GlassCard>
        ))}
      </View>
    </Screen>
  );
}
