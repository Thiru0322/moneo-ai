import { useQuery } from "@tanstack/react-query";
import { Text } from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { Screen } from "../../components/Screen";
import { GlassCard } from "../../components/GlassCard";
import { api } from "../../services/api";
import type { RootStackParamList } from "../../navigation/types";

export function InsightDetailsScreen({ route }: NativeStackScreenProps<RootStackParamList, "InsightDetails">) {
  const { data } = useQuery({ queryKey: ["insight", route.params.id], queryFn: () => api.insight(route.params.id) });
  return (
    <Screen>
      <Text className="text-sm uppercase tracking-widest text-mint">{data?.tone ?? "insight"}</Text>
      <Text className="mt-3 text-4xl font-black leading-tight text-white">{data?.title}</Text>
      <GlassCard className="mt-8">
        <Text className="text-lg leading-8 text-slate-200">{data?.body}</Text>
        {data?.impactAmount ? <Text className="mt-6 text-base font-bold text-coral">Approx impact: Rs {Math.round(data.impactAmount)}</Text> : null}
      </GlassCard>
    </Screen>
  );
}
